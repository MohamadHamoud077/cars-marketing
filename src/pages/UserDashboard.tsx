import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { 
  Car, 
  Heart, 
  Plus, 
  Edit3, 
  Trash2, 
  Eye, 
  Star,
  Calendar,
  MapPin,
  Settings,
  User,
  Mail,
  Phone
} from 'lucide-react';
import { useUser } from '../context/UserContext';
import { useCars } from '../context/CarsContext';

const UserDashboard: React.FC = () => {
  const { user, removeFromFavorites } = useUser();
  const { cars, deleteCar } = useCars();
  const [searchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<'listings' | 'favorites' | 'profile'>(
    (searchParams.get('tab') as 'listings' | 'favorites' | 'profile') || 'listings'
  );

  // Filter cars by current user (mock logic)
  const userCars = cars.filter(car => car.sellerId === user?.id);
  const favoriteCars = cars.filter(car => user?.favorites?.includes(car.id) || false);

  const handleDeleteCar = (carId: string) => {
    if (window.confirm('Are you sure you want to delete this car listing?')) {
      deleteCar(carId);
    }
  };

  const tabs = [
    { id: 'listings', label: 'My Listings', icon: Car, count: userCars.length },
    { id: 'favorites', label: 'Favorites', icon: Heart, count: favoriteCars.length },
    { id: 'profile', label: 'Profile', icon: User, count: null }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}!</p>
        </div>
        <Link
          to="/add-car"
          className="mt-4 lg:mt-0 bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold flex items-center space-x-2"
        >
          <Plus className="h-5 w-5" />
          <span>Add New Car</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Listings</p>
              <p className="text-3xl font-bold text-gray-900">{userCars.length}</p>
            </div>
            <Car className="h-12 w-12 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Views</p>
              <p className="text-3xl font-bold text-gray-900">2,431</p>
            </div>
            <Eye className="h-12 w-12 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Favorites</p>
              <p className="text-3xl font-bold text-gray-900">{favoriteCars.length}</p>
            </div>
            <Heart className="h-12 w-12 text-red-600" />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-lg shadow-lg mb-6">
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-4 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="h-5 w-5" />
                <span>{tab.label}</span>
                {tab.count !== null && (
                  <span className="bg-gray-100 text-gray-900 ml-2 py-0.5 px-2 rounded-full text-xs">
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* My Listings Tab */}
          {activeTab === 'listings' && (
            <div>
              {userCars.length === 0 ? (
                <div className="text-center py-12">
                  <Car className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No cars listed yet</h3>
                  <p className="text-gray-600 mb-6">Start selling by adding your first car listing</p>
                  <Link
                    to="/add-car"
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    Add Your First Car
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {userCars.map((car) => (
                    <div key={car.id} className="bg-gray-50 rounded-lg overflow-hidden">
                      <img
                        src={car.images[0]}
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          {car.year} {car.make} {car.model}
                        </h3>
                        <p className="text-2xl font-bold text-blue-600 mb-3">
                          ${car.price.toLocaleString()}
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <span>{car.mileage.toLocaleString()} mi</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            car.status === 'active' ? 'bg-green-100 text-green-800' :
                            car.status === 'reserved' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {car.status}
                          </span>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            to={`/cars/${car.id}`}
                            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-semibold"
                          >
                            View
                          </Link>
                          <button className="flex-1 bg-gray-200 text-gray-700 py-2 px-3 rounded-lg hover:bg-gray-300 transition-colors text-sm font-semibold">
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteCar(car.id)}
                            className="bg-red-600 text-white py-2 px-3 rounded-lg hover:bg-red-700 transition-colors"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Favorites Tab */}
          {activeTab === 'favorites' && (
            <div>
              {favoriteCars.length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No favorite cars yet</h3>
                  <p className="text-gray-600 mb-6">Browse cars and save your favorites for later</p>
                  <Link
                    to="/cars"
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    Browse Cars
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favoriteCars.map((car) => (
                    <div key={car.id} className="bg-gray-50 rounded-lg overflow-hidden">
                      <img
                        src={car.images[0]}
                        alt={`${car.make} ${car.model}`}
                        className="w-full h-48 object-cover"
                      />
                      <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          {car.year} {car.make} {car.model}
                        </h3>
                        <p className="text-2xl font-bold text-blue-600 mb-3">
                          ${car.price.toLocaleString()}
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <span>{car.mileage.toLocaleString()} mi</span>
                          <span>{car.location}</span>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            to={`/cars/${car.id}`}
                            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-semibold"
                          >
                            View Details
                          </Link>
                          <button className="bg-red-100 text-red-600 py-2 px-3 rounded-lg hover:bg-red-200 transition-colors">
                            <Heart className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div className="max-w-2xl">
              <h3 className="text-xl font-semibold text-gray-900 mb-6">Profile Information</h3>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Full Name
                    </label>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <User className="h-5 w-5 text-gray-400" />
                      <span className="text-gray-900">{user?.name}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Email Address
                    </label>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Mail className="h-5 w-5 text-gray-400" />
                      <span className="text-gray-900">{user?.email}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Account Type
                  </label>
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Star className="h-5 w-5 text-gray-400" />
                    <span className="text-gray-900 capitalize">
                      {user?.isPremium ? 'Premium' : 'Standard'} Account
                    </span>
                    {!user?.isPremium && (
                      <Link
                        to="/payment"
                        className="ml-auto bg-blue-600 text-white px-4 py-1 rounded-lg text-sm hover:bg-blue-700 transition-colors"
                      >
                        Upgrade
                      </Link>
                    )}
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-200">
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Account Settings</h4>
                  <div className="space-y-3">
                    <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900">Change Password</span>
                        <Settings className="h-5 w-5 text-gray-400" />
                      </div>
                    </button>
                    <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900">Notification Preferences</span>
                        <Settings className="h-5 w-5 text-gray-400" />
                      </div>
                    </button>
                    <button className="w-full text-left p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-900">Privacy Settings</span>
                        <Settings className="h-5 w-5 text-gray-400" />
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;