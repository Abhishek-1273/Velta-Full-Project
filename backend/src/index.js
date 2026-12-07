import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.routes.js';
import contactRouter from './routes/contact.routes.js';
import careersRouter from './routes/careers.routes.js';
import adminRouter from './routes/admin.routes.js';

// Validate Environment Variables on Startup
const FATAL_ENV = ['MONGO_URI', 'JWT_SECRET'];
const missingFatal = FATAL_ENV.filter(k => !process.env[k]);
if (missingFatal.length) {
    console.error(`[FATAL] Missing required env vars: ${missingFatal.join(', ')}`);
    process.exit(1);
}

// Non-fatal warnings for third-party integrations
const optionalServices = [
    { key: 'RESEND_API_KEY', msg: 'Resend API key missing. Email notifications will be disabled.' },
    { key: 'NOTIFY_EMAIL', msg: 'NOTIFY_EMAIL missing. Contact notifications will not be delivered.' },
];
optionalServices.forEach(({ key, msg }) => {
    if (!process.env[key]) {
        console.warn(`[WARN] ${msg}`);
    }
});

const app = express();

app.set('trust proxy', 1);
app.disable('x-powered-by');

// Native Security Headers Middleware
app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-XSS-Protection', '0');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    if (process.env.NODE_ENV === 'production') {
        res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
    }
    next();
});

// Connect Database before accepting traffic
await connectDB();

// CORS Configuration - restrict to official production domains, configured CLIENT_URL, and localhost
const configuredOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map(o => o.trim().replace(/\/$/, ''))
    .filter(Boolean);

const isOriginAllowed = (origin) => {
    if (!origin) return true; // Server-to-server, health checks, or curl
    const clean = origin.replace(/\/$/, '');
    if (configuredOrigins.includes(clean)) return true;
    if (clean === 'https://veltalabs.net' || clean === 'https://www.veltalabs.net') return true;
    if (clean === 'https://veltaai.vercel.app') return true;
    if (/^https?:\/\/localhost(:\d+)?$/.test(clean)) return true;
    if (/^https?:\/\/127\.0\.0\.1(:\d+)?$/.test(clean)) return true;
    return false;
};

app.use(cors({
    origin: (origin, cb) => {
        if (isOriginAllowed(origin)) {
            return cb(null, true);
        }
        return cb(null, false);
    },
    credentials: true,
}));

// Body & Cookie Parsing (Careers uses its own scoped 8MB JSON limit for 5MB resumes)
const defaultJsonParser = express.json({ limit: '1mb' });
app.use((req, res, next) => {
    if (req.path.startsWith('/api/careers')) return next();
    return defaultJsonParser(req, res, next);
});
app.use(cookieParser());

// Rate Limiters
// Sign-in Rate Limiter (20 attempts per 15 min)
const authAttempts = new Map();
const AUTH_WINDOW = 15 * 60 * 1000;
const AUTH_LIMIT = 20;

app.use(['/api/auth/signin', '/api/auth/bootstrap'], (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();
    const rec = authAttempts.get(ip);

    if (rec && now < rec.resetAt) {
        if (rec.count >= AUTH_LIMIT) {
            const wait = Math.ceil((rec.resetAt - now) / 60000);
            return res.status(429).json({
                success: false,
                message: `Too many sign-in attempts. Please try again in ${wait} minute${wait !== 1 ? 's' : ''}.`,
            });
        }
        rec.count++;
    } else {
        authAttempts.set(ip, { count: 1, resetAt: now + AUTH_WINDOW });
    }

    next();
});

// Shared IP Rate Limiter Factory (5 submissions per 15 min per IP)
const RATE_WINDOW_MS = 15 * 60 * 1000;
const contactLimits = new Map();
const careerLimits = new Map();

const createPostRateLimiter = (store, limit, label) => (req, res, next) => {
    if (req.method !== 'POST') return next();
    const ip = req.ip;
    const now = Date.now();
    const rec = store.get(ip);

    if (rec && now < rec.resetAt) {
        if (rec.count >= limit) {
            const wait = Math.ceil((rec.resetAt - now) / 60000);
            return res.status(429).json({
                success: false,
                message: `Too many ${label}. Please wait ${wait} minute${wait !== 1 ? 's' : ''} before trying again.`,
            });
        }
        rec.count++;
    } else {
        store.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    }

    next();
};

app.use('/api/contact', createPostRateLimiter(contactLimits, 5, 'submissions'));
app.use('/api/careers', createPostRateLimiter(careerLimits, 5, 'applications'));

// Periodic Rate Limiter Memory Cleanup (Prevents unbounded memory leak)
const pruneExpiredRateLimits = (map) => {
    const now = Date.now();
    for (const [key, record] of map.entries()) {
        if (record.resetAt <= now) {
            map.delete(key);
        }
    }
};

const cleanupInterval = setInterval(() => {
    pruneExpiredRateLimits(authAttempts);
    pruneExpiredRateLimits(contactLimits);
    pruneExpiredRateLimits(careerLimits);
}, 10 * 60 * 1000);

if (cleanupInterval.unref) {
    cleanupInterval.unref();
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/contact', contactRouter);
app.use('/api/careers', careersRouter);
app.use('/api/admin', adminRouter);

// Health Check
app.get('/', (_req, res) => {
    res.json({ status: 'OK', message: 'VeltaZ API running', env: process.env.NODE_ENV });
});

// 404 Handler
app.use('/api', (_req, res) => {
    res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

// Global Error Handler
app.use((err, req, res, _next) => {
    console.error('Unhandled error:', err.stack);

    const message = process.env.NODE_ENV === 'production'
        ? 'Internal server error.'
        : (err.message || 'Internal server error.');

    res.status(err.status || 500).json({ success: false, message });
});

// Start Server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT} [${process.env.NODE_ENV || 'development'}]`);
});

// Graceful Shutdown
const handleShutdown = async (signal) => {
    console.log(`\n[SHUTDOWN] ${signal} signal received. Closing HTTP server...`);
    server.close(async () => {
        console.log('[SHUTDOWN] HTTP server closed.');
        try {
            const mongoose = (await import('mongoose')).default;
            await mongoose.disconnect();
            console.log('[SHUTDOWN] Database connection closed.');
        } catch (err) {
            console.error('[SHUTDOWN] Error closing database connection:', err.message);
        }
        process.exit(0);
    });

    setTimeout(() => {
        console.error('[SHUTDOWN] Forceful shutdown initiated after timeout.');
        process.exit(1);
    }, 10000).unref();
};

process.on('SIGTERM', () => handleShutdown('SIGTERM'));
process.on('SIGINT', () => handleShutdown('SIGINT'));
