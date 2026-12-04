import { uploadProductImage } from '@/lib/storage/object-store';
import { createUploadHandler } from '@/lib/uploads/handler.mjs';
import {
  verifyIdentity,
  lookupAdministrator,
} from '@aso-atelier/firebase-server';

export const runtime = 'nodejs';
export const POST = createUploadHandler({
  verifyIdentity,
  lookupAdministrator,
  uploadProductImage,
});
