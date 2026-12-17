import 'dotenv/config';
import crypto from 'node:crypto';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, {
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import {
  cert,
  getApps,
  initializeApp,
  type ServiceAccount,
} from 'firebase-admin/app';
import { getAuth, type Auth, type UserRecord } from 'firebase-admin/auth';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

const FIREBASE_PROJECT_ID =
  process.env.VITE_FIREBASE_PROJECT_ID ||
  process.env.FIREBASE_PROJECT_ID ||
  'gudangbulog';
const FIREBASE_SERVICE_ACCOUNT_PATH =
  process.env.FIREBASE_SERVICE_ACCOUNT || 'secret/serviceAccountKey.json';
const FIREBASE_DATABASE_ID =
  process.env.VITE_FIREBASE_DATABASE_ID || '(default)';
const ADMIN_APP_NAME = 'gbb-admin';
const ACCOUNT_ROLE = 'kagud';
const ACCOUNT_WAREHOUSE =
  process.env.GBB_WAREHOUSE_NAME?.trim() || 'Gudang Konawe';
const ACCOUNT_PASSWORD_MIN_LENGTH = 8;
const ADMIN_EMAIL_ALLOWLIST = (
  process.env.GBB_ADMIN_EMAILS || 'kagud@bulog.co.id'
)
  .split(',')
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface ServiceAccountJson extends ServiceAccount {
  project_id?: string;
}

interface AdminServices {
  auth: Auth;
  db: Firestore;
}

interface ManagedAccountResponse {
  uid: string;
  name: string;
  email: string;
  role: 'kagud' | 'admin';
  warehouse: string;
  disabled: boolean;
  createdAt: string | null;
  lastSignInAt: string | null;
  isCurrentUser: boolean;
}

type AccountValidationResult =
  | { ok: true; value: { name: string; email: string; password: string } }
  | { ok: false; error: string };

function normalizeSecret(value: string | undefined): string {
  if (!value) {
    return '';
  }
  const trimmed = value.trim();
  if (!trimmed || trimmed.startsWith('MY_')) {
    return '';
  }
  return trimmed;
}

function getCloudinaryServerConfig() {
  const cloudName = normalizeSecret(
    process.env.CLOUDINARY_CLOUD_NAME || process.env.VITE_CLOUDINARY_CLOUD_NAME,
  );
  const apiKey = normalizeSecret(process.env.CLOUDINARY_API_KEY);
  const apiSecret = normalizeSecret(process.env.CLOUDINARY_API_SECRET);
  const defaultFolder =
    normalizeSecret(process.env.CLOUDINARY_FOLDER) ||
    normalizeSecret(process.env.VITE_CLOUDINARY_FOLDER) ||
    'gbb/reports';

  return {
    cloudName,
    apiKey,
    apiSecret,
    defaultFolder,
    isSignedConfigured: Boolean(cloudName && apiKey && apiSecret),
  };
}

let adminServices: AdminServices | null | undefined;

/**
 * Inisialisasi Firebase Admin SDK secara lazy menggunakan service account
 * di server. Kredensial tidak pernah dikirim ke browser.
 */
function getAdminServices(): AdminServices | null {
  if (adminServices !== undefined) {
    return adminServices;
  }

  try {
    const absolutePath = path.resolve(__dirname, FIREBASE_SERVICE_ACCOUNT_PATH);
    const raw = readFileSync(absolutePath, 'utf8');
    const serviceAccount = JSON.parse(raw) as ServiceAccountJson;

    const existingApp = getApps().find((app) => app.name === ADMIN_APP_NAME);
    const app =
      existingApp ??
      initializeApp(
        {
          credential: cert(serviceAccount),
          projectId: serviceAccount.project_id || FIREBASE_PROJECT_ID,
        },
        ADMIN_APP_NAME,
      );

    const databaseId = FIREBASE_DATABASE_ID.trim();
    adminServices = {
      auth: getAuth(app),
      db:
        databaseId && databaseId !== '(default)'
          ? getFirestore(app, databaseId)
          : getFirestore(app),
    };
  } catch (error) {
    console.warn(
      '[accounts] Firebase Admin belum siap:',
      error instanceof Error ? error.message : error,
    );
    adminServices = null;
  }

  return adminServices;
}

function toIsoString(value: string | undefined): string | null {
  if (!value) {
    return null;
  }
  const timestamp = Date.parse(value);
  return Number.isNaN(timestamp) ? null : new Date(timestamp).toISOString();
}

function buildAccountResponse(
  record: UserRecord,
  profile: Record<string, unknown> | undefined,
  currentUid: string,
): ManagedAccountResponse {
  const profileName =
    typeof profile?.name === 'string' ? profile.name.trim() : '';
  const displayName = profileName || record.displayName?.trim() || '';
  const name = displayName || record.email?.split('@')[0] || 'Tanpa Nama';
  const role: 'kagud' | 'admin' = profile?.role === 'admin' ? 'admin' : 'kagud';
  const warehouse =
    typeof profile?.warehouse === 'string' && profile.warehouse.trim()
      ? profile.warehouse.trim()
      : ACCOUNT_WAREHOUSE;

  return {
    uid: record.uid,
    name,
    email: record.email ?? '',
    role,
    warehouse,
    disabled: record.disabled,
    createdAt: toIsoString(record.metadata.creationTime),
    lastSignInAt: toIsoString(record.metadata.lastSignInTime),
    isCurrentUser: record.uid === currentUid,
  };
}

function validateAccountInput(
  body: unknown,
  requirePassword: boolean,
): AccountValidationResult {
  const payload =
    typeof body === 'object' && body !== null
      ? (body as Record<string, unknown>)
      : {};
  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email =
    typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (name.length < 2 || name.length > 100) {
    return {
      ok: false,
      error: 'Nama lengkap harus terdiri dari 2-100 karakter.',
    };
  }

  if (!EMAIL_PATTERN.test(email) || email.length > 160) {
    return { ok: false, error: 'Format alamat email tidak valid.' };
  }

  if (requirePassword && !password) {
    return {
      ok: false,
      error: 'Kata sandi wajib diisi untuk akun baru.',
    };
  }

  if (
    password &&
    (password.length < ACCOUNT_PASSWORD_MIN_LENGTH || password.length > 128)
  ) {
    return {
      ok: false,
      error: `Kata sandi harus ${ACCOUNT_PASSWORD_MIN_LENGTH}-128 karakter.`,
    };
  }

  return { ok: true, value: { name, email, password } };
}

function mapAccountError(error: unknown): {
  status: number;
  message: string;
} {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code)
      : '';

  switch (code) {
    case 'auth/email-already-exists':
      return {
        status: 409,
        message: 'Email tersebut sudah digunakan oleh akun lain.',
      };
    case 'auth/invalid-email':
      return { status: 400, message: 'Format alamat email tidak valid.' };
    case 'auth/user-not-found':
      return { status: 404, message: 'Akun tidak ditemukan.' };
    case 'auth/invalid-password':
    case 'auth/password-does-not-meet-requirements':
      return {
        status: 400,
        message: 'Kata sandi tidak memenuhi persyaratan keamanan Firebase.',
      };
    case 'auth/invalid-display-name':
      return { status: 400, message: 'Nama lengkap tidak valid.' };
    case 'auth/insufficient-permission':
      return {
        status: 503,
        message:
          'Service account tidak memiliki izin Firebase Authentication. Periksa konfigurasi server.',
      };
    case 'auth/project-not-found':
      return {
        status: 503,
        message:
          'Project Firebase tidak ditemukan. Periksa service account di server.',
      };
    default:
      console.error('[accounts] Operasi akun gagal:', error);
      return {
        status: 500,
        message: 'Operasi akun gagal diproses. Coba lagi beberapa saat.',
      };
  }
}

