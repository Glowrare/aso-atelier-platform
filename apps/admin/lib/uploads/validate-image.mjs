import sharp from 'sharp';

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_PIXELS = 16 * 1024 * 1024;
export class UploadInputError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

// Strict agreement between extension, declared MIME and decoded format.
export async function validateImage(file) {
  if (
    !file ||
    typeof file === 'string' ||
    typeof file.arrayBuffer !== 'function'
  ) {
    throw new UploadInputError(400, 'No image file provided');
  }
  if (!file.size) throw new UploadInputError(400, 'Image file is empty');
  if (file.size > MAX_IMAGE_BYTES)
    throw new UploadInputError(413, 'Image exceeds 5 MiB limit');
  const bytes = Buffer.from(await file.arrayBuffer());
  const png = bytes
    .subarray(0, 8)
    .equals(Buffer.from('89504e470d0a1a0a', 'hex'));
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const format = png ? 'png' : jpeg ? 'jpeg' : null;
  const type = png ? 'image/png' : 'image/jpeg';
  const extensionMatches = png
    ? /\.png$/i.test(file.name)
    : /\.jpe?g$/i.test(file.name);
  if (!format || file.type !== type || !extensionMatches) {
    throw new UploadInputError(
      415,
      'Use a PNG or JPEG with matching filename and media type',
    );
  }
  try {
    const image = sharp(bytes, {
      failOn: 'warning',
      limitInputPixels: MAX_IMAGE_PIXELS,
    });
    const metadata = await image.metadata();
    if (metadata.format !== format || (metadata.pages || 1) !== 1)
      throw new Error('Unsupported image');
    // Terminal markers plus full pixel decode catch tolerated truncation.
    if (
      png &&
      !bytes
        .subarray(-12)
        .equals(Buffer.from('0000000049454e44ae426082', 'hex'))
    )
      throw new Error('Missing IEND');
    if (jpeg && !(bytes.at(-2) === 0xff && bytes.at(-1) === 0xd9))
      throw new Error('Missing EOI');
    await image.raw().toBuffer();
  } catch {
    throw new UploadInputError(
      400,
      'Image is damaged, incomplete, animated or exceeds the pixel limit',
    );
  }
  return { bytes, type, extension: png ? 'png' : 'jpg' };
}
