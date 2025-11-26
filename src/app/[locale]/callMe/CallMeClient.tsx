"use client";

import React, { useState, useRef, useEffect } from 'react';
import { CallControls } from './CallControls';
import { CallStatus } from './CallStatus';
import { useWebRTC } from './useWebRTC';
import { useWhatsAppWebRTC } from './useWhatsAppWebRTC';
import { WhatsAppCallControls } from './WhatsAppCallControls';
import { WhatsAppPhoneInput } from './WhatsAppPhoneInput';
import { BusinessPhoneConfig } from './BusinessPhoneConfig';

export function CallMeClient() {
  const [isInCall, setIsInCall] = useState(false);
  const [callStatus, setCallStatus] = useState<'idle' | 'connecting' | 'connected' | 'disconnected'>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string>('');
  const [isSecureContext, setIsSecureContext] = useState(true); // Default to true for SSR
  const [callType, setCallType] = useState<'ai' | 'whatsapp'>('ai');
  const [whatsappPhoneNumber, setWhatsappPhoneNumber] = useState('');
  const [businessPhoneNumber, setBusinessPhoneNumber] = useState('');
  const [isEnablingCalls, setIsEnablingCalls] = useState(false);
  const [callsEnabled, setCallsEnabled] = useState(false);
  
  const {
    localStream,
    remoteStream,
    peerConnection,
    startCall,
    endCall,
    toggleMute,
    isConnected
  } = useWebRTC();

  const {
    localStream: whatsappLocalStream,
    remoteStream: whatsappRemoteStream,
    peerConnection: whatsappPeerConnection,
    startCall: startWhatsAppCall,
    endCall: endWhatsAppCall,
    toggleMute: toggleWhatsAppMute,
    isConnected: isWhatsAppConnected
  } = useWhatsAppWebRTC();

  // Check if we're running on HTTPS or localhost on the client side
  useEffect(() => {
    const secure = typeof window !== 'undefined' && 
      (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    setIsSecureContext(secure);
  }, []);

  const handleStartCall = async () => {
    setError('');
    setCallStatus('connecting');
    try {
      if (callType === 'ai') {
        await startCall();
      } else if (callType === 'whatsapp') {
        if (!whatsappPhoneNumber.trim()) {
          throw new Error('Please enter a WhatsApp phone number');
        }
        await startWhatsAppCall(whatsappPhoneNumber);
      }
      setIsInCall(true);
      setCallStatus('connected');
    } catch (error) {
      console.error('Failed to start call:', error);
      setCallStatus('disconnected');
      const errorMessage = error instanceof Error ? error.message : 'Failed to start call. Please try again.';
      setError(errorMessage);
    }
  };

  const handleEndCall = async () => {
    if (callType === 'ai') {
      await endCall();
    } else if (callType === 'whatsapp') {
      await endWhatsAppCall();
    }
    setIsInCall(false);
    setCallStatus('idle');
    setIsMuted(false);
    setError('');
  };

  const handleToggleMute = () => {
    if (callType === 'ai') {
      toggleMute();
    } else if (callType === 'whatsapp') {
      toggleWhatsAppMute();
    }
    setIsMuted(!isMuted);
  };

  const handleBusinessPhoneChange = (phoneNumber: string) => {
    setBusinessPhoneNumber(phoneNumber);
  };

  const handleEnableCalls = async (phoneNumber: string) => {
    setIsEnablingCalls(true);
    setError('');
    
    try {
      const response = await fetch('/api/whatsapp/enable-calls', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          businessPhoneNumber: phoneNumber
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to enable calls');
      }

      const result = await response.json();
      console.log('Calls enabled successfully:', result);
      
      setCallsEnabled(true);
      setError('');
      
      // Show success message
      alert(`WhatsApp calls enabled successfully for ${phoneNumber}!`);
      
    } catch (error) {
      console.error('Error enabling calls:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to enable calls. Please try again.';
      setError(errorMessage);
    } finally {
      setIsEnablingCalls(false);
    }
  };

  const getCurrentStreams = () => {
    if (callType === 'ai') {
      return { localStream, remoteStream, isConnected };
    } else {
      return { 
        localStream: whatsappLocalStream, 
        remoteStream: whatsappRemoteStream, 
        isConnected: isWhatsAppConnected 
      };
    }
  };


  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-primary-900">
          Voice Communication
        </h1>
        <p className="text-center text-lg text-gray-600 mb-8">
          Choose how you'd like to communicate with Alejandro
        </p>

        {/* Business Phone Configuration */}
        {callType === 'whatsapp' && (
          <BusinessPhoneConfig
            onPhoneNumberChange={handleBusinessPhoneChange}
            onEnableCalls={handleEnableCalls}
            disabled={isInCall}
            isLoading={isEnablingCalls}
          />
        )}

        {/* Call Type Selection */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-2xl font-semibold text-primary-900 mb-4 text-center">
            Select Communication Type
          </h2>
          <div className="flex justify-center gap-4">
            <button
              onClick={() => setCallType('ai')}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                callType === 'ai'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              🤖 AI Assistant
            </button>
            <button
              onClick={() => setCallType('whatsapp')}
              className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
                callType === 'whatsapp'
                  ? 'bg-green-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              📱 WhatsApp Call
            </button>
          </div>
        </div>

        {!isSecureContext && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-yellow-800">
                  Security Warning
                </h3>
                <div className="mt-2 text-sm text-yellow-700">
                  <p>Voice calling requires HTTPS. Please access this page via HTTPS or localhost to use the voice calling feature.</p>
                </div>
              </div>
            </div>
          </div>
        )}
        

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <CallStatus 
            status={callStatus}
            isConnected={getCurrentStreams().isConnected}
            isMuted={isMuted}
            callType={callType}
            phoneNumber={whatsappPhoneNumber}
          />
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800">
                  Error
                </h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-6">
          {callType === 'ai' ? (
            <CallControls
              isInCall={isInCall}
              isMuted={isMuted}
              onStartCall={handleStartCall}
              onEndCall={handleEndCall}
              onToggleMute={handleToggleMute}
              disabled={!isSecureContext}
            />
          ) : (
            <div className="space-y-4">
              {!callsEnabled && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-yellow-800">
                        WhatsApp Calls Not Enabled
                      </h3>
                      <div className="mt-2 text-sm text-yellow-700">
                        <p>Please configure your business phone number above to enable WhatsApp calls.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              {callsEnabled && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex">
                    <div className="flex-shrink-0">
                      <svg className="h-5 w-5 text-green-400" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h3 className="text-sm font-medium text-green-800">
                        WhatsApp Calls Enabled
                      </h3>
                      <div className="mt-2 text-sm text-green-700">
                        <p>Calls are enabled for business number: {businessPhoneNumber}</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
              
              <WhatsAppPhoneInput
                phoneNumber={whatsappPhoneNumber}
                onPhoneNumberChange={setWhatsappPhoneNumber}
                disabled={isInCall || !callsEnabled}
              />
              <WhatsAppCallControls
                isInCall={isInCall}
                isMuted={isMuted}
                onStartCall={handleStartCall}
                onEndCall={handleEndCall}
                onToggleMute={handleToggleMute}
                disabled={!isSecureContext || !whatsappPhoneNumber.trim() || !callsEnabled}
              />
            </div>
          )}
        </div>

        {/* Audio elements for local stream monitoring */}
        <div className="hidden">
          <audio 
            ref={(ref) => {
              if (ref && getCurrentStreams().localStream) {
                ref.srcObject = getCurrentStreams().localStream;
                ref.muted = true; // Local audio should be muted to prevent echo
              }
            }}
            autoPlay
          />
          <audio 
            ref={(ref) => {
              if (ref && getCurrentStreams().remoteStream) {
                ref.srcObject = getCurrentStreams().remoteStream;
                ref.muted = false; // Remote audio should be audible
              }
            }}
            autoPlay
          />
        </div>
      </div>
    </div>
  );
}
