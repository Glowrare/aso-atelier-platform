import 'server-only';
import {
  requireAdministrator,
  getAdminServices,
} from '@aso-atelier/firebase-server';
import { createProductHandlers } from './handler.mjs';

export const productHandlers = createProductHandlers({
  requireAdministrator,
  getAdminServices,
});
