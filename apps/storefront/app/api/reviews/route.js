import { doc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase/firebase';

// POST or PATCH: Create a new review document and update the reviewed value in the orders collection
export async function POST(req) {
  try {
    const body = await req.json();

    const { reviews, reviewedOn, userId, orderId } = body;

    // Validate input data
    if (!reviews || !reviewedOn || !userId || !orderId) {
      return new Response(
        JSON.stringify({
          error:
            'Missing required fields: reviews, reviewedOn, userId, or orderId',
        }),
        { status: 400 }
      );
    }

    // Reference the reviews and orders collections
    const reviewDocRef = doc(db, 'reviews', orderId);
    const orderDocRef = doc(db, 'orders', orderId);

    // Add the review data
    await setDoc(reviewDocRef, {
      reviews,
      reviewedOn: serverTimestamp(),
      userId,
      orderId,
    });

    // Update the order's reviewed status
    await updateDoc(orderDocRef, { reviewed: true });

    return new Response(
      JSON.stringify({
        success: true,
        message: 'Review created and order updated successfully',
      }),
      { status: 201 }
    );
  } catch (error) {
    console.error('Error creating review:', error);

    return new Response(
      JSON.stringify({
        error: 'Failed to create review',
        details: error.message,
      }),
      { status: 500 }
    );
  }
}
