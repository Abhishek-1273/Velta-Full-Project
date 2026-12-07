import express from 'express';
import { createCareerApplication, listPublicJobs } from '../controllers/careers.controller.js';

const router = express.Router();

router.get('/jobs', listPublicJobs);

// Scoped JSON limit (8 MB) strictly for career applications carrying base64 resumes up to 5 MB
router.post('/', express.json({ limit: '8mb' }), createCareerApplication);

export default router;
