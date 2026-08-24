import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router';
import Welcome from './pages/Welcome';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import MainLayout from './layouts/MainLayout';
import Home from './pages/Home';
import Courses from './pages/Courses';
import CourseDetail from './pages/CourseDetail';
import Store from './pages/Store';
import Community from './pages/Community';
import HireArtist from './pages/HireArtist';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Admin from './pages/Admin';
import { useAuth } from './context/AuthContext';

// Protected Route - uses AuthContext for reliable auth check
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><span>Loading...</span></div>;
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
}

// Admin-only route
function AdminRoute({ children }: { children: React.ReactNode }) {
  const { isAdmin, loading } = useAuth();
  if (loading) return <div className="min-h-screen flex items-center justify-center"><span>Loading...</span></div>;
  return isAdmin ? <>{children}</> : <Navigate to="/home" replace />;
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Welcome />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/register',
    element: <Register />,
  },
  {
    path: '/forgot-password',
    element: <ForgotPassword />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      { path: 'home',          element: <Home /> },
      { path: 'courses',       element: <Courses /> },
      { path: 'courses/:id',   element: <CourseDetail /> },
      { path: 'store',         element: <Store /> },
      { path: 'store/:id',     element: <Store /> },
      { path: 'community',     element: <Community /> },
      { path: 'hire-artist',   element: <HireArtist /> },
      { path: 'hire-artist/:id', element: <HireArtist /> },
      { path: 'cart',          element: <Cart /> },
      { path: 'checkout',      element: <Checkout /> },
      { path: 'dashboard',     element: <Dashboard /> },
      { path: 'profile',       element: <Profile /> },
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <Admin />
          </AdminRoute>
        ),
      },
    ],
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
