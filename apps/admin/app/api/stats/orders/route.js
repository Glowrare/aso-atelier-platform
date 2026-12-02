import { db } from '@/lib/firebase/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function GET(req) {
  try {
    // Fetch all orders
    const ordersRef = collection(db, 'orders');
    const querySnapshot = await getDocs(ordersRef);

    // Initialize statistics object
    const stats = {
      totalOrders: 0,
      actualRevenue: 0, // Delivered orders revenue
      pendingRevenue: 0, // Pending orders revenue
      lostRevenue: 0, // Canceled orders revenue
      revenueByCategory: {}, // Revenue categorized by product type
      orderStatusCounts: {}, // Count of each delivery status
    };

    // Process each order document
    querySnapshot.forEach((doc) => {
      const order = doc.data();
      stats.totalOrders++;

      // Categorize revenue based on delivery status
      if (order.deliveryStatus === 'Delivered') {
        stats.actualRevenue += order.subTotal || 0;
      } else if (order.deliveryStatus === 'Pending') {
        stats.pendingRevenue += order.subTotal || 0;
      } else if (order.deliveryStatus === 'Cancelled') {
        stats.lostRevenue += order.subTotal || 0;
      }

      // Count orders by status
      stats.orderStatusCounts[order.deliveryStatus] =
        (stats.orderStatusCounts[order.deliveryStatus] || 0) + 1;

      // Revenue by category (only for Delivered & Pending orders)
      if (order.orderItems && Array.isArray(order.orderItems)) {
        order.orderItems.forEach((item) => {
          if (item.category && order.deliveryStatus !== 'Cancelled') {
            stats.revenueByCategory[item.category] =
              (stats.revenueByCategory[item.category] || 0) + (item.price || 0);
          }
        });
      }
    });

    // Format the response
    return NextResponse.json({ success: true, stats }, { status: 200 });
  } catch (error) {
    console.error('Error generating order stats:', error);
    return NextResponse.json(
      { message: 'Failed to generate order stats', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {}
