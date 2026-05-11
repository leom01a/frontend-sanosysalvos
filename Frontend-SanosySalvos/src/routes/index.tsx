import { createBrowserRouter } from 'react-router-dom';
import { ProtectedRoute } from '@/auth/ProtectedRoute';
import { LandingPage } from '@/features/landing/LandingPage';
import { LoginPage } from '@/features/auth/LoginPage';
import { RegisterPage } from '@/features/auth/RegisterPage';
import { MapPage } from '@/features/map/MapPage';
import { ProfilePage } from '@/features/profile/ProfilePage';
import { UserProfilePage } from '@/features/user-profile/UserProfilePage';
import { RegisterVetPage } from '@/features/vet-register/RegisterVetPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/login',
    element: <LoginPage />,
  },
  {
    path: '/register',
    element: <RegisterPage />,
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/mapa',
        element: <MapPage />,
      },
      {
        path: '/perfil',
        element: <ProfilePage />,
      },
      {
        path: '/mi-perfil',
        element: <UserProfilePage />,
      },
      {
        path: '/registrar-veterinaria',
        element: <RegisterVetPage />,
      },
    ],
  },
]);
