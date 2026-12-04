
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import StageRoadmapPage from './pages/StageRoadmapPage';
import RegisterPage from './pages/RegisterPage';
import LoginPage from './pages/LoginPage';
import MealsPage from './pages/MealsPage';
import ChefDashboardPage from './pages/ChefDashboardPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />

          <Route 
            path="/meals" 
                element={
                <MealsPage/>
            } 
          />

          <Route 
            path="/chef/dashboard" 
              element={
                <ChefDashboardPage/>
             } 
          />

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

          <Route
            path="/cart"
            element={
              <StageRoadmapPage
                title="Your Meal Cart"
                stageLabel="Coming Soon"
                description="Your selected homemade meals will appear here."
              />
            }
          />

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
