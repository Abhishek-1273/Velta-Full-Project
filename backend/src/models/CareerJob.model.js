import mongoose from 'mongoose';

export const WORK_MODES = ['Remote', 'Hybrid', 'On-Site'];

const careerJobSchema = new mongoose.Schema(
    {
        slug: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
            maxlength: 120,
        },
        deptId: {
            type: String,
            required: true,
            lowercase: true,
            trim: true,
            maxlength: 60,
        },
        category: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 120,
        },
        workMode: {
            type: String,
            enum: WORK_MODES,
            default: 'Remote',
        },
        employmentType: {
            type: String,
            trim: true,
            maxlength: 60,
            default: 'Paid · Full-Time',
        },
        compensation: {
            type: String,
            required: true,
            trim: true,
            maxlength: 80,
        },
        previewImg: {
            type: String,
            trim: true,
            maxlength: 500,
            default: '',
        },
        summary: {
            type: String,
            required: true,
            trim: true,
            maxlength: 500,
        },
        responsibilities: {
            type: [String],
            default: [],
        },
        suggestedSkills: {
            type: [String],
            default: [],
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        sortOrder: {
            type: Number,
            default: 0,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        updatedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
    },
    { timestamps: true }
);

careerJobSchema.index({ isActive: 1, sortOrder: 1, createdAt: 1 });
careerJobSchema.index({ deptId: 1, isActive: 1 });
careerJobSchema.index({ category: 1, isActive: 1 });

export const CareerJob = mongoose.model('CareerJob', careerJobSchema);
