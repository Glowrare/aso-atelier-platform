import { db } from '@/lib/firebase/firebase';
import { addDoc, collection, doc, setDoc } from 'firebase/firestore';

export async function POST(req) {
  let content;

  try {
    content = await req.json();
  } catch (error) {
    console.error('Invalid JSON:', error);
    return new Response(JSON.stringify({ error: 'Invalid JSON' }), {
      status: 400,
    });
  }

  if (!Array.isArray(content)) {
    return new Response(
      JSON.stringify({ error: 'Content should be an array' }),
      { status: 400 }
    );
  }

  try {
    const results = await Promise.all(
      content.map(async (contentData) => {
        try {
          const docRef = await addDoc(
            collection(db, 'allProducts'),
            contentData
          );
          return { id: docRef.id, status: 'success' };
        } catch (error) {
          console.error(error);
          return { error: 'Failed to add data', status: 'error' };
        }
      })
    );

    return new Response(JSON.stringify(results), { status: 200 });
  } catch (error) {
    console.error('Unexpected Error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
    });
  }
}

export async function PATCH(req) {
  try {
    const { docId, updates } = await req.json();

    // Validate inputs
    if (!docId || typeof docId !== 'string') {
      return new Response(
        JSON.stringify({ error: 'Invalid or missing docId' }),
        { status: 400 }
      );
    }

    if (!updates || typeof updates !== 'object') {
      return new Response(
        JSON.stringify({ error: 'Invalid or missing updates object' }),
        { status: 400 }
      );
    }

    // Perform the update
    await setDoc(doc(db, 'categories', docId), updates, { merge: true });

    return new Response(JSON.stringify({ success: true }), { status: 200 });
  } catch (error) {
    console.error('Error updating document:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to update document' }),
      { status: 500 }
    );
  }
}
