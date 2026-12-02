import React, {
  createContext,
  useContext,
  useState,
  ReactNode,
  useEffect,
  useCallback,
} from "react";
import axiosInstance from "../api/axios";

export type CarListing = {
  slug: string;
  first_image: string | "";
  brand: string;
  model: string;
  price: string;
  manufacture_year: number;
  mileage: number;
  fuel_type: string;
  transmission: string;
  location: string;
  status: string;
  is_new: boolean;
  premium_expiration_date: string | null; // it can be like "2026-12-30"
  wheel_drive?: string;
  seats?: number;
  color?: string;
  horsepower?: number;
  gears?: number;
  top_speed?: number;
  prev_owners_number?: number;
  is_premium_listing: boolean;
  seller: string;
  seller_phone?: string;
  created_at: Date | string; // Union Type : هذا المتغير يمكن أن يكون من النوعstring or date  // أي أن القيمة يمكن أن تكون أحد الأنواع المحددة
  premium_priority?: number; // Optional field for premium priority
};

export type CarDetails = {
  id: number;
  images: {
    image: string | "";
    caption: string | null; // images is array contain objects each object has image this is the url and it's type string and caption either string or null
  }[];
  seller: string;
  brand: string;
  model: string;
  slug: string;
  description: string;
  price: string;
  mileage: number;
  manufacture_year: number;
  status: string;
  fuel_type: string;
  transmission: string;
  wheel_drive: string;
  seats: number;
  horsepower: number;
  gears: number;
  top_speed: number;
  color: string;
  is_new: boolean;
  is_premium_listing: boolean;
  prev_owners_number: number;
  location: string;
  condition_notes: string;
  created_at: Date | string;
  updated_at: string;
  premium_expires_at: string | null;
  seller_phone: string;
};

export type CarCreateOrUpdateData = {
  brand: string;
  model: string;
  description: string;
  price: string;
  mileage: number;
  manufacture_year: number;
  status: string;
  fuel_type: string;
  transmission: string;
  wheel_drive: string;
  seats: number;
  horsepower: number;
  gears: number;
  top_speed: number;
  color: string;
  is_new: boolean;
  is_premium_listing: boolean;
  prev_owners_number: number;
  location: string;
  condition_notes: string;
  wants_premium: boolean;
  seller_phone: string;
};

interface CarsContextType {
  cars: CarListing[];
  isLoading: boolean;
  error: string | null;
  addCar: (car: CarCreateOrUpdateData) => Promise<CarListing>;
  updateCar: (
    slug: string,
    updates: Partial<CarCreateOrUpdateData>,
  ) => Promise<CarListing>;
  deleteCar: (slug: string) => Promise<void>;
  getCar: (slug: string) => Promise<CarDetails | undefined>;
  getFilteredCars: (filters: CarFilters) => CarListing[];
  refreshCars: () => Promise<void>;
  fetchFavouriteCars: () => Promise<CarListing[]>;
  fetchUserCars: () => Promise<CarListing[]>;
  addToFavorites: (carSlug: string) => Promise<boolean>;
  removeFromFavorites: (carSlug: string) => Promise<boolean>;
  searchCars: (searchTerm: string) => Promise<CarListing[]>; // <-- Add this line
}

export interface CarFilters {
  make?: string;
  brand?: string;
  priceMin?: number;
  priceMax?: number;
  yearMin?: number;
  yearMax?: number;
  fuelType?: string;
  fuel_type?: string;
  transmission?: string;
  location?: string;
  search?: string;
  category?: string;
  color?: string;
  is_new?: boolean;
  wheel_drive?: string;
}

const CarsContext = createContext<CarsContextType | undefined>(undefined);

