"use client";

import React from 'react';

interface CallStatusProps {
  status: 'idle' | 'connecting' | 'connected' | 'disconnected';
  isConnected: boolean;
  isMuted: boolean;
}

export function CallStatus({ status, isConnected, isMuted }: CallStatusProps) {
  const getStatusText = () => {
    switch (status) {
      case 'idle':
        return 'Ready to start conversation';
      case 'connecting':
        return 'Connecting to AI assistant...';
      case 'connected':
        return isConnected ? 'Connected to AI assistant' : 'Connecting...';
      case 'disconnected':
        return 'Conversation ended';
      default:
        return 'Unknown status';
    }
  };

  const getStatusColor = () => {
    switch (status) {
      case 'idle':
        return 'text-gray-600';
      case 'connecting':
        return 'text-yellow-600';
      case 'connected':
        return isConnected ? 'text-green-600' : 'text-yellow-600';
      case 'disconnected':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'idle':
        return '🤖';
      case 'connecting':
        return '🔄';
      case 'connected':
        return isConnected ? '✅' : '🔄';
      case 'disconnected':
        return '❌';
      default:
        return '❓';
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold text-primary-900 mb-4">
        Voice Assistant Status
      </h2>
      
      <div className="flex items-center gap-3">
        <span className="text-2xl">{getStatusIcon()}</span>
        <span className={`text-lg font-medium ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </div>

      {status === 'connected' && (
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>Audio: {isMuted ? 'Muted' : 'Active'}</span>
          </div>
        </div>
      )}

      {status === 'connecting' && (
        <div className="text-sm text-gray-600">
          Please wait while we connect to the AI assistant...
        </div>
      )}
    </div>
  );
}
