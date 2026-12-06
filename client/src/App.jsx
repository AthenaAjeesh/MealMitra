
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import StageRoadmapPage from './pages/StageRoadmapPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import MealsPage from './pages/MealsPage';
import ChefDashboardPage from './pages/ChefDashboardPage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import OrderSuccessPage from './pages/OrderSuccessPage';
import MyOrdersPage from './pages/MyOrdersPage';
import TrackOrderPage from './pages/TrackOrderPage';
import SubscribePage from './pages/SubscribePage';
import MySubscriptionsPage from './pages/MySubscriptionsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/meals" element={<MealsPage />} />

          <Route path="/subscribe" element={<SubscribePage />} />

          <Route
            path="/my-subscriptions"
            element={<MySubscriptionsPage />}
          />

          <Route path="/chef/dashboard" element={<ChefDashboardPage />} />

          <Route
            path="/plans"
            element={
              <StageRoadmapPage
                title="Meal Subscription Plans"
                stageLabel="Coming Soon"
                description="Choose flexible daily, weekly and monthly meal subscriptions."
              />
            }
          />

          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/order-success" element={<OrderSuccessPage />} />
          <Route path="/my-orders" element={<MyOrdersPage />} />
          <Route path="/track-order/:id" element={<TrackOrderPage />} />

          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route
            path="*"
            element={
              <StageRoadmapPage
                title="Page Not Found"
                stageLabel="404"
                description="The page you are looking for does not exist."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
