// utils/carSorting.ts
// Utility functions for sorting cars with premium priority

// Type definitions
import { CarListing } from "../context/CarsContext";

export interface CarFilters {
  minPrice?: string;
  maxPrice?: string;
  make?: string;
  year?: string;
  fuelType?: string;
  transmission?: string;
  location?: string;
}

export interface CarsStats {
  total: number;
  featured: number;
  regular: number;
  featuredPercentage: number;
}

/**
 * Sort cars by premium priority
 * Featured cars come first, sorted by priority score (higher first)
 * Non-featured cars are sorted by creation date (newer first)
 * 
 * @param cars - Array of car objects
 * @returns Sorted array of cars
 */
export const sortCarsByPriority = (cars: CarListing[]): CarListing[] => {
  if (!Array.isArray(cars)) return [];
  
  return [...cars].sort((a: CarListing, b: CarListing) => {
    // First sort by premium status
    if (a.is_premium_listing && !b.is_premium_listing) return -1;
    if (!a.is_premium_listing && b.is_premium_listing) return 1;
    
    // If both are premium, sort by priority score (higher first)
    if (a.is_premium_listing && b.is_premium_listing) {
      const priorityDiff = (b.premium_priority || 0) - (a.premium_priority || 0);
      if (priorityDiff !== 0) return priorityDiff;
    }
    
    // For same priority or non-premium cars, sort by creation date (newer first)
    const dateA = new Date(a.created_at || 0);
    const dateB = new Date(b.created_at || 0);
    return dateB.getTime() - dateA.getTime();
  });
};

/**
 * Filter cars and then sort by premium priority
 * 
 * @param cars - Array of car objects
 * @param filters - Filter criteria
 * @returns Filtered and sorted array of cars
 */
export const filterAndSortCars = (cars: CarListing[], filters: CarFilters): CarListing[] => {
  if (!Array.isArray(cars)) return [];
  
  let filtered = cars;
  
  // Apply filters
  if (filters.minPrice) {
    filtered = filtered.filter((car: CarListing) => 
      parseFloat(car.price.toString()) >= parseFloat(filters.minPrice!)
    );
  }
  
  if (filters.maxPrice) {
    filtered = filtered.filter((car: CarListing) => 
      parseFloat(car.price.toString()) <= parseFloat(filters.maxPrice!)
    );
  }
  
  if (filters.make) {
    filtered = filtered.filter((car: CarListing) => 
      car.brand.toLowerCase().includes(filters.make!.toLowerCase())
    );
  }
  
  if (filters.year) {
    filtered = filtered.filter((car: CarListing) => 
      car.manufacture_year.toString() === filters.year!.toString()
    );
  }
  
  if (filters.fuelType) {
    filtered = filtered.filter((car: CarListing) => 
      car.fuel_type.toLowerCase() === filters.fuelType!.toLowerCase()
    );
  }
  
  if (filters.transmission) {
    filtered = filtered.filter((car: CarListing) => 
      car.transmission.toLowerCase() === filters.transmission!.toLowerCase()
    );
  }
  
  if (filters.location) {
    filtered = filtered.filter((car: CarListing) => 
      car.location.toLowerCase().includes(filters.location!.toLowerCase())
    );
  }
  
  // Sort by premium priority
  return sortCarsByPriority(filtered);
};

/**
 * Get featured cars only, sorted by priority
 * 
 * @param cars - Array of car objects
 * @returns Featured cars sorted by priority
 */
export const getFeaturedCars = (cars: CarListing[]): CarListing[] => {
  if (!Array.isArray(cars)) return [];
  
  const featuredCars = cars.filter((car: CarListing) => car.is_premium_listing);
  return sortCarsByPriority(featuredCars);
};

/**
 * Get non-featured cars only, sorted by creation date
 * 
 * @param cars - Array of car objects
 * @returns Non-featured cars sorted by creation date
 */
export const getRegularCars = (cars: CarListing[]): CarListing[] => {
  if (!Array.isArray(cars)) return [];
  
  const regularCars = cars.filter((car: CarListing) => !car.is_premium_listing);
  return regularCars.sort((a: CarListing, b: CarListing) => {
    const dateA = new Date(a.created_at || 0);
    const dateB = new Date(b.created_at || 0);
    return dateB.getTime() - dateA.getTime();
  });
};

