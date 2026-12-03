import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Ensure the local uploads directory exists strictly inside project root

// Use temporary writable storage on Vercel.
// Use the project uploads folder during local development.
export const UPLOAD_BASE_DIR = process.env.VERCEL
  ? path.join('/tmp', 'uei-uploads', 'materials')
  : path.resolve(__dirname, '../../uploads/materials');

if (!fs.existsSync(UPLOAD_BASE_DIR)) {
  fs.mkdirSync(UPLOAD_BASE_DIR, { recursive: true });
}


// Allowed extensions and corresponding MIME types for strict dual verification
const ALLOWED_MIME_TYPES = {
  '.pdf': ['application/pdf'],
  '.doc': ['application/msword'],
  '.docx': ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  '.ppt': ['application/vnd.ms-powerpoint'],
  '.pptx': ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  '.txt': ['text/plain'],
  '.zip': ['application/zip', 'application/x-zip-compressed'],
  '.png': ['image/png'],
  '.jpg': ['image/jpeg'],
  '.jpeg': ['image/jpeg'],
};

// Storage configuration with sanitized unique filename
const storage = multer.diskStorage({
  destination(_req, _file, cb) {
    cb(null, UPLOAD_BASE_DIR);
  },
  filename(_req, file, cb) {
    const ext = path.extname(file.originalname).toLowerCase();
    // Strip all special characters, spaces, and path traversal characters
    const cleanBase = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').substring(0, 50);
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${cleanBase || 'file'}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (_req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  const allowedMimes = ALLOWED_MIME_TYPES[ext];

  if (!allowedMimes) {
    return cb(new Error(`File extension '${ext}' is not permitted. Supported: PDF, Word, PPT, Text, ZIP, Images.`), false);
  }

  // Verify that the supplied MIME type matches the permitted list for that extension
  if (allowedMimes.includes(file.mimetype) || file.mimetype === 'application/octet-stream') {
    cb(null, true);
  } else {
    cb(new Error(`File content type '${file.mimetype}' does not match extension '${ext}'.`), false);
  }
};

// Size limit: 25MB (26,214,400 bytes)
export const uploadMaterialFile = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter,
});
