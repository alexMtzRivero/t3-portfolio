"use client";

import { useState, useRef, useCallback } from 'react';
import { OpenAIVoiceAgent } from './OpenAIVoiceAgent';

interface WebRTCHook {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  peerConnection: RTCPeerConnection | null;
  isConnected: boolean;
  startCall: () => Promise<void>;
  endCall: () => void;
  toggleMute: () => void;
}

export function useWebRTC(): WebRTCHook {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [peerConnection, setPeerConnection] = useState<RTCPeerConnection | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const voiceAgentRef = useRef<OpenAIVoiceAgent | null>(null);

  const startCall = useCallback(async () => {
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('getUserMedia is not supported in this browser. Please use a modern browser with HTTPS.');
      }

      // Generate client token from backend
      const response = await fetch('/api/voice/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate client token');
      }
      
      const tokenData = await response.json() as { token: string };
      if (!tokenData?.token) {
        throw new Error('Failed to generate client token');
      }

      // Create voice agent instance
      const voiceAgent = new OpenAIVoiceAgent();
      voiceAgentRef.current = voiceAgent;

      // Connect to OpenAI voice agent
      await voiceAgent.connect(tokenData.token);

      // Get the media stream from the voice agent
      const mediaStream = voiceAgent.getMediaStream();
      if (mediaStream) {
        setLocalStream(mediaStream);
        // For OpenAI voice agent, we don't have a separate remote stream
        // The audio comes through the voice agent's audio element
        setRemoteStream(null);
      }

      setIsConnected(true);
      console.log('Connected to OpenAI Voice Agent');

    } catch (error) {
      console.error('Error starting call:', error);
      throw error;
    }
  }, []);

  const endCall = useCallback(() => {
    const disconnect = async () => {
      try {
        // Disconnect from voice agent
        if (voiceAgentRef.current) {
          await voiceAgentRef.current.disconnect();
          voiceAgentRef.current = null;
        }

        setLocalStream(null);
        setRemoteStream(null);
        setPeerConnection(null);
        setIsConnected(false);
        
        console.log('Disconnected from OpenAI Voice Agent');
      } catch (error) {
        console.error('Error ending call:', error);
      }
    };
    
    void disconnect();
  }, []);

  const toggleMute = useCallback(() => {
    if (localStream) {
      const audioTracks = localStream.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
    }
  }, [localStream]);

  return {
    localStream,
    remoteStream,
    peerConnection,
    isConnected,
    startCall,
    endCall,
    toggleMute,
  };
}
