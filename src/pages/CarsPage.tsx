import React, { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { CarListing, useCars } from "../context/CarsContext";
import {
  Car,
  Search,
  Grid,
  List,
  ChevronLeft,
  ChevronRight,
  Star,
} from "lucide-react";
import { getImageUrl } from "../constants/backend";
import StartChatButton from "../components/StartChatButton";

const CarsPage: React.FC = () => {
  const { cars, searchCars } = useCars();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredCars, setFilteredCars] = useState<CarListing[]>([]);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    minPrice: "",
    maxPrice: "",
    make: "",
    year: "",
    fuelType: "",
    transmission: "",
  });

  const carsPerPage = 12;
  const category = searchParams.get("category");
  const search = searchParams.get("search");

  // Utility function to sort cars by premium priority
  const sortCarsByPriority = useCallback((carsToSort: CarListing[]) => {
    return [...carsToSort].sort((a, b) => {
      // First sort by premium status and priority
      if (a.is_premium_listing && !b.is_premium_listing) return -1;
      if (!a.is_premium_listing && b.is_premium_listing) return 1;

      // If both are premium, sort by priority score (higher first)
      if (a.is_premium_listing && b.is_premium_listing) {
        const priorityDiff =
          (b.premium_priority || 0) - (a.premium_priority || 0);
        if (priorityDiff !== 0) return priorityDiff;
      }

      // For same priority or non-premium cars, sort by creation date (newer first)
      const dateA = new Date(a.created_at || 0);
      const dateB = new Date(b.created_at || 0);
      return dateB.getTime() - dateA.getTime();
    });
  }, []);

  useEffect(() => {
    const search = searchParams.get("search") || "";
    setSearchTerm(search);

    let isCurrentSearch = true;
    if (search.trim()) {
      searchCars(search.trim()).then(searchResults => {
        if (!isCurrentSearch) return;
        setFilteredCars(sortCarsByPriority(searchResults));
        setCurrentPage(1);
      } else {
        const sortedCars = sortCarsByPriority(cars);
        setFilteredCars(sortedCars);
      }
    };

    fetchSearchResults();
  }, [searchParams, cars, searchCars]);

  useEffect(() => {
    const fetchCategoryOrSearch = async () => {
      if (search) {
        const searchResults = await searchCars(search);
        const sortedResults = sortCarsByPriority(searchResults);
        setFilteredCars(sortedResults);
        setSearchTerm(search);
      } else {
        const sortedCars = sortCarsByPriority(cars);
        setFilteredCars(sortedCars);
      }
    };

    fetchCategoryOrSearch();
  }, [search, cars, searchCars]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      window.history.replaceState(
        null,
        "",
        `?search=${encodeURIComponent(searchTerm)}`,
      );
      const results = await searchCars(searchTerm);
      const sortedResults = sortCarsByPriority(results);
      setFilteredCars(sortedResults);
      setCurrentPage(1);
    } else {
      window.history.replaceState(null, "", window.location.pathname);
      const sortedCars = sortCarsByPriority(cars);
      setFilteredCars(sortedCars);
    }

    return () => {
      isCurrentSearch = false;
    };
  }, [cars, search, searchCars, sortCarsByPriority]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const nextSearchParams = new URLSearchParams(searchParams);
    const query = searchTerm.trim();
    if (query) {
      nextSearchParams.set('search', query);
    } else {
      nextSearchParams.delete('search');
    }
    setSearchParams(nextSearchParams, { replace: true });
  };

  const handleFilterChange = (filterName: string, value: string) => {
    const newFilters = { ...filters, [filterName]: value };
    setFilters(newFilters);

    let filtered = cars;

    if (newFilters.minPrice) {
      filtered = filtered.filter(
        (car) => parseInt(car.price) >= parseInt(newFilters.minPrice),
      );
    }
    if (newFilters.maxPrice) {
      filtered = filtered.filter(
        (car) => parseInt(car.price) <= parseInt(newFilters.maxPrice),
      );
    }
    if (newFilters.make) {
      filtered = filtered.filter(
        (car) => car.brand.toLowerCase() === newFilters.make.toLowerCase(),
      );
    }
    if (newFilters.year) {
      filtered = filtered.filter(
        (car) => car.manufacture_year.toString() === newFilters.year,
      );
    }
    if (newFilters.fuelType) {
      filtered = filtered.filter(
        (car) =>
          car.fuel_type.toLowerCase() === newFilters.fuelType.toLowerCase(),
      );
    }
    if (newFilters.transmission) {
      filtered = filtered.filter(
        (car) =>
          car.transmission.toLowerCase() ===
          newFilters.transmission.toLowerCase(),
      );
    }

    // Sort filtered results with premium priority
    const sortedFiltered = sortCarsByPriority(filtered);
    setFilteredCars(sortedFiltered);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      minPrice: "",
      maxPrice: "",
      make: "",
      year: "",
      fuelType: "",
      transmission: "",
    });
    setSearchTerm("");
    const sortedCars = sortCarsByPriority(cars);
    setFilteredCars(sortedCars);
    setCurrentPage(1);
  };

  // Pagination
  const totalPages = Math.ceil(filteredCars.length / carsPerPage);
  const startIndex = (currentPage - 1) * carsPerPage;
  const endIndex = startIndex + carsPerPage;
  const currentCars = filteredCars.slice(startIndex, endIndex);

  // Count premium cars in current results
  const premiumCount = filteredCars.filter(
    (car) => car.is_premium_listing,
  ).length;

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {category
              ? `Browsing: ${category}`
              : search
                ? `Search Results for "${search}"`
                : "Browse Cars"}
          </h1>
          <div className="flex items-center gap-4 text-gray-600">
            <p>
              {filteredCars.length} car{filteredCars.length !== 1 ? "s" : ""}{" "}
              available
            </p>
            {premiumCount > 0 && (
              <div className="flex items-center gap-1 text-orange-600">
                <Star className="h-4 w-4 fill-current" />
                <span className="text-sm font-medium">
                  {premiumCount} Premium
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          {/* Search Bar */}
          <form onSubmit={handleSearch} className="mb-6">
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="text"
                  placeholder="Search by make, model, or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 bg-[#FE9F1C] text-white rounded-lg hover:bg-orange-600 transition-colors font-medium"
              >
                Search
              </button>
            </div>
          </form>

          {/* Filters */}
          <div className="space-y-4">
            {/* Row 1: Make and Price Range */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Make
                </label>
                <select
                  value={filters.make}
                  onChange={(e) => handleFilterChange("make", e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                >
                  <option value="">All Makes</option>
                  <option value="Acura">Acura</option>
                  <option value="Alfa Romeo">Alfa Romeo</option>
                  <option value="Aston Martin">Aston Martin</option>
                  <option value="Audi">Audi</option>
                  <option value="Bentley">Bentley</option>
                  <option value="BMW">BMW</option>
                  <option value="Buick">Buick</option>
                  <option value="Cadillac">Cadillac</option>
                  <option value="Chevrolet">Chevrolet</option>
                  <option value="Chrysler">Chrysler</option>
                  <option value="Citroën">Citroën</option>
                  <option value="Dodge">Dodge</option>
                  <option value="Ferrari">Ferrari</option>
                  <option value="Fiat">Fiat</option>
                  <option value="Ford">Ford</option>
                  <option value="Genesis">Genesis</option>
                  <option value="GMC">GMC</option>
                  <option value="Honda">Honda</option>
                  <option value="Hyundai">Hyundai</option>
                  <option value="Infiniti">Infiniti</option>
                  <option value="Jaguar">Jaguar</option>
                  <option value="Jeep">Jeep</option>
                  <option value="Kia">Kia</option>
                  <option value="Lamborghini">Lamborghini</option>
                  <option value="Land Rover">Land Rover</option>
                  <option value="Lexus">Lexus</option>
                  <option value="Lincoln">Lincoln</option>
                  <option value="Maserati">Maserati</option>
                  <option value="Mazda">Mazda</option>
                  <option value="McLaren">McLaren</option>
                  <option value="Mercedes-Benz">Mercedes-Benz</option>
                  <option value="MINI">MINI</option>
                  <option value="Mitsubishi">Mitsubishi</option>
                  <option value="Nissan">Nissan</option>
                  <option value="Peugeot">Peugeot</option>
                  <option value="Porsche">Porsche</option>
                  <option value="Ram">Ram</option>
                  <option value="Rolls-Royce">Rolls-Royce</option>
                  <option value="Subaru">Subaru</option>
                  <option value="Suzuki">Suzuki</option>
                  <option value="Tesla">Tesla</option>
                  <option value="Toyota">Toyota</option>
                  <option value="Volkswagen">Volkswagen</option>
                  <option value="Volvo">Volvo</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Min Price
                  </label>
                  <input
                    type="number"
                    placeholder="Min"
                    value={filters.minPrice}
                    onChange={(e) =>
                      handleFilterChange("minPrice", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Max Price
                  </label>
                  <input
                    type="number"
                    placeholder="Max"
                    value={filters.maxPrice}
                    onChange={(e) =>
                      handleFilterChange("maxPrice", e.target.value)
                    }
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            {/* Row 2: Year, Fuel Type, and Transmission */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year
                </label>
                <input
                  type="number"
                  placeholder="e.g., 2020"
                  value={filters.year}
                  onChange={(e) => handleFilterChange("year", e.target.value)}
                  min="1900"
                  max={new Date().getFullYear() + 1}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fuel Type
                </label>
                <select
                  value={filters.fuelType}
                  onChange={(e) =>
                    handleFilterChange("fuelType", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                >
                  <option value="">All Types</option>
                  <option value="Gasoline">Gasoline</option>
                  <option value="Electric">Electric</option>
                  <option value="Hybrid">Hybrid</option>
                  <option value="Diesel">Diesel</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Transmission
                </label>
                <select
                  value={filters.transmission}
                  onChange={(e) =>
                    handleFilterChange("transmission", e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
                >
                  <option value="">All Types</option>
                  <option value="Automatic">Automatic</option>
                  <option value="Manual">Manual</option>
                </select>
              </div>
            </div>

            {/* Row 3: Clear Filters Button */}
            <div className="flex justify-center">
              <button
                onClick={clearFilters}
                className="px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors font-medium"
              >
                Clear All Filters
              </button>
            </div>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600">View:</span>
            <div className="flex bg-gray-200 rounded-lg p-1">
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === "grid"
                    ? "bg-[#2EC4B6] text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === "list"
                    ? "bg-[#2EC4B6] text-white"
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Premium cars indicator */}
          {premiumCount > 0 && (
            <div className="text-sm text-gray-600">
              <span className="text-orange-600 font-medium">Premium cars</span>{" "}
              are shown first
            </div>
          )}
        </div>

        {/* Cars Grid/List */}
        {currentCars.length === 0 ? (
          <div className="text-center py-12">
            <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No cars found
            </h3>
            <p className="text-gray-600 mb-4">
              Try adjusting your filters to see more results.
            </p>
            <button
              onClick={clearFilters}
              className="px-6 py-2 bg-[#2EC4B6] text-white rounded-lg hover:bg-teal-600 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === "grid"
                  ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
                  : "space-y-4"
              }
            >
              {currentCars.map((car) => (
                <div
                  key={car.slug}
                  className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow ${
                    viewMode === "list" ? "flex" : ""
                  } ${car.is_premium_listing ? "ring-2 ring-orange-200" : ""}`}
                >
                  <div
                    className={viewMode === "list" ? "w-64 flex-shrink-0" : ""}
                  >
                    <div className="relative">
                      <img
                        src={getImageUrl(car.first_image)}
                        alt={`${car.brand} ${car.model}`}
                        className={`w-full object-cover ${viewMode === "list" ? "h-48" : "h-48"}`}
                      />
                      {/* Premium badge */}
                      {car.is_premium_listing && (
                        <div className="absolute top-2 left-2">
                          <span className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                            <Star className="h-3 w-3 fill-current" />
                            Premium
                          </span>
                        </div>
                      )}
                      {/* New badge */}
                      {car.is_new && (
                        <div
                          className={`absolute top-2 ${car.is_premium_listing ? "left-20" : "left-2"}`}
                        >
                          <span className="bg-blue-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
                            New
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                  <div
                    className={`p-4 ${viewMode === "list" ? "flex-1 flex flex-col justify-between" : ""}`}
                  >
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {car.manufacture_year} {car.brand} {car.model}
                      </h3>
                      <p className="text-2xl font-bold text-blue-600 mb-2">
                        ${car.price.toLocaleString()}
                      </p>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>{car.mileage.toLocaleString()} kilometers</p>
                        <p>
                          {car.fuel_type} • {car.transmission}
                        </p>
                        <p>{car.location}</p>
                      </div>
                    </div>
                    <div
                      className={`${viewMode === "list" ? "mt-4" : "mt-4"} space-y-2`}
                    >
                      <button
                        onClick={() =>
                          (window.location.href = `/cars/${car.slug}`)
                        }
                        className="w-full px-4 py-2 bg-[#2EC4B6] text-white rounded-lg hover:bg-teal-600 transition-colors"
                      >
                        View Details
                      </button>
                      <StartChatButton
                        carSlug={car.slug}
                        sellerUsername={car.seller}
                        variant="secondary"
                        size="md"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center space-x-2 mt-8">
                <button
                  onClick={() => goToPage(currentPage - 1)}
                  disabled={currentPage === 1}
                  className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <button
                      key={page}
                      onClick={() => goToPage(page)}
                      className={`px-4 py-2 rounded-lg transition-colors ${
                        currentPage === page
                          ? "bg-[#2EC4B6] text-white"
                          : "border border-gray-300 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </button>
                  ),
                )}

                <button
                  onClick={() => goToPage(currentPage + 1)}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded-lg border border-gray-300 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default CarsPage;
