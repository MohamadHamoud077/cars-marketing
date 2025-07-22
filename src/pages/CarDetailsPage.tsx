import React, { useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Heart, 
  Share2, 
  Phone, 
  Mail, 
  MapPin, 
  Calendar, 
  Settings, 
  Fuel, 
  Gauge,
  Car,
  Shield,
  CheckCircle,
  MessageCircle
} from 'lucide-react';
import { useCars } from '../context/CarsContext';
import { useUser } from '../context/UserContext';

const CarDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { getCar } = useCars();
  const { isAuthenticated, addToFavorites, removeFromFavorites, isFavorite } = useUser();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showReservationForm, setShowReservationForm] = useState(false);
  const [reservationData, setReservationData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const car = getCar(id || '');

  if (!car) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Car Not Found</h1>
          <p className="text-gray-600 mb-8">The car you're looking for doesn't exist or has been removed.</p>
          <Link
            to="/cars"
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Browse All Cars
          </Link>
        </div>
      </div>
    );
  }

  const handleReservation = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle reservation logic here
    alert('Reservation request submitted successfully!');
    setShowReservationForm(false);
    setReservationData({ name: '', email: '', phone: '', message: '' });
  };

  const handleContact = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate('/chat');
  };

  const handleFavoriteToggle = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    
    if (isFavorite(car.id)) {
      removeFromFavorites(car.id);
    } else {
      addToFavorites(car.id);
    }
  };

  const specifications = [
    { label: 'Year', value: car.year, icon: Calendar },
    { label: 'Mileage', value: `${car.mileage.toLocaleString()} miles`, icon: Gauge },
    { label: 'Fuel Type', value: car.fuelType, icon: Fuel },
    { label: 'Transmission', value: car.transmission, icon: Settings },
    { label: 'Location', value: car.location, icon: MapPin },
    { label: 'Status', value: car.status.charAt(0).toUpperCase() + car.status.slice(1), icon: CheckCircle }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Back Navigation */}
      <div className="mb-6">
        <Link
          to="/cars"
          className="inline-flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors"
        >
          <ArrowLeft className="h-5 w-5" />
          <span>Back to Cars</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image Gallery */}
        <div className="space-y-4">
          <div className="relative rounded-lg overflow-hidden">
            <img
              src={car.images[currentImageIndex]}
              alt={`${car.make} ${car.model}`}
              className="w-full h-96 object-cover"
            />
            {car.isPremium && (
              <div className="absolute top-4 left-4">
                <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  Premium Listing
                </span>
              </div>
            )}
            <div className="absolute top-4 right-4 flex space-x-2">
              <button 
                onClick={handleFavoriteToggle}
                className={`bg-white bg-opacity-80 p-2 rounded-full hover:bg-opacity-100 transition-colors ${
                  isFavorite(car.id) ? 'text-red-600' : 'text-gray-600'
                }`}
              >
                <Heart className={`h-5 w-5 ${isFavorite(car.id) ? 'fill-current' : ''}`} />
              </button>
              <button className="bg-white bg-opacity-80 p-2 rounded-full hover:bg-opacity-100 transition-colors">
                <Share2 className="h-5 w-5 text-gray-600" />
              </button>
            </div>
          </div>
          
          {car.images.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {car.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentImageIndex(index)}
                  className={`relative rounded-lg overflow-hidden ${
                    index === currentImageIndex ? 'ring-2 ring-blue-600' : ''
                  }`}
                >
                  <img
                    src={image}
                    alt={`View ${index + 1}`}
                    className="w-full h-20 object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Car Details */}
        <div className="space-y-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {car.year} {car.make} {car.model}
            </h1>
            <div className="text-3xl font-bold text-blue-600 mb-4">
              ${car.price.toLocaleString()}
            </div>
            <p className="text-gray-600 leading-relaxed">{car.description}</p>
          </div>

          {/* Specifications */}
          <div className="bg-gray-50 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Specifications</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {specifications.map((spec, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <spec.icon className="h-5 w-5 text-blue-600" />
                  <div>
                    <span className="text-sm text-gray-500">{spec.label}:</span>
                    <span className="ml-2 font-medium text-gray-900">{spec.value}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Seller Information */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Shield className="h-5 w-5 text-green-600 mr-2" />
              Seller Information
            </h3>
            <div className="space-y-3">
              <div>
                <span className="text-sm text-gray-500">Name:</span>
                <span className="ml-2 font-medium text-gray-900">{car.sellerName}</span>
              </div>
              <div>
                <span className="text-sm text-gray-500">Phone:</span>
                <span className="ml-2 font-medium text-gray-900">{car.sellerPhone}</span>
              </div>
              <div>
                <span className="text-sm text-gray-500">Listed:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {car.createdAt.toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {isAuthenticated ? (
              <>
                <button
                  onClick={handleContact}
                  className="w-full bg-[#FE9F1C] text-white py-3 px-6 rounded-lg hover:bg-[#FE9F1C]/80 transition-all duration-300 font-semibold flex items-center justify-center space-x-2 hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  <MessageCircle className="h-5 w-5" />
                  <span>Contact Seller</span>
                </button>
              </>
            ) : (
              <div className="space-y-3">
                <Link
                  to="/login"
                  className="w-full bg-[#2EC4B6] text-white py-3 px-6 rounded-lg hover:bg-[#2EC4B6]/80 transition-all duration-300 font-semibold text-center block hover:shadow-lg transform hover:-translate-y-0.5"
                >
                  Login to Contact Seller
                </Link>
                <p className="text-sm text-gray-600 text-center">
                  Don't have an account?{' '}
                  <Link to="/register" className="text-[#2EC4B6] hover:text-[#2EC4B6]/80">
                    Sign up here
                  </Link>
                </p>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-3">
              <a
                href={`tel:${car.sellerPhone}`}
                className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors font-semibold text-center flex items-center justify-center space-x-2"
              >
                <Phone className="h-4 w-4" />
                <span>Call</span>
              </a>
              <a
                href={`mailto:seller@example.com?subject=Inquiry about ${car.year} ${car.make} ${car.model}`}
                className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors font-semibold text-center flex items-center justify-center space-x-2"
              >
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Reservation Modal */}
      {showReservationForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-md w-full p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Reserve This Car</h3>
            <form onSubmit={handleReservation} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={reservationData.name}
                  onChange={(e) => setReservationData(prev => ({ ...prev, name: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={reservationData.email}
                  onChange={(e) => setReservationData(prev => ({ ...prev, email: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Phone Number
                </label>
                <input
                  type="tel"
                  value={reservationData.phone}
                  onChange={(e) => setReservationData(prev => ({ ...prev, phone: e.target.value }))}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Message (Optional)
                </label>
                <textarea
                  value={reservationData.message}
                  onChange={(e) => setReservationData(prev => ({ ...prev, message: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Any specific questions or requirements..."
                />
              </div>
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowReservationForm(false)}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Submit Reservation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CarDetailsPage;