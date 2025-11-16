import { v2 as cloudinary } from 'cloudinary';

const cloudNameEnv = (process.env.CLOUDINARY_CLOUD_NAME || '').trim();
const apiKeyEnv = (process.env.CLOUDINARY_API_KEY || '').trim();
const apiSecretEnv = (process.env.CLOUDINARY_API_SECRET || '').trim();

// 兼容你给到的“Key Name: Root”写法，Cloudinary cloud_name 通常为小写
const resolvedCloudName =
  cloudNameEnv ||
  (process.env.CLOUDINARY_CLOUD_NAME_FALLBACK || 'root').trim().toLowerCase();

if (resolvedCloudName && apiKeyEnv && apiSecretEnv) {
  cloudinary.config({
    cloud_name: resolvedCloudName,
    api_key: apiKeyEnv,
    api_secret: apiSecretEnv
  });
}

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  if (!resolvedCloudName || !apiKeyEnv || !apiSecretEnv) {
    return new Response('Cloudinary env not set', { status: 500 });
  }
  const form = await req.formData();
  const file = form.get('file');
  const kind = String(form.get('kind') || 'product'); // product | qr
  if (!file || !(file instanceof Blob)) {
    return new Response('No file', { status: 400 });
  }
  if (file.size > 10 * 1024 * 1024) {
    return new Response('File too large (>10MB)', { status: 413 });
  }
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  const folder = 'product1';

  const upload = () =>
    new Promise<{ url: string }>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          use_filename: true,
          unique_filename: true,
          overwrite: false,
          // 压缩与自适应格式、去除元数据、限制最大宽度
          transformation: [
            { quality: 'auto:eco', fetch_format: 'auto', flags: 'strip_profile' },
            kind === 'qr' ? { width: 1000, crop: 'limit' } : { width: 1920, crop: 'limit' }
          ]
        },
        (error, result) => {
          if (error || !result) return reject(error);
          resolve({ url: result.secure_url as string });
        }
      );
      stream.end(buffer);
    });

  try {
    const res = await upload();
    return Response.json(res);
  } catch (e) {
    return new Response('Upload failed', { status: 500 });
  }
}


