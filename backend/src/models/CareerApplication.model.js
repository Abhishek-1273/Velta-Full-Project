import mongoose from 'mongoose';

export const CAREER_CATEGORIES = [
    'Web Development',
    'App Development',
    'AI & Automation',
    'Performance Marketing',
    'Social Media & Content',
    'Client Relations & Growth',
    'UI/UX & Brand Design',
    // Legacy track labels preserved for backwards compatibility
    'Marketing & Content',
    'Application Development',
    'Growth & Client Relations',
];

export const EXPERIENCE_LEVELS = [
    'Fresher',
    '0-1 Yr',
    '1-3 Yrs',
    '3+ Yrs',
];

export const APPLICATION_STATUSES = [
    'new',
    'shortlisted',
    'interview',
    'rejected',
];

const careerApplicationSchema = new mongoose.Schema(
    {
        fullName: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            maxlength: 254,
            match: [/^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/, 'Invalid email address'],
        },
        phone: {
            type: String,
            required: true,
            trim: true,
            maxlength: 30,
        },
        city: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100,
        },
        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80,
        },
        roleTitle: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        experienceLevel: {
            type: String,
            required: true,
            enum: EXPERIENCE_LEVELS,
        },
        skills: {
            type: [String],
            default: [],
        },
        portfolioUrl: {
            type: String,
            trim: true,
            maxlength: 500,
            default: '',
        },
        workSampleUrl: {
            type: String,
            trim: true,
            maxlength: 500,
            default: '',
        },
        pitch: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1200,
        },
        resumeFileName: {
            type: String,
            trim: true,
            maxlength: 200,
            default: '',
        },
        resumeMimeType: {
            type: String,
            trim: true,
            maxlength: 120,
            default: '',
        },
        resumeSizeBytes: {
            type: Number,
            default: 0,
        },
        resumeData: {
            type: Buffer,
            select: false,
        },
        status: {
            type: String,
            enum: APPLICATION_STATUSES,
            default: 'new',
        },
        adminNotes: {
            type: String,
            trim: true,
            maxlength: 1500,
            default: '',
        },
        reviewedAt: {
            type: Date,
            default: null,
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null,
        },
        source: {
            type: String,
            trim: true,
            maxlength: 60,
            default: 'website',
        },
    },
    { timestamps: true }
);

careerApplicationSchema.index({ createdAt: -1 });
careerApplicationSchema.index({ category: 1, experienceLevel: 1, status: 1 });

export const CareerApplication = mongoose.model('CareerApplication', careerApplicationSchema);
