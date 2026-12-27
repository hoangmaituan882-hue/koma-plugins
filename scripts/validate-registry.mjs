import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const ID_RE = /^[a-z0-9][a-z0-9_-]{0,63}$/;
const REPO_RE = /^[A-Za-z0-9._-]+\/[A-Za-z0-9._-]+$/;
const SHA256_RE = /^[0-9a-f]{64}$/;
const ALLOWED_DOWNLOAD_HOSTS = new Set([
  'github.com',
  'objects.githubusercontent.com',
  'release-assets.githubusercontent.com',
  'github-releases.githubusercontent.com',
]);
const ALLOWED_ASSET_HOSTS = new Set([
  'cdn.jsdelivr.net',
  'raw.githubusercontent.com',
  'github.com',
  'user-images.githubusercontent.com',
]);

function fail(msg) {
  console.error(`ERROR: ${msg}`);
  process.exit(1);
}

function isSafeFilename(name) {
  return (
    typeof name === 'string' &&
    name.trim().length > 0 &&
    name.length <= 160 &&
    !name.includes('/') &&
    !name.includes('\\') &&
    name !== '.' &&
    name !== '..'
  );
}

function checkHttpsHost(raw, allowSet, label) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    fail(`${label}: invalid URL "${raw}"`);
  }
  if (u.protocol !== 'https:') fail(`${label}: must use https://`);
  if (!allowSet.has(u.hostname.toLowerCase())) {
    fail(`${label}: host "${u.hostname}" is not allowlisted`);
  }
}

const filePath = resolve(import.meta.dirname, '..', 'registry.json');
const doc = JSON.parse(readFileSync(filePath, 'utf8'));

if (doc.schemaVersion !== 2) fail('schemaVersion must be 2');
if (!Array.isArray(doc.plugins) || doc.plugins.length === 0) {
  fail('plugins must be a non-empty array');
}

const seen = new Set();
for (const p of doc.plugins) {
  if (!ID_RE.test(p.id ?? '')) fail(`invalid plugin id: "${p.id}"`);
  if (seen.has(p.id)) fail(`duplicate plugin id: "${p.id}"`);
  seen.add(p.id);

  if (!p.name || typeof p.name !== 'string') fail(`${p.id}: missing name`);
  if (!REPO_RE.test(p.repo ?? '')) fail(`${p.id}: invalid repo "${p.repo}"`);
  if (!isSafeFilename(p.exeName)) fail(`${p.id}: invalid exeName "${p.exeName}"`);
  if (p.assetName && !isSafeFilename(p.assetName)) {
    fail(`${p.id}: invalid assetName "${p.assetName}"`);
  }
  if (p.downloadUrl) checkHttpsHost(p.downloadUrl, ALLOWED_DOWNLOAD_HOSTS, `${p.id}.downloadUrl`);
  if (p.iconUrl) checkHttpsHost(p.iconUrl, ALLOWED_ASSET_HOSTS, `${p.id}.iconUrl`);
  if (p.previewImage) checkHttpsHost(p.previewImage, ALLOWED_ASSET_HOSTS, `${p.id}.previewImage`);
  if (p.sha256 && !SHA256_RE.test(p.sha256)) fail(`${p.id}: invalid sha256`);

  if (p.platforms && typeof p.platforms === 'object') {
    for (const [plat, cfg] of Object.entries(p.platforms)) {
      if (cfg.exeName && !isSafeFilename(cfg.exeName)) {
        fail(`${p.id}.platforms.${plat}: invalid exeName`);
      }
      if (cfg.assetName && !isSafeFilename(cfg.assetName)) {
        fail(`${p.id}.platforms.${plat}: invalid assetName`);
      }
      if (cfg.downloadUrl) {
        checkHttpsHost(
          cfg.downloadUrl,
          ALLOWED_DOWNLOAD_HOSTS,
          `${p.id}.platforms.${plat}.downloadUrl`,
        );
      }
      if (cfg.sha256 && !SHA256_RE.test(cfg.sha256)) {
        fail(`${p.id}.platforms.${plat}: invalid sha256`);
      }
    }
  }
}

console.log(`OK: validated ${doc.plugins.length} official plugins (${[...seen].join(', ')})`);
