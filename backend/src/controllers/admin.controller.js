import mongoose from 'mongoose';
import { CareerJob, WORK_MODES } from '../models/CareerJob.model.js';
import { CareerApplication, APPLICATION_STATUSES } from '../models/CareerApplication.model.js';
import { Contact, CONTACT_STATUSES } from '../models/Contact.model.js';
import { DEFAULT_DEPARTMENTS, DEFAULT_ROLES } from '../data/defaultCareers.js';
import { ensureDefaultJobsSeeded, slugifyText } from '../services/careersCatalog.service.js';

const str = (v) => (typeof v === 'string' ? v.trim() : '');
const escapeRegex = (s = '') => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const ALLOWED_EMPLOYMENT_TYPES = [
    'Paid · Full-Time',
    'Paid · Part-Time',
    'Paid · Internship',
    'Contract / Project',
];

const findStandardDepartment = (categoryInput = '', deptIdInput = '') => {
    const cleanCategory = str(categoryInput).toLowerCase();
    const cleanDeptId = str(deptIdInput).toLowerCase();
    return DEFAULT_DEPARTMENTS.find(
        (d) => d.category.toLowerCase() === cleanCategory || d.id.toLowerCase() === cleanDeptId
    );
};

const parseStringList = (input, maxItems = 12, maxLen = 180) => {
    const raw = Array.isArray(input)
        ? input
        : typeof input === 'string'
            ? input.split(/\r?\n|,/)
            : [];
    return [...new Set(
        raw
            .map((item) => str(item).slice(0, maxLen))
            .filter(Boolean)
    )].slice(0, maxItems);
};

const ensureUniqueSlug = async (baseSlug, excludeId = null) => {
    const cleanBase = slugifyText(baseSlug);
    let candidate = cleanBase;
    let suffix = 2;

    while (true) {
        const query = { slug: candidate };
        if (excludeId) query._id = { $ne: excludeId };
        const exists = await CareerJob.exists(query);
        if (!exists) return candidate;
        candidate = `${cleanBase}-${suffix}`.slice(0, 120);
        suffix += 1;
    }
};

// ── GET /api/admin/overview ──────────────────────────────────────────
export const getAdminOverview = async (_req, res) => {
    try {
        await ensureDefaultJobsSeeded();

        const [jobStats, appStats, contactStats, recentApps, recentContacts] = await Promise.all([
            CareerJob.aggregate([
                {
                    $group: {
                        _id: null,
                        total: { $sum: 1 },
                        active: { $sum: { $cond: ['$isActive', 1, 0] } },
                        paused: { $sum: { $cond: ['$isActive', 0, 1] } },
                    },
                },
            ]),
            CareerApplication.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            Contact.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
            CareerApplication.find({})
                .sort({ createdAt: -1 })
                .limit(5)
                .select('fullName roleTitle category experienceLevel status createdAt')
                .lean(),
            Contact.find({})
                .sort({ createdAt: -1 })
                .limit(5)
                .select('fullName businessName projectType status createdAt')
                .lean(),
        ]);

        const appCounts = { new: 0, shortlisted: 0, interview: 0, rejected: 0, total: 0 };
        for (const row of appStats) {
            if (row._id && Object.hasOwn(appCounts, row._id)) {
                appCounts[row._id] = row.count;
            }
            appCounts.total += row.count;
        }

        const contactCounts = { new: 0, contacted: 0, qualified: 0, archived: 0, total: 0 };
        for (const row of contactStats) {
            const key = row._id || 'new';
            if (Object.hasOwn(contactCounts, key)) {
                contactCounts[key] += row.count;
            }
            contactCounts.total += row.count;
        }

        return res.json({
            success: true,
            stats: {
                jobs: jobStats[0] || { total: 0, active: 0, paused: 0 },
                applications: appCounts,
                contacts: contactCounts,
            },
            departmentsCatalog: DEFAULT_DEPARTMENTS,
            recentApplications: recentApps,
            recentContacts,
        });
    } catch (err) {
        console.error('Admin overview failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to load dashboard overview.' });
    }
};

