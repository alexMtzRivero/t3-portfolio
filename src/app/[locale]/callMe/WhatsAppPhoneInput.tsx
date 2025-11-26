"use client";

import React from 'react';

interface WhatsAppPhoneInputProps {
  phoneNumber: string;
  onPhoneNumberChange: (phoneNumber: string) => void;
  disabled?: boolean;
}

export function WhatsAppPhoneInput({ 
  phoneNumber, 
  onPhoneNumberChange, 
  disabled = false 
}: WhatsAppPhoneInputProps) {
  const formatPhoneNumber = (value: string) => {
    // Remove all non-numeric characters
    const cleaned = value.replace(/\D/g, '');
    
    // Format as international number (assuming +1 for US, can be customized)
    if (cleaned.length <= 10) {
      return cleaned;
    } else if (cleaned.length === 11 && cleaned.startsWith('1')) {
      return `+${cleaned}`;
    } else {
      return `+${cleaned}`;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    onPhoneNumberChange(formatted);
  };

  const isValidPhoneNumber = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    return cleaned.length >= 10 && cleaned.length <= 15;
  };

  return (
    <div className="space-y-2">
      <label htmlFor="whatsapp-phone" className="block text-sm font-medium text-gray-700">
        WhatsApp Phone Number
      </label>
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <span className="text-gray-500 sm:text-sm">📱</span>
        </div>
        <input
          type="tel"
          id="whatsapp-phone"
          value={phoneNumber}
          onChange={handleInputChange}
          disabled={disabled}
          placeholder="Enter phone number (e.g., +1234567890)"
          className={`block w-full pl-10 pr-3 py-2 border rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm ${
            disabled 
              ? 'bg-gray-100 cursor-not-allowed' 
              : 'bg-white'
          } ${
            phoneNumber && !isValidPhoneNumber(phoneNumber)
              ? 'border-red-300 text-red-900'
              : 'border-gray-300'
          }`}
        />
      </div>
      {phoneNumber && !isValidPhoneNumber(phoneNumber) && (
        <p className="text-sm text-red-600">
          Please enter a valid phone number (10-15 digits)
        </p>
      )}
      <p className="text-xs text-gray-500">
        Enter the phone number with country code (e.g., +1234567890)
      </p>
    </div>
  );
}
