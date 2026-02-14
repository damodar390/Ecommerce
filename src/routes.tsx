import Home from './pages/Home';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import PaymentSuccess from './pages/PaymentSuccess';
import OrderHistory from './pages/OrderHistory';
import Profile from './pages/Profile';
import Login from './pages/Login';
import AdminDashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import AdminOrders from './pages/admin/Orders';
import AdminUsers from './pages/admin/Users';
import AdminLayout from './components/layout/AdminLayout';
import MainLayout from './components/layout/MainLayout';
import { AdminGuard } from './components/common/AdminGuard';
import type { ReactNode } from 'react';

interface RouteConfig {
  name: string;
  path: string;
  element: ReactNode;
  children?: RouteConfig[];
}

const routes: RouteConfig[] = [
  {
    name: 'Admin',
    path: '/admin',
    element: <AdminGuard><AdminLayout /></AdminGuard>,
    children: [
      { name: 'Dashboard', path: '', element: <AdminDashboard /> },
      { name: 'Products', path: 'products', element: <AdminProducts /> },
      { name: 'Orders', path: 'orders', element: <AdminOrders /> },
      { name: 'Users', path: 'users', element: <AdminUsers /> },
    ]
  },
  {
    name: 'Main',
    path: '/',
    element: <MainLayout />,
    children: [
      {
        name: 'Home',
        path: '',
        element: <Home />,
      },
      {
        name: 'Product Detail',
        path: 'product/:id',
        element: <ProductDetail />,
      },
      {
        name: 'Cart',
        path: 'cart',
        element: <Cart />,
      },
      {
        name: 'Checkout',
        path: 'checkout',
        element: <Checkout />,
      },
      {
        name: 'Payment Success',
        path: 'payment-success',
        element: <PaymentSuccess />,
      },
      {
        name: 'Order History',
        path: 'orders',
        element: <OrderHistory />,
      },
      {
        name: 'Profile',
        path: 'profile',
        element: <Profile />,
      },
      {
        name: 'Login',
        path: 'login',
        element: <Login />,
      },
    ]
  },
];

export default routes;