// ── JOBS MANAGER ─────────────────────────────────────────────────────

// GET /api/admin/jobs
export const listAdminJobs = async (_req, res) => {
    try {
        await ensureDefaultJobsSeeded();

        const [jobs, appCountsByRole] = await Promise.all([
            CareerJob.find({}).sort({ sortOrder: 1, createdAt: 1 }).lean(),
            CareerApplication.aggregate([
                { $group: { _id: '$roleTitle', count: { $sum: 1 } } },
            ]),
        ]);

        const countMap = new Map(appCountsByRole.map((item) => [item._id, item.count]));
        const enriched = jobs.map((job) => ({
            ...job,
            applicantCount: countMap.get(job.title) || 0,
        }));

        return res.json({
            success: true,
            jobs: enriched,
            departmentsCatalog: DEFAULT_DEPARTMENTS,
        });
    } catch (err) {
        console.error('List admin jobs failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to load job openings.' });
    }
};

// POST /api/admin/jobs
export const createAdminJob = async (req, res) => {
    try {
        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const title = str(body.title);
        const categoryInput = str(body.category);
        const compensation = str(body.compensation);
        const summary = str(body.summary);
        const workMode = WORK_MODES.includes(str(body.workMode)) ? str(body.workMode) : 'Remote';
        const employmentTypeInput = str(body.employmentType) || 'Paid · Full-Time';
        const employmentType = ALLOWED_EMPLOYMENT_TYPES.includes(employmentTypeInput)
            ? employmentTypeInput
            : 'Paid · Full-Time';

        if (!title || title.length < 3 || title.length > 100) {
            return res.status(400).json({ success: false, message: 'Job title must be 3–100 characters.' });
        }
        const deptMatch = findStandardDepartment(categoryInput, body.deptId);
        if (!deptMatch) {
            return res.status(400).json({ success: false, message: 'Select one of the 7 standard VeltaZ departments.' });
        }
        if (!compensation || !/\d/.test(compensation) || compensation.length > 60) {
            return res.status(400).json({ success: false, message: 'Enter a valid salary range (e.g. ₹25k – ₹50k / mo).' });
        }
        if (!summary || summary.length < 15 || summary.length > 260) {
            return res.status(400).json({ success: false, message: 'Role summary must be 15–260 characters.' });
        }

        const deptId = deptMatch.id;
        const category = deptMatch.category;
        const previewImg = deptMatch.previewImg;
        const responsibilities = parseStringList(body.responsibilities, 6, 150);
        if (!responsibilities.length) {
            return res.status(400).json({ success: false, message: 'Add at least 1 responsibility bullet point.' });
        }
        const suggestedSkills = parseStringList(body.suggestedSkills, 12, 40);
        const slug = await ensureUniqueSlug(str(body.slug) || title);
        const maxOrderDoc = await CareerJob.findOne({}).sort({ sortOrder: -1 }).select('sortOrder').lean();
        const sortOrder = Number.isFinite(Number(body.sortOrder))
            ? Number(body.sortOrder)
            : ((maxOrderDoc?.sortOrder || 0) + 1);

        const job = await CareerJob.create({
            slug,
            deptId,
            category,
            title,
            workMode,
            employmentType,
            compensation,
            previewImg,
            summary,
            responsibilities,
            suggestedSkills,
            isActive: body.isActive !== false,
            sortOrder,
            createdBy: req.user._id,
            updatedBy: req.user._id,
        });

        return res.status(201).json({
            success: true,
            message: `Published "${job.title}" to Careers.`,
            job,
        });
    } catch (err) {
        console.error('Create admin job failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to create job right now.' });
    }
};

