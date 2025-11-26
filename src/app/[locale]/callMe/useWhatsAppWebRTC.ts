"use client";

import { useState, useRef, useCallback } from 'react';

interface WhatsAppWebRTCHook {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  peerConnection: RTCPeerConnection | null;
  isConnected: boolean;
  startCall: (phoneNumber: string) => Promise<void>;
  endCall: () => void;
  toggleMute: () => void;
}

export function useWhatsAppWebRTC(): WhatsAppWebRTCHook {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [peerConnection, setPeerConnection] = useState<RTCPeerConnection | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const wsRef = useRef<WebSocket | null>(null);
  const roomIdRef = useRef<string>('');

  const startCall = useCallback(async (phoneNumber: string) => {
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('getUserMedia is not supported in this browser. Please use a modern browser with HTTPS.');
      }

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false
      });
      setLocalStream(stream);

      // Generate room ID for this call
      const roomId = `whatsapp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      roomIdRef.current = roomId;

      // Create peer connection
      const pc = new RTCPeerConnection({
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      });

      // Add local stream to peer connection
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Handle remote stream
      pc.ontrack = (event) => {
        console.log('Received remote stream');
        setRemoteStream(event.streams[0]);
      };

      // Handle ICE candidates
      pc.onicecandidate = (event) => {
        if (event.candidate) {
          sendSignalingMessage({
            type: 'ice-candidate',
            candidate: event.candidate
          });
        }
      };

      // Handle connection state changes
      pc.onconnectionstatechange = () => {
        console.log('Connection state:', pc.connectionState);
        if (pc.connectionState === 'connected') {
          setIsConnected(true);
        } else if (pc.connectionState === 'disconnected' || pc.connectionState === 'failed') {
          setIsConnected(false);
        }
      };

      setPeerConnection(pc);

      // Connect to signaling server
      await connectToSignalingServer(roomId);

      // Initiate WhatsApp call through API
      await initiateWhatsAppCall(phoneNumber, roomId);

      // Create offer
      const offer = await pc.createOffer();
      await pc.setLocalDescription(offer);

      // Send offer through signaling server
      sendSignalingMessage({
        type: 'offer',
        offer: offer
      });

    } catch (error) {
      console.error('Error starting WhatsApp call:', error);
      throw error;
    }
  }, []);

  const connectToSignalingServer = async (roomId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(`ws://localhost:8080?room=${roomId}`);
      
      ws.onopen = () => {
        console.log('Connected to signaling server');
        wsRef.current = ws;
        resolve();
      };

      ws.onmessage = async (event) => {
        try {
          const message = JSON.parse(event.data);
          await handleSignalingMessage(message);
        } catch (error) {
          console.error('Error handling signaling message:', error);
        }
      };

      ws.onerror = (error) => {
        console.error('WebSocket error:', error);
        reject(error);
      };

      ws.onclose = () => {
        console.log('Disconnected from signaling server');
        wsRef.current = null;
        setIsConnected(false);
      };
    });
  };

  const sendSignalingMessage = (message: any) => {
    if (wsRef.current && wsRef.current.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(message));
    }
  };

  const handleSignalingMessage = async (message: any) => {
    if (!peerConnection) return;

    switch (message.type) {
      case 'offer':
        await peerConnection.setRemoteDescription(message.offer);
        const answer = await peerConnection.createAnswer();
        await peerConnection.setLocalDescription(answer);
        sendSignalingMessage({
          type: 'answer',
          answer: answer
        });
        break;

      case 'answer':
        await peerConnection.setRemoteDescription(message.answer);
        break;

      case 'ice-candidate':
        await peerConnection.addIceCandidate(message.candidate);
        break;
    }
  };

  const initiateWhatsAppCall = async (phoneNumber: string, roomId: string) => {
    try {
      const response = await fetch('/api/whatsapp/initiate-call', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber: phoneNumber,
          roomId: roomId
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to initiate WhatsApp call');
      }

      const result = await response.json();
      console.log('WhatsApp call initiated:', result);
    } catch (error) {
      console.error('Error initiating WhatsApp call:', error);
      throw error;
    }
  };

  const endCall = useCallback(() => {
    const cleanup = async () => {
      try {
        // Close peer connection
        if (peerConnection) {
          peerConnection.close();
          setPeerConnection(null);
        }

        // Stop local stream
        if (localStream) {
          localStream.getTracks().forEach(track => track.stop());
          setLocalStream(null);
        }

        // Clear remote stream
        setRemoteStream(null);

        // Close WebSocket connection
        if (wsRef.current) {
          wsRef.current.close();
          wsRef.current = null;
        }

        setIsConnected(false);
        
        console.log('WhatsApp call ended');
      } catch (error) {
        console.error('Error ending call:', error);
      }
    };
    
    void cleanup();
  }, [peerConnection, localStream]);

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
