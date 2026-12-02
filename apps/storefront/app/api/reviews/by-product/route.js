import { db } from '@/lib/firebase/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const prodId = searchParams.get('prodId');

    if (!prodId) {
      return NextResponse.json(
        { message: 'Missing required query parameter: prodId' },
        { status: 400 }
      );
    }

    // Reference the Firestore reviews collection
    const reviewsRef = collection(db, 'reviews');
    const querySnapshot = await getDocs(reviewsRef);

    // Extract and process reviews
    const reviewsList = [];
    let totalRating = 0;
    let totalReviews = 0;

    querySnapshot.forEach((doc) => {
      const reviewData = doc.data();

      if (Array.isArray(reviewData.reviews)) {
        reviewData.reviews.forEach((review) => {
          if (review.prodId === prodId) {
            reviewsList.push({
              ...review,
              reviewedOn: reviewData.reviewedOn?.toDate() || null, // Convert Firestore timestamp to a date
            });
            totalRating += review.rating;
            totalReviews += 1;
          }
        });
      }
    });

    // Calculate average rating
    const averageRating = totalReviews > 0 ? totalRating / totalReviews : 0;

    // Sort reviews by reviewedOn (if timestamp is available)
    reviewsList.sort((a, b) =>
      a.reviewedOn && b.reviewedOn
        ? new Date(b.reviewedOn) - new Date(a.reviewedOn)
        : 0
    );

    return NextResponse.json(
      {
        success: true,
        reviews: reviewsList,
        averageRating: parseFloat(averageRating?.toFixed(2)),
        totalReviews,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error fetching product reviews:', error);
    return NextResponse.json(
      { message: 'Failed to fetch reviews', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {}
