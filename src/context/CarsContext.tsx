import React, { createContext, useContext, useState, ReactNode } from 'react';

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuelType: string;
  transmission: string;
  description: string;
  images: string[];
  location: string;
  sellerId: string;
  sellerName: string;
  sellerPhone: string;
  isPremium: boolean;
  status: 'active' | 'reserved' | 'sold' | 'pending';
  createdAt: Date;
}

interface CarsContextType {
  cars: Car[];
  addCar: (car: Omit<Car, 'id' | 'createdAt'>) => void;
  updateCar: (id: string, updates: Partial<Car>) => void;
  deleteCar: (id: string) => void;
  getCar: (id: string) => Car | undefined;
  getFilteredCars: (filters: CarFilters) => Car[];
}

export interface CarFilters {
  make?: string;
  priceMin?: number;
  priceMax?: number;
  yearMin?: number;
  yearMax?: number;
  fuelType?: string;
  transmission?: string;
  location?: string;
  search?: string;
}

const CarsContext = createContext<CarsContextType | undefined>(undefined);

// Mock data
const mockCars: Car[] = [
  {
    id: '1',
    make: 'Toyota',
    model: 'Camry',
    year: 2022,
    price: 28500,
    mileage: 15000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Excellent condition Toyota Camry with low mileage. Perfect for daily commuting.',
    images: ['https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg'],
    location: 'New York, NY',
    sellerId: '2',
    sellerName: 'John Smith',
    sellerPhone: '(555) 123-4567',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-01-15')
  },
  {
    id: '2',
    make: 'Honda',
    model: 'Civic',
    year: 2021,
    price: 24000,
    mileage: 25000,
    fuelType: 'Gasoline',
    transmission: 'Manual',
    description: 'Sporty Honda Civic with excellent fuel economy. Well maintained.',
    images: ['https://images.pexels.com/photos/3764984/pexels-photo-3764984.jpeg'],
    location: 'Los Angeles, CA',
    sellerId: '3',
    sellerName: 'Sarah Johnson',
    sellerPhone: '(555) 987-6543',
    isPremium: false,
    status: 'active',
    createdAt: new Date('2024-01-20')
  },
  {
    id: '3',
    make: 'BMW',
    model: 'X5',
    year: 2023,
    price: 65000,
    mileage: 8000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Luxury BMW X5 with premium features and low mileage.',
    images: ['https://images.pexels.com/photos/241316/pexels-photo-241316.jpeg'],
    location: 'Miami, FL',
    sellerId: '4',
    sellerName: 'Mike Wilson',
    sellerPhone: '(555) 456-7890',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-01-25')
  },
  {
    id: '4',
    make: 'Tesla',
    model: 'Model 3',
    year: 2022,
    price: 45000,
    mileage: 12000,
    fuelType: 'Electric',
    transmission: 'Automatic',
    description: 'Tesla Model 3 with autopilot features and excellent range.',
    images: ['https://images.pexels.com/photos/193991/pexels-photo-193991.jpeg'],
    location: 'Seattle, WA',
    sellerId: '5',
    sellerName: 'Emma Davis',
    sellerPhone: '(555) 321-9876',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-01')
  },
  {
    id: '5',
    make: 'Mercedes',
    model: 'C-Class',
    year: 2023,
    price: 52000,
    mileage: 5000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Luxury Mercedes C-Class with premium interior and advanced safety features.',
    images: ['https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg'],
    location: 'Chicago, IL',
    sellerId: '6',
    sellerName: 'David Brown',
    sellerPhone: '(555) 654-3210',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-05')
  },
  {
    id: '6',
    make: 'Audi',
    model: 'A4',
    year: 2022,
    price: 48000,
    mileage: 18000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Sporty Audi A4 with quattro all-wheel drive and premium sound system.',
    images: ['https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg'],
    location: 'Boston, MA',
    sellerId: '7',
    sellerName: 'Lisa Wilson',
    sellerPhone: '(555) 789-0123',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-08')
  },
  {
    id: '7',
    make: 'Ford',
    model: 'Mustang',
    year: 2023,
    price: 42000,
    mileage: 3000,
    fuelType: 'Gasoline',
    transmission: 'Manual',
    description: 'Classic Ford Mustang with powerful V8 engine and iconic design.',
    images: ['https://images.pexels.com/photos/544542/pexels-photo-544542.jpeg'],
    location: 'Dallas, TX',
    sellerId: '8',
    sellerName: 'Mark Johnson',
    sellerPhone: '(555) 456-7891',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-10')
  },
  {
    id: '8',
    make: 'Chevrolet',
    model: 'Camaro',
    year: 2022,
    price: 38000,
    mileage: 12000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Powerful Chevrolet Camaro with sport package and premium wheels.',
    images: ['https://images.pexels.com/photos/358070/pexels-photo-358070.jpeg'],
    location: 'Phoenix, AZ',
    sellerId: '9',
    sellerName: 'Jennifer Davis',
    sellerPhone: '(555) 234-5678',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-12')
  },
  {
    id: '9',
    make: 'Nissan',
    model: 'Altima',
    year: 2021,
    price: 26000,
    mileage: 22000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Reliable Nissan Altima with excellent fuel economy and comfortable interior.',
    images: ['https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg'],
    location: 'Atlanta, GA',
    sellerId: '10',
    sellerName: 'Robert Miller',
    sellerPhone: '(555) 345-6789',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-15')
  },
  {
    id: '10',
    make: 'Toyota',
    model: 'RAV4',
    year: 2023,
    price: 35000,
    mileage: 8000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Compact SUV with all-wheel drive and excellent safety ratings.',
    images: ['https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg'],
    location: 'Denver, CO',
    sellerId: '11',
    sellerName: 'Amanda Wilson',
    sellerPhone: '(555) 567-8901',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-18')
  },
  {
    id: '11',
    make: 'Ford',
    model: 'F-150',
    year: 2022,
    price: 48000,
    mileage: 15000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Powerful pickup truck with towing capacity and crew cab.',
    images: ['https://images.pexels.com/photos/1335077/pexels-photo-1335077.jpeg'],
    location: 'Houston, TX',
    sellerId: '12',
    sellerName: 'James Rodriguez',
    sellerPhone: '(555) 678-9012',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-20')
  },
  {
    id: '12',
    make: 'Lexus',
    model: 'ES',
    year: 2023,
    price: 55000,
    mileage: 6000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Luxury sedan with premium interior and advanced technology.',
    images: ['https://images.pexels.com/photos/3802510/pexels-photo-3802510.jpeg'],
    location: 'San Francisco, CA',
    sellerId: '13',
    sellerName: 'Michelle Chen',
    sellerPhone: '(555) 789-0123',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-22')
  },
  {
    id: '13',
    make: 'Honda',
    model: 'Odyssey',
    year: 2022,
    price: 38000,
    mileage: 12000,
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: 'Family minivan with spacious interior and entertainment system.',
    images: ['https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg'],
    location: 'Orlando, FL',
    sellerId: '14',
    sellerName: 'Kevin Thompson',
    sellerPhone: '(555) 890-1234',
    isPremium: true,
    status: 'active',
    createdAt: new Date('2024-02-25')
  }
];

