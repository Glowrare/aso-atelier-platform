'use client';

import withAuth from '../hoc/withAuth';
import Sidebar from './Sidebar';

const SidebarLayout = ({ children }) => {
  return (
    <div className="flex gap-6 bg-background min-h-dvh">
      <Sidebar />
      <main className="py-10 flex-1 ml-56 px-5">{children}</main>
    </div>
  );
};

// export default SidebarLayout;
export default withAuth(SidebarLayout);
