"use client";

import React, { useState } from 'react';

interface BusinessPhoneConfigProps {
  onPhoneNumberChange: (phoneNumber: string) => void;
  onEnableCalls: (phoneNumber: string) => Promise<void>;
  disabled?: boolean;
  isLoading?: boolean;
}

export function BusinessPhoneConfig({ 
  onPhoneNumberChange, 
  onEnableCalls, 
  disabled = false,
  isLoading = false 
}: BusinessPhoneConfigProps) {
  const [businessPhone, setBusinessPhone] = useState('');
  const [isValid, setIsValid] = useState(true);
  const [error, setError] = useState('');

  const validatePhoneNumber = (phone: string): boolean => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Check if it's a valid length (10-15 digits)
    if (cleaned.length < 10 || cleaned.length > 15) {
      return false;
    }
    
    // Check if it starts with a valid country code
    return /^[1-9]\d{9,14}$/.test(cleaned);
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setBusinessPhone(value);
    
    if (value.trim() === '') {
      setIsValid(true);
      setError('');
      onPhoneNumberChange('');
      return;
    }
    
    const valid = validatePhoneNumber(value);
    setIsValid(valid);
    
    if (!valid) {
      setError('Please enter a valid phone number (10-15 digits with country code)');
    } else {
      setError('');
      onPhoneNumberChange(value);
    }
  };

  const handleEnableCalls = async () => {
    if (!businessPhone.trim()) {
      setError('Please enter a business phone number');
      return;
    }
    
    if (!isValid) {
      setError('Please enter a valid phone number');
      return;
    }
    
    try {
      await onEnableCalls(businessPhone);
    } catch (error) {
      console.error('Error enabling calls:', error);
      setError('Failed to enable calls. Please try again.');
    }
  };

  const formatPhoneNumber = (phone: string) => {
    // Remove all non-digit characters
    const cleaned = phone.replace(/\D/g, '');
    
    // Format as +1 (XXX) XXX-XXXX for US numbers
    if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
    }
    
    // Format as +XX XXXXXXXXX for international numbers
    if (cleaned.length >= 10) {
      return `+${cleaned}`;
    }
    
    return phone;
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
      <h2 className="text-2xl font-semibold text-primary-900 mb-4 text-center">
        Business Phone Configuration
      </h2>
      
      <div className="space-y-4">
        <div>
          <label htmlFor="business-phone" className="block text-sm font-medium text-gray-700 mb-2">
            Business Phone Number
          </label>
          <div className="flex gap-2">
            <input
              id="business-phone"
              type="tel"
              value={businessPhone}
              onChange={handlePhoneChange}
              placeholder="+1234567890"
              className={`flex-1 px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                !isValid && businessPhone.trim() !== '' 
                  ? 'border-red-500' 
                  : 'border-gray-300'
              }`}
              disabled={disabled}
            />
            <button
              onClick={handleEnableCalls}
              disabled={disabled || !businessPhone.trim() || !isValid || isLoading}
              className={`px-4 py-2 rounded-lg font-semibold transition-colors ${
                disabled || !businessPhone.trim() || !isValid || isLoading
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {isLoading ? 'Enabling...' : 'Enable Calls'}
            </button>
          </div>
          
          {businessPhone.trim() && isValid && (
            <p className="text-sm text-gray-600 mt-1">
              Formatted: {formatPhoneNumber(businessPhone)}
            </p>
          )}
        </div>
        
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            </div>
          </div>
        )}
        
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">
                How to get your Business Phone Number ID
              </h3>
              <div className="mt-2 text-sm text-blue-700">
                <ol className="list-decimal list-inside space-y-1">
                  <li>Go to <a href="https://developers.facebook.com/" target="_blank" rel="noopener noreferrer" className="underline">Meta for Developers</a></li>
                  <li>Select your WhatsApp Business app</li>
                  <li>Go to WhatsApp → API Setup</li>
                  <li>Copy the Phone Number ID (not the actual phone number)</li>
                  <li>Enter the phone number here to enable calls</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
