export const roleNavLinks = {
  coach: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/my-bookings", label: "Mes réservations" },
  ],
  salle: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/gym-reservations", label: "Mes réservations" },
  ],
  pratiquant: [
    { to: "/dashboard", label: "Dashboard" },
    { to: "/gyms", label: "Salles" },
    { to: "/coaches", label: "Coaches" },
    { to: "/my-reservations", label: "Mes réservations" },
  ],
};

export function getNavLinksForRole(role) {
  return roleNavLinks[role] || [{ to: "/dashboard", label: "Dashboard" }];
}