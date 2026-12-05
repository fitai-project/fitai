import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./features/home/Home";
import Login from "./features/auth/Login";
import Signup from "./features/auth/Signup";
import SelectRole from "./features/auth/SelectRole";
import CompleteProfileGoogle from "./features/auth/CompleteProfile/CompleteProfileGoogle";
import Profile from "./features/profile/Profile";

import Dashboard from "./features/dashboard/Dashboard";
import CompleteProfile from "./features/auth/CompleteProfile";

import SearchCoaches from "./features/coaches/SearchCoaches";
import SearchGyms from "./features/gyms/SearchGyms";
import GymDetail from "./features/gyms_details/GymDetail";
import CoachDetail from "./features/coach_details/CoachDetail";
import CoachBookings from "./features/booking/coach/CoachBookings";
import MyReservations from "./features/booking/pratiquant/MyReservations";
import GymSubscribers from "./features/booking/gym/GymSubscribers";
import Favorites from "./features/favorites/Favorites";
import ErrorPage from "./features/Errors/Errors";
import ProtectedRoute from "./components/ProtectedRoute";
import BookingConfirmation from "./features/booking-confirmation/BookingConfirmation";


function App() {
  return (
  <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="login" element={<Login />} />
        <Route path="signup" element={<Signup />} />
        <Route path="/role" element={<SelectRole />} />
        <Route path="/complete-profile" element={<CompleteProfileGoogle />} />
        <Route path="/profile" element={<Profile />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/completeProfile" element={<CompleteProfile />} />

        <Route
          path="/gyms"
          element={
            <ProtectedRoute allowedRoles={["pratiquant"]}>
              <SearchGyms />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gym/:id"
          element={
            <ProtectedRoute allowedRoles={["pratiquant"]}>
              <GymDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/coaches"
          element={
            <ProtectedRoute allowedRoles={["pratiquant"]}>
              <SearchCoaches />
            </ProtectedRoute>
          }
        />
        <Route
          path="/coach/:id"
          element={
            <ProtectedRoute allowedRoles={["pratiquant"]}>
              <CoachDetail />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <ProtectedRoute allowedRoles={["coach"]}>
              <CoachBookings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-reservations"
          element={
            <ProtectedRoute allowedRoles={["pratiquant"]}>
              <MyReservations />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gym-reservations"
          element={
            <ProtectedRoute allowedRoles={["salle"]}>
              <GymSubscribers />
            </ProtectedRoute>
          }
        />
        <Route
          path="/favorites"
          element={
            <ProtectedRoute allowedRoles={["pratiquant"]}>
              <Favorites />
            </ProtectedRoute>
          }
        />
        <Route
          path="/gym/:id/classes"
          element={
            <ProtectedRoute allowedRoles={["pratiquant"]}>
              <BookingConfirmation />
            </ProtectedRoute>
          }
        />

        {/* Not Found route */}
        <Route path="*" element={<ErrorPage errNumber="404" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
