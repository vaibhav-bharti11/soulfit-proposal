/**
 * Supabase Storage. The database stores the object path; the public URL is
 * built here so a bucket or region move is a config change.
 */
const BASE = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
export const BUCKET = 'media';

function requireConfig() {
  if (!BASE || !SERVICE_KEY) {
    throw new Error('Storage is not configured: NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are required.');
  }
}

export function publicUrl(path) {
  if (!path) return null;
  if (/^https?:\/\//.test(path) || path.startsWith('/')) return path;
  return `${BASE}/storage/v1/object/public/${BUCKET}/${path}`;
}

export async function ensureBucket() {
  requireConfig();
  const response = await fetch(`${BASE}/storage/v1/bucket`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SERVICE_KEY}`,
      apikey: SERVICE_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ id: BUCKET, name: BUCKET, public: true, file_size_limit: 10485760 })
  });
  if (response.ok) return 'created';
  const text = await response.text();
  if (/already exists|Duplicate|409/i.test(text) || response.status === 409 || response.status === 400) return 'exists';
  throw new Error('Bucket check failed: ' + response.status + ' ' + text.slice(0, 200));
}

export async function uploadObject(path, body, contentType) {
  requireConfig();
  const response = await fetch(`${BASE}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${SERVICE_KEY}`,
      apikey: SERVICE_KEY,
      'Content-Type': contentType || 'application/octet-stream',
      'x-upsert': 'true',
      'cache-control': '31536000'
    },
    body
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error('Upload failed: ' + response.status + ' ' + text.slice(0, 200));
  }
  return path;
}

export async function deleteObject(path) {
  requireConfig();
  const response = await fetch(`${BASE}/storage/v1/object/${BUCKET}/${path}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${SERVICE_KEY}`, apikey: SERVICE_KEY }
  });
  if (!response.ok && response.status !== 404) {
    const text = await response.text();
    throw new Error('Delete failed: ' + response.status + ' ' + text.slice(0, 200));
  }
  return true;
}
