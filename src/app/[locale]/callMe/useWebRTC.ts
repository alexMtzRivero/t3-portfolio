"use client";

import { useState, useRef, useCallback } from 'react';

interface SignalingMessage {
  type: 'ready' | 'offer' | 'answer' | 'ice-candidate';
  offer?: RTCSessionDescriptionInit;
  answer?: RTCSessionDescriptionInit;
  candidate?: RTCIceCandidateInit;
}

interface WebRTCHook {
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  peerConnection: RTCPeerConnection | null;
  isConnected: boolean;
  startCall: (roomId: string) => Promise<void>;
  endCall: () => void;
  toggleMute: () => void;
}

export function useWebRTC(): WebRTCHook {
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [peerConnection, setPeerConnection] = useState<RTCPeerConnection | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const localStreamRef = useRef<MediaStream | null>(null);
  const peerConnectionRef = useRef<RTCPeerConnection | null>(null);
  const websocketRef = useRef<WebSocket | null>(null);

  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection({
      iceServers: [
        { urls: 'stun:stun.l.google.com:19302' },
        { urls: 'stun:stun1.l.google.com:19302' },
      ],
    });

    pc.onicecandidate = (event) => {
      if (event.candidate && websocketRef.current) {
        websocketRef.current.send(JSON.stringify({
          type: 'ice-candidate',
          candidate: event.candidate,
        }));
      }
    };

    pc.ontrack = (event) => {
      console.log('Received remote stream');
      if (event.streams[0]) {
        setRemoteStream(event.streams[0]);
      }
    };

    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      setIsConnected(pc.connectionState === 'connected');
    };

    return pc;
  }, []);

  const startCall = useCallback(async (roomId: string) => {
    try {
      // Check if getUserMedia is supported
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('getUserMedia is not supported in this browser. Please use a modern browser with HTTPS.');
      }

      // Get user media
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });
      
      localStreamRef.current = stream;
      setLocalStream(stream);

      // Create peer connection
      const pc = createPeerConnection();
      peerConnectionRef.current = pc;
      setPeerConnection(pc);

      // Add local stream to peer connection
      stream.getTracks().forEach(track => {
        pc.addTrack(track, stream);
      });

      // Connect to signaling server
      const ws = new WebSocket(`ws://localhost:8080/ws?room=${roomId}`);
      websocketRef.current = ws;
      
      // Ensure we're handling text messages
      ws.binaryType = 'arraybuffer';

      let isOfferer = false;
      let isConnected = false;

      ws.onopen = () => {
        console.log('Connected to signaling server');
        // Send a ready message to check if there are other users in the room
        ws.send(JSON.stringify({ type: 'ready' }));
      };

      ws.onmessage = async (event) => {
        try {
          let data: string;
          if (event.data instanceof Blob) {
            data = await event.data.text();
          } else if (event.data instanceof ArrayBuffer) {
            data = new TextDecoder().decode(event.data);
          } else {
            data = event.data as string;
          }
          const parsedData: unknown = JSON.parse(data);
          if (typeof parsedData === 'object' && parsedData !== null && 'type' in parsedData) {
            const message: SignalingMessage = parsedData as SignalingMessage;
        
        switch (message.type) {
          case 'ready':
            // Another user is ready, we become the offerer
            if (!isConnected) {
              isOfferer = true;
              isConnected = true;
              console.log('Creating offer...');
              const offer = await pc.createOffer();
              await pc.setLocalDescription(offer);
              ws.send(JSON.stringify({
                type: 'offer',
                offer: offer,
              }));
            }
            break;
            
          case 'offer':
            if (!isOfferer && !isConnected && message.offer) {
              isConnected = true;
              console.log('Received offer, creating answer...');
              await pc.setRemoteDescription(new RTCSessionDescription(message.offer));
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              ws.send(JSON.stringify({
                type: 'answer',
                answer: answer,
              }));
            }
            break;
            
          case 'answer':
            if (isOfferer && message.answer) {
              console.log('Received answer...');
              await pc.setRemoteDescription(new RTCSessionDescription(message.answer));
            }
            break;
            
          case 'ice-candidate':
            if (message.candidate) {
              try {
                await pc.addIceCandidate(new RTCIceCandidate(message.candidate));
              } catch (error) {
                console.log('Error adding ICE candidate:', error);
              }
            }
            break;
        }
          } else {
            console.warn('Invalid message format received:', parsedData);
          }
        } catch (error) {
          console.error('Error parsing WebSocket message:', error);
        }
      };

    } catch (error) {
      console.error('Error starting call:', error);
      throw error;
    }
  }, [createPeerConnection]);

  const endCall = useCallback(() => {
    // Stop local stream
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach(track => track.stop());
      localStreamRef.current = null;
      setLocalStream(null);
    }

    // Close peer connection
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
      setPeerConnection(null);
    }

    // Close websocket
    if (websocketRef.current) {
      websocketRef.current.close();
      websocketRef.current = null;
    }

    setRemoteStream(null);
    setIsConnected(false);
  }, []);

  const toggleMute = useCallback(() => {
    if (localStreamRef.current) {
      const audioTracks = localStreamRef.current.getAudioTracks();
      audioTracks.forEach(track => {
        track.enabled = !track.enabled;
      });
    }
  }, []);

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
