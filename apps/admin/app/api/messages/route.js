import { db } from '@/lib/firebase/firebase';
import { collection, getDocs } from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const messagesRef = collection(db, 'messages');
    const querySnapshot = await getDocs(messagesRef);

    const messages = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return NextResponse.json({ success: true, messages }, { status: 200 });
  } catch (error) {
    console.error('Error fetching messages:', error);
    return NextResponse.json(
      { message: 'Failed to fetch messages', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {}
