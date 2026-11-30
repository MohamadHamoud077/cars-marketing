import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCars } from '../context/CarsContext';
import { useUser } from '../context/UserContext';
import { CarCreateOrUpdateData, CarDetails } from '../context/CarsContext';
import { DollarSign, Check, Star, CreditCard, Shield, CheckCircle, AlertCircle, X } from 'lucide-react';
import axiosInstance from '../api/axios';

interface UploadedImage {
  id: string;
  file: File;
  preview: string;
  uploaded: boolean;
  uploading: boolean;
  error?: string;
}

const EditCarPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { getCar, updateCar } = useCars();
  const { user } = useUser();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<Partial<CarCreateOrUpdateData>>({});
  const [originalData, setOriginalData] = useState<CarDetails | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'paypal'>('card');
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    cardholderName: ''
  });
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  useEffect(() => {
    if (!slug) return;
    getCar(slug).then(car => {
      if (car) {
        setOriginalData(car);
        setFormData({
          brand: car.brand,
          model: car.model,
          description: car.description,
          price: car.price,
          mileage: car.mileage,
          manufacture_year: car.manufacture_year,
          status: car.status,
          fuel_type: car.fuel_type,
          transmission: car.transmission,
          wheel_drive: car.wheel_drive,
          seats: car.seats,
          horsepower: car.horsepower,
          gears: car.gears,
          top_speed: car.top_speed,
          color: car.color,
          is_new: car.is_new,
          is_premium_listing: car.is_premium_listing,
          prev_owners_number: car.prev_owners_number,
          location: car.location,
          condition_notes: car.condition_notes,
          wants_premium: car.is_premium_listing,
          seller_phone: car.seller_phone || '',
        });
        setShowPayment(car.is_premium_listing);
      }
    });
  }, [slug, getCar]);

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

  // Payment simulation (replace with real integration as needed)
  const processPayment = async (): Promise<boolean> => {
    if (!formData.wants_premium) return true;
    setPaymentProcessing(true);
    try {
      // Simulate payment success
      await new Promise(res => setTimeout(res, 1000));
      return true;
    } catch {
      return false;
    } finally {
      setPaymentProcessing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!slug) return;
    setIsSubmitting(true);
    try {
      // Payment if upgrading to premium
      if (formData.wants_premium && !originalData?.is_premium_listing) {
        const paymentSuccess = await processPayment();
        if (!paymentSuccess) {
          setIsSubmitting(false);
          return;
        }
      }
      await updateCar(slug, formData);
      navigate('/dashboard');
    } catch (error: any) {
    } finally {
      setIsSubmitting(false);
    }
  };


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

  if (!originalData) {
    return <div className="text-center py-12">Loading car data...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Car Listing</h1>
        <p className="text-gray-600">Update your car's details below</p>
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
                value={formData.brand || ''}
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
                value={formData.model || ''}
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
                value={formData.manufacture_year || ''}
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
                value={formData.mileage || ''}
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
                value={formData.fuel_type || ''}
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
                value={formData.transmission || ''}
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
                value={formData.color || ''}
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
                    checked={!!formData.is_new}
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
              value={formData.description || ''}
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
                value={formData.wheel_drive || ''}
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
                value={formData.seats || ''}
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
                value={formData.horsepower || ''}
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
                value={formData.gears || ''}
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
                value={formData.top_speed || ''}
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
                value={formData.prev_owners_number || ''}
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
              value={formData.condition_notes || ''}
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
                  value={formData.price || ''}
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
                value={formData.seller_phone || ''}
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
              value={formData.location || ''}
              onChange={handleInputChange}
              required
              placeholder="City, State"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>
        {formData.is_premium_listing &&
          <span className="mt-5 font-medium text-gray-900">Your Listing Is Already Premium </span>
        }

        {/* Listing Type Section */}
        {formData.is_premium_listing ? (
          <span className="mt-5 font-medium text-gray-900 block text-center text-xl">Your Listing Is Already Premium</span>
        ) : (
          <>
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-6">Choose Your Listing Type</h2>
              <div className="space-y-4">
                {/* Free Option */}
                <div className={`border-2 rounded-lg p-6 cursor-pointer transition-colors ${!formData.wants_premium ? 'border-green-200 bg-green-50' : 'border-gray-200'
                  }`}
                  onClick={() => {
                    setFormData(prev => ({ ...prev, wants_premium: false }));
                    setShowPayment(false);
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-5 h-5 rounded-full border-2 mt-1 ${!formData.wants_premium ? 'border-green-600 bg-green-600' : 'border-gray-300'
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
                <div className={`border-2 rounded-lg p-6 cursor-pointer transition-colors ${formData.wants_premium ? 'border-yellow-200 bg-yellow-50' : 'border-gray-200'
                  }`}
                  onClick={() => {
                    setFormData(prev => ({ ...prev, wants_premium: true }));
                    setShowPayment(true);
                  }}
                >
                  <div className="flex items-start space-x-3">
                    <div className={`w-5 h-5 rounded-full border-2 mt-1 ${formData.wants_premium ? 'border-yellow-600 bg-yellow-600' : 'border-gray-300'
                      }`}>
                      {formData.wants_premium && <Check className="h-3 w-3 text-white ml-0.5 mt-0.5" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <Star className="h-5 w-5 text-yellow-500" />
                        <span className="font-medium text-gray-900">Premium Listing - $29.99</span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Get featured placement and enhanced visibility
                      </p>
                      <ul className="text-sm text-gray-600 mt-2 space-y-1">
                        <li>• Featured on homepage</li>
                        <li>• Higher visibility in search</li>
                        <li>• Premium badge</li>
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
                    className={`flex-1 p-3 border rounded-lg flex items-center justify-center space-x-2 transition-colors ${paymentMethod === 'card' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-300 text-gray-600'
                      }`}
                  >
                    <CreditCard className="h-5 w-5" />
                    <span>Credit Card</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('paypal')}
                    className={`flex-1 p-3 border rounded-lg flex items-center justify-center space-x-2 transition-colors ${paymentMethod === 'paypal' ? 'border-blue-600 bg-blue-50 text-blue-600' : 'border-gray-300 text-gray-600'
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
          </>
        )}
        {/* Submit Section */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Ready to update your car?</h3>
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
                    isSubmitting ? 'Updating Listing...' :
                      (formData.wants_premium ? 'Complete Payment & Update Car' : 'Update Car')}
                </span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default EditCarPage;
