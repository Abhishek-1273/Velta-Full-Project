import { Resend } from 'resend';
import {
    EXPERIENCE_LEVELS,
    CareerApplication,
} from '../models/CareerApplication.model.js';
import { CareerJob } from '../models/CareerJob.model.js';
import {
    buildDepartmentsCatalog,
    ensureDefaultJobsSeeded,
} from '../services/careersCatalog.service.js';

let resendClient = null;
const getResend = () => {
    if (!resendClient && process.env.RESEND_API_KEY) {
        resendClient = new Resend(process.env.RESEND_API_KEY);
    }
    return resendClient;
};

const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;
const URL_RE = /^https?:\/\/.+/i;
const MAX_RESUME_BYTES = 5 * 1024 * 1024;
const DUPLICATE_WINDOW_MS = 2 * 60 * 1000;

const ALLOWED_RESUME_MIMES = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

const escapeHtml = (v = '') =>
    String(v)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

const oneLine = (v = '') => String(v).replace(/[\r\n]+/g, ' ').trim();

const hasValidMagicBytes = (buf, mimeType) => {
    if (!buf || buf.length < 4) return false;
    if (mimeType === 'application/pdf') {
        return buf.subarray(0, 4).toString('ascii') === '%PDF';
    }
    if (mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        // DOCX files are ZIP containers starting with PK\x03\x04
        return buf[0] === 0x50 && buf[1] === 0x4b && buf[2] === 0x03 && buf[3] === 0x04;
    }
    if (mimeType === 'application/msword') {
        // Legacy .doc binary OLE container starts with D0 CF 11 E0
        return buf[0] === 0xd0 && buf[1] === 0xcf && buf[2] === 0x11 && buf[3] === 0xe0;
    }
    return false;
};