// PATCH /api/admin/jobs/:id
export const updateAdminJob = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid job ID.' });
        }

        const existing = await CareerJob.findById(id);
        if (!existing) {
            return res.status(404).json({ success: false, message: 'Job not found.' });
        }

        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const updates = { updatedBy: req.user._id };

        if (body.title !== undefined) {
            const t = str(body.title);
            if (!t || t.length > 120) {
                return res.status(400).json({ success: false, message: 'Title must be 1–120 characters.' });
            }
            updates.title = t;
        }

        if (body.category !== undefined) {
            const deptMatch = findStandardDepartment(body.category, body.deptId);
            if (!deptMatch) {
                return res.status(400).json({ success: false, message: 'Select one of the 7 standard VeltaZ departments.' });
            }
            updates.category = deptMatch.category;
            updates.deptId = deptMatch.id;
            updates.previewImg = deptMatch.previewImg;
        }

        if (body.workMode !== undefined) {
            if (!WORK_MODES.includes(body.workMode)) {
                return res.status(400).json({ success: false, message: 'Invalid work mode.' });
            }
            updates.workMode = body.workMode;
        }

        if (body.employmentType !== undefined) {
            const emp = str(body.employmentType);
            if (!ALLOWED_EMPLOYMENT_TYPES.includes(emp)) {
                return res.status(400).json({ success: false, message: 'Choose a valid employment type.' });
            }
            updates.employmentType = emp;
        }

        if (body.compensation !== undefined) {
            const comp = str(body.compensation);
            if (!comp || !/\d/.test(comp) || comp.length > 60) {
                return res.status(400).json({ success: false, message: 'Enter a valid salary range.' });
            }
            updates.compensation = comp;
        }

        if (body.summary !== undefined) {
            const sum = str(body.summary);
            if (!sum || sum.length < 15 || sum.length > 260) {
                return res.status(400).json({ success: false, message: 'Summary must be 15–260 characters.' });
            }
            updates.summary = sum;
        }

        if (body.responsibilities !== undefined) {
            const parsedBullets = parseStringList(body.responsibilities, 6, 150);
            if (!parsedBullets.length) {
                return res.status(400).json({ success: false, message: 'Keep at least 1 responsibility bullet point.' });
            }
            updates.responsibilities = parsedBullets;
        }

        if (body.suggestedSkills !== undefined) {
            updates.suggestedSkills = parseStringList(body.suggestedSkills, 12, 40);
        }

        if (typeof body.isActive === 'boolean') {
            updates.isActive = body.isActive;
        }

        if (body.sortOrder !== undefined && Number.isFinite(Number(body.sortOrder))) {
            updates.sortOrder = Number(body.sortOrder);
        }

        const updated = await CareerJob.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        ).lean();

        return res.json({
            success: true,
            message: 'Job updated.',
            job: updated,
        });
    } catch (err) {
        console.error('Update admin job failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to update job right now.' });
    }
};

// DELETE /api/admin/jobs/:id
export const deleteAdminJob = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid job ID.' });
        }

        const deleted = await CareerJob.findByIdAndDelete(id).lean();
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Job not found.' });
        }

        return res.json({
            success: true,
            message: `Deleted "${deleted.title}".`,
        });
    } catch (err) {
        console.error('Delete admin job failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to delete job right now.' });
    }
};

// POST /api/admin/jobs/seed-defaults (Restores any missing default VeltaZ roles without overwriting custom edits)
export const restoreDefaultJobs = async (req, res) => {
    try {
        const existingSlugs = new Set(
            (await CareerJob.find({}).select('slug').lean()).map((j) => j.slug)
        );
        const missing = DEFAULT_ROLES.filter((r) => !existingSlugs.has(r.slug)).map((r) => ({
            ...r,
            createdBy: req.user._id,
            updatedBy: req.user._id,
        }));

        if (missing.length > 0) {
            await CareerJob.insertMany(missing, { ordered: false });
        }

        return res.json({
            success: true,
            addedCount: missing.length,
            message: missing.length
                ? `Restored ${missing.length} default role${missing.length === 1 ? '' : 's'}.`
                : 'All default VeltaZ roles are already present.',
        });
    } catch (err) {
        console.error('Restore default jobs failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to restore defaults right now.' });
    }
};

