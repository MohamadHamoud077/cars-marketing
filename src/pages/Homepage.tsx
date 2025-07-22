import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Car, Users, Shield, TrendingUp, Star, Clock, Search, ArrowRight, Heart, User } from 'lucide-react';
import { useCars } from '../context/CarsContext';
import { useUser } from '../context/UserContext';
import SellCarModal from '../components/SellCarModal';

const Homepage = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentFeaturedIndex, setCurrentFeaturedIndex] = useState(0);
  const [showSellCarModal, setShowSellCarModal] = useState(false);
  const navigate = useNavigate();
  const { cars } = useCars();
  const { user, isAuthenticated, addToFavorites, removeFromFavorites, isFavorite } = useUser();

  // Get premium cars and group them into sets of 3
  const premiumCars = cars.filter(car => car.isPremium);
  const featuredCarSets = [];
  for (let i = 0; i < premiumCars.length; i += 3) {
    featuredCarSets.push(premiumCars.slice(i, i + 3));
  }

  const currentFeaturedCars = featuredCarSets[currentFeaturedIndex] || [];

  // Auto-rotate featured cars every 5 seconds
  useEffect(() => {
    if (featuredCarSets.length > 1) {
      const interval = setInterval(() => {
        setCurrentFeaturedIndex((prev) => (prev + 1) % featuredCarSets.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [featuredCarSets.length]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      navigate(`/cars?search=${encodeURIComponent(searchTerm)}`);
    }
  };

  const handleCategoryClick = (category: string) => {
    // Navigate to cars page with category parameter instead of search
    navigate(`/cars?category=${encodeURIComponent(category)}`);
  };

  const stats = [
    { icon: Car, label: 'Cars Listed', value: '10,000+' },
    { icon: Users, label: 'Happy Customers', value: '50,000+' },
    { icon: Shield, label: 'Verified Dealers', value: '2,500+' },
    { icon: TrendingUp, label: 'Cars Sold', value: '25,000+' }
  ];

  const features = [
    {
      icon: Shield,
      title: 'Verified Listings',
      description: 'All cars are verified by our expert team to ensure quality and authenticity.'
    },
    {
      icon: Star,
      title: 'Premium Service',
      description: 'Get premium listing features to showcase your car to more potential buyers.'
    },
    {
      icon: Users,
      title: 'Trusted Community',
      description: 'Join thousands of satisfied customers in our trusted marketplace.'
    },
    {
      icon: Clock,
      title: '24/7 Support',
      description: 'Our customer support team is available around the clock to help you.'
    }
  ];

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative bg-gradient-to-r from-[#2EC4B6] via-[#26B5A8] to-[#1E9B8F] text-white">
        <div className="absolute inset-0 bg-black opacity-20"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
          <div className="text-center space-y-8">
            <h1 className="text-4xl md:text-6xl font-bold leading-tight">
              Find Your Perfect Car
              <span className="block text-[#2EC4B6]/80">Drive Your Dreams</span>
            </h1>
            <p className="text-xl md:text-2xl text-white/90 max-w-3xl mx-auto">
              Browse thousands of quality cars from trusted dealers and private sellers. 
              Your next adventure starts here.
            </p>
            
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="max-w-2xl mx-auto">
              <div className="flex bg-white rounded-lg shadow-lg overflow-hidden">
                <input
                  type="text"
                  placeholder="Search by make, model, or keyword..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 px-6 py-4 text-gray-900 placeholder-gray-500 focus:outline-none text-lg"
                />
                <button
                  type="submit"
                  className="bg-[#FE9F1C] hover:bg-[#FE9F1C]/80 px-8 py-4 text-white font-semibold transition-colors"
                >
                  <Search className="h-6 w-6" />
                </button>
              </div>
            </form>

            <div className="flex flex-wrap justify-center gap-4 pt-8">
              {/* User Actions */}
              {isAuthenticated && (
                <div className="flex items-center space-x-4 mb-4">
                  <Link 
                    to="/dashboard?tab=favorites" 
                    className="relative p-3 bg-white bg-opacity-20 rounded-full text-white hover:bg-opacity-30 transition-colors"
                    title="My Favorites"
                  >
                    <Heart className="h-6 w-6" />
                    {user?.favorites && user.favorites.length > 0 && (
                      <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                        {user.favorites.length}
                      </span>
                    )}
                  </Link>
                  <Link 
                    to="/dashboard" 
                    className="p-3 bg-white bg-opacity-20 rounded-full text-white hover:bg-opacity-30 transition-colors"
                    title="My Profile"
                  >
                    <User className="h-6 w-6" />
                  </Link>
                </div>
              )}
              
              <Link
                to="/cars"
                className="bg-white text-[#2EC4B6] px-8 py-3 rounded-lg font-semibold hover:bg-white/90 hover:shadow-lg transition-all duration-300"
              >
                Browse All Cars
              </Link>
              <button
                onClick={() => setShowSellCarModal(true)}
                className="border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-[#2EC4B6] transition-all duration-300 hover:shadow-lg"
              >
                Sell Your Car
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="flex justify-center mb-4">
                  <stat.icon className="h-12 w-12 text-blue-600" />
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Cars */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Featured Cars
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Discover our premium selection of verified cars from trusted sellers 
              {featuredCarSets.length > 1 && (
                <span className="block text-sm text-gray-500 mt-2">
                  Showing set {currentFeaturedIndex + 1} of {featuredCarSets.length} • Auto-updating every 5 seconds
                </span>
              )}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 transition-all duration-500">
            {currentFeaturedCars.map((car) => (
              <div key={car.id} className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow group">
                <div className="relative overflow-hidden">
                  <img
                    src={car.images[0]}
                    alt={`${car.make} ${car.model}`}
                    className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute top-4 left-4">
                    <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-sm font-semibold">
                      Premium
                    </span>
                  </div>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {car.year} {car.make} {car.model}
                  </h3>
                  <p className="text-gray-600 mb-4 line-clamp-2">{car.description}</p>
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-blue-600">
                      ${car.price.toLocaleString()}
                    </span>
                    <span className="text-gray-500">{car.mileage.toLocaleString()} mi</span>
                  </div>
                  <Link
                    to={`/cars/${car.id}`}
                    className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg hover:bg-blue-700 transition-colors font-semibold text-center block"
                  >
                    View Details
                  </Link>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Dots for Featured Cars */}
          {featuredCarSets.length > 1 && (
            <div className="flex justify-center space-x-2 mt-8">
              {featuredCarSets.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentFeaturedIndex(index)}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    index === currentFeaturedIndex ? 'bg-blue-600' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          )}

          <div className="text-center mt-12">
            <Link
              to="/cars"
              className="inline-flex items-center space-x-2 bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
            >
              <span>View All Cars</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-[#2EC4B6] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Find Your Perfect Car?
          </h2>
          <p className="text-xl mb-8 max-w-3xl mx-auto">
            Explore our extensive collection organized by vehicle type to find exactly what you're looking for.
          </p>
          
          {/* Car Categories */}
          <div className="space-y-4">
            {/* First Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
              <button
                onClick={() => handleCategoryClick('Sedans')}
                className="bg-white text-[#2EC4B6] px-6 py-4 rounded-lg font-semibold hover:bg-[#2EC4B6]/10 transition-colors flex items-center justify-center space-x-2"
              >
                <Car className="h-5 w-5" />
                <span>Sedans</span>
              </button>
              <button
                onClick={() => handleCategoryClick('SUVs')}
                className="bg-white text-[#2EC4B6] px-6 py-4 rounded-lg font-semibold hover:bg-[#2EC4B6]/10 transition-colors flex items-center justify-center space-x-2"
              >
                <Car className="h-5 w-5" />
                <span>SUVs</span>
              </button>
              <button
                onClick={() => handleCategoryClick('Trucks')}
                className="bg-white text-[#2EC4B6] px-6 py-4 rounded-lg font-semibold hover:bg-[#2EC4B6]/10 transition-colors flex items-center justify-center space-x-2"
              >
                <Car className="h-5 w-5" />
                <span>Trucks</span>
              </button>
            </div>
            
            {/* Second Row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto">
              <button
                onClick={() => handleCategoryClick('Electric')}
                className="bg-white text-[#2EC4B6] px-6 py-4 rounded-lg font-semibold hover:bg-[#2EC4B6]/10 transition-colors flex items-center justify-center space-x-2"
              >
                <Car className="h-5 w-5" />
                <span>Electric</span>
              </button>
              <button
                onClick={() => handleCategoryClick('Luxury')}
                className="bg-white text-[#2EC4B6] px-6 py-4 rounded-lg font-semibold hover:bg-[#2EC4B6]/10 transition-colors flex items-center justify-center space-x-2"
              >
                <Star className="h-5 w-5" />
                <span>Luxury</span>
              </button>
              <button
                onClick={() => handleCategoryClick('Family Cars')}
                className="bg-white text-[#2EC4B6] px-6 py-4 rounded-lg font-semibold hover:bg-[#2EC4B6]/10 transition-colors flex items-center justify-center space-x-2"
              >
                <Users className="h-5 w-5" />
                <span>Family Cars</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Choose CarsMarket?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We provide a safe, reliable, and user-friendly platform for all your car buying and selling needs
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="bg-white p-6 rounded-xl shadow-lg hover:shadow-xl transition-shadow text-center">
                <div className="flex justify-center mb-4">
                  <div className="bg-[#2EC4B6]/10 p-3 rounded-full">
                    <feature.icon className="h-12 w-12 text-[#2EC4B6]" />
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sell Car Modal */}
      <SellCarModal 
        isOpen={showSellCarModal} 
        onClose={() => setShowSellCarModal(false)} 
      />
    </div>
  );
};

export default Homepage;