const sendCareerEmail = async (appDoc) => {
    if (!process.env.RESEND_API_KEY || !process.env.NOTIFY_EMAIL) {
        return;
    }
    const resend = getResend();
    if (!resend) return;

    const skillsText = appDoc.skills.length ? appDoc.skills.join(', ') : '—';
    const row = (label, value, first = false) => `
        <tr${first ? '' : ' style="border-top: 1px solid #f0f0f0;"'}>
            <td style="padding: 9px 0; color: #777; font-size: 13px; width: 140px; vertical-align: top;">${label}</td>
            <td style="padding: 9px 0; font-weight: 600; color: #1a1a1a;">${value}</td>
        </tr>`;

    const { error } = await resend.emails.send({
        from: process.env.NOTIFY_FROM || 'VeltaZ Careers <onboarding@resend.dev>',
        to: process.env.NOTIFY_EMAIL,
        subject: `Career: [${oneLine(appDoc.experienceLevel)}] ${oneLine(appDoc.roleTitle)} — ${oneLine(appDoc.fullName)}`.slice(0, 200),
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #faf9f6; padding: 24px; border-radius: 12px;">
                <h2 style="color: #8b5020; margin: 0 0 4px;">${escapeHtml(appDoc.roleTitle)}</h2>
                <p style="color: #666; margin: 0; font-size: 13px;">${escapeHtml(appDoc.category)} &bull; ${escapeHtml(appDoc.experienceLevel)}</p>
                <div style="background: #ffffff; border-radius: 10px; padding: 20px; margin-top: 16px; border: 1px solid #e7e2d9;">
                    <table style="width: 100%; border-collapse: collapse;">
                        ${row('Name', escapeHtml(appDoc.fullName), true)}
                        ${row('Experience', escapeHtml(appDoc.experienceLevel))}
                        ${row('Phone / WA', escapeHtml(appDoc.phone))}
                        ${row('Email', `<a href="mailto:${escapeHtml(appDoc.email)}">${escapeHtml(appDoc.email)}</a>`)}
                        ${row('City', escapeHtml(appDoc.city))}
                        ${row('Skills', escapeHtml(skillsText))}
                        ${row('Portfolio', appDoc.portfolioUrl ? `<a href="${escapeHtml(appDoc.portfolioUrl)}">${escapeHtml(appDoc.portfolioUrl)}</a>` : '—')}
                        ${row('Work Sample', appDoc.workSampleUrl ? `<a href="${escapeHtml(appDoc.workSampleUrl)}">${escapeHtml(appDoc.workSampleUrl)}</a>` : '—')}
                        ${row('Resume File', appDoc.resumeFileName ? `${escapeHtml(appDoc.resumeFileName)} (${Math.max(1, Math.round(appDoc.resumeSizeBytes / 1024))} KB)` : 'Not attached')}
                        <tr style="border-top: 1px solid #f0f0f0;">
                            <td style="padding: 9px 0; color: #777; font-size: 13px; vertical-align: top;">Pitch</td>
                            <td style="padding: 9px 0; color: #333; line-height: 1.55;">${escapeHtml(appDoc.pitch).replace(/\r?\n/g, '<br>')}</td>
                        </tr>
                    </table>
                </div>
            </div>
        `,
    });

    if (error) {
        console.warn('Career notification email error:', error.message);
    }
};

// POST /api/careers
export const createCareerApplication = async (req, res) => {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const str = (v) => (typeof v === 'string' ? v.trim() : '');

    const fullName = str(body.fullName);
    const email = str(body.email).toLowerCase();
    const phone = str(body.phone);
    const city = str(body.city);
    const category = str(body.category);
    const roleTitle = str(body.roleTitle);
    const experienceLevel = str(body.experienceLevel);
    const portfolioUrl = str(body.portfolioUrl);
    const workSampleUrl = str(body.workSampleUrl);
    const pitch = str(body.pitch);
    const source = str(body.source) || 'website';

    const rawSkills = Array.isArray(body.skills)
        ? body.skills
        : typeof body.skills === 'string'
            ? body.skills.split(',')
            : [];
    const skills = [...new Set(
        rawSkills
            .map((s) => (typeof s === 'string' ? s.trim() : ''))
            .filter(Boolean)
            .slice(0, 12)
            .map((s) => s.slice(0, 40))
    )];

    const fieldErrors = {};

    if (!fullName) fieldErrors.fullName = 'Full name is required';
    else if (fullName.length > 100) fieldErrors.fullName = 'Name must be 100 characters or fewer';

    if (!email) fieldErrors.email = 'Email address is required';
    else if (email.length > 254 || !EMAIL_RE.test(email)) fieldErrors.email = 'Enter a valid email address';

    if (!phone) fieldErrors.phone = 'WhatsApp or phone number is required';
    else if (phone.replace(/\D/g, '').length < 7 || phone.length > 30) {
        fieldErrors.phone = 'Enter a valid phone number';
    }

    if (!city) fieldErrors.city = 'City is required';
    else if (city.length > 100) fieldErrors.city = 'City must be 100 characters or fewer';

    if (!category || category.length > 80) {
        fieldErrors.category = 'Please choose a valid department category';
    }

    if (!roleTitle) fieldErrors.roleTitle = 'Please select a vacancy role';
    else if (roleTitle.length > 120) fieldErrors.roleTitle = 'Role title is too long';

    if (!experienceLevel || !EXPERIENCE_LEVELS.includes(experienceLevel)) {
        fieldErrors.experienceLevel = 'Please select your experience level';
    }

    if (portfolioUrl && !URL_RE.test(portfolioUrl)) {
        fieldErrors.portfolioUrl = 'Portfolio URL must start with http:// or https://';
    }
    if (workSampleUrl && !URL_RE.test(workSampleUrl)) {
        fieldErrors.workSampleUrl = 'Work sample URL must start with http:// or https://';
    }

    if (!pitch) fieldErrors.pitch = 'Tell us briefly about your best work or why you fit this role';
    else if (pitch.length < 15) fieldErrors.pitch = 'Please share a bit more detail (at least 15 characters)';
    else if (pitch.length > 1200) fieldErrors.pitch = 'Pitch must be 1200 characters or fewer';

    // Validate optional resume file payload (PDF / DOC / DOCX, max 5MB)
    let resumeFileName = '';
    let resumeMimeType = '';
    let resumeSizeBytes = 0;
    let resumeData;

    if (body.resume && typeof body.resume === 'object' && body.resume.base64) {
        const rawBase64 = String(body.resume.base64).replace(/^data:[^;]+;base64,/, '').trim();
        const mimeType = str(body.resume.mimeType);
        const fileName = str(body.resume.fileName).replace(/[^\w.\- ]/g, '_').slice(0, 140) || 'resume.pdf';

        if (!ALLOWED_RESUME_MIMES.has(mimeType)) {
            fieldErrors.resume = 'Only PDF, DOC, or DOCX resume files are allowed';
        } else {
            const decoded = Buffer.from(rawBase64, 'base64');
            if (!decoded.length) {
                fieldErrors.resume = 'Uploaded resume file appears empty';
            } else if (decoded.length > MAX_RESUME_BYTES) {
                fieldErrors.resume = 'Resume file must be 5 MB or smaller';
            } else if (!hasValidMagicBytes(decoded, mimeType)) {
                fieldErrors.resume = 'File content does not match PDF/DOC/DOCX format';
            } else {
                resumeFileName = fileName;
                resumeMimeType = mimeType;
                resumeSizeBytes = decoded.length;
                resumeData = decoded;
            }
        }
    }

    if (!resumeData && !portfolioUrl) {
        fieldErrors.resume = 'Please upload your resume (PDF/DOCX) or add a portfolio/LinkedIn URL';
    }

    if (Object.keys(fieldErrors).length > 0) {
        return res.status(400).json({
            success: false,
            message: Object.values(fieldErrors)[0],
            errors: fieldErrors,
        });
    }

    try {
        const recent = await CareerApplication.findOne({
            email,
            roleTitle,
            createdAt: { $gte: new Date(Date.now() - DUPLICATE_WINDOW_MS) },
        }).select('_id').lean();

        if (recent) {
            return res.status(200).json({
                success: true,
                id: recent._id,
                message: 'Application already received. Our founders review every submission within 48 hours.',
            });
        }

        const doc = await CareerApplication.create({
            fullName,
            email,
            phone,
            city,
            category,
            roleTitle,
            experienceLevel,
            skills,
            portfolioUrl,
            workSampleUrl,
            pitch,
            resumeFileName,
            resumeMimeType,
            resumeSizeBytes,
            resumeData,
            source,
        });

        sendCareerEmail(doc).catch((err) => {
            console.warn('Career notification failed:', err?.message || err);
        });

        return res.status(201).json({
            success: true,
            id: doc._id,
            message: 'Application submitted! Our founders will review your profile directly.',
        });
    } catch (err) {
        console.error('Create career application failed:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to save application right now. Please try again shortly.',
        });
    }
};

// GET /api/careers/jobs
export const listPublicJobs = async (_req, res) => {
    try {
        await ensureDefaultJobsSeeded();

        const jobs = await CareerJob.find({ isActive: true })
            .sort({ sortOrder: 1, createdAt: 1 })
            .select('-__v -createdBy -updatedBy')
            .lean();

        const departments = buildDepartmentsCatalog(jobs);

        return res.json({
            success: true,
            departments,
            jobs,
        });
    } catch (err) {
        console.error('List public jobs failed:', err.message);
        return res.status(500).json({
            success: false,
            message: 'Unable to load open positions right now.',
        });
    }
};
