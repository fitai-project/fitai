import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import PageHeader from "../../components/PageHeader";
import SearchBar from "../../components/SearchBar";
import FiltersBar from "./FiltersBar";
import ResultsHeader from "../../components/ResultsHeader";
import CoachGrid from "./CoachGrid";
import Pagination from "../../components/Pagination";
import Button from "../../components/Button";
import PageLoader from "../../components/PageLoader";
import { useAuth } from "../../context/AuthContext";
import { getNavLinksForRole } from "../../config/navLinksConfig";

import styles from "./SearchCoaches.module.css";

const SearchCoaches = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [activeFilters, setActiveFilters] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [coaches, setCoaches] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [filterOptions, setFilterOptions] = useState({
    cities: [],
    priceRange: { min: 0, max: 0 },
    specialties: [],
  });
  const [favoriteIds, setFavoriteIds] = useState(new Set());

  // Fetch the favorites that have been added
  useEffect(() => {
    async function fetchFavorites() {
      try {
        const res = await fetch("http://localhost:5001/api/favorites", {
          credentials: "include",
        });

        if (!res.ok) return;
        const data = await res.json();
        setFavoriteIds(new Set(data.favoriteCoachIds));
      } catch (err) {
        console.error(err);
      }
    }
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (id_coach) => {
    const isCurrentlyFavorited = favoriteIds.has(id_coach);

    setFavoriteIds((prev) => {
      const next = new Set(prev);
      isCurrentlyFavorited ? next.delete(id_coach) : next.add(id_coach);
      return next;
    });

    try {
      const res = await fetch(
        `http://localhost:5001/api/favorites/coach/${id_coach}`,
        {
          method: isCurrentlyFavorited ? "DELETE" : "POST",
          credentials: "include",
        },
      );
      if (!res.ok) throw new Error("Échec de la mise à jour du favori");
    } catch (err) {
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        isCurrentlyFavorited ? next.add(id_coach) : next.delete(id_coach);
        return next;
      });
      console.error(err);
    }
  };

  useEffect(() => {
    async function fetchFilterOptions() {
      try {
        const res = await fetch(
          "http://localhost:5001/api/search/coach-filters",
          {
            credentials: "include",
          },
        );
        const data = await res.json();
        setFilterOptions(data);
      } catch (err) {
        console.error(err);
      }
    }
    fetchFilterOptions();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchCoaches() {
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.set("q", searchQuery);
        params.set("page", currentPage);

        activeFilters.forEach((filter) => {
          const [type, value] = filter.split(":");

          if (type === "city") {
            params.set("city", value);
          }

          if (type === "specialty") {
            params.append("specialty", value);
          }

          if (type === "price") {
            const [min, max] = value.split("-");
            params.set("minPrice", min);

            if (max !== "plus") {
              params.set("maxPrice", max);
            }
          }

          if (type === "rating") {
            params.set("minRating", value);
          }
        });

        if (sortBy) params.set("sort", sortBy);

        const res = await fetch(
          `http://localhost:5001/api/search/coaches?${params}`,
          { credentials: "include", signal: controller.signal },
        );

        if (!res.ok) throw new Error("Erreur lors du chargement des coachs");

        const data = await res.json();
        setCoaches(data.coaches);
        setTotalPages(data.totalPages);
        setMessage({ type: "", text: "" });
      } catch (err) {
        if (err.name !== "AbortError") {
          setMessage({ type: "error", text: err.message });
        }
      } finally {
        setIsLoading(false);
      }
    }

    const delay = setTimeout(fetchCoaches, 300);

    return () => {
      clearTimeout(delay);
      controller.abort();
    };
  }, [searchQuery, activeFilters, currentPage, sortBy]);

  const handleAddFilter = (newFilter) => {
    if (!activeFilters.includes(newFilter)) {
      setActiveFilters([...activeFilters, newFilter]);
    }
    setCurrentPage(1);
  };

  const handleRemoveFilter = (filterToRemove) => {
    setActiveFilters(activeFilters.filter((f) => f !== filterToRemove));
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setActiveFilters([]);
    setCurrentPage(1);
  };

  return (
    <div className={styles.searchPage}>
      <Navbar
        links={getNavLinksForRole(user?.role)}
        actionButton={
          <Link to="/login">
            <Button variant="primary" shape="cut-corner">
              SIGN IN
            </Button>
          </Link>
        }
      />

      <main className={styles.searchPageContent}>
        <PageHeader title="Trouvez votre coach" />

        <div className={styles.searchPageControls}>
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
          />

          <FiltersBar
            activeFilters={activeFilters}
            onAddFilter={handleAddFilter}
            onRemoveFilter={handleRemoveFilter}
            onClearFilters={handleClearFilters}
            availableCities={filterOptions.cities}
            priceRange={filterOptions.priceRange}
            availableSpecialties={filterOptions.specialties}
          />
        </div>

        <div className={styles.searchPageResultsArea}>
          <ResultsHeader
            resultCount={coaches.length}
            itemLabel="COACHS"
            location="MOROCCO"
            sortBy={sortBy}
            onSortChange={(value) => {
              setSortBy(value);
              setCurrentPage(1);
            }}
          />

          <div className={styles.searchPageGridContainer}>
            {isLoading ? (
              <PageLoader fullScreen={false} />
            ) : message.type === "error" ? (
              <p>{message.text}</p>
            ) : (
              <>
                <CoachGrid
                  coaches={coaches}
                  favoriteIds={favoriteIds}
                  onToggleFavorite={handleToggleFavorite}
                />
                {coaches.length > 0 && (
                  <Pagination
                    currentPage={currentPage}
                    totalPages={totalPages}
                    onPageChange={setCurrentPage}
                  />
                )}
              </>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default SearchCoaches;
