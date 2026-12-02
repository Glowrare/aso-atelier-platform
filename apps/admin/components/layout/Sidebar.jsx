'use client';

import NavLink from '../ui/NavLink';
import { useAuth } from '@/context/AuthProvider';
import AsoLogo from '../ui/AsoLogo';

const Sidebar = () => {
  const { logout } = useAuth();

  return (
    <div className="min-h-dvh w-56 fixed overflow-y-auto h-dvh flex-sm-shrink-0 py-10 px-5 bg-brand-accessible text-white border-r-4 border-r-brand">
      <AsoLogo lightMode={true} isResponsive={true} />
      <nav className="mt-10">
        <div className="flex flex-col gap-6">
          <NavLink href="/">Dashboard</NavLink>
          <NavLink href="/manage-orders">Manage Orders</NavLink>
          <NavLink href="/manage-products">Manage Products</NavLink>
          <NavLink href="/manage-colours">Manage Colours</NavLink>
          <NavLink href="/manage-requests">Messages</NavLink>
          {/* <NavLink href="/manage-discounts">Discounts</NavLink> */}
          {/* <NavLink href="/account">Profile</NavLink> */}
          <button
            type="button"
            onClick={() => logout()}
            className="text-left uppercase hover:text-brand py-3 lg:py-0 px-5 lg:px-0 font-bold text-sm"
          >
            Log out
          </button>
        </div>
      </nav>
    </div>
  );
};

export default Sidebar;
