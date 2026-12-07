import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

export const protect = async (req, res, next) => {
    try {
        const token = req.cookies?.token;

        if (!token) {
            return res.status(401).json({ success: false, message: 'Not authenticated. Please sign in.' });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            algorithms: ['HS256'],
        });

        const user = await User.findById(decoded.id);
        if (!user) {
            return res.status(401).json({ success: false, message: 'User no longer exists.' });
        }

        // Enforce global session invalidation when credentials change or sessions are revoked
        if ((decoded.tokenVersion ?? 0) !== (user.tokenVersion ?? 0)) {
            return res.status(401).json({ success: false, message: 'Session expired. Please sign in again.' });
        }

        req.user = user;
        next();
    } catch (_err) {
        return res.status(401).json({ success: false, message: 'Invalid or expired token. Please sign in again.' });
    }
};

export const requireAdmin = (req, res, next) => {
    if (!req.user || req.user.role !== 'admin') {
        return res.status(403).json({
            success: false,
            message: 'Founder / Admin privileges required.',
        });
    }
    return next();
};
