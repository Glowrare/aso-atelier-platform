'use client';

import withAuth from '@/components/hoc/withAuth';
import Breadcrumb from '@/components/layout/Breadcrumb';
import Container from '@/components/layout/Container';
import MainLayout from '@/components/layout/MainLayout';
import NavLink from '@/components/ui/NavLink';
import { useAuth } from '@/context/AuthProvider';
import { useRouter } from 'next/navigation';

const AccountLayout = ({ children }) => {
  const router = useRouter();
  const { userData, logout } = useAuth();

  return (
    <MainLayout>
      <Container>
        <div className="flex gap-6 py-16">
          <div className="hidden md:flex flex-col gap-4">
            <div className="text-lg">Welcome, {userData?.firstName}</div>
            <NavLink href="/my-account/order-history">Order History</NavLink>
            <NavLink href="/my-account/change-password">
              Change Password
            </NavLink>
            {/* <NavLink href="/my-account/change-email">Change Email</NavLink> */}
            <NavLink href="/my-account/manage-info">Manage Profile</NavLink>
            <NavLink href="/contact-us">Contact Support</NavLink>
            <button
              type="button"
              className="text-left text-black hover:text-brand-accessible py-3 lg:py-0 px-5 lg:px-0 uppercase font-bold text-sm"
              onClick={() => {
                logout();
                router.push('/login');
              }}
            >
              Logout
            </button>
          </div>
          <div className="flex-1">
            <Breadcrumb />
            <div className="mt-3">{children}</div>
          </div>
        </div>
      </Container>
    </MainLayout>
  );
};
export default withAuth(AccountLayout);
