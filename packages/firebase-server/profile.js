import { FoundationError, getAdminServices, requireVerifiedIdentity, withServiceDeadline } from './core.js';

export async function updateCustomerProfile(identity, method, body) {
  const uid = requireVerifiedIdentity(identity);
  const invalid = () => { throw new FoundationError('input', 'Invalid profile update'); };
  if (!body || typeof body !== 'object' || Array.isArray(body)) invalid();
  if (body.userId !== uid) throw new FoundationError('ownership', 'Profile ownership required');
  const allowed = method === 'POST'
    ? ['userId', 'firstName', 'lastName', 'phoneNumber', 'email']
    : method === 'PATCH' ? ['userId', 'newEmail'] : [];
  if (!allowed.length || Object.keys(body).some(key => !allowed.includes(key))) invalid();
  const required = method === 'POST' ? ['firstName', 'lastName'] : ['newEmail'];
  if (required.some(key => typeof body[key] !== 'string' || !body[key].trim())) invalid();
  if (['phoneNumber', 'email'].some(key => key in body && typeof body[key] !== 'string')) invalid();
  const changes = method === 'POST'
    ? { firstName: body.firstName, lastName: body.lastName, ...(body.phoneNumber !== undefined ? { phoneNumber: body.phoneNumber } : {}) }
    : { email: body.newEmail };
  const { db } = getAdminServices();
  try {
    // update(), unlike set(), never creates a missing profile. No role fields reach Admin writes.
    await withServiceDeadline(db.doc(`users/${uid}`).update(changes));
  } catch (error) {
    if (error.code === 5) throw new FoundationError('missing', 'User profile not found');
    throw new FoundationError('unavailable', 'User profile service unavailable');
  }
}
