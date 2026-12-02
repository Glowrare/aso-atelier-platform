import { db } from '@/lib/firebase/firebase';
import {
  doc,
  getDoc,
  collection,
  query,
  where,
  limit,
  getDocs,
} from 'firebase/firestore';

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

    // Fetch the primary product
    const docRef = doc(db, 'allProducts', docId);
    const docSnapshot = await getDoc(docRef);

    if (!docSnapshot.exists()) {
      return new Response(
        JSON.stringify({ error: `No document found with id: ${docId}` }),
        { status: 404 }
      );
    }

    const primaryProduct = { id: docSnapshot.id, ...docSnapshot.data() };
    const productsRef = collection(db, 'allProducts');
    let similarProducts = [];

    // Step 1: Fetch by category
    if (primaryProduct.category) {
      const categoryQuery = query(
        productsRef,
        where('category', '==', primaryProduct.category),
        limit(3) // Fetch up to 3
      );
      const categorySnapshot = await getDocs(categoryQuery);
      similarProducts = categorySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
    }

    // Step 2: Filter out the primary product
    similarProducts = similarProducts.filter((product) => product.id !== docId);

    // Step 3: If not enough similar products, fetch fallback products
    if (similarProducts.length < 2) {
      const remainingCount = 2 - similarProducts.length;
      const fallbackQuery = query(productsRef, limit(remainingCount + 1)); // Fetch enough to meet the limit
      const fallbackSnapshot = await getDocs(fallbackQuery);
      const fallbackProducts = fallbackSnapshot.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((product) => product.id !== docId); // Filter out the primary product

      // Add fallback products to the similar products list
      similarProducts = [...similarProducts, ...fallbackProducts];
    }

    // Limit the final result to 2 products
    similarProducts = similarProducts.slice(0, 2);

    return new Response(
      JSON.stringify({
        primaryProduct,
        similarProducts,
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching document:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch document' }), {
      status: 500,
    });
  }
}

export async function POST(req) {}