export const CarsProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [cars, setCars] = useState<CarListing[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Add this utility function to sort cars by premium priority
  const sortCarsByPriority = useCallback((cars: CarListing[]) => {
    return [...cars].sort((a, b) => {
      // First sort by premium status and priority
      if (a.is_premium_listing && !b.is_premium_listing) return -1; // but a before b
      if (!a.is_premium_listing && b.is_premium_listing) return 1; // but b before a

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

  // Fetch cars from API
  const fetchCars = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/cars/");
      setCars(response.data.results || response.data);
    } catch (error: any) {
      console.error("Error fetching cars:", error);
      setError(error.response?.data?.detail || "Failed to fetch cars");
    } finally {
      setIsLoading(false);
    }
  };

  // MEMOIZED: Fetch user's cars - this prevents recreation on every render
  const fetchUserCars = useCallback(async (): Promise<CarListing[]> => {
    try {
      setError(null);
      const response = await axiosInstance.get("/cars/mycars/");
      return response.data.results || response.data;
    } catch (error: any) {
      console.error("Error fetching user cars:", error);
      setError(error.response?.data?.detail || "Failed to fetch user cars");
      return [];
    }
  }, []); // Empty dependency array since axiosInstance is stable

  // MEMOIZED: Fetch favourite cars - this prevents recreation on every render
  const fetchFavouriteCars = useCallback(async (): Promise<CarListing[]> => {
    try {
      setError(null);
      const response = await axiosInstance.get("/favourites/");

      // Handle different response formats
      let favoritesData = response.data;

      // If response is an array of favorite objects with car data
      if (
        Array.isArray(favoritesData) &&
        favoritesData.length > 0 &&
        favoritesData[0].car
      ) {
        return favoritesData.map((favorite) => favorite.car);
      }

      // If response is direct array of cars or has results property
      return favoritesData.results || favoritesData;
    } catch (error: any) {
      console.error("Error fetching favourite cars:", error);
      setError(
        error.response?.data?.detail || "Failed to fetch favourite cars",
      );
      return [];
    }
  }, []); // Empty dependency array since axiosInstance is stable

  // MEMOIZED: Add to favorites
  const addToFavorites = useCallback(
    async (carSlug: string): Promise<boolean> => {
      try {
        setError(null);
        await axiosInstance.post("/favourites/add/", { car_slug: carSlug });
        return true;
      } catch (error: any) {
        console.error("Error adding to favorites:", error);
        setError(
          error.response?.data?.detail ||
            error.response?.data?.error ||
            "Failed to add to favorites",
        );
        return false;
      }
    },
    [],
  );

  // MEMOIZED: Remove from favorites
  const removeFromFavorites = useCallback(
    async (carSlug: string): Promise<boolean> => {
      try {
        setError(null);
        await axiosInstance.post("/favourites/remove/", { car_slug: carSlug });
        return true;
      } catch (error: any) {
        console.error("Error removing from favorites:", error);
        setError(
          error.response?.data?.detail ||
            error.response?.data?.error ||
            "Failed to remove from favorites",
        );
        return false;
      }
    },
    [],
  );

  // Initial fetch
  useEffect(() => {
    fetchCars();
  }, []);

  const addCar = async (
    carData: CarCreateOrUpdateData,
  ): Promise<CarListing> => {
    try {
      setError(null);

      // Prepare data for API
      const apiData = {
        ...carData,
        price: carData.price.toString(),
        // Handle premium listing logic
        is_premium_listing: carData.wants_premium,
      };

      // Remove wants_premium from API data as it's not a backend field // and use is_premium_listing
      const { wants_premium, ...cleanApiData } = apiData;

      const response = await axiosInstance.post("/cars/", cleanApiData);
      const createdCar: CarListing = response.data;

      // Add to local state
      setCars((prev) => [createdCar, ...prev]);

      // If premium was selected and payment processing is needed
      if (carData.wants_premium) {
        // Here you would typically handle the payment processing
        console.log(
          "Premium listing selected - payment processing should be handled",
        );
      }

      return createdCar;
    } catch (error: any) {
      console.error("Error adding car:", error);
      const errorMessage =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        "Failed to add car";
      setError(errorMessage);
      throw new Error(errorMessage);
      // To allow the calling component to detect the failure and handle it
    }
  };

  const updateCar = async (
    slug: string,
    updates: Partial<CarCreateOrUpdateData>,
  ): Promise<CarListing> => {
    try {
      setError(null);
      // Prepare updates for API
      const apiUpdates = {
        ...updates,
        price: updates.price ? updates.price.toString() : undefined,
      };
      const response = await axiosInstance.patch(`/cars/${slug}/`, apiUpdates);
      const updatedCar: CarListing = response.data;
      // Update local state
      setCars((prev) =>
        prev.map((car) =>
          car.slug === slug ? { ...car, ...updatedCar } : car,
        ),
      );
      return updatedCar;
    } catch (error: any) {
      console.error("Error updating car:", error);
      const errorMessage =
        error.response?.data?.detail ||
        error.response?.data?.message ||
        error.message ||
        "Failed to update car";
      setError(errorMessage);
      throw error;
    }
  };

  const deleteCar = async (slug: string): Promise<void> => {
    try {
      setError(null);

      await axiosInstance.delete(`/cars/${slug}/`);

      // Remove from local state
      setCars((prev) => prev.filter((car) => car.slug !== slug));
    } catch (error: any) {
      console.error("Error deleting car:", error);
      const errorMessage =
        error.response?.data?.detail || "Failed to delete car";
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  };

  const getCar = async (slug: string): Promise<CarDetails | undefined> => {
    try {
      setError(null);

      const response = await axiosInstance.get(`/cars/${slug}/`);
      const carDetails: CarDetails = response.data;

      return carDetails;
    } catch (error: any) {
      console.error("Error fetching car details:", error);
      const errorMessage =
        error.response?.data?.detail || "Failed to fetch car details";
      setError(errorMessage);
      return undefined;
    }
  };

  const refreshCars = async (): Promise<void> => {
    await fetchCars();
  };

  const getFilteredCars = (filters: CarFilters): CarListing[] => {
    return cars.filter((car) => {
      // Category filtering - show cars that match the category
      if (filters.category) {
        const category = filters.category.toLowerCase();
        const carInfo = `${car.brand} ${car.model}`.toLowerCase();

        switch (category) {
          case "sedans":
            if (
              !carInfo.includes("camry") &&
              !carInfo.includes("civic") &&
              !carInfo.includes("altima") &&
              !carInfo.includes("c-class") &&
              !carInfo.includes("es") &&
              !carInfo.includes("accord") &&
              !carInfo.includes("corolla")
            )
              return false;
            break;
          case "suvs":
            if (
              !carInfo.includes("x5") &&
              !carInfo.includes("rav4") &&
              !carInfo.includes("suv") &&
              !carInfo.includes("explorer") &&
              !carInfo.includes("tahoe")
            )
              return false;
            break;
          case "trucks":
            if (
              !carInfo.includes("f-150") &&
              !carInfo.includes("truck") &&
              !carInfo.includes("silverado") &&
              !carInfo.includes("ram") &&
              !carInfo.includes("tacoma")
            )
              return false;
            break;
          case "electric":
            if (
              car.fuel_type !== "Electric" &&
              car.fuel_type !== "Hybrid" &&
              !carInfo.includes("tesla") &&
              !carInfo.includes("electric") &&
              !carInfo.includes("hybrid")
            )
              return false;
            break;
          case "luxury":
            if (
              !carInfo.includes("bmw") &&
              !carInfo.includes("mercedes") &&
              !carInfo.includes("audi") &&
              !carInfo.includes("lexus") &&
              !carInfo.includes("porsche") &&
              parseFloat(car.price) < 40000
            )
              return false;
            break;
          case "family cars":
            if (
              !carInfo.includes("odyssey") &&
              !carInfo.includes("sienna") &&
              !carInfo.includes("minivan") &&
              !carInfo.includes("pilot") &&
              !carInfo.includes("highlander") &&
              !carInfo.includes("family")
            )
              return false;
            break;
          default:
            return true;
        }
      }

      // Brand/Make filtering (support both field names)
      if (
        filters.make &&
        car.brand.toLowerCase() !== filters.make.toLowerCase()
      )
        return false;
      if (
        filters.brand &&
        car.brand.toLowerCase() !== filters.brand.toLowerCase()
      )
        return false;

      // Price filtering
      const carPrice = parseFloat(car.price);
      if (filters.priceMin && carPrice < filters.priceMin) return false;
      if (filters.priceMax && carPrice > filters.priceMax) return false;

      // Year filtering
      if (filters.yearMin && car.manufacture_year < filters.yearMin)
        return false;
      if (filters.yearMax && car.manufacture_year > filters.yearMax)
        return false;

      // Fuel type filtering (support both field names)
      if (
        filters.fuelType &&
        car.fuel_type.toLowerCase() !== filters.fuelType.toLowerCase()
      )
        return false;
      if (
        filters.fuel_type &&
        car.fuel_type.toLowerCase() !== filters.fuel_type.toLowerCase()
      )
        return false;

      // Transmission filtering
      if (
        filters.transmission &&
        car.transmission.toLowerCase() !== filters.transmission.toLowerCase()
      )
        return false;

      // Location filtering
      if (
        filters.location &&
        !car.location.toLowerCase().includes(filters.location.toLowerCase())
      )
        return false;

      // Color filtering
      if (
        filters.color &&
        car.color &&
        car.color.toLowerCase() !== filters.color.toLowerCase()
      )
        return false;
      // car.color = "RED"; and filters.color = "Red"; | "red" !== "red" → false  => Car passes
      //car.color = "Blue"; and filters.color = "Red"; | "blue" !== "red" → true  => Car rejected

      // Condition filtering
      if (filters.is_new !== undefined && car.is_new !== filters.is_new)
        return false;

      // Wheel drive filtering
      if (
        filters.wheel_drive &&
        car.wheel_drive &&
        car.wheel_drive.toLowerCase() !== filters.wheel_drive.toLowerCase()
      )
        return false;

      // Search filtering
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        return (
          car.brand.toLowerCase().includes(searchTerm) ||
          car.model.toLowerCase().includes(searchTerm) ||
          car.location.toLowerCase().includes(searchTerm) ||
          (car.color && car.color.toLowerCase().includes(searchTerm))
        );
      }

      return true;
    });
  };

  const searchCars = useCallback(async (searchTerm: string): Promise<CarListing[]> => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.get("/cars/", {
        params: { search: searchTerm },
      });
      // Sort results with premium priority
      const sortedResults = sortCarsByPriority(
        response.data.results || response.data,
      );

      return sortedResults;
    } catch (error: any) {
      setError(error.response?.data?.detail || "Failed to search cars");
      return [];
    } finally {
      setIsLoading(false);
    }
  }, [sortCarsByPriority]);

  return (
    <CarsContext.Provider
      value={{
        cars,
        isLoading,
        error,
        addCar,
        updateCar,
        deleteCar,
        getCar,
        getFilteredCars,
        refreshCars,
        fetchFavouriteCars,
        fetchUserCars,
        addToFavorites,
        removeFromFavorites,
        searchCars, // <-- Add this line
      }}
    >
      {children}
    </CarsContext.Provider>
  );
};

export const useCars = () => {
  const context = useContext(CarsContext);
  if (context === undefined) {
    throw new Error("useCars must be used within a CarsProvider");
  }
  return context;
};
