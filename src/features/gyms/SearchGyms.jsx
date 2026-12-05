import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import PageHeader from "../../components/PageHeader";
import SearchBar from "../../components/SearchBar";
import FiltersBar from "./FiltersBar";
import ResultsHeader from "../../components/ResultsHeader";
import GymGrid from "./GymGrid";
import Pagination from "../../components/Pagination";
import Button from "../../components/Button";
import PageLoader from "../../components/PageLoader";
import { useAuth } from "../../context/AuthContext";
import { getNavLinksForRole } from "../../config/navLinksConfig";

import styles from "./SearchGyms.module.css";

const SearchGyms = () => {
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("");
  const [viewMode, setViewMode] = useState("list");
  const [activeFilters, setActiveFilters] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [gyms, setGyms] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [isLoading, setIsLoading] = useState(true);
  const [filterOptions, setFilterOptions] = useState({
    cities: [],
    priceRange: { min: 0, max: 0 },
    amenities: [],
  });
  const [favoriteIds, setFavoriteIds] = useState(new Set());

  // Fetch the favorites that has been added
  useEffect(() => {
    async function fetchFavorites() {
      try {
        const res = await fetch("http://localhost:5001/api/favorites", {
          credentials: "include",
        });

        if (!res.ok) return;
        const data = await res.json();
        setFavoriteIds(new Set(data.favoriteGymIds));
      } catch (err) {
        console.error(err);
      }
    }
    fetchFavorites();
  }, []);

  const handleToggleFavorite = async (id_gym) => {
    const isCurrentlyFavorited = favoriteIds.has(id_gym);

    setFavoriteIds((prev) => {
      const next = new Set(prev);
      isCurrentlyFavorited ? next.delete(id_gym) : next.add(id_gym);
      return next;
    });

    try {
      const res = await fetch(`http://localhost:5001/api/favorites/${id_gym}`, {
        method: isCurrentlyFavorited ? "DELETE" : "POST",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Échec de la mise à jour du favori");
    } catch (err) {
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        isCurrentlyFavorited ? next.add(id_gym) : next.delete(id_gym);
        return next;
      });
      console.error(err);
    }
  };

  // Fetch available filter options once on mount
  useEffect(() => {
    async function fetchFilterOptions() {
      try {
        const res = await fetch("http://localhost:5001/api/search/filters", {
          credentials: "include",
        });
        const data = await res.json();
        setFilterOptions(data);
      } catch (err) {
        console.error(err);
      }
    }
    fetchFilterOptions();
  }, []);

  // Fetch gyms whenever search/filters/page change
  useEffect(() => {
    const controller = new AbortController();

    async function fetchGyms() {
      try {
        const params = new URLSearchParams();
        if (searchQuery) params.set("q", searchQuery);
        params.set("page", currentPage);

        activeFilters.forEach((filter) => {
          const [type, value] = filter.split(":");
          if (type === "city") params.set("city", value);
          if (type === "amenity") {
            const existing = params.get("amenities");
            params.set("amenities", existing ? `${existing},${value}` : value);
          }
          if (type === "price") {
            const [min, max] = value.split("-");
            params.set("minPrice", min);
            if (max !== "plus") params.set("maxPrice", max);
          }
          if (type === "rating") params.set("minRating", value);
        });

        // Sorting
        if (sortBy) params.set("sort", sortBy);

        const res = await fetch(
          `http://localhost:5001/api/search/gyms?${params}`,
          {
            credentials: "include",
            signal: controller.signal,
          },
        );

        if (!res.ok) throw new Error("Erreur lors du chargement des salles");

        const data = await res.json();
        setGyms(data.gyms);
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

    // This delay is for performance: we don't fetch on every keystroke, we wait then fetch
    const delay = setTimeout(fetchGyms, 300);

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
        <PageHeader title="Entraînez-vous partout au Maroc" />

        <div className={styles.searchPageControls}>
          <SearchBar
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            viewMode={viewMode}
            onViewChange={setViewMode}
          />

          <FiltersBar
            activeFilters={activeFilters}
            onAddFilter={handleAddFilter}
            onRemoveFilter={handleRemoveFilter}
            onClearFilters={handleClearFilters}
            availableCities={filterOptions.cities}
            priceRange={filterOptions.priceRange}
            availableAmenities={filterOptions.amenities}
          />
        </div>

        {viewMode === "list" ? (
          <div className={styles.searchPageResultsArea}>
            <ResultsHeader
              resultCount={gyms.length}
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
                  <GymGrid
                    gyms={gyms}
                    favoriteIds={favoriteIds}
                    onToggleFavorite={handleToggleFavorite}
                  />
                  {gyms.length > 0 && (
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
        ) : (
          <div className={styles.searchPageMapView}>
            <p>Interactive Map View will be integrated here.</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default SearchGyms;
