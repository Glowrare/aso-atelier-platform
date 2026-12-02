import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';

function getClient() {
  return new S3Client({
    region: 'auto',
    endpoint: process.env.R2_ENDPOINT,
    forcePathStyle: true,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY,
    },
  });
}

export async function uploadProductImage(body, key, contentType) {
  const bucket = process.env.R2_BUCKET;
  const publicBase = process.env.R2_PUBLIC_BASE_URL?.replace(/\/$/, '');

  console.log('Step 1');
  if (
    !bucket ||
    !publicBase ||
    !process.env.R2_ENDPOINT ||
    !process.env.R2_ACCESS_KEY_ID ||
    !process.env.R2_SECRET_ACCESS_KEY
  ) {
    throw new Error('Object storage is not configured');
  }

  console.log('Past configuration');

  // Point to local MinIO bucket - served on R2 in prod
  const endpoint = new URL(process.env.R2_ENDPOINT);
  const publicUrl = new URL(publicBase);
  if (
    process.env.FIREBASE_ADMIN_MODE !== 'emulator' ||
    bucket !== 'aso-atelier-local' ||
    [endpoint, publicUrl].some(
      (url) =>
        url.protocol !== 'http:' ||
        url.hostname !== '127.0.0.1' ||
        url.port !== '9200' ||
        url.username ||
        url.password,
    ) ||
    endpoint.pathname !== '/' ||
    publicUrl.pathname !== '/aso-atelier-local' ||
    endpoint.search ||
    endpoint.hash ||
    publicUrl.search ||
    publicUrl.hash
  ) {
    throw new Error('Local Object storage configuration required');
  }

  console.log('Pased local config check');

  await getClient().send(
    new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: body,
      ContentType: contentType || 'application/octet-stream',
    }),
    { abortSignal: AbortSignal.timeout(10000) },
  );

  return `${publicBase}/${key}`;
}