// ── APPLICATIONS TRIAGE ──────────────────────────────────────────────

// GET /api/admin/applications
export const listApplications = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
        const status = str(req.query.status);
        const category = str(req.query.category);
        const experienceLevel = str(req.query.experienceLevel);
        const q = str(req.query.q);

        const filter = {};
        if (status && APPLICATION_STATUSES.includes(status)) filter.status = status;
        if (category && category !== 'all') filter.category = category;
        if (experienceLevel && experienceLevel !== 'all') filter.experienceLevel = experienceLevel;
        if (q) {
            const safePattern = new RegExp(escapeRegex(q), 'i');
            filter.$or = [
                { fullName: safePattern },
                { email: safePattern },
                { phone: safePattern },
                { city: safePattern },
                { roleTitle: safePattern },
                { skills: safePattern },
            ];
        }

        const [items, total, statusBuckets] = await Promise.all([
            CareerApplication.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .select('-resumeData -__v')
                .lean(),
            CareerApplication.countDocuments(filter),
            CareerApplication.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
        ]);

        const counts = { all: 0, new: 0, shortlisted: 0, interview: 0, rejected: 0 };
        for (const row of statusBuckets) {
            if (row._id && Object.hasOwn(counts, row._id)) {
                counts[row._id] = row.count;
            }
            counts.all += row.count;
        }

        const applications = items.map((doc) => ({
            ...doc,
            hasResume: Boolean(doc.resumeSizeBytes > 0 && doc.resumeFileName),
        }));

        return res.json({
            success: true,
            applications,
            counts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (err) {
        console.error('List applications failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to load career applications.' });
    }
};

// PATCH /api/admin/applications/:id
export const updateApplication = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid application ID.' });
        }

        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const updates = {
            reviewedAt: new Date(),
            reviewedBy: req.user._id,
        };

        if (body.status !== undefined) {
            if (!APPLICATION_STATUSES.includes(body.status)) {
                return res.status(400).json({ success: false, message: 'Invalid application status.' });
            }
            updates.status = body.status;
        }

        if (body.adminNotes !== undefined) {
            updates.adminNotes = str(body.adminNotes).slice(0, 1500);
        }

        const updated = await CareerApplication.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        )
            .select('-resumeData -__v')
            .lean();

        if (!updated) {
            return res.status(404).json({ success: false, message: 'Application not found.' });
        }

        return res.json({
            success: true,
            message: 'Application updated.',
            application: {
                ...updated,
                hasResume: Boolean(updated.resumeSizeBytes > 0 && updated.resumeFileName),
            },
        });
    } catch (err) {
        console.error('Update application failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to update application.' });
    }
};

// DELETE /api/admin/applications/:id
export const deleteApplication = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid application ID.' });
        }

        const deleted = await CareerApplication.findByIdAndDelete(id).select('fullName').lean();
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Application not found.' });
        }

        return res.json({ success: true, message: `Deleted application from ${deleted.fullName}.` });
    } catch (err) {
        console.error('Delete application failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to delete application.' });
    }
};

// GET /api/admin/applications/:id/resume
export const downloadApplicationResume = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid application ID.' });
        }

        const doc = await CareerApplication.findById(id)
            .select('+resumeData resumeFileName resumeMimeType resumeSizeBytes')
            .lean();

        if (!doc || !doc.resumeData) {
            return res.status(404).json({ success: false, message: 'No resume file attached to this application.' });
        }

        const safeFileName = (doc.resumeFileName || 'resume.pdf').replace(/[^\w.\- ]/g, '_');
        const mimeType = doc.resumeMimeType || 'application/pdf';
        const isInline = mimeType === 'application/pdf';
        const buf = Buffer.isBuffer(doc.resumeData) ? doc.resumeData : Buffer.from(doc.resumeData.buffer || doc.resumeData);

        res.setHeader('Content-Type', mimeType);
        res.setHeader('Content-Length', String(buf.length));
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader(
            'Content-Disposition',
            `${isInline ? 'inline' : 'attachment'}; filename="${safeFileName}"`
        );

        return res.send(buf);
    } catch (err) {
        console.error('Download resume failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to retrieve resume right now.' });
    }
};