function isUserNotFoundError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    (error as { code?: unknown }).code === 'auth/user-not-found'
  );
}

/**
 * Middleware API kelola akun: memverifikasi ID token Firebase dan memastikan
 * pemanggil adalah Kagud (email allowlist atau terdaftar di koleksi `admins`).
 */
async function requireAdminSession(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const services = getAdminServices();
  if (!services) {
    res.status(503).json({
      error:
        'Layanan Firebase Admin belum siap di server. Pastikan file service account tersedia (secret/serviceAccountKey.json).',
    });
    return;
  }

  const authorization = req.headers.authorization;
  const token =
    authorization && authorization.startsWith('Bearer ')
      ? authorization.slice(7).trim()
      : '';

  if (!token) {
    res.status(401).json({ error: 'Token login tidak ditemukan.' });
    return;
  }

  try {
    const decoded = await services.auth.verifyIdToken(token);
    const email = (decoded.email ?? '').toLowerCase();
    const isAllowlisted = ADMIN_EMAIL_ALLOWLIST.includes(email);
    const isRegistered =
      isAllowlisted ||
      (await services.db.collection('admins').doc(decoded.uid).get()).exists;

    if (!isRegistered) {
      res.status(403).json({
        error: 'Akun ini tidak memiliki hak untuk mengelola akun pengguna.',
      });
      return;
    }

    res.locals.adminUid = decoded.uid;
    next();
  } catch (error) {
    console.error(
      '[accounts] Verifikasi token gagal:',
      error instanceof Error ? error.message : error,
    );
    res.status(401).json({
      error:
        'Sesi login tidak valid atau sudah berakhir. Silakan masuk kembali.',
    });
  }
}

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const cloudinary = getCloudinaryServerConfig();
    res.json({
      ok: true,
      service: 'gbb-backend',
      cloudinarySignedConfigured: cloudinary.isSignedConfigured,
      accountManagementConfigured: Boolean(getAdminServices()),
    });
  });

  app.post('/api/cloudinary/signature', (req: Request, res: Response) => {
    const config = getCloudinaryServerConfig();
    if (!config.isSignedConfigured) {
      res.json({ configured: false });
      return;
    }

    const requestedFolder =
      typeof req.body?.folder === 'string' && req.body.folder.trim()
        ? req.body.folder.trim().replace(/[^a-zA-Z0-9/_-]/g, '')
        : config.defaultFolder;

    const timestamp = Math.floor(Date.now() / 1000);
    const paramsToSign = `folder=${requestedFolder}&timestamp=${timestamp}${config.apiSecret}`;
    const signature = crypto
      .createHash('sha1')
      .update(paramsToSign)
      .digest('hex');

    res.json({
      configured: true,
      signature,
      timestamp,
      apiKey: config.apiKey,
      cloudName: config.cloudName,
      folder: requestedFolder,
    });
  });

  // ==========================================================================
  // Kelola Akun (Firebase Authentication + Firestore `admins`)
  // ==========================================================================

  app.get(
    '/api/accounts',
    requireAdminSession,
    async (_req: Request, res: Response) => {
      const services = getAdminServices();
      if (!services) {
        res.status(503).json({
          error: 'Layanan Firebase Admin belum siap di server.',
        });
        return;
      }

      try {
        const profilesSnapshot = await services.db.collection('admins').get();
        const profiles = new Map<string, Record<string, unknown>>();
        profilesSnapshot.forEach((docSnapshot) => {
          profiles.set(docSnapshot.id, docSnapshot.data());
        });

        const records: UserRecord[] = [];
        let pageToken: string | undefined;
        do {
          const page = await services.auth.listUsers(1000, pageToken);
          records.push(...page.users);
          pageToken = page.pageToken;
        } while (pageToken);

        const allowlisted = new Set(ADMIN_EMAIL_ALLOWLIST);
        const currentUid = String(res.locals.adminUid ?? '');
        const accounts = records
          .filter(
            (record) =>
              profiles.has(record.uid) ||
              allowlisted.has((record.email ?? '').toLowerCase()),
          )
          .map((record) =>
            buildAccountResponse(record, profiles.get(record.uid), currentUid),
          )
          .sort((a, b) => a.name.localeCompare(b.name, 'id'));

        res.json({ accounts });
      } catch (error) {
        console.error('[accounts] Gagal memuat daftar akun:', error);
        res.status(500).json({
          error: 'Gagal memuat daftar akun dari Firebase.',
        });
      }
    },
  );

  app.post(
    '/api/accounts',
    requireAdminSession,
    async (req: Request, res: Response) => {
      const services = getAdminServices();
      if (!services) {
        res.status(503).json({
          error: 'Layanan Firebase Admin belum siap di server.',
        });
        return;
      }

      const validation = validateAccountInput(req.body, true);
      if (!validation.ok) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const { name, email, password } = validation.value;
      let createdUid: string | null = null;

      try {
        const user = await services.auth.createUser({
          email,
          password,
          displayName: name,
          emailVerified: false,
        });
        createdUid = user.uid;

        const now = new Date().toISOString();
        const profile = {
          uid: user.uid,
          name,
          email,
          role: ACCOUNT_ROLE,
          warehouse: ACCOUNT_WAREHOUSE,
          createdAt: now,
          updatedAt: now,
          createdBy: String(res.locals.adminUid ?? ''),
        };

        await services.db.collection('admins').doc(user.uid).set(profile);

        res.status(201).json({
          account: buildAccountResponse(
            user,
            profile,
            String(res.locals.adminUid ?? ''),
          ),
        });
      } catch (error) {
        if (createdUid) {
          // Rollback agar tidak ada akun Auth tanpa profil admin.
          try {
            await services.auth.deleteUser(createdUid);
          } catch {
            // Abaikan kegagalan rollback; error utama tetap dilaporkan.
          }
        }
        const mapped = mapAccountError(error);
        res.status(mapped.status).json({ error: mapped.message });
      }
    },
  );

  app.patch(
    '/api/accounts/:uid',
    requireAdminSession,
    async (req: Request, res: Response) => {
      const services = getAdminServices();
      if (!services) {
        res.status(503).json({
          error: 'Layanan Firebase Admin belum siap di server.',
        });
        return;
      }

      const uid = req.params.uid;
      const validation = validateAccountInput(req.body, false);
      if (!validation.ok) {
        res.status(400).json({ error: validation.error });
        return;
      }

      const { name, email, password } = validation.value;

      try {
        const updatePayload: {
          displayName: string;
          email: string;
          password?: string;
        } = { displayName: name, email };
        if (password) {
          updatePayload.password = password;
        }

        const updated = await services.auth.updateUser(uid, updatePayload);

        const profileRef = services.db.collection('admins').doc(uid);
        const profileSnapshot = await profileRef.get();
        const currentProfile = profileSnapshot.data() ?? {};
        const now = new Date().toISOString();
        const nextProfile = {
          ...currentProfile,
          uid,
          name,
          email,
          role: currentProfile.role === 'admin' ? 'admin' : ACCOUNT_ROLE,
          warehouse:
            typeof currentProfile.warehouse === 'string' &&
            currentProfile.warehouse.trim()
              ? currentProfile.warehouse
              : ACCOUNT_WAREHOUSE,
          createdAt:
            typeof currentProfile.createdAt === 'string'
              ? currentProfile.createdAt
              : now,
          updatedAt: now,
        };

        await profileRef.set(nextProfile);

        res.json({
          account: buildAccountResponse(
            updated,
            nextProfile,
            String(res.locals.adminUid ?? ''),
          ),
        });
      } catch (error) {
        const mapped = mapAccountError(error);
        res.status(mapped.status).json({ error: mapped.message });
      }
    },
  );

  app.delete(
    '/api/accounts/:uid',
    requireAdminSession,
    async (req: Request, res: Response) => {
      const services = getAdminServices();
      if (!services) {
        res.status(503).json({
          error: 'Layanan Firebase Admin belum siap di server.',
        });
        return;
      }

      const uid = req.params.uid;
      const currentUid = String(res.locals.adminUid ?? '');
      if (uid === currentUid) {
        res.status(400).json({
          error: 'Akun yang sedang digunakan tidak dapat dihapus.',
        });
        return;
      }

      try {
        try {
          await services.auth.deleteUser(uid);
        } catch (error) {
          if (!isUserNotFoundError(error)) {
            throw error;
          }
        }

        await services.db.collection('admins').doc(uid).delete();
        res.json({ deletedUid: uid });
      } catch (error) {
        const mapped = mapAccountError(error);
        res.status(mapped.status).json({ error: mapped.message });
      }
    },
  );

  if (!IS_PRODUCTION) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`GBB server listening on http://0.0.0.0:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start GBB server:', err);
  process.exit(1);
});
