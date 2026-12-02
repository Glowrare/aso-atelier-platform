import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const subcategory = searchParams.get('subcategory');

    if (!subcategory) {
      return new Response(
        JSON.stringify({ error: 'subcategory query parameter is required' }),
        { status: 400 }
      );
    }

    const allProductsCollection = collection(db, 'allProducts');

    const q = query(
      allProductsCollection,
      where('subcategory', 'array-contains', subcategory)
    );

    const snapshot = await getDocs(q);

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

export async function POST(req) {}
