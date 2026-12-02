'use client';

import { useAuth } from '@/context/AuthProvider';
import Link from 'next/link';

const MyAccount = () => {
  const { logout } = useAuth();

  return (
    <>
      <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <Link
          className="flex uppercase shadow rounded-md bg-brand/30 hover:bg-brand/40 hover:rounded-2xl hover:shadow-2xl text-3xl text-black min-h-36 items-center justify-center font-abel"
          href="/my-account/order-history"
        >
          Order History
        </Link>
        <Link
          className="flex uppercase shadow rounded-md bg-brand/30 hover:bg-brand/40 hover:rounded-2xl hover:shadow-2xl text-3xl text-black min-h-36 items-center justify-center font-abel"
          href="/my-account/manage-info"
        >
          Manage Info
        </Link>
        <Link
          className="flex uppercase shadow rounded-md bg-brand/30 hover:bg-brand/40 hover:rounded-2xl hover:shadow-2xl text-3xl text-black min-h-36 items-center justify-center font-abel"
          href="/my-account/change-password"
        >
          Change Password
        </Link>
        <Link
          className="flex uppercase shadow rounded-md bg-brand/30 hover:bg-brand/40 hover:rounded-2xl hover:shadow-2xl text-3xl text-black min-h-36 items-center justify-center font-abel"
          href="/my-account/change-email"
        >
          Change Email
        </Link>
      </div>
      <div className="block md:hidden mt-8">
        <button
          type="button"
          className="text-black text-center w-full hover:text-brand-accessible py-3 lg:py-0 px-5 lg:px-0 uppercase font-bold text-lg"
          onClick={() => {
            logout();
            router.push('/login');
          }}
        >
          Logout
        </button>
      </div>
    </>
  );
};
export default MyAccount;
