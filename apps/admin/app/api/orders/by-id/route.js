import { db } from '@/lib/firebase/firebase';
import { DELIVERY_STATUS } from '@/lib/static/status';
import { doc, getDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { NextResponse } from 'next/server';

// GET request to fetch a specific order by docId
export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const docId = searchParams.get('docId');

    if (!docId) {
      return NextResponse.json(
        { message: 'Missing required query parameter: docId' },
        { status: 400 }
      );
    }

    const orderRef = doc(db, 'orders', docId);
    const orderSnapshot = await getDoc(orderRef);

    if (!orderSnapshot.exists()) {
      return NextResponse.json(
        { message: `Order with id ${docId} not found.` },
        { status: 404 }
      );
    }

    const order = { id: orderSnapshot.id, ...orderSnapshot.data() };

    return NextResponse.json({ success: true, order }, { status: 200 });
  } catch (error) {
    console.error('Error fetching order:', error);
    return NextResponse.json(
      { message: 'Failed to fetch order', error: error.message },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  try {
    const { searchParams } = new URL(req.url);
    const docId = searchParams.get('docId');
    const { approvedBy } = await req.json();

    if (!docId || !approvedBy) {
      return NextResponse.json(
        { message: 'Missing required parameters: docId or approvedBy' },
        { status: 400 }
      );
    }

    const orderRef = doc(db, 'orders', docId);

    // Update deliveryStatus to 'Delivered' and add additional fields
    await updateDoc(orderRef, {
      deliveryStatus: DELIVERY_STATUS.delivered,
      approvedBy,
      approvedOn: serverTimestamp(),
    });

    return NextResponse.json(
      { success: true, message: 'Order updated successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error updating order:', error);
    return NextResponse.json(
      { message: 'Failed to update order', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {}
