import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';
import { productHandlers } from '@/lib/products/server';

export const runtime = 'nodejs';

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

export const POST = productHandlers.POST;
