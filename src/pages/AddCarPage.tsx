import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Upload, X, Star, DollarSign, CheckCircle } from 'lucide-react';
import { useCars } from '../context/CarsContext';
import { useUser } from '../context/UserContext';

const AddCarPage: React.FC = () => {
  const { addCar } = useCars();
  const { user } = useUser();
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    make: '',
    model: '',
    year: new Date().getFullYear(),
    price: '',
    mileage: '',
    fuelType: 'Gasoline',
    transmission: 'Automatic',
    description: '',
    location: '',
    sellerPhone: '',
    isPremium: false
  });
  
  const [images, setImages] = useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }));
  };

  const handleImageUpload = () => {
    // Mock image upload - in real app, this would handle file uploads
    const mockImages = [
      'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg',
      'https://images.pexels.com/photos/170811/pexels-photo-170811.jpeg',
      'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg'
    ];
    setImages(mockImages.slice(0, Math.floor(Math.random() * 3) + 1));
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const carData = {
        ...formData,
        price: Number(formData.price),
        mileage: Number(formData.mileage),
        images: images.length > 0 ? images : ['https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg'],
        sellerId: user?.id || '1',
        sellerName: user?.name || 'Anonymous',
        status: 'active' as const
      };

      addCar(carData);
      alert('Car listing added successfully!');
      navigate('/dashboard');
    } catch (error) {
      alert('Error adding car listing. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const makes = ['Toyota', 'Honda', 'BMW', 'Mercedes', 'Audi', 'Tesla', 'Ford', 'Chevrolet', 'Nissan', 'Hyundai'];
  const fuelTypes = ['Gasoline', 'Electric', 'Hybrid', 'Diesel'];
  const transmissions = ['Automatic', 'Manual'];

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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Make *
              </label>
              <select
                name="make"
                value={formData.make}
                onChange={handleInputChange}
                required
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Select Make</option>
                {makes.map(make => (
                  <option key={make} value={make}>{make}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Model *
              </label>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Year *
              </label>
              <input
                type="number"
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                required
                min="1900"
                max={new Date().getFullYear() + 1}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Mileage *
              </label>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Fuel Type *
              </label>
              <select
                name="fuelType"
                value={formData.fuelType}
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Transmission *
              </label>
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
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description *
            </label>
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

        {/* Pricing & Contact */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Pricing & Contact</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Price *
              </label>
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
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Phone Number *
              </label>
              <input
                type="tel"
                name="sellerPhone"
                value={formData.sellerPhone}
                onChange={handleInputChange}
                required
                placeholder="(555) 123-4567"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="mt-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Location *
            </label>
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

        {/* Images */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Photos</h2>
          
          <div className="space-y-4">
            {images.length === 0 ? (
              <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">Add photos of your car</p>
                <button
                  type="button"
                  onClick={handleImageUpload}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  Upload Photos
                </button>
              </div>
            ) : (
              <div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Car ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-600 text-white rounded-full p-1 hover:bg-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleImageUpload}
                  className="bg-gray-100 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Add More Photos
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Premium Listing */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Choose Your Listing Type</h2>
          
          <div className="space-y-4">
            {/* Free Listing Option */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <div className="flex items-start space-x-3">
                <input
                  type="radio"
                  id="isFree"
                  name="listingType"
                  checked={!formData.isPremium}
                  onChange={() => setFormData(prev => ({ ...prev, isPremium: false }))}
                  className="mt-1 h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300"
                />
                <div className="flex-1">
                  <label htmlFor="isFree" className="flex items-center space-x-2 cursor-pointer">
                    <CheckCircle className="h-5 w-5 text-green-500" />
                    <span className="font-medium text-gray-900">Free Listing</span>
                  </label>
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

            {/* Premium Listing Option */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6">
              <div className="flex items-start space-x-3">
                <input
                  type="radio"
                  id="isPremium"
                  name="listingType"
                  checked={formData.isPremium}
                  onChange={() => setFormData(prev => ({ ...prev, isPremium: true }))}
                  className="mt-1 h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300"
                />
                <div className="flex-1">
                  <label htmlFor="isPremium" className="flex items-center space-x-2 cursor-pointer">
                    <Star className="h-5 w-5 text-yellow-500" />
                    <span className="font-medium text-gray-900">Premium Listing - $29.99</span>
                  </label>
                  <p className="text-sm text-gray-600 mt-1">
                    Get featured placement and enhanced visibility for just $29.99
                  </p>
                  <ul className="text-sm text-gray-600 mt-2 space-y-1">
                    <li>• Featured on homepage</li>
                    <li>• Higher visibility in search</li>
                    <li>• Premium badge</li>
                    <li>• Unlimited photos</li>
                    <li>• 30-day listing duration</li>
                    <li>• Priority customer support</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Ready to list your car?</h3>
              <p className="text-gray-600">
                {formData.isPremium 
                  ? 'Your premium listing will be reviewed and featured within 24 hours.' 
                  : 'Your free listing will be reviewed and published within 24 hours.'
                }
              </p>
            </div>
            <div className="flex flex-col items-end space-y-2">
              {formData.isPremium && (
                <div className="text-right">
                  <span className="text-2xl font-bold text-yellow-600">$29.99</span>
                  <p className="text-sm text-gray-500">Premium listing fee</p>
                </div>
              )}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full sm:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg hover:bg-blue-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'Submitting...' : (formData.isPremium ? 'List Car (Premium)' : 'List Car (Free)')}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default AddCarPage;