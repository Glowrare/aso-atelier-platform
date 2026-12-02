import { db } from '@/lib/firebase/firebase';
import {
  COLLECTION_CATEGORIES,
  COLLECTION_SUBCATEGORIES,
} from '@/lib/static/categories';
import { collection, getDocs } from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    // Fetch all products
    const allProductsRef = collection(db, 'allProducts');
    const querySnapshot = await getDocs(allProductsRef);

    // Initialize stats object
    const stats = {
      totalProducts: 0,
      categoryCounts: Object.fromEntries(
        COLLECTION_CATEGORIES.map((cat) => [cat, 0])
      ),
      subcategoryCounts: Object.fromEntries(
        COLLECTION_SUBCATEGORIES.map((sub) => [sub, 0])
      ),
    };

    // Process each product
    querySnapshot.forEach((doc) => {
      const product = doc.data();
      stats.totalProducts++;

      // Count by category
      if (
        product.category &&
        COLLECTION_CATEGORIES.includes(product.category)
      ) {
        stats.categoryCounts[product.category]++;
      }

      // Count by subcategory (assuming it's an array)
      if (product.subcategory && Array.isArray(product.subcategory)) {
        product.subcategory.forEach((sub) => {
          if (COLLECTION_SUBCATEGORIES.includes(sub)) {
            stats.subcategoryCounts[sub]++;
          }
        });
      }
    });

    return NextResponse.json({ success: true, stats }, { status: 200 });
  } catch (error) {
    console.error('Error generating product stats:', error);
    return NextResponse.json(
      { message: 'Failed to generate product stats', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {}
