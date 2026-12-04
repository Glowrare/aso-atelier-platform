import { db } from '@/lib/firebase/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { productHandlers } from '@/lib/products/server';

export const runtime = 'nodejs';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const docId = searchParams.get('docId');

    if (!docId) {
      return new Response(
        JSON.stringify({ error: 'Missing or invalid docId parameter' }),
        { status: 400 }
      );
    }

    const docRef = doc(db, 'allProducts', docId);

    const docSnapshot = await getDoc(docRef);

    if (!docSnapshot.exists()) {
      return new Response(
        JSON.stringify({ error: `No document found with id: ${docId}` }),
        { status: 404 }
      );
    }

    return new Response(
      JSON.stringify({ id: docSnapshot.id, ...docSnapshot.data() }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching document:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch document' }), {
      status: 500,
    });
  }
}

export const PATCH = productHandlers.PATCH;