export const CarsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [cars, setCars] = useState<Car[]>(mockCars);

  const addCar = (carData: Omit<Car, 'id' | 'createdAt'>) => {
    const newCar: Car = {
      ...carData,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setCars(prev => [...prev, newCar]);
  };

  const updateCar = (id: string, updates: Partial<Car>) => {
    setCars(prev => prev.map(car => 
      car.id === id ? { ...car, ...updates } : car
    ));
  };

  const deleteCar = (id: string) => {
    setCars(prev => prev.filter(car => car.id !== id));
  };

  const getCar = (id: string) => {
    return cars.find(car => car.id === id);
  };

  const getFilteredCars = (filters: CarFilters) => {
    return cars.filter(car => {
      // Category filtering - show cars that match the category
      if (filters.category) {
        const category = filters.category.toLowerCase();
        const carInfo = `${car.make} ${car.model} ${car.description}`.toLowerCase();
        
        switch (category) {
          case 'sedans':
            if (!carInfo.includes('camry') && !carInfo.includes('civic') && 
                !carInfo.includes('altima') && !carInfo.includes('c-class') && 
                !carInfo.includes('es') && !carInfo.includes('accord') && 
                !carInfo.includes('corolla')) return false;
            break;
          case 'suvs':
            if (!carInfo.includes('x5') && !carInfo.includes('rav4') && 
                !carInfo.includes('suv') && !carInfo.includes('explorer') && 
                !carInfo.includes('tahoe')) return false;
            break;
          case 'trucks':
            if (!carInfo.includes('f-150') && !carInfo.includes('truck') && 
                !carInfo.includes('silverado') && !carInfo.includes('ram') && 
                !carInfo.includes('tacoma')) return false;
            break;
          case 'electric':
            if (car.fuelType !== 'Electric' && car.fuelType !== 'Hybrid' && 
                !carInfo.includes('tesla') && !carInfo.includes('electric') && 
                !carInfo.includes('hybrid')) return false;
            break;
          case 'luxury':
            if (!carInfo.includes('bmw') && !carInfo.includes('mercedes') && 
                !carInfo.includes('audi') && !carInfo.includes('lexus') && 
                !carInfo.includes('porsche') && car.price < 40000) return false;
            break;
          case 'family cars':
            if (!carInfo.includes('odyssey') && !carInfo.includes('sienna') && 
                !carInfo.includes('minivan') && !carInfo.includes('pilot') && 
                !carInfo.includes('highlander') && !carInfo.includes('family')) return false;
            break;
          default:
            return true;
        }
      }
      
      if (filters.make && car.make.toLowerCase() !== filters.make.toLowerCase()) return false;
      if (filters.priceMin && car.price < filters.priceMin) return false;
      if (filters.priceMax && car.price > filters.priceMax) return false;
      if (filters.yearMin && car.year < filters.yearMin) return false;
      if (filters.yearMax && car.year > filters.yearMax) return false;
      if (filters.fuelType && car.fuelType.toLowerCase() !== filters.fuelType.toLowerCase()) return false;
      if (filters.transmission && car.transmission.toLowerCase() !== filters.transmission.toLowerCase()) return false;
      if (filters.location && !car.location.toLowerCase().includes(filters.location.toLowerCase())) return false;
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        return (
          car.make.toLowerCase().includes(searchTerm) ||
          car.model.toLowerCase().includes(searchTerm) ||
          car.description.toLowerCase().includes(searchTerm)
        );
      }
      return true;
    });
  };

  return (
    <CarsContext.Provider value={{
      cars,
      addCar,
      updateCar,
      deleteCar,
      getCar,
      getFilteredCars
    }}>
      {children}
    </CarsContext.Provider>
  );
};

export const useCars = () => {
  const context = useContext(CarsContext);
  if (context === undefined) {
    throw new Error('useCars must be used within a CarsProvider');
  }
  return context;
};