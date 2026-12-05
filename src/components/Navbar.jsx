import { useEffect, useRef, useState } from "react";
import { NavLink, Link } from "react-router-dom";
import { Heart, Menu, X } from "lucide-react";
import Button from "./Button";
import styles from "./Navbar.module.css";
import logo from "../assets/AppLogo.png";
import iconMap from "../config/iconMap";

import { useAuth } from "../context/AuthContext";
import UserProfileIcon from "./UserProfileIcon";
import { getAvatarUrl } from "../utils/getAvatarUrl";

const Navbar = ({ links = [], actionButton }) => {
  const { user } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navRef = useRef(null);

  const isLoggedIn = !!user;
  const isPratiquant = isLoggedIn && user.role === "pratiquant";

  useEffect(() => {
    if (!isMenuOpen) return;

    function handleKeyPress(e) {
      e.key === "Escape" && setIsMenuOpen(false);
    }

    function handleClickOutside(e) {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setIsMenuOpen(false);
      }
    }

    document.addEventListener("keydown", handleKeyPress);
    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("keydown", handleKeyPress);
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isMenuOpen]);

  return (
    <nav className={styles.navbar} ref={navRef}>
      <div className={styles.navbarContainer}>
        <div className={styles.navbarBrand}>
          {links.length > 0 && (
            <button
              type="button"
              className={styles.menuToggle}
              aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={isMenuOpen}
              onClick={() => setIsMenuOpen((prev) => !prev)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          )}

          <Link to="/">
            <img src={logo} alt="FitAI Logo" className={styles.navbarLogo} />
          </Link>
        </div>

        <div className={styles.navbarLinks}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                isActive
                  ? `${styles.navbarLink} ${styles.navbarLinkActive}`
                  : styles.navbarLink
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className={styles.navbarActions}>
          {isPratiquant && (
            <NavLink
              to="/favorites"
              aria-label="Mes favoris"
              className={({ isActive }) =>
                isActive
                  ? `${styles.favoriteLink} ${styles.favoriteLinkActive}`
                  : styles.favoriteLink
              }
            >
              <Heart size={22} strokeWidth={1.5} />
            </NavLink>
          )}

          {isLoggedIn ? (
            <UserProfileIcon
              userProfile={getAvatarUrl(user.avatar_url, user.role)}
              username={user.full_name}
              role={user.role}
            >
              <Link to="/profile">
                <p className={styles.userProfileBtns}>
                  <span className={styles.icons}>{iconMap.settings}</span>
                  Paramètre du profil
                </p>
              </Link>
            </UserProfileIcon>
          ) : (
            actionButton
          )}
        </div>
      </div>

      {isMenuOpen && links.length > 0 && (
        <div className={styles.mobileMenu}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setIsMenuOpen(false)}
              className={({ isActive }) =>
                isActive
                  ? `${styles.mobileLink} ${styles.mobileLinkActive}`
                  : styles.mobileLink
              }
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      )}
    </nav>
  );
};

export default Navbar;