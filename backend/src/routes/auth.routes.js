import express from 'express';
import {
    signin,
    signout,
    signoutAll,
    getMe,
    getSetupStatus,
    bootstrapAdmin,
    changePassword,
} from '../controllers/auth.controller.js';
import { protect, requireAdmin } from '../middleware/auth.middleware.js';

const router = express.Router();

// Public signup is disabled for security (Internal admin access only)
router.post('/signup', (_req, res) => {
    res.status(403).json({ success: false, message: 'Public registrations are disabled.' });
});

router.get('/setup-status', getSetupStatus);
router.post('/bootstrap', bootstrapAdmin);
router.post('/signin', signin);
router.post('/signout', signout);
router.post('/signout-all', protect, signoutAll);
router.post('/change-password', protect, requireAdmin, changePassword);
router.get('/me', protect, getMe);

export default router;
