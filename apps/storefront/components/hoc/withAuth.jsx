'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthProvider';
import MainLayout from '../layout/MainLayout';
import Spinner from '../anim/Spinner';
import Container from '../layout/Container';

const withAuth = (WrappedComponent) => {
  // Create a new component with authentication
  const ComponentWithAuth = (props) => {
    const { user, loading } = useAuth();
    const router = useRouter();

    useEffect(() => {
      if (!loading && !user) {
        router.push('/login');
      }
    }, [user, loading, router]);

    if (loading) {
      return (
        <MainLayout>
          <Container>
            <div className="text-center">
              <Spinner
                spinnerColor="text-primary"
                spinnerHeight="h-20"
                spinnerWidth="w-20"
              />
            </div>
          </Container>
        </MainLayout>
      );
    }

    return user ? <WrappedComponent {...props} /> : null;
  };

  // Set a display name for easier debugging
  ComponentWithAuth.displayName = `withAuth(${
    WrappedComponent.displayName || WrappedComponent.name || 'Component'
  })`;

  return ComponentWithAuth;
};

export default withAuth;
