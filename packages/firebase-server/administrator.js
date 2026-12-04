import {
  FoundationError,
  verifyIdentity,
  lookupAdministrator,
} from './core.js';

export async function requireAdministrator(
  request,
  services = { verifyIdentity, lookupAdministrator }
) {
  const match = /^Bearer (\S+)$/i.exec(
    request.headers.get('authorization') || ''
  );
  if (!match) throw new FoundationError('identity', 'Authentication required');
  const identity = await services.verifyIdentity(match[1]);
  const administrator = await services.lookupAdministrator(identity);
  if (administrator.isAdmin !== true)
    throw new FoundationError('permission', 'Administrator access required');
  return identity;
}
