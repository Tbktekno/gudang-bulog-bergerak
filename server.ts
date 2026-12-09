import 'dotenv/config';
import crypto from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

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

async function createServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const cloudinary = getCloudinaryServerConfig();
    res.json({
      ok: true,
      service: 'gbb-backend',
      cloudinarySignedConfigured: cloudinary.isSignedConfigured,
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
