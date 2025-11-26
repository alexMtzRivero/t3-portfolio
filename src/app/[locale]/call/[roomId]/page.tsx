"use client";

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CallStatus } from '../../callMe/CallStatus';
import { useWhatsAppWebRTC } from '../../callMe/useWhatsAppWebRTC';

export default function CallPage() {
  const params = useParams();
  const roomId = params.roomId as string;
  
  const [callStatus, setCallStatus] = useState<'connecting' | 'connected' | 'disconnected'>('connecting');
  const [error, setError] = useState<string>('');
  const [isMuted, setIsMuted] = useState(false);
  const [isSecureContext, setIsSecureContext] = useState(true);

  const {
    localStream,
    remoteStream,
    peerConnection,
    startCall,
    endCall,
    toggleMute,
    isConnected
  } = useWhatsAppWebRTC();

  // Check if we're running on HTTPS or localhost
  useEffect(() => {
    const secure = typeof window !== 'undefined' && 
      (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    setIsSecureContext(secure);
  }, []);

  // Join the call when component mounts
  useEffect(() => {
    if (roomId && isSecureContext) {
      joinCall();
    }
  }, [roomId, isSecureContext]);

  const joinCall = async () => {
    try {
      setError('');
      setCallStatus('connecting');
      
      // Extract phone number from room ID or get it from URL params
      const phoneNumber = 'whatsapp-user'; // This would be extracted from the room or passed as param
      
      await startCall(phoneNumber);
      setCallStatus('connected');
    } catch (error) {
      console.error('Failed to join call:', error);
      setCallStatus('disconnected');
      const errorMessage = error instanceof Error ? error.message : 'Failed to join call. Please try again.';
      setError(errorMessage);
    }
  };

  const handleEndCall = async () => {
    try {
      await endCall();
      setCallStatus('disconnected');
      
      // Redirect back to main page after a short delay
      setTimeout(() => {
        window.location.href = '/';
      }, 2000);
    } catch (error) {
      console.error('Error ending call:', error);
    }
  };

  const handleToggleMute = () => {
    toggleMute();
    setIsMuted(!isMuted);
  };

  if (!isSecureContext) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full mx-4">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-yellow-100 mb-4">
              <svg className="h-6 w-6 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Security Warning</h2>
            <p className="text-gray-600 mb-4">
              Voice calling requires HTTPS. Please access this page via HTTPS to use the voice calling feature.
            </p>
            <button
              onClick={() => window.location.href = '/'}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-lg p-8 max-w-2xl w-full mx-4">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">WhatsApp Call</h1>
          <p className="text-gray-600">Room ID: {roomId}</p>
        </div>

        <div className="mb-8">
          <CallStatus 
            status={callStatus}
            isConnected={isConnected}
            isMuted={isMuted}
            callType="whatsapp"
            phoneNumber="WhatsApp User"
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
                <h3 className="text-sm font-medium text-red-800">Error</h3>
                <div className="mt-2 text-sm text-red-700">
                  <p>{error}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="flex justify-center space-x-4">
          <button
            onClick={handleToggleMute}
            disabled={callStatus !== 'connected'}
            className={`px-6 py-3 rounded-lg font-semibold transition-colors ${
              isMuted
                ? 'bg-red-600 text-white hover:bg-red-700'
                : 'bg-gray-600 text-white hover:bg-gray-700'
            } ${callStatus !== 'connected' ? 'opacity-50 cursor-not-allowed' : ''}`}
          >
            {isMuted ? '🔇 Unmute' : '🎤 Mute'}
          </button>

          <button
            onClick={handleEndCall}
            className="px-6 py-3 rounded-lg font-semibold bg-red-600 text-white hover:bg-red-700 transition-colors"
          >
            📞 End Call
          </button>
        </div>

        {/* Audio elements for local stream monitoring */}
        <div className="hidden">
          <audio 
            ref={(ref) => {
              if (ref && localStream) {
                ref.srcObject = localStream;
                ref.muted = true; // Local audio should be muted to prevent echo
              }
            }}
            autoPlay
          />
          <audio 
            ref={(ref) => {
              if (ref && remoteStream) {
                ref.srcObject = remoteStream;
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
