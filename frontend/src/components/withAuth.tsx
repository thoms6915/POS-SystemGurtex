'use client';

import { useSelector } from 'react-redux';
import { RootState } from '@/lib/redux/store';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { CircularProgress, Box } from '@mui/material';

const withAuth = <P extends object>(WrappedComponent: React.ComponentType<P>) => {
    const AuthComponent = (props: P) => {
        const { isAuthenticated, loading } = useSelector((state: RootState) => state.auth);
        const router = useRouter();

        useEffect(() => {
            // Redirect if not authenticated and auth state is no longer loading
            if (!loading && !isAuthenticated) {
                router.replace('/login');
            }
        }, [isAuthenticated, loading, router]);

        // Show a loading spinner while we are determining auth state
        if (loading || !isAuthenticated) {
            return (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
                    <CircularProgress />
                </Box>
            );
        }

        // If authenticated, render the wrapped component
        return <WrappedComponent {...props} />;
    };

    // Set a display name for the HOC for better debugging
    AuthComponent.displayName = `withAuth(${WrappedComponent.displayName || WrappedComponent.name || 'Component'})`;

    return AuthComponent;
};

export default withAuth;
