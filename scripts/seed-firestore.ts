/**
 * Seed laporan dummy ke Firebase Firestore (project: gudangbulog).
 *
 * Prasyarat:
 * 1. Firebase Console > Project Settings > Service Accounts >
 *    "Generate new private key" → simpan sebagai `serviceAccountKey.json`
 *    di root project (sudah di-ignore oleh git).
 * 2. Jalankan: `npm run seed:firestore`
 *
 * Script ini menggunakan Admin SDK sehingga melewati Firestore Security Rules
 * dan dapat menulis laporan dengan status hasil verifikasi (approved/rejected/
 * completed) seperti data demo.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { MOCK_REPORTS } from '../src/data/mockReports';

const PROJECT_ID = process.env.FIREBASE_PROJECT_ID || 'gudangbulog';
const SERVICE_ACCOUNT_PATH =
  process.env.FIREBASE_SERVICE_ACCOUNT || 'secret/serviceAccountKey.json';

interface ServiceAccountJson {
  project_id?: string;
  client_email?: string;
  private_key?: string;
}

function loadServiceAccount(): ServiceAccountJson {
  const absolutePath = resolve(process.cwd(), SERVICE_ACCOUNT_PATH);
  let raw: string;
  try {
    raw = readFileSync(absolutePath, 'utf8');
  } catch {
    console.error(
      `\n❌ File service account tidak ditemukan: ${absolutePath}\n` +
        '   Unduh dari Firebase Console > Project Settings > Service Accounts\n' +
        '   lalu simpan sebagai secret/serviceAccountKey.json di root project.\n',
    );
    process.exit(1);
  }

  try {
    return JSON.parse(raw) as ServiceAccountJson;
  } catch {
    console.error(`\n❌ File ${absolutePath} bukan JSON yang valid.\n`);
    process.exit(1);
  }
}

async function seed(): Promise<void> {
  const serviceAccount = loadServiceAccount();

  if (!getApps().length) {
    initializeApp({
      credential: cert(serviceAccount as Parameters<typeof cert>[0]),
      projectId: PROJECT_ID,
    });
  }

  const db = getFirestore();
  const collection = db.collection('reports');

  // Hapus properti undefined agar diterima Firestore Admin SDK.
  const sanitizedReports = MOCK_REPORTS.map(
    (report) => JSON.parse(JSON.stringify(report)) as Record<string, unknown>,
  );

  let batch = db.batch();
  let pendingWrites = 0;
  let written = 0;

  for (const report of sanitizedReports) {
    const reportId = String(report.id);
    batch.set(collection.doc(reportId), report, { merge: true });
    pendingWrites += 1;
    written += 1;

    if (pendingWrites === 400) {
      await batch.commit();
      batch = db.batch();
      pendingWrites = 0;
    }
  }

  if (pendingWrites > 0) {
    await batch.commit();
  }

  console.log(
    `\n✅ Berhasil menulis ${written} laporan dummy ke Firestore ` +
      `(project: ${PROJECT_ID}, collection: reports).\n`,
  );
}

seed().catch((error: unknown) => {
  console.error(
    '\n❌ Gagal seeding Firestore:',
    error instanceof Error ? error.message : error,
    '\n',
  );
  process.exit(1);
});
