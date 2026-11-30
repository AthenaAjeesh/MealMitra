import { BrowserRouter, Route, Routes } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import HomePage from './pages/HomePage';
import StageRoadmapPage from './pages/StageRoadmapPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route
            path="/meals"
            element={
              <StageRoadmapPage
                title="Explore Homemade Meals"
                stageLabel="Scheduled for Stage 5"
                description="Live MongoDB meal discovery, regional Taste of Home filters, veg/non-veg filters, and chef meal details will be connected once the Express backend and schemas are built in Stages 2–5."
              />
            }
          />
          <Route
            path="/plans"
            element={
              <StageRoadmapPage
                title="Meal Subscription Plans"
                stageLabel="Scheduled for Stage 8"
                description="Daily, Weekly, and Monthly subscription enrollment with pause, resume, and cancellation controls will be implemented in Stage 8."
              />
            }
          />
          <Route
            path="/cart"
            element={
              <StageRoadmapPage
                title="Your Meal Cart"
                stageLabel="Scheduled for Stage 6"
                description="Persistent database-backed cart, delivery slot selection, and checkout will be implemented in Stage 6."
              />
            }
          />
          <Route
            path="/login"
            element={
              <StageRoadmapPage
                title="Sign In to MealMitra"
                stageLabel="Scheduled for Stage 4"
                description="JWT authentication and role-based login for Customers, Home Chefs, and Administrators will be implemented in Stage 4."
              />
            }
          />
          <Route
            path="/register"
            element={
              <StageRoadmapPage
                title="Create Your Account"
                stageLabel="Scheduled for Stage 4"
                description="Customer and Home Chef registration with password hashing and validation will be implemented in Stage 4."
              />
            }
          />
          <Route
            path="*"
            element={
              <StageRoadmapPage
                title="Page Not Found"
                stageLabel="404"
                description="The page you are looking for does not exist. Return to the MealMitra homepage to explore homemade meals."
              />
            }
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
