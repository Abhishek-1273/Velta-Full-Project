import { CareerJob } from '../models/CareerJob.model.js';
import { SystemMeta } from '../models/SystemMeta.model.js';
import { DEFAULT_DEPARTMENTS, DEFAULT_ROLES } from '../data/defaultCareers.js';

const DEFAULT_CUSTOM_DEPT_IMG = DEFAULT_DEPARTMENTS[6]?.previewImg || 'https://res.cloudinary.com/dqc1awrnc/image/upload/f_auto,q_auto/v1796585697/ui-ux_jjmfc8.png';
const SEED_FLAG_KEY = 'careers_seeded_v1';
const DEPT_IMGS_SYNC_KEY = 'careers_dept_imgs_v5';

export const slugifyText = (text = '') =>
    String(text)
        .toLowerCase()
        .trim()
        .replace(/&/g, ' and ')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 100) || 'role';

let inFlightSeedPromise = null;
let hasSyncedCatalog = false;

export const ensureDefaultJobsSeeded = async () => {
    if (hasSyncedCatalog) return { seeded: false };
    if (inFlightSeedPromise) return inFlightSeedPromise;

    inFlightSeedPromise = (async () => {
        const existingFlag = await SystemMeta.findOne({ key: SEED_FLAG_KEY }).lean();
        let seeded = false;

        if (!existingFlag) {
            const count = await CareerJob.estimatedDocumentCount();
            if (count === 0) {
                try {
                    await CareerJob.insertMany(DEFAULT_ROLES, { ordered: false });
                    seeded = true;
                } catch (err) {
                    // Ignore duplicate-key collisions if another process seeded concurrently
                    if (err?.code !== 11000 && !err?.writeErrors?.length) {
                        throw err;
                    }
                }
            }

            await SystemMeta.updateOne(
                { key: SEED_FLAG_KEY },
                { $set: { key: SEED_FLAG_KEY, value: true } },
                { upsert: true }
            );
        }

        const deptImgSyncFlag = await SystemMeta.findOne({ key: DEPT_IMGS_SYNC_KEY }).lean();
        if (!deptImgSyncFlag) {
            await Promise.all(
                DEFAULT_DEPARTMENTS.map((dept) => {
                    const deptSlugs = DEFAULT_ROLES
                        .filter((r) => r.deptId === dept.id)
                        .map((r) => r.slug);
                    return CareerJob.updateMany(
                        { slug: { $in: deptSlugs } },
                        { $set: { previewImg: dept.previewImg } }
                    );
                })
            );
            await SystemMeta.updateOne(
                { key: DEPT_IMGS_SYNC_KEY },
                { $set: { key: DEPT_IMGS_SYNC_KEY, value: true } },
                { upsert: true }
            );
        }

        hasSyncedCatalog = true;
        return { seeded };
    })();

    try {
        return await inFlightSeedPromise;
    } finally {
        inFlightSeedPromise = null;
    }
};

const parseSalaryAmountsInK = (text = '') => {
    const matches = [];
    const re = /(\d+(?:\.\d+)?)\s*(k|l|lac|lakh)?/gi;
    const cleaned = String(text).replace(/,/g, '');
    let m;
    while ((m = re.exec(cleaned)) !== null) {
        const num = Number(m[1]);
        const unit = (m[2] || '').toLowerCase();
        if (!Number.isFinite(num) || num <= 0) continue;
        if (unit === 'l' || unit === 'lac' || unit === 'lakh') {
            matches.push(num * 100);
        } else if (unit === 'k') {
            matches.push(num);
        } else if (num >= 1000) {
            matches.push(num / 1000);
        }
    }
    return matches;
};

const formatKValue = (k) => {
    const rounded = Math.round(k * 10) / 10;
    return Number.isInteger(rounded) ? `${rounded}k` : `${rounded}k`;
};

const computeDepartmentCompensation = (deptJobs = [], fallback = '') => {
    if (!deptJobs.length) return fallback;
    if (deptJobs.length === 1) return deptJobs[0].compensation || fallback;

    const allNumbers = deptJobs.flatMap((j) => parseSalaryAmountsInK(j.compensation));
    if (!allNumbers.length) return deptJobs[0].compensation || fallback;

    const min = Math.min(...allNumbers);
    const max = Math.max(...allNumbers);
    const hasIncentives = deptJobs.some((j) => /incentive/i.test(j.compensation || ''));
    const hasCurrencySymbol = deptJobs.some((j) => /₹/.test(j.compensation || ''));
    const prefix = hasCurrencySymbol ? '₹' : '';
    const range = min === max
        ? `${prefix}${formatKValue(min)} / mo`
        : `${prefix}${formatKValue(min)} – ${prefix}${formatKValue(max)} / mo`;

    return hasIncentives ? `${range} + Incentives` : range;
};

const computeDepartmentWorkMode = (deptJobs = [], fallback = 'Remote') => {
    const modes = [...new Set(deptJobs.map((j) => j.workMode).filter(Boolean))];
    if (!modes.length) return fallback;
    return modes.join(' / ');
};

export const buildDepartmentsCatalog = (jobs = []) => {
    const defaultByCategory = new Map(DEFAULT_DEPARTMENTS.map((d) => [d.category, d]));
    const jobsByCategory = new Map();

    for (const job of jobs) {
        if (!job?.category) continue;
        if (!jobsByCategory.has(job.category)) {
            jobsByCategory.set(job.category, []);
        }
        jobsByCategory.get(job.category).push(job);
    }

    const orderedCategories = [
        ...DEFAULT_DEPARTMENTS.map((d) => d.category),
        ...Array.from(jobsByCategory.keys()).filter((c) => !defaultByCategory.has(c)),
    ];

    const result = [];
    for (const category of orderedCategories) {
        const deptJobs = jobsByCategory.get(category) || [];
        if (!deptJobs.length) continue;

        const base = defaultByCategory.get(category);
        result.push({
            id: base?.id || deptJobs[0].deptId || slugifyText(category),
            label: base?.label || category,
            category,
            workMode: computeDepartmentWorkMode(deptJobs, base?.workMode || 'Remote'),
            compensation: computeDepartmentCompensation(deptJobs, base?.compensation || ''),
            previewImg: base?.previewImg || deptJobs[0].previewImg || DEFAULT_CUSTOM_DEPT_IMG,
            activeCount: deptJobs.length,
        });
    }

    return result;
};
