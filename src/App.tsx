import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import IntersectObserver from '@/components/common/IntersectObserver';
import { Toaster } from '@/components/ui/sonner';

import routes from './routes';

import { AuthProvider } from '@/contexts/AuthContext';
import { RouteGuard } from '@/components/common/RouteGuard';
import { CartProvider } from '@/contexts/CartContext';
import Header from '@/components/layout/Header';
import Sidebar from '@/components/layout/Sidebar';

const App: React.FC = () => {
  const renderRoutes = (routeConfigs: any[]) => {
    return routeConfigs.map((route, index) => (
      <Route
        key={index}
        path={route.path}
        element={route.element}
      >
        {route.children && renderRoutes(route.children)}
      </Route>
    ));
  };

  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <RouteGuard>
            <IntersectObserver />
            <Routes>
              {renderRoutes(routes)}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
            <Toaster />
          </RouteGuard>
        </CartProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;
