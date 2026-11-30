import React, { useState, useEffect } from 'react';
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
import { CarListing, useCars } from '../context/CarsContext';
import { getImageUrl } from '../constants/backend';
import ConfirmationModal from '../components/ConfirmationModal';

const UserDashboard: React.FC = () => {
  const { user, removeFromFavorites } = useUser();
  const { deleteCar, fetchUserCars, fetchFavouriteCars } = useCars();
  const [searchParams] = useSearchParams();
  const [favouriteCars, setFavouriteCars] = useState<CarListing[]>([]);
  const [userCars, setUserCars] = useState<CarListing[]>([]);
  const [isLoadingFavorites, setIsLoadingFavorites] = useState(false);
  const [isLoadingUserCars, setIsLoadingUserCars] = useState(false);
  const [activeTab, setActiveTab] = useState<'listings' | 'favorites' | 'profile'>(
    (searchParams.get('tab') as 'listings' | 'favorites' | 'profile') || 'listings'
  );
  
  // Confirmation modal state
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [carToDelete, setCarToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Remove from favorites
  const handleRemoveFromFavorites = async (carSlug: string) => {
    try {
      const success = await removeFromFavorites(carSlug);
      if (success !== false) {
        setFavouriteCars(prev => prev.filter(car => car.slug !== carSlug));
      }
    } catch (error) {
      console.error('Error removing from favorites:', error);
    }
  };

  // Load data when component mounts or when active tab changes
  useEffect(() => {
    let isMounted = true;
    
    // Only proceed if user exists
    if (!user?.id) return;

    if (activeTab === 'listings') {
      setIsLoadingUserCars(true);
      fetchUserCars()
        .then(data => { 
          if (isMounted) {
            setUserCars(data);
            setIsLoadingUserCars(false);
          }
        })
        .catch(err => {
          console.error('Error fetching user cars:', err);
          if (isMounted) setIsLoadingUserCars(false);
        });
    } else if (activeTab === 'favorites') {
      setIsLoadingFavorites(true);
      fetchFavouriteCars()
        .then(data => { 
          if (isMounted) {
            setFavouriteCars(data);
            setIsLoadingFavorites(false);
          }
        })
        .catch(err => {
          console.error('Error fetching favorite cars:', err);
          if (isMounted) setIsLoadingFavorites(false);
        });
    }

    return () => { 
      isMounted = false; 
    };
  }, [activeTab, user?.id]);

  // Open delete confirmation modal
  const handleDeleteClick = (carSlug: string) => {
    setCarToDelete(carSlug);
    setShowDeleteModal(true);
  };

  // Close delete confirmation modal
  const handleCloseDeleteModal = () => {
    setShowDeleteModal(false);
    setCarToDelete(null);
    setIsDeleting(false);
  };

  // Confirm delete action
  const handleConfirmDelete = async () => {
    if (!carToDelete) return;

    setIsDeleting(true);
    try {
      await deleteCar(carToDelete);
      setUserCars(prev => prev.filter(car => car.slug !== carToDelete));
      handleCloseDeleteModal();
    } catch (error) {
      console.error('Error deleting car:', error);
      setIsDeleting(false);
    }
  };

  const tabs = [
    { id: 'listings', label: 'My Listings', icon: Car, count: userCars.length },
    { id: 'favorites', label: 'Favorites', icon: Heart, count: favouriteCars.length },
    { id: 'profile', label: 'Profile', icon: User, count: null }
  ];

  // Don't render anything if user is not loaded
  if (!user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="text-gray-600 mt-4">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.firstName}!</p>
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
              <p className="text-sm font-medium text-gray-600">Favorites</p>
              <p className="text-3xl font-bold text-gray-900">{favouriteCars.length}</p>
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
              {isLoadingUserCars ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-600 mt-4">Loading your cars...</p>
                </div>
              ) : userCars.length === 0 ? (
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
                    <div key={car.slug} className="bg-gray-50 rounded-lg overflow-hidden">
                      <img
                      src={getImageUrl(car.first_image)}
                      alt={`${car.brand} ${car.model}`}
                      className="w-full h-48 object-cover"
                      onError={(e) => {
                      (e.target as HTMLImageElement).src = getImageUrl(null);
                      }}
                      />
                      <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          {car.manufacture_year} {car.brand} {car.model}
                        </h3>
                        <p className="text-2xl font-bold text-blue-600 mb-3">
                          ${typeof car.price === 'string' ? parseFloat(car.price).toLocaleString() : car.price.toLocaleString()}
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <span>{car.mileage.toLocaleString()} km</span>
                          <span>{car.location}</span>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            to={`/cars/${car.slug}`}
                            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-semibold"
                          >
                            View Details
                          </Link>
                          <Link
                          to={`/edit-car/${car.slug}`}
                          className="bg-gray-100 text-gray-600 py-2 px-3 rounded-lg hover:bg-gray-200 transition-colors"
                          title="Edit listing"
                          >
                          <Edit3 className="h-4 w-4" />
                          </Link>
                          <button 
                            onClick={() => handleDeleteClick(car.slug)}
                            className="bg-red-100 text-red-600 py-2 px-3 rounded-lg hover:bg-red-200 transition-colors"
                            title="Delete listing"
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
              {isLoadingFavorites ? (
                <div className="text-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="text-gray-600 mt-4">Loading your favorites...</p>
                </div>
              ) : favouriteCars.length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No favorites yet</h3>
                  <p className="text-gray-600 mb-6">Start browsing cars and add them to your favorites</p>
                  <Link
                    to="/cars"
                    className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold"
                  >
                    Browse Cars
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {favouriteCars.map((car) => (
                    <div key={car.slug} className="bg-gray-50 rounded-lg overflow-hidden">
                      <img
                        src={getImageUrl(car.first_image)}
                        alt={`${car.brand} ${car.model}`}
                        className="w-full h-48 object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = '/static/media/car-placeholder.png';
                        }}
                      />
                      <div className="p-4">
                        <h3 className="text-lg font-bold text-gray-900 mb-2">
                          {car.manufacture_year} {car.brand} {car.model}
                        </h3>
                        <p className="text-2xl font-bold text-blue-600 mb-3">
                          ${typeof car.price === 'string' ? parseFloat(car.price).toLocaleString() : car.price.toLocaleString()}
                        </p>
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                          <span>{car.mileage.toLocaleString()} km</span>
                          <span>{car.location}</span>
                        </div>
                        <div className="flex space-x-2">
                          <Link
                            to={`/cars/${car.slug}`}
                            className="flex-1 bg-blue-600 text-white py-2 px-3 rounded-lg hover:bg-blue-700 transition-colors text-center text-sm font-semibold"
                          >
                            View Details
                          </Link>
                          <button 
                            onClick={() => handleRemoveFromFavorites(car.slug)}
                            className="bg-red-100 text-red-600 py-2 px-3 rounded-lg hover:bg-red-200 transition-colors"
                            title="Remove from favorites"
                          >
                            <Heart className="h-4 w-4 fill-current" />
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
                      <span className="text-gray-900">{user?.firstName} {user?.lastName}</span>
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
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Username
                    </label>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <User className="h-5 w-5 text-gray-400" />
                      <span className="text-gray-900">{user?.username}</span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Account Type
                    </label>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <Settings className="h-5 w-5 text-gray-400" />
                      <span className="text-gray-900">
                        {user?.is_seller ? (user?.is_seller_verified ? 'Verified Seller' : 'Seller') : 'Buyer'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmationModal
        isOpen={showDeleteModal}
        onClose={handleCloseDeleteModal}
        onConfirm={handleConfirmDelete}
        title="Delete Car Listing"
        message="Are you sure you want to delete this car listing? This action cannot be undone and will permanently remove the listing from the platform."
        confirmText="Delete Listing"
        cancelText="Cancel"
        type="danger"
        isLoading={isDeleting}
      />
    </div>
  );
};

export default UserDashboard;