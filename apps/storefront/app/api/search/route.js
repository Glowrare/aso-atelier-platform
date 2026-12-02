import { db } from '@/lib/firebase/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const searchQuery = searchParams.get('q');

    if (!searchQuery) {
      return NextResponse.json(
        { message: 'Missing search query parameter: q' },
        { status: 400 }
      );
    }

    const normalizedQuery = searchQuery.toLowerCase(); // Normalize query

    // Fetch all documents from Firestore
    const allProductsRef = collection(db, 'allProducts');
    const querySnapshot = await getDocs(allProductsRef);

    // Filter the results on the server side
    const results = querySnapshot.docs
      .map((doc) => ({ id: doc.id, ...doc.data() }))
      .filter((product) => {
        const name = product.name?.toLowerCase() || '';
        const category = product.category?.toLowerCase() || '';
        const subcategories = (product.subcategory || []).map((sub) =>
          sub.toLowerCase()
        );

        // Check if the query matches name, category, or any subcategory
        return (
          name.includes(normalizedQuery) ||
          category.includes(normalizedQuery) ||
          subcategories.some((sub) => sub.includes(normalizedQuery))
        );
      });

    return NextResponse.json({ success: true, results }, { status: 200 });
  } catch (error) {
    console.error('Error fetching and filtering products:', error);
    return NextResponse.json(
      { message: 'Failed to fetch products', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {}
