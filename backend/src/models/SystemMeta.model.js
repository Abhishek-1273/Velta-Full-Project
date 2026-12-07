import mongoose from 'mongoose';

const systemMetaSchema = new mongoose.Schema(
    {
        key: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            maxlength: 80,
        },
        value: {
            type: mongoose.Schema.Types.Mixed,
            default: true,
        },
    },
    { timestamps: true }
);

export const SystemMeta = mongoose.model('SystemMeta', systemMetaSchema);