// ── CONTACT LEADS INBOX ──────────────────────────────────────────────

// GET /api/admin/contacts
export const listContacts = async (req, res) => {
    try {
        const page = Math.max(1, parseInt(req.query.page, 10) || 1);
        const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));
        const status = str(req.query.status);
        const projectType = str(req.query.projectType);
        const q = str(req.query.q);

        const filter = {};
        if (status && CONTACT_STATUSES.includes(status)) {
            if (status === 'new') {
                filter.$or = [{ status: 'new' }, { status: { $exists: false } }];
            } else {
                filter.status = status;
            }
        }
        if (projectType && projectType !== 'all') {
            filter.projectType = projectType;
        }
        if (q) {
            const safePattern = new RegExp(escapeRegex(q), 'i');
            const searchOr = [
                { fullName: safePattern },
                { businessName: safePattern },
                { email: safePattern },
                { country: safePattern },
                { message: safePattern },
            ];
            if (filter.$or) {
                filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
                delete filter.$or;
            } else {
                filter.$or = searchOr;
            }
        }

        const [items, total, statusBuckets] = await Promise.all([
            Contact.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .select('-__v')
                .lean(),
            Contact.countDocuments(filter),
            Contact.aggregate([
                { $group: { _id: '$status', count: { $sum: 1 } } },
            ]),
        ]);

        const counts = { all: 0, new: 0, contacted: 0, qualified: 0, archived: 0 };
        for (const row of statusBuckets) {
            const key = row._id || 'new';
            if (Object.hasOwn(counts, key)) {
                counts[key] += row.count;
            }
            counts.all += row.count;
        }

        const contacts = items.map((c) => ({
            ...c,
            status: c.status || 'new',
        }));

        return res.json({
            success: true,
            contacts,
            counts,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        });
    } catch (err) {
        console.error('List contacts failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to load contact leads.' });
    }
};

// PATCH /api/admin/contacts/:id
export const updateContact = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid lead ID.' });
        }

        const body = req.body && typeof req.body === 'object' ? req.body : {};
        const updates = {
            reviewedAt: new Date(),
            reviewedBy: req.user._id,
        };

        if (body.status !== undefined) {
            if (!CONTACT_STATUSES.includes(body.status)) {
                return res.status(400).json({ success: false, message: 'Invalid lead status.' });
            }
            updates.status = body.status;
        }

        if (body.adminNotes !== undefined) {
            updates.adminNotes = str(body.adminNotes).slice(0, 1500);
        }

        const updated = await Contact.findByIdAndUpdate(
            id,
            { $set: updates },
            { new: true, runValidators: true }
        )
            .select('-__v')
            .lean();

        if (!updated) {
            return res.status(404).json({ success: false, message: 'Lead not found.' });
        }

        return res.json({
            success: true,
            message: 'Lead updated.',
            contact: { ...updated, status: updated.status || 'new' },
        });
    } catch (err) {
        console.error('Update contact failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to update lead.' });
    }
};

// DELETE /api/admin/contacts/:id
export const deleteContact = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: 'Invalid lead ID.' });
        }

        const deleted = await Contact.findByIdAndDelete(id).select('fullName').lean();
        if (!deleted) {
            return res.status(404).json({ success: false, message: 'Lead not found.' });
        }

        return res.json({ success: true, message: `Deleted lead from ${deleted.fullName}.` });
    } catch (err) {
        console.error('Delete contact failed:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to delete lead.' });
    }
};
