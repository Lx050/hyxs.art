import { Request, Response, NextFunction } from 'express';
import fs from 'fs/promises';

// Magic byte signatures for allowed image types
const MAGIC_BYTES: Array<{ mime: string; bytes: number[]; offset?: number }> = [
  { mime: 'image/jpeg', bytes: [0xFF, 0xD8, 0xFF] },
  { mime: 'image/png', bytes: [0x89, 0x50, 0x4E, 0x47] },
  { mime: 'image/tiff', bytes: [0x49, 0x49, 0x2A, 0x00] },       // little-endian
  { mime: 'image/tiff', bytes: [0x4D, 0x4D, 0x00, 0x2A] },       // big-endian
  { mime: 'image/webp', bytes: [0x52, 0x49, 0x46, 0x46] },       // RIFF header (partial)
];

const WEBP_MARKER = [0x57, 0x45, 0x42, 0x50]; // "WEBP" at offset 8

async function readMagicBytes(filePath: string, count: number): Promise<Buffer> {
  const fh = await fs.open(filePath, 'r');
  try {
    const buf = Buffer.alloc(count);
    await fh.read(buf, 0, count, 0);
    return buf;
  } finally {
    await fh.close();
  }
}

function matchesMime(buf: Buffer, claimedMime: string): boolean {
  // text/plain has no magic bytes — skip validation
  if (claimedMime === 'text/plain') return true;

  for (const sig of MAGIC_BYTES) {
    const offset = sig.offset ?? 0;
    const match = sig.bytes.every((b, i) => buf[offset + i] === b);
    if (match) {
      // Special case: WebP needs RIFF + "WEBP" at offset 8
      if (sig.mime === 'image/webp') {
        const webpMatch = WEBP_MARKER.every((b, i) => buf[8 + i] === b);
        if (webpMatch && claimedMime === 'image/webp') return true;
        continue;
      }
      if (sig.mime === claimedMime) return true;
      if (sig.mime === 'image/tiff' && claimedMime === 'image/tiff') return true;
    }
  }
  return false;
}

async function cleanupFiles(files: Record<string, Express.Multer.File[]>) {
  for (const fieldFiles of Object.values(files)) {
    for (const file of fieldFiles) {
      await fs.unlink(file.path).catch(() => {});
    }
  }
}

export function validateMagicBytes(req: Request, res: Response, next: NextFunction) {
  const files = req.files as Record<string, Express.Multer.File[]> | undefined;
  if (!files || Object.keys(files).length === 0) {
    return next();
  }

  (async () => {
    for (const fieldFiles of Object.values(files)) {
      for (const file of fieldFiles) {
        const buf = await readMagicBytes(file.path, 12);
        if (!matchesMime(buf, file.mimetype)) {
          await cleanupFiles(files);
          return res.status(400).json({
            error: `File "${file.originalname}" has invalid content for claimed type ${file.mimetype}`,
          });
        }
      }
    }
    next();
  })().catch(next);
}
