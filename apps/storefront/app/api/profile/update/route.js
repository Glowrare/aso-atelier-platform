import { verifyIdentity, updateCustomerProfile } from '@aso-atelier/firebase-server';

export const runtime = 'nodejs';

async function update(req, method) {
  try {
    const match = req.headers.get('authorization')?.match(/^Bearer (\S+)$/i);
    if (!match) return Response.json({ message: 'Authentication required' }, { status: 401 });
    const identity = await verifyIdentity(match[1]);
    let body;
    try { body = await req.json(); }
    catch { return Response.json({ message: 'Invalid request body' }, { status: 400 }); }
    await updateCustomerProfile(identity, method, body);
    return Response.json(method === 'POST'
      ? { success: true, message: 'Profile updated successfully.' }
      : { message: 'Email updated successfully' });
  } catch (error) {
    const statuses = { input: 400, identity: 401, ownership: 403, missing: 404, unavailable: 503, configuration: 503 };
    const status = statuses[error.code] || 503;
    const message = status === 503 ? 'Profile service unavailable' : error.message;
    return Response.json({ message }, { status });
  }
}

export const POST = req => update(req, 'POST');
export const PATCH = req => update(req, 'PATCH');
