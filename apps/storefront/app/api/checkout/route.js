import { db } from '@/lib/firebase/firebase';
import generateOrderId from '@/lib/helpers/generateOrderId';
import { DELIVERY_STATUS } from '@/lib/static/status';
import {
  addDoc,
  collection,
  doc,
  getDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';

export async function POST(req) {
  try {
    const body = await req.json();

    if (!body) {
      return new Response(JSON.stringify({ error: 'Invalid request' }), {
        status: 400,
      });
    }

    const orderId = generateOrderId();
    const orderDetails = {
      ...body,
      orderId,
      deliveryStatus: DELIVERY_STATUS.pending,
      reviewed: false,
      orderedOn: serverTimestamp(),
    };

    const ordersRef = collection(db, 'orders');
    const docRef = await addDoc(ordersRef, orderDetails);

    // Update inventory in allProducts collection
    for (const item of body.orderItems) {
      const productRef = doc(db, 'allProducts', item.id);
      const productSnapshot = await getDoc(productRef);

      if (!productSnapshot.exists()) {
        console.error(`Product with ID ${item.id} not found.`);
        continue;
      }

      const productData = productSnapshot.data();

      // Update inventory based on `isCombo`, `isOneSize`, or regular sizes
      if (item.isCombo && item.size) {
        const comboSizes = item.size; // { Women: "m", Kids: "xl" }
        for (const [key, size] of Object.entries(comboSizes)) {
          const colourObj = productData.colours.find(
            (colour) => colour.colour === item.selectedColour
          );
          if (colourObj && colourObj.sizes && colourObj.sizes[key]) {
            const sizeObj = colourObj.sizes[key].find((s) => s.id === size);
            if (sizeObj) {
              sizeObj.count = Math.max(0, sizeObj.count - item.qty); // Decrease count
            }
          }
        }
      } else if (item.isOneSize) {
        const colourObj = productData.colours.find(
          (colour) => colour.colour === item.selectedColour
        );
        if (colourObj && colourObj.sizes) {
          const sizeObj = colourObj.sizes.find((s) => s.id === item.size);
          if (sizeObj) {
            sizeObj.count = Math.max(0, sizeObj.count - item.qty); // Decrease count
          }
        }
      } else {
        const colourObj = productData.colours.find(
          (colour) => colour.colour === item.selectedColour
        );
        if (colourObj && colourObj.sizes) {
          const sizeObj = colourObj.sizes.find((s) => s.id === item.size);
          if (sizeObj) {
            sizeObj.count = Math.max(0, sizeObj.count - item.qty); // Decrease count
          }
        }
      }

      // Save updated product data back to Firestore
      await updateDoc(productRef, { colours: productData.colours });
    }

    return new Response(
      JSON.stringify({
        success: true,
        orderId,
        docId: docRef.id,
        message: 'Order created successfully',
      }),
      { status: 200 }
    );
  } catch (error) {
    console.error('Error creating order or updating inventory:', error);
    return new Response(JSON.stringify({ error: 'Failed to create order' }), {
      status: 500,
    });
  }
}
