import { db } from '@/lib/firebase/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function POST(req) {
  try {
    const { name, email, phoneNumber, message } = await req.json();

    // Validate required fields
    if (!name || !email || !message) {
      return NextResponse.json(
        { error: 'Name, Email, and Message are required fields.' },
        { status: 400 }
      );
    }

    // Validate email format
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json(
        { error: 'Please provide a valid email address.' },
        { status: 400 }
      );
    }

    // Prepare message data for Firestore
    const messageData = {
      name: name.trim(),
      email: email.trim(),
      phoneNumber: phoneNumber ? phoneNumber.trim() : null, // Phone is optional
      message: message.trim(),
      sentOn: serverTimestamp(),
    };

    // Save message to Firestore
    const messagesRef = collection(db, 'messages');
    const docRef = await addDoc(messagesRef, messageData);

    return NextResponse.json(
      {
        success: true,
        message: 'Message sent successfully!',
        docId: docRef.id,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error saving message:', error);
    return NextResponse.json(
      { error: 'Failed to send message. Please try again later.' },
      { status: 500 }
    );
  }
}
