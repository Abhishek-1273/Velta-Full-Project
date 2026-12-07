import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

const MAX_FAILED_LOGINS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const EMAIL_RE = /^[^\s@<>"']+@[^\s@<>"']+\.[^\s@<>"']+$/;

const isHttpsRequest = (req) =>
    Boolean(req?.secure || req?.headers?.['x-forwarded-proto']?.split(',')[0]?.trim() === 'https');

const getCookieOptions = (req) => {
    const useCrossSiteCookie = process.env.NODE_ENV === 'production' && isHttpsRequest(req);
    return {
        httpOnly: true,
        secure: useCrossSiteCookie,
        sameSite: useCrossSiteCookie ? 'none' : 'lax',
        path: '/',
    };
};

// Helper: Sign JWT and set HttpOnly cookie
const sendTokenCookie = (req, res, user) => {
    const token = jwt.sign(
        {
            id: user._id,
            role: user.role,
            tokenVersion: user.tokenVersion ?? 0,
        },
        process.env.JWT_SECRET,
        {
            algorithm: 'HS256',
            expiresIn: process.env.JWT_EXPIRES_IN || '1d',
        }
    );

    res.cookie('token', token, {
        ...getCookieOptions(req),
        maxAge: 24 * 60 * 60 * 1000,
    });

    return token;
};

// Helper: Strip sensitive fields
const safeUser = (user) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    lastLoginAt: user.lastLoginAt || null,
    createdAt: user.createdAt,
});

const safeTimingEqual = (a = '', b = '') => {
    const bufA = Buffer.from(String(a), 'utf8');
    const bufB = Buffer.from(String(b), 'utf8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
};

// GET /api/auth/setup-status
export const getSetupStatus = async (_req, res) => {
    try {
        const adminCount = await User.countDocuments({ role: 'admin' });
        return res.json({
            success: true,
            needsAdminSetup: adminCount === 0,
            bootstrapEnabled: Boolean(process.env.ADMIN_SETUP_KEY?.trim()),
        });
    } catch (err) {
        console.error('Setup status check failed:', err.message);
        return res.status(500).json({ success: false, message: 'Server error.' });
    }
};

// POST /api/auth/bootstrap (One-time initial admin creation guarded by ADMIN_SETUP_KEY)
export const bootstrapAdmin = async (req, res) => {
    try {
        const configuredKey = process.env.ADMIN_SETUP_KEY?.trim();
        if (!configuredKey) {
            return res.status(403).json({
                success: false,
                message: 'Web bootstrap is disabled. Create an admin via CLI (`npm run create-admin`).',
            });
        }

        const existingAdmin = await User.countDocuments({ role: 'admin' });
        if (existingAdmin > 0) {
            return res.status(403).json({
                success: false,
                message: 'Admin setup is already complete. Please sign in.',
            });
        }

        const { setupKey, name, email, password } = req.body || {};
        if (!setupKey || !safeTimingEqual(String(setupKey).trim(), configuredKey)) {
            return res.status(403).json({ success: false, message: 'Invalid setup key.' });
        }

        const cleanName = typeof name === 'string' ? name.trim() : '';
        const cleanEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        const cleanPassword = typeof password === 'string' ? password : '';

        if (!cleanName || cleanName.length > 100) {
            return res.status(400).json({ success: false, message: 'Enter your name (max 100 characters).' });
        }
        if (!cleanEmail || !EMAIL_RE.test(cleanEmail)) {
            return res.status(400).json({ success: false, message: 'Enter a valid email address.' });
        }
        if (cleanPassword.length < 10) {
            return res.status(400).json({ success: false, message: 'Password must be at least 10 characters.' });
        }

        const user = await User.create({
            name: cleanName,
            email: cleanEmail,
            password: cleanPassword,
            role: 'admin',
            lastLoginAt: new Date(),
        });

        sendTokenCookie(req, res, user);

        return res.status(201).json({
            success: true,
            message: 'Founder admin account created and signed in.',
            user: safeUser(user),
        });
    } catch (err) {
        if (err.code === 11000) {
            return res.status(409).json({ success: false, message: 'An account with this email already exists.' });
        }
        console.error('Admin bootstrap error:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to complete setup right now.' });
    }
};

