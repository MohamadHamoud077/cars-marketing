import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useCars } from '../context/CarsContext';
import { Car, Search, Filter, Grid, List, ChevronLeft, ChevronRight } from 'lucide-react';

const CarsPage: React.FC = () => {
  const { cars, searchCars, filterByCategory } = useCars();
  const [searchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCars, setFilteredCars] = useState(cars);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    make: '',
    year: '',
    fuelType: '',
    transmission: ''
  });

  const carsPerPage = 12;
  const category = searchParams.get('category');
  const search = searchParams.get('search');

  useEffect(() => {
    if (category) {
      const categoryResults = filterByCategory(category);
      setFilteredCars(categoryResults);
    } else if (search) {
      const searchResults = searchCars(search);
      setFilteredCars(searchResults);
      setSearchTerm(search);
    } else {
      setFilteredCars(cars);
    }
  }, [category, search, cars, filterByCategory, searchCars]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      const results = searchCars(searchTerm);
      setFilteredCars(results);
      setCurrentPage(1);
    } else {
      setFilteredCars(cars);
    }
  };

  const handleFilterChange = (filterName: string, value: string) => {
    const newFilters = { ...filters, [filterName]: value };
    setFilters(newFilters);
    
    let filtered = cars;
    
    if (newFilters.minPrice) {
      filtered = filtered.filter(car => car.price >= parseInt(newFilters.minPrice));
    }
    if (newFilters.maxPrice) {
      filtered = filtered.filter(car => car.price <= parseInt(newFilters.maxPrice));
    }
    if (newFilters.make) {
      filtered = filtered.filter(car => car.make.toLowerCase().includes(newFilters.make.toLowerCase()));
    }
    if (newFilters.year) {
      filtered = filtered.filter(car => car.year.toString() === newFilters.year);
    }
    if (newFilters.fuelType) {
      filtered = filtered.filter(car => car.fuelType.toLowerCase() === newFilters.fuelType.toLowerCase());
    }
    if (newFilters.transmission) {
      filtered = filtered.filter(car => car.transmission.toLowerCase() === newFilters.transmission.toLowerCase());
    }
    
    setFilteredCars(filtered);
    setCurrentPage(1);
  };

  const clearFilters = () => {
    setFilters({
      minPrice: '',
      maxPrice: '',
      make: '',
      year: '',
      fuelType: '',
      transmission: ''
    });
    setSearchTerm('');
    setFilteredCars(cars);
    setCurrentPage(1);
  };

  // Pagination
  const totalPages = Math.ceil(filteredCars.length / carsPerPage);
  const startIndex = (currentPage - 1) * carsPerPage;
  const endIndex = startIndex + carsPerPage;
  const currentCars = filteredCars.slice(startIndex, endIndex);

  const goToPage = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {category ? `Browsing: ${category}` : search ? `Search Results for "${search}"` : 'Browse Cars'}
          </h1>
          <p className="text-gray-600">
            {filteredCars.length} car{filteredCars.length !== 1 ? 's' : ''} available
          </p>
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
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Min Price</label>
              <input
                type="number"
                placeholder="$0"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Max Price</label>
              <input
                type="number"
                placeholder="$100,000"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
              <select
                value={filters.make}
                onChange={(e) => handleFilterChange('make', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
              >
                <option value="">All Makes</option>
                <option value="Toyota">Toyota</option>
                <option value="Honda">Honda</option>
                <option value="BMW">BMW</option>
                <option value="Mercedes">Mercedes</option>
                <option value="Tesla">Tesla</option>
                <option value="Ford">Ford</option>
                <option value="Lexus">Lexus</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
              <select
                value={filters.year}
                onChange={(e) => handleFilterChange('year', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
              >
                <option value="">All Years</option>
                {Array.from({ length: 10 }, (_, i) => 2024 - i).map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Fuel Type</label>
              <select
                value={filters.fuelType}
                onChange={(e) => handleFilterChange('fuelType', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#2EC4B6] focus:border-transparent"
              >
                <option value="">All Types</option>
                <option value="Gasoline">Gasoline</option>
                <option value="Electric">Electric</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Diesel">Diesel</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={clearFilters}
                className="w-full px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
              >
                Clear Filters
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
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'grid' 
                    ? 'bg-[#2EC4B6] text-white' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <Grid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-md transition-colors ${
                  viewMode === 'list' 
                    ? 'bg-[#2EC4B6] text-white' 
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Cars Grid/List */}
        {currentCars.length === 0 ? (
          <div className="text-center py-12">
            <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No cars found</h3>
            <p className="text-gray-600 mb-4">Try adjusting your filters to see more results.</p>
            <button
              onClick={clearFilters}
              className="px-6 py-2 bg-[#2EC4B6] text-white rounded-lg hover:bg-teal-600 transition-colors"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <>
            <div className={viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6' 
              : 'space-y-4'
            }>
              {currentCars.map((car) => (
                <div
                  key={car.id}
                  className={`bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow ${
                    viewMode === 'list' ? 'flex' : ''
                  }`}
                >
                  <div className={viewMode === 'list' ? 'w-64 flex-shrink-0' : ''}>
                    <img
                      src={car.image}
                      alt={`${car.make} ${car.model}`}
                      className={`w-full object-cover ${viewMode === 'list' ? 'h-48' : 'h-48'}`}
                    />
                  </div>
                  <div className={`p-4 ${viewMode === 'list' ? 'flex-1 flex flex-col justify-between' : ''}`}>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-1">
                        {car.year} {car.make} {car.model}
                      </h3>
                      <p className="text-2xl font-bold text-[#2EC4B6] mb-2">
                        ${car.price.toLocaleString()}
                      </p>
                      <div className="text-sm text-gray-600 space-y-1">
                        <p>{car.mileage.toLocaleString()} miles</p>
                        <p>{car.fuelType} • {car.transmission}</p>
                        <p>{car.location}</p>
                      </div>
                    </div>
                    <div className={`${viewMode === 'list' ? 'mt-4' : 'mt-4'} space-y-2`}>
                      <button
                        onClick={() => window.location.href = `/car/${car.id}`}
                        className="w-full px-4 py-2 bg-[#2EC4B6] text-white rounded-lg hover:bg-teal-600 transition-colors"
                      >
                        View Details
                      </button>
                      <button className="w-full px-4 py-2 bg-[#FE9F1C] text-white rounded-lg hover:bg-orange-600 transition-colors">
                        Contact Seller
                      </button>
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
                
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => goToPage(page)}
                    className={`px-4 py-2 rounded-lg transition-colors ${
                      currentPage === page
                        ? 'bg-[#2EC4B6] text-white'
                        : 'border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                ))}
                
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