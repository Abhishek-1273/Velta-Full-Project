import express from 'express';
import { protect, requireAdmin } from '../middleware/auth.middleware.js';
import {
    getAdminOverview,
    listAdminJobs,
    createAdminJob,
    updateAdminJob,
    deleteAdminJob,
    restoreDefaultJobs,
    listApplications,
    updateApplication,
    deleteApplication,
    downloadApplicationResume,
    listContacts,
    updateContact,
    deleteContact,
} from '../controllers/admin.controller.js';

const router = express.Router();

// Zero-Trust Admin Gate: every route requires verified JWT + admin role
router.use(protect, requireAdmin);

router.get('/overview', getAdminOverview);

// Jobs & Roles Manager
router.get('/jobs', listAdminJobs);
router.post('/jobs', createAdminJob);
router.post('/jobs/seed-defaults', restoreDefaultJobs);
router.patch('/jobs/:id', updateAdminJob);
router.delete('/jobs/:id', deleteAdminJob);

// Career Applications Triage
router.get('/applications', listApplications);
router.patch('/applications/:id', updateApplication);
router.delete('/applications/:id', deleteApplication);
router.get('/applications/:id/resume', downloadApplicationResume);

// Contact Leads Inbox
router.get('/contacts', listContacts);
router.patch('/contacts/:id', updateContact);
router.delete('/contacts/:id', deleteContact);

export default router;
