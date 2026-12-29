import crypto from 'crypto';

export function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function isValidHttpUrl(value) {
  if (!value || typeof value !== 'string') return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function hashToken(rawToken) {
  return crypto.createHash('sha256').update(String(rawToken)).digest('hex');
}

export function generateRandomToken(bytes = 48) {
  return crypto.randomBytes(bytes).toString('base64url');
}

export function parsePagination(query, defaultLimit = 9, maxLimit = 50) {
  const page = Math.max(1, Math.min(10000, parseInt(query.page, 10) || 1));
  const limit = Math.max(1, Math.min(maxLimit, parseInt(query.limit, 10) || defaultLimit));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

const MAX_IMAGE_BYTES = 1.5 * 1024 * 1024; // 1.5 MB (safe inside Vercel 4.5 MB payload limit)
const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

/**
 * Inspects real magic bytes of a decoded buffer to verify image file format.
 * Never trusts MIME string or file extension alone.
 */
function detectImageMimeFromMagicBytes(buf) {
  if (!buf || buf.length < 12) return null;

  // JPEG: FF D8 FF
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
    return 'image/jpeg';
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buf[0] === 0x89 &&
    buf[1] === 0x50 &&
    buf[2] === 0x4e &&
    buf[3] === 0x47 &&
    buf[4] === 0x0d &&
    buf[5] === 0x0a &&
    buf[6] === 0x1a &&
    buf[7] === 0x0a
  ) {
    return 'image/png';
  }

  // GIF: GIF87a or GIF89a
  if (
    buf[0] === 0x47 &&
    buf[1] === 0x49 &&
    buf[2] === 0x46 &&
    buf[3] === 0x38 &&
    (buf[4] === 0x37 || buf[4] === 0x39) &&
    buf[5] === 0x61
  ) {
    return 'image/gif';
  }

  // WebP: RIFF....WEBP
  if (
    buf.slice(0, 4).toString('ascii') === 'RIFF' &&
    buf.slice(8, 12).toString('ascii') === 'WEBP'
  ) {
    return 'image/webp';
  }

  return null;
}

/**
 * Validates profile/content images:
 * - Empty string -> allowed (clears image)
 * - Existing local static path (/assets/...) -> allowed (preserves existing images)
 * - Safe http(s) URL -> allowed
 * - Base64 data URI -> strictly verified by MIME allowlist, size limit, AND real magic bytes
 */
export function validateAndNormalizeImage(input, maxBytes = MAX_IMAGE_BYTES) {
  if (input === undefined || input === null) {
    return { valid: true, value: undefined };
  }
  const value = String(input).trim();
  if (!value) {
    return { valid: true, value: '' };
  }

  // Preserve safe local asset paths (no directory traversal)
  if (/^\/assets\/[a-zA-Z0-9/_.-]+$/.test(value) && !value.includes('..')) {
    return { valid: true, value };
  }

  // Allow safe http(s) URLs
  if (value.startsWith('http://') || value.startsWith('https://')) {
    if (value.length > 500 || !isValidHttpUrl(value)) {
      return { valid: false, message: 'Image URL must be a valid http(s) URL.' };
    }
    return { valid: true, value };
  }

  // Handle direct image upload data URIs
  const match = value.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,([A-Za-z0-9+/=\s]+)$/);
  if (!match) {
    return {
      valid: false,
      message: 'Please upload a valid JPG, PNG, WebP, or GIF image.',
    };
  }

  const declaredMime = match[1].toLowerCase();
  if (!ALLOWED_IMAGE_MIMES.has(declaredMime)) {
    return {
      valid: false,
      message: 'Only JPG, PNG, WebP, and GIF images are supported.',
    };
  }

  const cleanBase64 = match[2].replace(/\s+/g, '');
  const buffer = Buffer.from(cleanBase64, 'base64');

  if (buffer.length === 0) {
    return { valid: false, message: 'Uploaded image file is empty or corrupted.' };
  }

  if (buffer.length > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(1);
    return { valid: false, message: `Image must be ${mb} MB or smaller.` };
  }

  const actualMime = detectImageMimeFromMagicBytes(buffer);
  if (!actualMime || !ALLOWED_IMAGE_MIMES.has(actualMime)) {
    return {
      valid: false,
      message: 'File content does not match a supported image format (JPG, PNG, WebP, GIF).',
    };
  }

  // Canonicalize using actual detected MIME type (never trust declared MIME)
  return {
    valid: true,
    value: `data:${actualMime};base64,${cleanBase64}`,
  };
}

export function escapeCsvCell(value) {
  if (value === null || value === undefined) return '';
  let str;
  if (value instanceof Date) {
    str = value.toISOString();
  } else if (Array.isArray(value)) {
    str = value.join('; ');
  } else if (typeof value === 'object') {
    str = value.toString ? value.toString() : JSON.stringify(value);
  } else {
    str = String(value);
  }
  // Guard against spreadsheet formula injection while keeping normal +91 phone numbers readable
  if (/^[=@\t\r]/.test(str) || (/^[+-]/.test(str) && !/^[+-]?\d[\d\s()-]*$/.test(str))) {
    str = `'${str}`;
  }
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function buildCsvFromRecords(records, preferredOrder) {
  const excludedKeys = new Set(['password', '__v']);
  const extraKeys = new Set();

  for (const doc of records) {
    for (const key of Object.keys(doc)) {
      if (!excludedKeys.has(key) && !preferredOrder.includes(key)) {
        extraKeys.add(key);
      }
    }
  }

  const columns = [...preferredOrder, ...Array.from(extraKeys)];
  const headerLine = columns.map(escapeCsvCell).join(',');
  const dataLines = records.map((doc) =>
    columns.map((col) => escapeCsvCell(doc[col])).join(',')
  );

  return `\uFEFF${[headerLine, ...dataLines].join('\r\n')}`;
}
