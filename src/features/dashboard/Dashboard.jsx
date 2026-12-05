import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import PageLoader from "../../components/PageLoader";
import CoachDashboard from "./coach/CoachDashboard";
import GymDashboard from "./gym/GymDashboard";
import PratiquantDashboard from "./pratiquant/PratiquantDashboard";

function Dashboard() {
  const { user, loading } = useAuth();

  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;

  switch (user.role) {
    case "coach":
      return <CoachDashboard />;
    case "salle":
      return <GymDashboard />;
    case "pratiquant":
      return <PratiquantDashboard />;
    default:
      return <Navigate to="/login" replace />;
  }
}

export default Dashboard;
