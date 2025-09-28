"use client";

import { RealtimeAgent, RealtimeSession, OpenAIRealtimeWebRTC } from '@openai/agents/realtime';

export class OpenAIVoiceAgent {
  private agent: RealtimeAgent;
  private session: RealtimeSession | null = null;
  private transport: OpenAIRealtimeWebRTC | null = null;

  constructor() {
    // Create the voice agent with specific instructions
    this.agent = new RealtimeAgent({
      name: 'Alejandro Martinez Assistant',
      instructions: `You are Alejandro Martinez's AI assistant. You are a helpful, professional voice assistant that can answer questions about Alejandro's background, experience, and skills. 

Key information about Alejandro:
- CTO & Co-Founder of Platsage (AI-powered omnichannel messaging platform)
- 8+ years of experience in software engineering
- Full-stack developer with expertise in React.js, Vue.js, Python, Django, AWS, and AI/ML
- Previously worked at Siglo Internet (YC S21), OneRagtime, Capvital, and INRIA
- Master's degree in Computer Science from Harbour.space
- Fluent in French, English, and Spanish
- Based in Mexico

Keep responses conversational, professional, and helpful. If asked about specific technical details, provide accurate information based on Alejandro's background. If you don't know something specific, politely say so and offer to help with what you do know.`,
    });
  }

  async connect(apiKey: string): Promise<void> {
    try {
      // Get user media for audio input/output
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        } 
      });

      // Create audio element for playback
      const audioElement = document.createElement('audio');
      audioElement.autoplay = true;
      audioElement.controls = false;
      audioElement.style.display = 'none';
      document.body.appendChild(audioElement);

      // Create WebRTC transport
      this.transport = new OpenAIRealtimeWebRTC({
        mediaStream,
        audioElement,
      });

      // Create session with the agent and transport
      this.session = new RealtimeSession(this.agent, { 
        transport: this.transport,
        model: 'gpt-realtime'
      });

      console.log('Session created:', typeof this.session);
      console.log('Session methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(this.session)));

      // Connect to OpenAI Realtime API
      await this.session.connect({ apiKey });
      
      console.log('Connected to OpenAI Voice Agent');
    } catch (error) {
      console.error('Failed to connect to OpenAI Voice Agent:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    try {
      if (this.session) {
        console.log('Disconnecting session, session type:', typeof this.session);
        console.log('Session methods:', Object.getOwnPropertyNames(Object.getPrototypeOf(this.session)));
        
        // The RealtimeSession doesn't have a disconnect method, just set to null
        // The session will be cleaned up when the transport is destroyed
        this.session = null;
      }
      
      if (this.transport) {
        // Clean up the transport
        try {
          // Try to destroy the transport if it has a destroy method
          if (typeof (this.transport as any).destroy === 'function') {
            await (this.transport as any).destroy();
          }
        } catch (transportError) {
          console.warn('Error destroying transport:', transportError);
        }
        
        // Clean up media stream if available
        try {
          const mediaStream = (this.transport as any).mediaStream;
          if (mediaStream && typeof mediaStream.getTracks === 'function') {
            mediaStream.getTracks().forEach((track: MediaStreamTrack) => track.stop());
          }
        } catch (mediaError) {
          console.warn('Error cleaning up media stream:', mediaError);
        }
        
        // Clean up audio element if available
        try {
          const audioElement = (this.transport as any).audioElement;
          if (audioElement && audioElement.parentNode) {
            audioElement.parentNode.removeChild(audioElement);
          }
        } catch (audioError) {
          console.warn('Error cleaning up audio element:', audioError);
        }
        
        this.transport = null;
      }
      
      console.log('Disconnected from OpenAI Voice Agent');
    } catch (error) {
      console.error('Error disconnecting from OpenAI Voice Agent:', error);
    }
  }

  isConnected(): boolean {
    return this.session !== null && this.transport !== null;
  }

  getMediaStream(): MediaStream | null {
    if (this.transport) {
      try {
        return (this.transport as any).mediaStream || null;
      } catch (error) {
        console.warn('Error getting media stream:', error);
        return null;
      }
    }
    return null;
  }
}
