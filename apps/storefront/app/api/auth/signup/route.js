import { auth, db } from '@/lib/firebase/firebase';
import {
  PASSWORD_SECURITY_CHECK_MESSAGE,
  passwordSecurityCheck,
} from '@/lib/helpers/validation/passwordSecurityCheck ';
import {
  createUserWithEmailAndPassword,
  deleteUser,
  sendEmailVerification,
} from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function POST(request) {
  const { firstName, lastName, email, password, phoneNumber } =
    await request.json();

  // Validate required fields
  if (!firstName || !lastName || !email || !password) {
    return NextResponse.json(
      {
        message:
          'All fields (firstName, lastName, email and password) are required.',
      },
      { status: 400 }
    );
  }

  // Validate password strength
  const { isValid } = passwordSecurityCheck(password);

  if (!isValid) {
    return NextResponse.json(
      {
        message: PASSWORD_SECURITY_CHECK_MESSAGE,
      },
      { status: 400 }
    );
  }

  let user = null;

  try {
    // Create the user in Firebase Auth
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    user = userCredential.user;

    // Send email verification
    await sendEmailVerification(user);

    // Prepare user data for Firestore
    const userDocRef = doc(db, 'users', user.uid);
    /** @type {UserProfile} */
    const userData = {
      firstName,
      lastName,
      email,
      phoneNumber: phoneNumber || '', // Ensure it's not undefined
      createdAt: serverTimestamp(),
      isAdmin: false,
    };

    // Save user data to Firestore
    await setDoc(userDocRef, userData);

    return NextResponse.json(
      {
        message:
          'User signed up successfully! A verification email has been sent.',
        uid: user.uid,
      },
      { status: 201 }
    );
  } catch (error) {
    // Cleanup: delete user if Firestore fails
    if (user) {
      await deleteUser(user);
    }

    return NextResponse.json(
      { message: `Error during sign-up: ${error.message}` },
      { status: 500 }
    );
  }
}