/**
 * Get cars statistics
 * 
 * @param cars - Array of car objects
 * @returns Statistics about the cars
 */
export const getCarsStats = (cars: CarListing[]): CarsStats => {
  if (!Array.isArray(cars)) {
    return {
      total: 0,
      featured: 0,
      regular: 0,
      featuredPercentage: 0
    };
  }
  
  const total = cars.length;
  const featured = cars.filter((car: CarListing) => car.is_premium_listing).length;
  const regular = total - featured;
  const featuredPercentage = total > 0 ? Math.round((featured / total) * 100) : 0;
  
  return {
    total,
    featured,
    regular,
    featuredPercentage
  };
};

/**
 * Check if a car's featured status is still active
 * 
 * @param car - Car object
 * @returns Whether the featured status is active
 */
export const isFeaturedActive = (car: CarListing): boolean => {
  if (!car.is_premium_listing) return false;
  if (!car.premium_expiration_date) return true; // If no expiry date, consider it active
  
  const now = new Date();
  const expiryDate = new Date(car.premium_expiration_date);
  return expiryDate > now;
};

/**
 * Get priority badge text based on premium priority score
 * 
 * @param priority - Premium priority score
 * @returns Badge text
 */
export const getPriorityBadgeText = (priority: number): string => {
  if (priority >= 300) return 'Featured Plus';
  if (priority >= 200) return 'Featured';
  if (priority >= 100) return 'Featured';
  return 'Standard';
};

/**
 * Get priority badge color based on premium priority score
 * 
 * @param priority - Premium priority score
 * @returns Tailwind color classes
 */
export const getPriorityBadgeColor = (priority: number): string => {
  if (priority >= 300) return 'bg-gradient-to-r from-purple-500 to-pink-500';
  if (priority >= 200) return 'bg-gradient-to-r from-yellow-400 to-orange-500';
  if (priority >= 100) return 'bg-gradient-to-r from-blue-400 to-blue-600';
  return 'bg-gray-400';
};

/**
 * Group cars into sets for carousel display
 * 
 * @param cars - Array of car objects
 * @param itemsPerSet - Number of items per set (default: 3)
 * @returns Array of car sets
 */
export const groupCarsIntoSets = (cars: CarListing[], itemsPerSet: number = 3): CarListing[][] => {
  if (!Array.isArray(cars)) return [];
  
  const sets: CarListing[][] = [];
  for (let i = 0; i < cars.length; i += itemsPerSet) {
    sets.push(cars.slice(i, i + itemsPerSet));
  }
  return sets;
};

/**
 * Search cars by term and maintain priority sorting
 * 
 * @param cars - Array of car objects
 * @param searchTerm - Search term
 * @returns Filtered and sorted cars matching search term
 */
export const searchCarsWithPriority = (cars: CarListing[], searchTerm: string): CarListing[] => {
  if (!Array.isArray(cars) || !searchTerm.trim()) return sortCarsByPriority(cars);
  
  const term = searchTerm.toLowerCase().trim();
  
  const matchingCars = cars.filter((car: CarListing) => {
    return (
      car.brand.toLowerCase().includes(term) ||
      car.model.toLowerCase().includes(term) ||
      car.location.toLowerCase().includes(term) ||
      car.fuel_type.toLowerCase().includes(term) ||
      car.transmission.toLowerCase().includes(term) ||
      car.color.toLowerCase().includes(term) ||
      car.manufacture_year.toString().includes(term)
    );
  });
  
  return sortCarsByPriority(matchingCars);
};

/**
 * Get cars within price range with priority sorting
 * 
 * @param cars - Array of car objects
 * @param minPrice - Minimum price
 * @param maxPrice - Maximum price
 * @returns Cars within price range sorted by priority
 */
export const getCarsInPriceRange = (cars: CarListing[], minPrice?: number, maxPrice?: number): Car[] => {
  if (!Array.isArray(cars)) return [];
  
  let filtered = cars;
  
  if (minPrice !== undefined) {
    filtered = filtered.filter((car: CarListing) => parseFloat(car.price) >= minPrice);
  }
  
  if (maxPrice !== undefined) {
    filtered = filtered.filter((car: CarListing) => parseFloat(car.price) <= maxPrice);
  }
  
  return sortCarsByPriority(filtered);
};