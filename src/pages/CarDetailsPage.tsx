import React, { useEffect, useState } from 'react';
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
  MessageCircle,
  Users,
  GaugeCircle,
  HardDrive,
  Flag,
  Palette,
  Zap,
  Crown,
  Clock,
  RefreshCw
} from 'lucide-react';
import { CarDetails, useCars } from '../context/CarsContext';
import { useUser } from '../context/UserContext';
import StartChatButton from '../components/StartChatButton';
import { getImageUrl } from '../constants/backend';

const CarDetailsPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { getCar } = useCars();
  const [car, setCar] = useState<CarDetails | null>(null);
  const { isAuthenticated, addToFavorites, removeFromFavorites, isFavorite } = useUser();
  const navigate = useNavigate();
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [showReservationForm, setShowReservationForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [reservationData, setReservationData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  useEffect(() => {
    const fetchCar = async () => {
      try {
        setLoading(true);
        const carData = await getCar(slug || '');
        setCar(carData || null);
      } catch (error) {
        console.error('Error fetching car:', error);
        setCar(null);
      } finally {
        setLoading(false);
      }
    };

    fetchCar();
  }, [slug, getCar]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Loading...</h1>
        </div>
      </div>
    );
  }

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
    setShowReservationForm(false);
    setReservationData({ name: '', email: '', phone: '', message: '' });
  };

  const handleContact = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    navigate('/messages');
  };

  const handleFavoriteToggle = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (isFavorite(car.slug)) {
      removeFromFavorites(car.slug);
    } else {
      addToFavorites(car.slug);
    }
  };

  const specifications = [
    { label: 'Year', value: car.manufacture_year, icon: Calendar },
    { label: 'Mileage', value: `${car.mileage.toLocaleString()} kilometers`, icon: Gauge },
    { label: 'Fuel Type', value: car.fuel_type, icon: Fuel },
    { label: 'Transmission', value: car.transmission, icon: Settings },
    { label: 'Wheel Drive', value: car.wheel_drive, icon: HardDrive },
    { label: 'Seats', value: car.seats, icon: Users },
    { label: 'Horsepower', value: car.horsepower, icon: Zap },
    { label: 'Gears', value: car.gears, icon: GaugeCircle },
    { label: 'Top Speed', value: `${car.top_speed} kmph`, icon: Flag },
    { label: 'Color', value: car.color, icon: Palette },
    { label: 'Previous Owners', value: car.prev_owners_number, icon: Users },
    { label: 'Condition', value: car.is_new ? 'Brand New' : 'Used', icon: CheckCircle },
    { label: 'Location', value: car.location, icon: MapPin },
    { label: 'Status', value: car.status.charAt(0).toUpperCase() + car.status.slice(1), icon: CheckCircle },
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
              src={getImageUrl(car.images[currentImageIndex].image)}
              alt={`${car.brand} ${car.model}`}
              className="w-full h-96 object-cover"
            />
            {car.is_premium_listing && (
              <div className="absolute top-4 left-4">
                <span className="bg-yellow-500 text-white px-3 py-1 rounded-full text-sm font-semibold">
                  Featured
                </span>
              </div>
            )}
            <div className="absolute top-4 right-4 flex space-x-2">
              <button
                onClick={handleFavoriteToggle}
                className={`bg-white bg-opacity-80 p-2 rounded-full hover:bg-opacity-100 transition-colors ${isFavorite(car.slug) ? 'text-red-600' : 'text-gray-600'
                  }`}
              >
                <Heart className={`h-5 w-5 ${isFavorite(car.slug) ? 'fill-current' : ''}`} />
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
                  className={`relative rounded-lg overflow-hidden ${index === currentImageIndex ? 'ring-2 ring-blue-600' : ''
                    }`}
                >
                  <img
                    src={getImageUrl(image.image)}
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
              {car.manufacture_year} {car.brand} {car.model}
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

          {/* Condition Notes Section */}
          {car.condition_notes && (
            <div className="bg-gray-50 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <Shield className="h-5 w-5 text-green-600 mr-2" />
                Condition Notes
              </h3>
              <p className="text-gray-600 leading-relaxed">{car.condition_notes}</p>
            </div>
          )}

          {/* Listing Information Section */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Clock className="h-5 w-5 text-blue-600 mr-2" />
              Listing Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-center space-x-3">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <span className="text-sm text-gray-500">Listed:</span>
                  <span className="ml-2 font-medium text-gray-900">
                    {new Date(car.created_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <RefreshCw className="h-5 w-5 text-blue-600" />
                <div>
                  <span className="text-sm text-gray-500">Last Updated:</span>
                  <span className="ml-2 font-medium text-gray-900">
                    {new Date(car.updated_at).toLocaleDateString()}
                  </span>
                </div>
              </div>
              {car.is_premium_listing && car.premium_expires_at && (
                <div className="flex items-center space-x-3">
                  <Crown className="h-5 w-5 text-yellow-600" />
                  <div>
                    <span className="text-sm text-gray-500">Premium Expires:</span>
                    <span className="ml-2 font-medium text-gray-900">
                      {new Date(car.premium_expires_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              )}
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
                <span className="text-sm text-gray-500">Email:</span>
                <span className="ml-2 font-medium text-gray-900">{car.seller}</span>
              </div>
              <div>
                <span className="text-sm text-gray-500">Phone:</span>
                <span className="ml-2 font-medium text-gray-900">{car.seller_phone}</span>
              </div>
              <div>
                <span className="text-sm text-gray-500">Listed:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {new Date(car.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="space-y-3">
            {isAuthenticated ? (
              <>
                {/* Another Start Chat Button */}
                <StartChatButton
                  carSlug={car.slug}
                  sellerUsername={car.seller}
                  variant="secondary"
                  size="md"
                />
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
                href={`tel:${car.seller_phone}`}
                className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors font-semibold text-center flex items-center justify-center space-x-2"
              >
                <Phone className="h-4 w-4" />
                <span>Call</span>
              </a>
              <a
                href={`mailto:seller@example.com?subject=Inquiry about ${car.manufacture_year} ${car.brand} ${car.model}`}
                className="bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors font-semibold text-center flex items-center justify-center space-x-2"
              >
                <Mail className="h-4 w-4" />
                <span>Email</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetailsPage;