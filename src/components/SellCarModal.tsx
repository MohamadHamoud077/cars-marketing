import React, { useState } from 'react';
import { X, Car, Building, Shield, Upload, CheckCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../context/UserContext';

interface SellCarModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SellCarModal: React.FC<SellCarModalProps> = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { user } = useUser();
  const [showVerificationForm, setShowVerificationForm] = useState(false);
  const [verificationSubmitted, setVerificationSubmitted] = useState(false);
  const [verificationData, setVerificationData] = useState({
    businessName: '',
    taxId: '',
    contactPerson: '',
    email: '',
    phone: '',
    businessAddress: ''
  });

  if (!isOpen) return null;

  const handleOldCarSale = () => {
    onClose();
    navigate('/add-car');
  };

  const handleNewCarSale = () => {
    if (user?.isVerifiedDealer) {
      // User is already verified, go directly to add car
      onClose();
      navigate('/add-car');
    } else {
      // Show verification form
      setShowVerificationForm(true);
    }
  };

  const handleVerificationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setVerificationSubmitted(true);
    // In a real app, this would submit to backend
    setTimeout(() => {
      setVerificationSubmitted(false);
      setShowVerificationForm(false);
      onClose();
    }, 3000);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setVerificationData(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
        >
          <X className="h-6 w-6" />
        </button>

        {!showVerificationForm && !verificationSubmitted ? (
          // Initial choice screen
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Sell Your Car</h2>
            <p className="text-gray-600 mb-6">Choose how you'd like to sell your car:</p>
            
            <div className="space-y-4">
              {/* Sell Old Car Option */}
              <button
                onClick={handleOldCarSale}
                className="w-full p-6 border-2 border-gray-200 rounded-lg hover:border-[#2EC4B6] hover:bg-[#2EC4B6]/5 transition-colors text-left group"
              >
                <div className="flex items-center space-x-4">
                  <div className="bg-[#2EC4B6] p-3 rounded-lg group-hover:bg-[#2EC4B6]/80">
                    <Car className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Sell an Old Car</h3>
                    <p className="text-gray-600 text-sm">List your used car quickly and easily</p>
                    <p className="text-[#2EC4B6] text-sm font-medium">No verification required</p>
                  </div>
                </div>
              </button>

              {/* Sell New Car Option */}
              <button
                onClick={handleNewCarSale}
                className="w-full p-6 border-2 border-gray-200 rounded-lg hover:border-[#FE9F1C] hover:bg-[#FE9F1C]/5 transition-colors text-left group"
              >
                <div className="flex items-center space-x-4">
                  <div className="bg-[#FE9F1C] p-3 rounded-lg group-hover:bg-[#FE9F1C]/80">
                    <Building className="h-6 w-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">Sell a New Car</h3>
                    <p className="text-gray-600 text-sm">For dealerships and authorized sellers</p>
                    <p className="text-[#FE9F1C] text-sm font-medium">
                      {user?.isVerifiedDealer ? 'Verified dealer' : 'Verification required'}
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6]"
                  placeholder="Your dealership name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tax ID / Business Registration Number *
                </label>
                <input
                  type="text"
                  name="taxId"
                  value={verificationData.taxId}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6]"
                  placeholder="123-45-6789"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Person *
                </label>
                <input
                  type="text"
                  name="contactPerson"
                  value={verificationData.contactPerson}
                  onChange={handleInputChange}
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6]"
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6]"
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6]"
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
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2EC4B6]"
                  placeholder="123 Main Street, City, State, ZIP"
                />
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-600 mb-1">Upload Business License</p>
                <p className="text-xs text-gray-500">PDF, JPG, PNG (Max 5MB)</p>
                <button
                  type="button"
                  className="mt-2 bg-gray-100 text-gray-700 px-4 py-2 rounded-lg text-sm hover:bg-gray-200 transition-colors"
                >
                  Choose File
                </button>
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowVerificationForm(false)}
                  className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#2EC4B6] text-white py-2 px-4 rounded-lg hover:bg-[#2EC4B6]/80 transition-colors"
                >
                  Submit for Review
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
              Thank you! Your request is under review. You'll be notified once verified.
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