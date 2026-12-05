import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();

describe('UDDIPTO 27 Spark Plan Configuration & Security Verification', () => {
  it('connects strictly to gen-lang-client-0463967877 and named Firestore database without Cloud Functions', () => {
    const appletConfig = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'firebase-applet-config.json'), 'utf8')
    ) as { projectId: string; firestoreDatabaseId: string };
    const firebaseRc = JSON.parse(
      fs.readFileSync(path.join(ROOT, '.firebaserc'), 'utf8')
    ) as { projects: { default: string } };
    const firebaseJson = JSON.parse(
      fs.readFileSync(path.join(ROOT, 'firebase.json'), 'utf8')
    ) as {
      firestore: { database: string; rules: string; indexes: string };
      hosting: { public: string };
      functions?: unknown;
    };

    expect(appletConfig.projectId).toBe('gen-lang-client-0463967877');
    expect(appletConfig.firestoreDatabaseId).toBe('ai-studio-ca108a34-b2a6-47e5-b093-256517e97bc6');
    expect(firebaseRc.projects.default).toBe('gen-lang-client-0463967877');
    expect(firebaseJson.firestore.database).toBe('ai-studio-ca108a34-b2a6-47e5-b093-256517e97bc6');
    expect(firebaseJson.hosting.public).toBe('dist');
    expect(firebaseJson.functions).toBeUndefined();
    expect(fs.existsSync(path.join(ROOT, 'functions'))).toBe(false);
  });

  it('contains zero client imports of firebase/functions', () => {
    const firebaseConfigSrc = fs.readFileSync(path.join(ROOT, 'src', 'firebase', 'config.ts'), 'utf8');
    const adminServiceSrc = fs.readFileSync(path.join(ROOT, 'src', 'services', 'adminService.ts'), 'utf8');
    const authContextSrc = fs.readFileSync(path.join(ROOT, 'src', 'context', 'AuthContext.tsx'), 'utf8');

    expect(firebaseConfigSrc).not.toContain('firebase/functions');
    expect(adminServiceSrc).not.toContain('firebase/functions');
    expect(adminServiceSrc).not.toContain('httpsCallable');
    expect(authContextSrc).not.toContain('bootstrapInitialOwner');
  });

  it('enforces hardened zero-trust rules blocking client admin writes and private phone exposure', () => {
    const rules = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');

    expect(rules).toContain('allow read, write: if false;');
    expect(rules).toContain('match /admins/{adminUid}');
    expect(rules).toContain('allow create, update, delete: if false;');
    expect(rules).not.toContain('systemConfig');
    expect(rules).not.toContain('BOOTSTRAP_OWNER');
    expect(rules).toContain('match /privateOrders/{orderId}');
    expect(rules).toContain('allow get: if isAdmin() && isValidId(orderId);');
    expect(rules).toContain('allow list: if isAdmin();');
    expect(rules).toContain("data.hoodieType == 'NON_ZIPPER' && data.unitPrice == 670");
    expect(rules).toContain("data.hoodieType == 'ZIPPER' && data.unitPrice == 720");
    expect(rules).toContain('data.totalPrice == data.quantity * data.unitPrice');
    expect(rules).toContain('request.auth.token.email_verified == true');
    expect(rules).toContain('mahisarkar871@gmail.com');
    expect(rules).toContain('match /siteAssets/{assetId}');
    expect(rules).toContain('isValidSiteAsset(assetId, incoming())');
  });

  it('includes built production frontend bundle and hoodie assets in dist/', () => {
    expect(fs.existsSync(path.join(ROOT, 'dist', 'index.html'))).toBe(true);
    const imagesDir = path.join(ROOT, 'dist', 'src', 'assets', 'images');
    expect(fs.existsSync(imagesDir)).toBe(true);
    const files = fs.readdirSync(imagesDir);
    expect(files.length).toBeGreaterThanOrEqual(4);
  });
});
