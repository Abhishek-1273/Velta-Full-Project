import 'dotenv/config';
import readline from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import mongoose from 'mongoose';
import connectDB from '../src/config/db.js';
import User from '../src/models/User.model.js';

const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

async function main() {
    if (!process.env.MONGO_URI) {
        console.error('[ERROR] MONGO_URI is missing in backend/.env');
        process.exit(1);
    }

    await connectDB();

    const rl = readline.createInterface({ input, output });
    try {
        const name = (process.env.ADMIN_NAME || await rl.question('Founder / Admin Name: ')).trim();
        const email = (process.env.ADMIN_EMAIL || await rl.question('Admin Email: ')).trim().toLowerCase();
        const password = process.env.ADMIN_PASSWORD || await rl.question('Admin Password (min 10 chars): ');

        if (!name || !EMAIL_RE.test(email)) {
            console.error('[ERROR] Please provide a valid name and email.');
            process.exit(1);
        }

        if (!password || password.length < 10) {
            console.error('[ERROR] Password must be at least 10 characters.');
            process.exit(1);
        }

        let user = await User.findOne({ email }).select('+password');
        if (user) {
            user.name = name;
            user.role = 'admin';
            user.password = password;
            user.tokenVersion = (user.tokenVersion || 0) + 1;
            user.failedLoginAttempts = 0;
            user.lockUntil = null;
            await user.save();
            console.log(`Updated existing admin user: ${user.email}`);
        } else {
            user = await User.create({
                name,
                email,
                password,
                role: 'admin',
            });
            console.log(`Created new admin user: ${user.email}`);
        }
    } finally {
        rl.close();
        await mongoose.disconnect();
    }
}

main().catch((err) => {
    console.error('[ERROR] Failed to create admin:', err.message);
    process.exit(1);
});
