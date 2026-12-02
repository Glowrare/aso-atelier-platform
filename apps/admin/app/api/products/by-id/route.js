import { db } from '@/lib/firebase/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { NextResponse } from 'next/server';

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

export async function PATCH(req) {
  try {
    const { searchParams } = new URL(req.url);
    const docId = searchParams.get('docId');
    const body = await req.json();

    if (!docId) {
      return NextResponse.json(
        { message: 'Missing required parameters: docId' },
        { status: 400 }
      );
    }

    const productRef = doc(db, 'allProducts', docId);

    await updateDoc(productRef, body);

    return NextResponse.json(
      { success: true, message: 'Product updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error saving product:', error);
    return NextResponse.json(
      { error: 'Failed to save product' },
      { status: 500 }
    );
  }
}

export async function POST(req) {}
