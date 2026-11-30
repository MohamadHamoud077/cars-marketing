import React, { useState, useEffect } from 'react';
import { X, Car, Building, Shield, Upload, CheckCircle, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import axiosInstance from '../api/axios';

interface SellCarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SellCarModal: React.FC<SellCarModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user, isAuthenticated, refreshUserData } = useUser();
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [verificationSubmitted, setVerificationSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [verificationStatus, setVerificationStatus] = useState<string | null>(null);
  const [isCheckingVerification, setIsCheckingVerification] = useState(false);
  const [verificationData, setVerificationData] = useState({
    businessName: '',
    businessRegistrationId: '',
    personOfInterest: '',
    email: '',
    phone: '',
    businessAddress: ''
  });

  // Check verification status when modal opens
  useEffect(() => {
    if (isOpen && isAuthenticated && user) {
      checkVerificationStatus();
    }
  }, [isOpen]);

  const checkVerificationStatus = async () => {
    if (!user || !isAuthenticated || isCheckingVerification) return;
    
    setIsCheckingVerification(true);
    try {
      // Check seller verification status from the dedicated endpoint
      const response = await axiosInstance.get('/seller-verification/');
      const verificationData = response.data;
      
      if (verificationData && verificationData.verification_status) {
        setVerificationStatus(verificationData.verification_status);
      } else {
        // No verification record found - user hasn't applied for verification
        setVerificationStatus('not_applied');
      }
    } catch (error: any) {
      console.error('Error checking verification status:', error);
      if (error.response?.status === 404) {
        // No verification record found - user hasn't applied for verification
        setVerificationStatus('not_applied');
      } else {
        setVerificationStatus('error');
      }
    } finally {
      setIsCheckingVerification(false);
    }
  };

  if (!isOpen) return null;

  const handleOldCarSale = () => {
    // Check if user is authenticated
    if (!isAuthenticated || !user) {
      onClose();
      navigate('/login', { state: { from: '/add-car', message: 'Please log in to sell your car' } });
      return;
    }
    
    // User is authenticated, proceed to add car page
    onClose();
    navigate('/add-car');
  };

  const handleNewCarSale = () => {
    // Check if user is authenticated
    if (!isAuthenticated || !user) {
      onClose();
      navigate('/login', { state: { from: '/add-car', message: 'Please log in to sell your car' } });
      return;
    }

    // Check verification status
    if (verificationStatus === 'verified') {
      // User is verified, go directly to add car
      onClose();
      navigate('/add-car');
    } else {
      // Show verification form
      setShowVerificationForm(true);
      setError(null);
    }
  };

  const handleVerificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      // Create FormData for file upload
      const formData = new FormData();
      formData.append('business_name', verificationData.businessName);
      formData.append('business_registration_no', verificationData.businessRegistrationId);
      formData.append('person_of_interest', verificationData.personOfInterest);
      formData.append('business_email', verificationData.email);
      formData.append('office_number', verificationData.phone);
      formData.append('business_address', verificationData.businessAddress);

      if (selectedFile) {
        formData.append('business_license', selectedFile);
      }

      // Submit verification request to backend
      const response = await axiosInstance.post('/seller-verification/', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.status === 201) {
        setVerificationSubmitted(true);

        // Refresh verification status after successful submission
        await checkVerificationStatus();

        // Auto-close after showing success message
        setTimeout(() => {
          setVerificationSubmitted(false);
          setShowVerificationForm(false);
          onClose();
          // Reset form
          setVerificationData({
            businessName: '',
            businessRegistrationId: '',
            personOfInterest: '',
            email: '',
            phone: '',
            businessAddress: ''
          });
          setSelectedFile(null);
        }, 3000);
      }
    } catch (error: any) {
      console.error('Verification submission error:', error);

      // Handle different types of errors
      if (error.response?.data) {
        const errorData = error.response.data;
        
        if (typeof errorData === 'object' && errorData.detail) {
          setError(errorData.detail);
        } else if (typeof errorData === 'object') {
          // Handle field-specific errors
          const fieldErrors = Object.entries(errorData)
            .map(([field, errors]) => {
              const errorList = Array.isArray(errors) ? errors : [errors];
              return `${field.replace(/_/g, ' ')}: ${errorList.join(', ')}`;
            })
            .join('; ');
          setError(fieldErrors);
        } else {
          setError('Verification submission failed. Please try again.');
        }
      } else {
        setError('Network error. Please check your connection and try again.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setVerificationData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (error) {
      setError(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      
      // Validate file type
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'];
      if (!allowedTypes.includes(file.type)) {
        setError('Please upload a PDF, JPG, or PNG file');
        return;
      }
      
      setSelectedFile(file);
      if (error) {
        setError(null);
      }
    }
  };

  // Helper function to get verification status display text
  const getVerificationStatusDisplay = () => {
    if (!isAuthenticated) return { isVerified: false, statusText: 'Login required' };
    
    if (isCheckingVerification) return { isVerified: false, statusText: 'Checking...' };
    
    switch (verificationStatus) {
      case 'verified':
        return { isVerified: true, statusText: 'Verified dealer' };
      case 'pending':
        return { isVerified: false, statusText: 'Verification pending' };
      case 'rejected':
        return { isVerified: false, statusText: 'Verification rejected - Apply again' };
      case 'not_applied':
      case null:
        return { isVerified: false, statusText: 'Verification required' };
      case 'error':
        return { isVerified: false, statusText: 'Error checking status' };
      default:
        return { isVerified: false, statusText: 'Verification required' };
    }
  };

  const statusDisplay = getVerificationStatusDisplay();

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6 relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
          disabled={isSubmitting || isCheckingVerification}
        >
          <X className="h-6 w-6" />
        </button>

        {!showVerificationForm && !verificationSubmitted ? (
          // Initial choice screen
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Sell Your Car</h2>
            <p className="text-gray-600 mb-6">Choose how you'd like to sell your car:</p>
            
            {isCheckingVerification && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <p className="text-sm text-blue-800">Checking verification status...</p>
                </div>
              </div>
            )}
            
            <div className="space-y-4">
              {/* Sell Old Car Option */}
              <button
                onClick={handleOldCarSale}
                disabled={isCheckingVerification}
                className="w-full p-6 border-2 border-gray-200 rounded-lg hover:border-[#2EC4B6] hover:bg-[#2EC4B6]/5 transition-colors text-left group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center space-x-4">
                  <div className="bg-[#2EC4B6] p-3 rounded-lg group-hover:bg-[#2EC4B6]/80">
                    <Car className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Sell an Old Car</h3>
                    <p className="text-gray-600 text-sm">List your used car quickly and easily</p>
                    <p className="text-[#2EC4B6] text-sm font-medium">
                      {!isAuthenticated ? 'Login required' : 'No verification required'}
                    </p>
                  </div>
                </div>
              </button>

              {/* Sell New Car Option */}
              <button
                onClick={handleNewCarSale}
                disabled={isCheckingVerification}
                className="w-full p-6 border-2 border-gray-200 rounded-lg hover:border-[#FE9F1C] hover:bg-[#FE9F1C]/5 transition-colors text-left group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <div className="flex items-center space-x-4">
                  <div className="bg-[#FE9F1C] p-3 rounded-lg group-hover:bg-[#FE9F1C]/80">
                    <Building className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Sell a New Car</h3>
                    <p className="text-gray-600 text-sm">For dealerships and authorized sellers</p>
                    <p className="text-[#FE9F1C] text-sm font-medium">
                      {statusDisplay.statusText}
                    </p>
                  </div>
                </div>
              </button>
            </div>

            <div className="mt-6 p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start space-x-2">
                <Shield className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="text-sm text-blue-800 font-medium">Why verification for new cars?</p>
                  <p className="text-sm text-blue-700">
                    We verify new car sellers to ensure platform trust and quality for our customers.
                  </p>
                </div>
              </div>
            </div>
          </div>
        ) : showVerificationForm && !verificationSubmitted ? (
          // Verification form
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Dealer Verification</h2>
            <p className="text-gray-600 mb-6">Please provide your business information for verification:</p>
            
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-start space-x-2">
                  <AlertCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                  <p className="text-sm text-red-800">{error}</p>
                </div>
              </div>
            )}
            
            <form onSubmit={handleVerificationSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Name *
                </label>
                <input
                  type="text"
                  name="businessName"
                  value={verificationData.businessName}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6] disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="Your dealership name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tax ID / Business Registration Number *
                </label>
                <input
                  type="text"
                  name="businessRegistrationId"
                  value={verificationData.businessRegistrationId}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6] disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="123-45-6789"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Person *
                </label>
                <input
                  type="text"
                  name="personOfInterest"
                  value={verificationData.personOfInterest}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6] disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="John Doe"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Email *
                </label>
                <input
                  type="email"
                  name="email"
                  value={verificationData.email}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6] disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="contact@dealership.com"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Phone *
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={verificationData.phone}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6] disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="(555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business Address *
                </label>
                <textarea
                  name="businessAddress"
                  value={verificationData.businessAddress}
                  onChange={handleInputChange}
                  required
                  disabled={isSubmitting}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6] disabled:bg-gray-50 disabled:cursor-not-allowed"
                  placeholder="123 Main Street, City, State, ZIP"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Business License *
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                  <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 mb-1">Upload Business License</p>
                  <p className="text-xs text-gray-500 mb-2">PDF, JPG, PNG (Max 5MB)</p>
                  {selectedFile && (
                    <p className="text-sm text-green-600 mb-2">
                      Selected: {selectedFile.name}
                    </p>
                  )}
                  <input
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                    disabled={isSubmitting}
                    className="hidden"
                    id="business-license-upload"
                    required
                  />
                  <label
                    htmlFor="business-license-upload"
                    className="inline-block bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors cursor-pointer disabled:cursor-not-allowed"
                  >
                    {selectedFile ? 'Change File' : 'Choose File'}
                  </label>
                </div>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowVerificationForm(false);
                    setError(null);
                  }}
                  disabled={isSubmitting}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors disabled:bg-gray-50 disabled:cursor-not-allowed"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 bg-[#2EC4B6] text-white py-2 px-4 rounded-lg hover:bg-[#2EC4B6]/80 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center justify-center"
                >
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Submitting...
                    </>
                  ) : (
                    'Submit for Review'
                  )}
                </button>
              </div>
            </form>
          </div>
        ) : (
          // Confirmation screen
          <div className="text-center">
            <div className="bg-green-100 rounded-full p-4 w-16 h-16 mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Verification Submitted!</h2>
            <p className="text-gray-600 mb-6">
              Thank you! Your verification request has been submitted successfully. 
              You'll be notified once your account is verified.
            </p>
            <p className="text-sm text-gray-500">
              This usually takes 1-2 business days. We'll send you an email confirmation.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SellCarModal;