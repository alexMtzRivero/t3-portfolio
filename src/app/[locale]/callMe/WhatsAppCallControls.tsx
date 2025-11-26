"use client";

import React from 'react';

interface WhatsAppCallControlsProps {
  isInCall: boolean;
  isMuted: boolean;
  onStartCall: () => void;
  onEndCall: () => void;
  onToggleMute: () => void;
  disabled?: boolean;
}

export function WhatsAppCallControls({ 
  isInCall, 
  isMuted, 
  onStartCall, 
  onEndCall, 
  onToggleMute,
  disabled = false
}: WhatsAppCallControlsProps) {
  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-primary-900 mb-4">
        WhatsApp Call Controls
      </h2>
      
      <div className="flex justify-center gap-4">
        {!isInCall ? (
          <button
            onClick={onStartCall}
            disabled={disabled}
            className={`px-8 py-4 text-white rounded-full transition-colors text-lg font-semibold shadow-lg transform ${
              disabled 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-green-600 hover:bg-green-700 hover:shadow-xl hover:scale-105'
            }`}
          >
            📞 Start WhatsApp Call
          </button>
        ) : (
          <>
            <button
              onClick={onToggleMute}
              className={`px-6 py-4 rounded-full text-white transition-colors text-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 ${
                isMuted 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isMuted ? '🔇 Unmute' : '🔊 Mute'}
            </button>
            
            <button
              onClick={onEndCall}
              className="px-6 py-4 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors text-lg font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              📵 End Call
            </button>
          </>
        )}
      </div>

      {isInCall && (
        <div className="text-center text-sm text-gray-600">
          <p>WhatsApp call is active. You can now communicate through the call.</p>
        </div>
      )}

      {!isInCall && (
        <div className="text-center text-sm text-gray-600">
          <p>Enter a phone number above and click "Start WhatsApp Call" to begin.</p>
        </div>
      )}
    </div>
  );
}
