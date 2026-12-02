import { addDoc, collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const allProductsCollection = collection(db, 'allProducts');

    const snapshot = await getDocs(allProductsCollection);

    const products = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return new Response(JSON.stringify(products), { status: 200 });
  } catch (error) {
    console.error('Error fetching documents:', error);

    return new Response(
      JSON.stringify({ error: 'Failed to fetch documents' }),
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    // Parse the req body
    const body = await req.json();

    // Add the new product to Firestore
    const docRef = await addDoc(collection(db, 'allProducts'), body);

    // Return the generated document ID
    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error) {
    console.error('Error saving product:', error);
    return NextResponse.json(
      { error: 'Failed to save product' },
      { status: 500 }
    );
  }
}
