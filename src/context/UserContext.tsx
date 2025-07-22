import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  isPremium: boolean;
  favorites: string[];
}

interface UserContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  register: (name: string, email: string, password: string) => Promise<boolean>;
  addToFavorites: (carId: string) => void;
  removeFromFavorites: (carId: string) => void;
  isFavorite: (carId: string) => boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);

  const login = async (email: string, password: string): Promise<boolean> => {
    // Mock login logic
    if (email === 'admin@cars.com' && password === 'admin') {
      setUser({
        id: '1',
        name: 'Admin User',
        email: 'admin@cars.com',
        role: 'admin',
        isPremium: true,
        favorites: []
      });
      return true;
    } else if (email && password) {
      setUser({
        id: '2',
        name: 'John Doe',
        email: email,
        role: 'user',
        isPremium: false,
        favorites: []
      });
      return true;
    }
    return false;
  };

  const logout = () => {
    setUser(null);
  };

  const register = async (name: string, email: string, password: string): Promise<boolean> => {
    // Mock registration logic
    if (name && email && password) {
      setUser({
        id: Date.now().toString(),
        name,
        email,
        role: 'user',
        isPremium: false,
        isVerifiedDealer: false,
        favorites: []
      });
      return true;
    }
    return false;
  };

  const addToFavorites = (carId: string) => {
    if (user && !user.favorites.includes(carId)) {
      setUser(prev => prev ? {
        ...prev,
        favorites: [...prev.favorites, carId]
      } : null);
    }
  };

  const removeFromFavorites = (carId: string) => {
    if (user) {
      setUser(prev => prev ? {
        ...prev,
        favorites: prev.favorites.filter(id => id !== carId)
      } : null);
    }
  };

  const isFavorite = (carId: string) => {
    return user ? user.favorites.includes(carId) : false;
  };

  return (
    <UserContext.Provider value={{
      user,
      isAuthenticated: !!user,
      login,
      logout,
      register,
      addToFavorites,
      removeFromFavorites,
      isFavorite
    }}>
      {children}
    </UserContext.Provider>
  );
};

export const useUser = () => {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
};