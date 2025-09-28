# OpenAI Voice Agent Integration

This project now includes an AI voice assistant powered by OpenAI's Realtime API. Users can have real-time voice conversations with an AI assistant that knows about Alejandro's background, experience, and skills.

## Features

- **Real-time Voice Conversation**: Talk directly with an AI assistant via WebRTC
- **Personalized Knowledge**: The assistant knows about Alejandro's professional background
- **Multilingual Support**: Works with the existing internationalization setup
- **Secure Connection**: Uses OpenAI's ephemeral client tokens for secure communication

## Setup

1. **Install Dependencies**: The required packages are already installed
   ```bash
   npm install @openai/agents
   ```

2. **Environment Variables**: Add your OpenAI API key to your environment
   ```bash
   OPENAI_API_KEY=your_openai_api_key_here
   ```

3. **Run the Application**:
   ```bash
   npm run dev
   ```

4. **Access the Voice Assistant**: Navigate to `/callMe` or click "Call Me" in the navigation

## How It Works

1. **Client Token Generation**: The backend generates ephemeral client tokens from OpenAI
2. **WebRTC Connection**: The frontend establishes a WebRTC connection to OpenAI's Realtime API
3. **Voice Agent**: An AI assistant with knowledge about Alejandro's background responds to voice input
4. **Real-time Audio**: Audio is processed in real-time for natural conversation flow

## Technical Implementation

- **Backend**: tRPC API endpoint for generating OpenAI client tokens
- **Frontend**: React components with WebRTC integration
- **Voice Agent**: OpenAI RealtimeAgent with custom instructions
- **Audio Processing**: Browser MediaDevices API for microphone access

## Security

- Uses OpenAI's ephemeral client tokens (short-lived, secure)
- Requires HTTPS for microphone access
- No persistent storage of voice data

## Browser Requirements

- Modern browser with WebRTC support
- HTTPS connection (or localhost for development)
- Microphone permissions

## Troubleshooting

- Ensure you have a valid OpenAI API key
- Check that your browser supports WebRTC
- Verify microphone permissions are granted
- Make sure you're using HTTPS in production
