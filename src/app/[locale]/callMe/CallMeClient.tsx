"use client";

import React, { useState, useRef, useEffect } from 'react';
import { CallControls } from './CallControls';
import { CallStatus } from './CallStatus';
import { RoomSelector } from './RoomSelector';
import { useWebRTC } from './useWebRTC';

export function CallMeClient() {
  const [roomId, setRoomId] = useState<string>('');
  const [isInCall, setIsInCall] = useState(false);
  const [callStatus, setCallStatus] = useState<'idle' | 'connecting' | 'connected' | 'disconnected'>('idle');
  const [isMuted, setIsMuted] = useState(false);
  const [error, setError] = useState<string>('');
  
  const {
    localStream,
    remoteStream,
    peerConnection,
    startCall,
    endCall,
    toggleMute,
    isConnected
  } = useWebRTC();

  const handleStartCall = async () => {
    if (!roomId.trim()) {
      setError('Please enter a room ID');
      return;
    }
    
    setError('');
    setCallStatus('connecting');
    try {
      await startCall(roomId);
      setIsInCall(true);
      setCallStatus('connected');
    } catch (error) {
      console.error('Failed to start call:', error);
      setCallStatus('disconnected');
      const errorMessage = error instanceof Error ? error.message : 'Failed to start call. Please try again.';
      setError(errorMessage);
    }
  };

  const handleEndCall = () => {
    endCall();
    setIsInCall(false);
    setCallStatus('idle');
    setIsMuted(false);
    setError('');
  };

  const handleToggleMute = () => {
    toggleMute();
    setIsMuted(!isMuted);
  };

  // Check if we're running on HTTPS or localhost
  const isSecureContext = typeof window !== 'undefined' && 
    (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-center mb-8 text-primary-900">
          Voice Call
        </h1>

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
          <RoomSelector 
            roomId={roomId}
            setRoomId={setRoomId}
            disabled={isInCall}
          />
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <CallStatus 
            status={callStatus}
            isConnected={isConnected}
            isMuted={isMuted}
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
          <CallControls
            isInCall={isInCall}
            isMuted={isMuted}
            onStartCall={handleStartCall}
            onEndCall={handleEndCall}
            onToggleMute={handleToggleMute}
            disabled={!isSecureContext}
          />
        </div>

        {/* Audio elements for local and remote streams */}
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
                ref.autoplay = true;
              }
            }}
            autoPlay
          />
        </div>
      </div>
    </div>
  );
}
