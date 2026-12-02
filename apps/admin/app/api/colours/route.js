import { collection, doc, addDoc, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';

// POST: Create a new color in the colours collection
export async function POST(req) {
  try {
    const body = await req.json();

    if (!body.name || !body.palette) {
      return new Response(
        JSON.stringify({
          error: 'Missing required fields: name and palette',
        }),
        { status: 400 }
      );
    }

    const coloursCollection = collection(db, 'colours');
    const newDocRef = await addDoc(coloursCollection, body);

    return new Response(
      JSON.stringify({
        success: true,
        id: newDocRef.id,
        message: 'Colour created successfully',
      }),
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating colour:', error);

    return new Response(
      JSON.stringify({
        error: 'Failed to create colour',
        details: error.message,
      }),
      { status: 500 }
    );
  }
}

// PATCH: Update a color document by ID
export async function PATCH(req) {
  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');
    const updates = await req.json();

    if (!id) {
      return new Response(
        JSON.stringify({
          error: 'Missing required query parameter: id',
        }),
        { status: 400 }
      );
    }

    if (!updates.name && !updates.hexCode) {
      return new Response(
        JSON.stringify({
          error: 'Missing fields to update: name or hexCode',
        }),
        { status: 400 }
      );
    }

    const colourDocRef = doc(db, 'colours', id);
    await updateDoc(colourDocRef, updates);

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Colour updated successfully',
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating colour:', error);

    return new Response(
      JSON.stringify({
        error: 'Failed to update colour',
        details: error.message,
      }),
      { status: 500 }
    );
  }
}
