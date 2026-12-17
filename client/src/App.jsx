import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Toast } from './components/Toast';
import { AdminLayout } from './layouts/AdminLayout';
import { CustomerLayout } from './layouts/CustomerLayout';
import { KitchenLayout } from './layouts/KitchenLayout';
import { AdminDashboardPage } from './pages/admin/AdminDashboardPage';
import BillingManagementPage from './pages/admin/BillingManagementPage';
import MenuManagementPage from './pages/admin/MenuManagementPage';
import OrdersPage from './pages/admin/OrdersPage';
import StaffManagementPage from './pages/admin/StaffManagementPage';
import TableManagementPage from './pages/admin/TableManagementPage';
import { LoginPage } from './pages/auth/LoginPage';
import { BillPage } from './pages/customer/BillPage';
import { CartPage } from './pages/customer/CartPage';
import { CheckoutPage } from './pages/customer/CheckoutPage';
import { CustomerHomePage } from './pages/customer/CustomerHomePage';
import { CustomerInfoPage } from './pages/customer/CustomerInfoPage';
import { MenuPage } from './pages/customer/MenuPage';
import { OrderTrackingPage } from './pages/customer/OrderTrackingPage';
import { ProductDetailPage } from './pages/customer/ProductDetailPage';
import { KitchenBoardPage } from './pages/kitchen/KitchenBoardPage';
import { WaiterDashboardPage } from './pages/waiter/WaiterDashboardPage';
import { fetchMeAsync } from './redux/slices/authSlice';
import { fetchCategories, fetchProducts } from './redux/slices/menuSlice';
import { fetchOrders, upsertOrderFromSocket } from './redux/slices/orderSlice';
import { getSocket } from './services/socket';

export default function App() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const activeTable = useSelector((state) => state.ui.activeTableNumber);

  useEffect(() => {
    dispatch(fetchOrders());
    dispatch(fetchCategories());
    dispatch(fetchProducts());
    if (token) {
      dispatch(fetchMeAsync());
    }
  }, [dispatch, token]);

  useEffect(() => {
    const socket = getSocket(token);
    const joinTableRoom = () => {
      if (activeTable) {
        socket.emit('join:table', activeTable);
      }
    };

    const handleOrderEvent = (order) => {
      if (order) dispatch(upsertOrderFromSocket(order));
    };

    joinTableRoom();
    socket.on('connect', joinTableRoom);
    socket.on('order:created', handleOrderEvent);
    socket.on('order:statusChanged', handleOrderEvent);

    return () => {
      socket.off('connect', joinTableRoom);
      socket.off('order:created', handleOrderEvent);
      socket.off('order:statusChanged', handleOrderEvent);
    };
  }, [dispatch, token, activeTable]);

  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />

          <Route element={<CustomerLayout />}>
            <Route path="/" element={<CustomerHomePage />} />
            <Route path="/table/:tableId" element={<CustomerHomePage />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/menu/:itemId" element={<ProductDetailPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route path="/track" element={<OrderTrackingPage />} />
            <Route path="/track/:orderId" element={<OrderTrackingPage />} />
            <Route path="/bill" element={<BillPage />} />
            <Route path="/bill/:sessionId" element={<BillPage />} />
            <Route path="/about" element={<CustomerInfoPage section="about" />} />
            <Route path="/contact" element={<CustomerInfoPage section="contact" />} />
            <Route path="/faqs" element={<CustomerInfoPage section="faqs" />} />
            <Route path="/privacy" element={<CustomerInfoPage section="privacy" />} />
            <Route path="/terms" element={<CustomerInfoPage section="terms" />} />
            <Route path="/feedback" element={<CustomerInfoPage section="feedback" />} />
          </Route>

          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<AdminDashboardPage />} />
            <Route path="menu" element={<MenuManagementPage />} />
            <Route path="orders" element={<OrdersPage />} />
            <Route path="billing" element={<BillingManagementPage />} />
            <Route path="tables" element={<TableManagementPage />} />
            <Route path="staff" element={<StaffManagementPage />} />
          </Route>

          <Route
            path="/kitchen"
            element={
              <ProtectedRoute allowedRoles={['admin', 'kitchen']}>
                <KitchenLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<KitchenBoardPage />} />
          </Route>

          <Route
            path="/waiter"
            element={
              <ProtectedRoute allowedRoles={['admin', 'waiter']}>
                <WaiterDashboardPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <Toast />
      </BrowserRouter>
    </MotionConfig>
  );
}
