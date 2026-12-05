import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CompleteProfileCoach from "./CompleteProfile/CompleteProfileCoach";
import CompleteProfileGym from "./CompleteProfile/CompleteProfileGym";
import PageLoader from "../../components/PageLoader";

function CompleteProfile() {
  const [profile, setProfile] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchProfile() {
      try {
        const res = await fetch("http://localhost:5001/api/user/profile", {
          credentials: "include",
        });
        const data = await res.json();
        setProfile(data);

        // Verify if the minimum input fields are filled
        const isComplete = checkMinimumRequirements(data);
        if (isComplete) {
          navigate("/dashboard");
        }
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    }
    fetchProfile();
  }, []);

  if (isLoading) return <PageLoader />;
  if (!profile) return <p>Erreur lors du chargement du profil</p>;

  switch (profile.role) {
    case "coach":
      return <CompleteProfileCoach />;
    case "salle":
      return <CompleteProfileGym />;
    case "pratiquant":
      navigate("/dashboard");
      return null;
    default:
      navigate("/role");
      return null;
  }
}

function checkMinimumRequirements(profile) {
  if (profile.role === "coach") {
    return (
      profile.has_availabilities === true &&
      Array.isArray(profile.specialite) &&
      profile.specialite.length > 0
    );
  }
  if (profile.role === "salle") {
    return (
      profile.photos_count >= 3 &&
      Boolean(profile.adresse?.trim()) &&
      profile.has_opening_hours === true
    );
  }
  return true;
}

export default CompleteProfile;
