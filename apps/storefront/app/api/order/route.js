import { db } from '@/lib/firebase/firebase';
import { DELIVERY_STATUS } from '@/lib/static/status';
import {
  collection,
  doc,
  getDocs,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return new Response(
        JSON.stringify({ error: 'Missing userId parameter' }),
        { status: 400 }
      );
    }

    const ordersRef = collection(db, 'orders');
    const userOrdersQuery = query(ordersRef, where('userId', '==', userId));
    const querySnapshot = await getDocs(userOrdersQuery);

    const orders = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return new Response(JSON.stringify({ success: true, orders }), {
      status: 200,
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return new Response(JSON.stringify({ error: 'Failed to fetch orders' }), {
      status: 500,
    });
  }
}

export async function PATCH(req) {
  try {
    const { searchParams } = new URL(req.url);
    const docId = searchParams.get('docId');

    if (!docId) {
      return NextResponse.json(
        { message: 'Missing required parameters: docId' },
        { status: 400 }
      );
    }

    const orderRef = doc(db, 'orders', docId);

    await updateDoc(orderRef, {
      deliveryStatus: DELIVERY_STATUS.cancelled,
      cancelledOn: serverTimestamp(),
    });

    return NextResponse.json(
      { success: true, message: 'Order cancelled successfully' },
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
