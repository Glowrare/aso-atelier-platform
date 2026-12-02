import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get('category');
    const subcategory = searchParams.get('subcategory');

    if (!category || !subcategory) {
      return new Response(
        JSON.stringify({
          error: 'Both category and subcategory query parameters are required',
        }),
        { status: 400 }
      );
    }

    const allProductsCollection = collection(db, 'allProducts');

    const q = query(
      allProductsCollection,
      where('category', '==', category),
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