// POST /api/auth/signin
export const signin = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email?.trim() || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required.' });
        }

        const user = await User.findOne({ email: email.toLowerCase().trim() })
            .select('+password +failedLoginAttempts +lockUntil');

        const invalid = () =>
            res.status(401).json({ success: false, message: 'Invalid email or password.' });

        if (!user) return invalid();

        if (user.lockUntil && user.lockUntil.getTime() > Date.now()) {
            const minsLeft = Math.max(1, Math.ceil((user.lockUntil.getTime() - Date.now()) / 60000));
            return res.status(429).json({
                success: false,
                message: `Account temporarily locked after failed attempts. Try again in ${minsLeft} minute${minsLeft === 1 ? '' : 's'}.`,
            });
        }

        const isMatch = await user.comparePassword(password);
        if (!isMatch) {
            const nextAttempts = (user.failedLoginAttempts || 0) + 1;
            const update = { failedLoginAttempts: nextAttempts };
            if (nextAttempts >= MAX_FAILED_LOGINS) {
                update.lockUntil = new Date(Date.now() + LOCK_DURATION_MS);
            }
            await User.updateOne({ _id: user._id }, { $set: update });
            return invalid();
        }

        await User.updateOne(
            { _id: user._id },
            { $set: { failedLoginAttempts: 0, lockUntil: null, lastLoginAt: new Date() } }
        );
        user.lastLoginAt = new Date();

        sendTokenCookie(req, res, user);

        return res.json({
            success: true,
            message: 'Signed in successfully.',
            user: safeUser(user),
        });
    } catch (err) {
        console.error('Signin error:', err.message);
        return res.status(500).json({ success: false, message: 'Server error. Please try again.' });
    }
};

// POST /api/auth/signout
export const signout = (req, res) => {
    res.clearCookie('token', getCookieOptions(req));
    return res.json({ success: true, message: 'Signed out successfully.' });
};

// POST /api/auth/signout-all (Protected: revokes all active JWT sessions globally)
export const signoutAll = async (req, res) => {
    try {
        await User.updateOne({ _id: req.user._id }, { $inc: { tokenVersion: 1 } });
        res.clearCookie('token', getCookieOptions(req));
        return res.json({ success: true, message: 'All active sessions have been signed out.' });
    } catch (err) {
        console.error('Signout all error:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to revoke sessions.' });
    }
};

// POST /api/auth/change-password (Protected + Re-Auth Guard + Global Session Invalidation)
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body || {};

        if (!currentPassword || !newPassword) {
            return res.status(400).json({
                success: false,
                message: 'Current password and new password are required.',
            });
        }

        if (typeof newPassword !== 'string' || newPassword.length < 10) {
            return res.status(400).json({
                success: false,
                message: 'New password must be at least 10 characters long.',
            });
        }

        if (currentPassword === newPassword) {
            return res.status(400).json({
                success: false,
                message: 'New password must be different from your current password.',
            });
        }

        const user = await User.findById(req.user._id).select('+password');
        if (!user) {
            return res.status(404).json({ success: false, message: 'Account not found.' });
        }

        const isMatch = await user.comparePassword(currentPassword);
        if (!isMatch) {
            return res.status(401).json({ success: false, message: 'Current password is incorrect.' });
        }

        user.password = newPassword;
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        await user.save();

        // Issue fresh cookie for current session while invalidating all prior cookies
        sendTokenCookie(req, res, user);

        return res.json({
            success: true,
            message: 'Password updated and other sessions invalidated.',
            user: safeUser(user),
        });
    } catch (err) {
        console.error('Change password error:', err.message);
        return res.status(500).json({ success: false, message: 'Unable to update password right now.' });
    }
};

// GET /api/auth/me
export const getMe = (req, res) => {
    return res.json({ success: true, user: safeUser(req.user) });
};
