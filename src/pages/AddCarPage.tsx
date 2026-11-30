import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Upload, 
  X, 
  Star, 
  DollarSign, 
  CheckCircle, 
  CreditCard, 
  Shield, 
  Check,
  AlertCircle,
  Image as ImageIcon
} from 'lucide-react';
import { useCars } from '../context/CarsContext';
import { useUser } from '../context/UserContext';
import axiosInstance from '../api/axios';

interface CarCreateOrUpdateData {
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
}

interface UploadedImage {
  id: string;
  file: File;
  preview: string;
  uploaded: boolean;
  uploading: boolean;
  error?: string;
}

const AddCarPage: React.FC = () => {
  const { addCar } = useCars();
  const { user } = useUser();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CarCreateOrUpdateData>({
    brand: '',
    model: '',
    description: '',
    price: '',
    mileage: 0,
    manufacture_year: new Date().getFullYear(),
    status: 'active',
    fuel_type: 'gasoline',
    transmission: 'automatic',
    wheel_drive: 'FWD',
    seats: 5,
    horsepower: 100,
    gears: 5,
    top_speed: 180,
    color: '',
    is_new: false,
    is_premium_listing: false,
    prev_owners_number: 1,
    location: '',
    condition_notes: '',
    wants_premium: false,
    seller_phone: ''
  });
  
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [carSlug, setCarSlug] = useState<string>('');
  const [showPayment, setShowPayment] = useState(false);
  
  // Payment state
  const [paymentMethod, setPaymentMethod] = useState<'card'|'paypal'>('card');
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: ''
  });
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPaymentDetails(prev => ({ ...prev, [name]: value }));
  };

  // Payment formatting
  const formatCardNumber = (value: string) => {
    return value.replace(/\s/g, '').replace(/(.{4})/g, '$1 ').trim();
  };

  const formatExpiryDate = (value: string) => {
    return value.replace(/\D/g, '').replace(/(\d{2})(\d)/, '$1/$2');
  };

  // Handle file selection
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    const newImages: UploadedImage[] = Array.from(files).map(file => ({
      id: Math.random().toString(36).substr(2, 9),
      file,
      preview: URL.createObjectURL(file),
      uploaded: false,
      uploading: false
    }));

    setImages(prev => [...prev, ...newImages]);
  };

  // Remove image from list
  const removeImage = (imageId: string) => {
    setImages(prev => {
      const imageToRemove = prev.find(img => img.id === imageId);
      if (imageToRemove) {
        URL.revokeObjectURL(imageToRemove.preview);
      }
      return prev.filter(img => img.id !== imageId);
    });
  };

  // Upload images to backend after car is created
  const uploadImages = async (slug: string): Promise<boolean> => {
    if (images.length === 0) return true;

    try {
      // Update state to show uploading status
      setImages(prev => prev.map(img => ({ ...img, uploading: true })));

      const formData = new FormData();
      images.forEach(image => {
        formData.append('images', image.file);
      });

      const response = await axiosInstance.post(
        `/cars/${slug}/images/`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.status === 201) {
        // Mark all images as uploaded
        setImages(prev => prev.map(img => ({ 
          ...img, 
          uploaded: true, 
          uploading: false 
        })));
        return true;
      }
      
      return false;
    } catch (error: any) {
      console.error('Error uploading images:', error);
      
      // Mark images with error
      setImages(prev => prev.map(img => ({ 
        ...img, 
        uploading: false,
        error: error.response?.data?.error || 'Upload failed'
      })));
      
      return false;
    }
  };

  // Process payment using Stripe integration
  const processPayment = async (carSlug: string): Promise<boolean> => {
    if (!formData.wants_premium) return true;

    setPaymentProcessing(true);
    try {
      // Create payment intent with your backend
      const response = await axiosInstance.post('/payments/create-premium/', {
        car_slug: carSlug,
        package_type: 'premium_90' // Using 30-day premium for $29.99
      });

      const { client_secret, payment_id } = response.data;

      if (paymentMethod === 'card') {
        // Validate card details
        if (!paymentDetails.cardNumber || !paymentDetails.expiryDate || 
            !paymentDetails.cvv || !paymentDetails.cardholderName) {
          throw new Error('Please fill in all card details');
        }

        // For a real Stripe integration, you would use Stripe Elements here
        // For now, we'll simulate the payment confirmation
        const confirmResponse = await axiosInstance.post('/payments/confirm/', {
          payment_intent_id: client_secret.split('_secret_')[0] // Extract payment intent ID
        });

        if (confirmResponse.data.payment?.status === 'completed') {
          return true;
        } else {
          throw new Error('Payment confirmation failed');
        }

      } else if (paymentMethod === 'paypal') {
        // For PayPal integration with your backend
        // This would typically involve redirecting to PayPal
        // For now, we'll simulate success
        
        // Simulate successful PayPal payment
        const confirmResponse = await axiosInstance.post('/payments/confirm/', {
          payment_intent_id: client_secret.split('_secret_')[0]
        });

        return confirmResponse.data.payment?.status === 'completed';
      }
      
      return false;
    } catch (error: any) {
      console.error('Payment processing error:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          error.message || 
                          'Payment failed. Please try again.';
      return false;
    } finally {
      setPaymentProcessing(false);
    }
  };

  // Retry failed image uploads
  const retryImageUpload = async () => {
    if (!carSlug) return;
    
    const failedImages = images.filter(img => img.error);
    if (failedImages.length === 0) return;

    try {
      setImages(prev => prev.map(img => 
        img.error ? { ...img, uploading: true, error: undefined } : img
      ));

      const formData = new FormData();
      failedImages.forEach(image => {
        formData.append('images', image.file);
      });

      const response = await axiosInstance.post(
        `/cars/${carSlug}/images/`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.status === 201) {
        setImages(prev => prev.map(img => 
          img.error ? { ...img, uploaded: true, uploading: false, error: undefined } : img
        ));
      }
    } catch (error: any) {
      setImages(prev => prev.map(img => 
        img.error ? { 
          ...img, 
          uploading: false,
          error: error.response?.data?.error || 'Upload failed'
        } : img
      ));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // First, create the car listing
      const carData: CarCreateOrUpdateData = {
        ...formData,
        price: formData.price.toString(),
        mileage: Number(formData.mileage),
        is_premium_listing: false, // Will be set to true by backend after payment
        wants_premium: formData.wants_premium,
      };

      const carResponse = await addCar(carData);
      
      // Get the car slug from the response
      const createdCarSlug = carResponse?.slug || `${formData.brand.toLowerCase()}-${formData.model.toLowerCase()}-${Math.random().toString(36).substr(2, 6)}`;
      setCarSlug(createdCarSlug);

      // Process payment if premium is selected (after car creation)
      if (formData.wants_premium) {
        const paymentSuccess = await processPayment(createdCarSlug);
        if (!paymentSuccess) {
          navigate('/dashboard');
          return;
        }
      }

      // Upload images if any
      if (images.length > 0) {
        const imageUploadSuccess = await uploadImages(createdCarSlug);
        if (!imageUploadSuccess) {
          // Car was created but images failed - show partial success message
          const message = formData.wants_premium 
            ? 'Premium car listing created successfully, but some images failed to upload. You can retry uploading them from your dashboard.'
            : 'Car listing created successfully, but some images failed to upload. You can retry uploading them from your dashboard.';
          navigate('/dashboard');
          return;
        }
      }

      const successMessage = formData.wants_premium 
        ? 'Premium car listing created and payment processed successfully! Your listing will appear at the top of search results.'
        : 'Car listing created successfully!';
      
      navigate('/dashboard');
    } catch (error: any) {
      console.error('Error creating car listing:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.message || 
                          'Error adding car listing. Please try again.';
    } finally {
      setIsSubmitting(false);
    }
  };

  // Clean up object URLs on unmount
  React.useEffect(() => {
    return () => {
      images.forEach(image => {
        URL.revokeObjectURL(image.preview);
      });
    };
  }, []);

  const makes = [
    'Acura', 'Alfa Romeo', 'Aston Martin', 'Audi', 'Bentley', 'BMW', 'Buick', 'Cadillac', 
    'Chevrolet', 'Chrysler', 'Citroën', 'Dodge', 'Ferrari', 'Fiat', 'Ford', 'Genesis', 
    'GMC', 'Honda', 'Hyundai', 'Infiniti', 'Jaguar', 'Jeep', 'Kia', 'Lamborghini', 
    'Land Rover', 'Lexus', 'Lincoln', 'Maserati', 'Mazda', 'McLaren', 'Mercedes-Benz', 
    'MINI', 'Mitsubishi', 'Nissan', 'Peugeot', 'Porsche', 'Ram', 'Rolls-Royce', 
    'Subaru', 'Suzuki', 'Tesla', 'Toyota', 'Volkswagen', 'Volvo'
  ];
  const fuelTypes = ['Gasoline', 'Electric', 'Hybrid', 'Diesel'];
  const transmissions = ['Automatic', 'Manual'];
  const wheelDriveOptions = ['FWD', 'RWD', 'AWD', '4WD'];
  const colors = ['Black', 'White', 'Silver', 'Gray', 'Red', 'Blue', 'Green', 'Brown', 'Gold', 'Other'];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Add Your Car</h1>
        <p className="text-gray-600">Fill in the details to list your car for sale</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Car Details */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Car Details</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Brand *</label>
              <select
                name="brand"
                value={formData.brand}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Brand</option>
                {makes.map(make => (
                  <option key={make} value={make}>{make}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Model *</label>
              <input
                type="text"
                name="model"
                value={formData.model}
                onChange={handleInputChange}
                required
                placeholder="e.g., Camry"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Manufacturing Year *</label>
              <input
                type="number"
                name="manufacture_year"
                value={formData.manufacture_year}
                onChange={handleInputChange}
                required
                min="1900"
                max={new Date().getFullYear() + 1}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mileage *</label>
              <input
                type="number"
                name="mileage"
                value={formData.mileage}
                onChange={handleInputChange}
                required
                min="0"
                placeholder="e.g., 25000"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Fuel Type *</label>
              <select
                name="fuel_type"
                value={formData.fuel_type.toLowerCase()}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {fuelTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Transmission *</label>
              <select
                name="transmission"
                value={formData.transmission}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {transmissions.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Color *</label>
              <select
                name="color"
                value={formData.color}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Color</option>
                {colors.map(color => (
                  <option key={color} value={color}>{color}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Condition</label>
              <div className="flex items-center space-x-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="is_new"
                    checked={formData.is_new}
                    onChange={() => setFormData(prev => ({ ...prev, is_new: true }))}
                    className="mr-2"
                  />
                  New
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    name="is_new"
                    checked={!formData.is_new}
                    onChange={() => setFormData(prev => ({ ...prev, is_new: false }))}
                    className="mr-2"
                  />
                  Used
                </label>
              </div>
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              required
              rows={4}
              placeholder="Describe your car's condition, features, and any important details..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Technical Specifications */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Technical Specifications</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Wheel Drive</label>
              <select
                name="wheel_drive"
                value={formData.wheel_drive}
                onChange={handleInputChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {wheelDriveOptions.map(option => (
                  <option key={option} value={option}>{option}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Number of Seats</label>
              <input
                type="number"
                name="seats"
                value={formData.seats}
                onChange={handleInputChange}
                min="2"
                max="9"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Horsepower</label>
              <input
                type="number"
                name="horsepower"
                value={formData.horsepower}
                onChange={handleInputChange}
                min="30"
                max="2000"
                placeholder="e.g., 200"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Number of Gears</label>
              <input
                type="number"
                name="gears"
                value={formData.gears}
                onChange={handleInputChange}
                min="3"
                max="10"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Top Speed (km/h)</label>
              <input
                type="number"
                name="top_speed"
                value={formData.top_speed}
                onChange={handleInputChange}
                min="50"
                max="400"
                placeholder="e.g., 180"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Previous Owners</label>
              <input
                type="number"
                name="prev_owners_number"
                value={formData.prev_owners_number}
                onChange={handleInputChange}
                min="0"
                max="10"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Condition Notes</label>
            <textarea
              name="condition_notes"
              value={formData.condition_notes}
              onChange={handleInputChange}
              rows={3}
              placeholder="Any specific notes about the car's condition, maintenance history, etc."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Pricing & Contact */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Pricing & Contact</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price *</label>
              <div className="relative">
                <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleInputChange}
                  required
                  min="0"
                  placeholder="25000"
                  className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number *</label>
              <input
                type="tel"
                name="seller_phone"
                value={formData.seller_phone}
                onChange={handleInputChange}
                required
                placeholder="(555) 123-4567"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Location *</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleInputChange}
              required
              placeholder="City, State"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Images Upload Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Car Photos</h2>
          
          <div className="space-y-4">
            {/* Upload Area */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
              <input
                type="file"
                id="image-upload"
                multiple
                accept="image/*"
                onChange={handleFileSelect}
                className="hidden"
              />
              <label htmlFor="image-upload" className="cursor-pointer">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-2">Click to upload car photos</p>
                <p className="text-sm text-gray-500">Support: JPG, PNG, GIF (Max 10MB each)</p>
              </label>
            </div>

            {/* Image Preview Grid */}
            {images.length > 0 && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">
                  Selected Images ({images.length})
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {images.map((image) => (
                    <div key={image.id} className="relative group">
                      <div className="aspect-square rounded-lg overflow-hidden bg-gray-100">
                        <img
                          src={image.preview}
                          alt="Car preview"
                          className="w-full h-full object-cover"
                        />
                        
                        {/* Upload Status Overlay */}
                        {image.uploading && (
                          <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
                          </div>
                        )}
                        
                        {image.uploaded && (
                          <div className="absolute top-2 left-2 bg-green-500 text-white rounded-full p-1">
                            <CheckCircle className="h-4 w-4" />
                          </div>
                        )}
                        
                        {image.error && (
                          <div className="absolute inset-0 bg-red-500 bg-opacity-20 flex items-center justify-center">
                            <AlertCircle className="h-8 w-8 text-red-500" />
                          </div>
                        )}
                      </div>
                      
                      {/* Remove Button */}
                      <button
                        type="button"
                        onClick={() => removeImage(image.id)}
                        className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      
                      {/* Error Message */}
                      {image.error && (
                        <p className="text-xs text-red-600 mt-1 text-center">{image.error}</p>
                      )}
                    </div>
                  ))}
                </div>
                
                {/* Retry Failed Uploads */}
                {images.some(img => img.error) && carSlug && (
                  <button
                    type="button"
                    onClick={retryImageUpload}
                    className="mt-4 bg-yellow-600 text-white px-4 py-2 rounded-lg hover:bg-yellow-700 transition-colors"
                  >
                    Retry Failed Uploads
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Listing Type Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Choose Your Listing Type</h2>
          
          <div className="space-y-4">
            {/* Free Option */}
            <div className={`border-2 rounded-lg p-6 cursor-pointer transition-colors ${
              !formData.wants_premium ? 'border-green-200 bg-green-50' : 'border-gray-200'
            }`}
            onClick={() => {
              setFormData(prev => ({ ...prev, wants_premium: false }));
              setShowPayment(false);
            }}
            >
              <div className="flex items-start space-x-3">
                <div className={`w-5 h-5 rounded-full border-2 mt-1 ${
                  !formData.wants_premium ? 'border-green-600 bg-green-600' : 'border-gray-300'
                }`}>
                  {!formData.wants_premium && <Check className="h-3 w-3 text-white ml-0.5 mt-0.5" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="font-medium text-gray-900">Free Listing</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    List your car for free with basic features
                  </p>
                  <ul className="text-sm text-gray-600 mt-2 space-y-1">
                    <li>• Standard listing visibility</li>
                    <li>• Up to 5 photos</li>
                    <li>• 60-day listing duration</li>
                    <li>• Basic contact options</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Premium Option */}
            <div className={`border-2 rounded-lg p-6 cursor-pointer transition-colors ${
              formData.wants_premium ? 'border-yellow-200 bg-yellow-50' : 'border-gray-200'
            }`}
            onClick={() => {
              setFormData(prev => ({ ...prev, wants_premium: true }));
              setShowPayment(true);
            }}
            >
              <div className="flex items-start space-x-3">
                <div className={`w-5 h-5 rounded-full border-2 mt-1 ${
                  formData.wants_premium ? 'border-yellow-600 bg-yellow-600' : 'border-gray-300'
                }`}>
                  {formData.wants_premium && <Check className="h-3 w-3 text-white ml-0.5 mt-0.5" />}
                </div>
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span className="font-medium text-gray-900">Premium Listing - $19.99</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    Get featured placement and enhanced visibility
                  </p>
                  <ul className="text-sm text-gray-600 mt-2 space-y-1">
                    <li>• Featured on homepage</li>
                    <li>• Highest priority in search</li>
                    <li>• Featured badge</li>
                    <li>• Unlimited photos</li>
                    <li>• 90-day listing duration</li>
                    <li>• Priority customer support</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Section (shown only for premium) */}
        {formData.wants_premium && showPayment && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Payment Information</h2>

            <div className="flex space-x-4 mb-6">
              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`flex-1 p-3 border rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                  paymentMethod === 'card' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-300 text-gray-600'
                }`}
              >
                <CreditCard className="h-5 w-5" />
                <span>Credit Card</span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentMethod('paypal')}
                className={`flex-1 p-3 border rounded-lg flex items-center justify-center space-x-2 transition-colors ${
                  paymentMethod === 'paypal' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-300 text-gray-600'
                }`}
              >
                <span className="font-bold">PayPal</span>
              </button>
            </div>

            {paymentMethod === 'card' ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Card Number *</label>
                  <input
                    type="text"
                    name="cardNumber"
                    value={formatCardNumber(paymentDetails.cardNumber)}
                    onChange={(e) => setPaymentDetails(prev => ({
                      ...prev,
                      cardNumber: e.target.value.replace(/\s/g, '')
                    }))}
                    placeholder="1234 5678 9012 3456"
                    required={formData.wants_premium}
                    maxLength={19}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Expiry Date *</label>
                    <input
                      type="text"
                      name="expiryDate"
                      value={formatExpiryDate(paymentDetails.expiryDate)}
                      onChange={(e) => setPaymentDetails(prev => ({
                        ...prev,
                        expiryDate: e.target.value
                      }))}
                      placeholder="MM/YY"
                      required={formData.wants_premium}
                      maxLength={5}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">CVV *</label>
                    <input
                      type="text"
                      name="cvv"
                      value={paymentDetails.cvv}
                      onChange={handlePaymentChange}
                      placeholder="123"
                      required={formData.wants_premium}
                      maxLength={4}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cardholder Name *</label>
                  <input
                    type="text"
                    name="cardholderName"
                    value={paymentDetails.cardholderName}
                    onChange={handlePaymentChange}
                    placeholder="John Doe"
                    required={formData.wants_premium}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <div className="text-blue-600 text-4xl font-bold mb-4">PayPal</div>
                <p className="text-gray-600">You will be redirected to PayPal to complete your payment</p>
              </div>
            )}

            <div className="bg-gray-50 rounded-lg p-4 mt-6">
              <h3 className="font-semibold text-gray-900 mb-2">Order Summary</h3>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Premium Listing</span>
                <span className="font-semibold text-gray-900">$29.99</span>
              </div>
              <div className="border-t border-gray-200 mt-2 pt-2">
                <div className="flex justify-between items-center font-semibold">
                  <span>Total</span>
                  <span className="text-lg">$29.99</span>
                </div>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-6">
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-green-600" />
                <span className="text-sm font-medium text-green-800">Secure Payment</span>
              </div>
              <p className="text-sm text-green-700 mt-1">
                Your payment information is encrypted and processed securely.
              </p>
            </div>
          </div>
        )}

        {/* Submit Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Ready to list your car?</h3>
              <p className="text-gray-600">
                {formData.wants_premium 
                  ? 'Your premium listing will be reviewed and featured within 24 hours.' 
                  : 'Your free listing will be reviewed and published within 24 hours.'
                }
              </p>
            </div>
            <div className="flex flex-col items-end space-y-2">
              {formData.wants_premium && (
                <div className="text-right">
                  <span className="text-2xl font-bold text-yellow-600">$29.99</span>
                  <p className="text-sm text-gray-500">Premium listing fee</p>
                </div>
              )}
              <button
                type="submit"
                disabled={isSubmitting || paymentProcessing}
                className="w-full sm:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
              >
                {(isSubmitting || paymentProcessing) && (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                )}
                <span>
                  {paymentProcessing ? 'Processing Payment...' :
                   isSubmitting ? 'Creating Listing...' : 
                   (formData.wants_premium ? 'Complete Payment & List Car' : 'List Car (Free)')}
                </span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddCarPage;