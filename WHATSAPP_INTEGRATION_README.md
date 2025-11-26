# WhatsApp WebRTC Integration

This document explains how to set up and use the WhatsApp WebRTC calling functionality in the portfolio application.

## Overview

The application now supports two types of voice communication:
1. **AI Assistant**: Direct conversation with an AI voice assistant
2. **WhatsApp Call**: WebRTC-based calling to WhatsApp phone numbers

## Features

- **Phone Number Input**: Validates and formats international phone numbers
- **WebRTC Integration**: Real-time audio communication through WebRTC
- **Signaling Server**: WebSocket-based signaling for call setup
- **Call Controls**: Mute/unmute and end call functionality
- **Status Display**: Real-time call status updates

## Setup Instructions

### 1. Environment Variables

Add the following environment variables to your `.env.local` file:

```bash
# WhatsApp Business API Configuration (Optional)
WHATSAPP_ACCESS_TOKEN=your_whatsapp_access_token
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id
WHATSAPP_VERIFY_TOKEN=your_verify_token
```

**Note**: These are optional. If not provided, the system will simulate WhatsApp calls for testing purposes.

### 2. Signaling Server

The application uses a WebSocket signaling server for WebRTC communication. Make sure it's running:

```bash
# Start the signaling server
npm run signaling

# Or start both the app and signaling server
npm run dev:full
```

The signaling server runs on port 8080 by default.

### 3. WhatsApp Business API Setup (Optional)

To enable real WhatsApp calling, you'll need to:

1. **Create a Meta Developer Account**
   - Go to [Meta for Developers](https://developers.facebook.com/)
   - Create a new app and select "Business" type

2. **Set up WhatsApp Business API**
   - Add WhatsApp product to your app
   - Configure webhook and verify token
   - Get your access token and phone number ID

3. **Configure Webhook**
   - Set webhook URL to: `https://yourdomain.com/api/whatsapp/webhook`
   - Use the verify token you set in environment variables

## Usage

### For Users

1. **Select Communication Type**
   - Choose between "AI Assistant" or "WhatsApp Call"

2. **WhatsApp Calling**
   - Enter a valid phone number with country code (e.g., +1234567890)
   - Click "Start WhatsApp Call"
   - The system will initiate a WebRTC call to the specified number

3. **Call Controls**
   - Use the mute/unmute button during the call
   - Click "End Call" to terminate the connection

### For Developers

#### Components

- **`CallMeClient`**: Main component with call type selection
- **`useWhatsAppWebRTC`**: Hook for WhatsApp WebRTC functionality
- **`WhatsAppPhoneInput`**: Phone number input with validation
- **`WhatsAppCallControls`**: Call control buttons
- **`CallStatus`**: Status display for both call types

#### API Endpoints

- **`/api/whatsapp/initiate-call`**: Initiates WhatsApp calls
- **`/api/whatsapp/webhook`**: Handles WhatsApp webhooks (to be implemented)

#### WebRTC Flow

1. User enters phone number and clicks "Start Call"
2. System creates a WebRTC peer connection
3. Connects to signaling server with unique room ID
4. Initiates WhatsApp call through API
5. Exchanges WebRTC offers/answers through signaling server
6. Establishes audio connection

## Testing

### Without WhatsApp API

The system works in simulation mode when WhatsApp credentials are not configured:
- Phone number validation still works
- WebRTC signaling is functional
- Call flow is simulated

### With WhatsApp API

When properly configured:
- Real WhatsApp calls are initiated
- WebRTC connection is established
- Audio flows between browser and WhatsApp client

## Security Considerations

- **HTTPS Required**: WebRTC requires secure context (HTTPS or localhost)
- **Phone Number Validation**: Input is validated and sanitized
- **Environment Variables**: Keep WhatsApp credentials secure
- **WebSocket Security**: Consider adding authentication to signaling server

## Troubleshooting

### Common Issues

1. **"getUserMedia not supported"**
   - Ensure you're using HTTPS or localhost
   - Check browser permissions for microphone access

2. **"Failed to connect to signaling server"**
   - Make sure signaling server is running on port 8080
   - Check firewall settings

3. **"Invalid phone number format"**
   - Use international format with country code
   - Ensure 10-15 digits total

4. **WebRTC connection fails**
   - Check STUN server availability
   - Verify network connectivity
   - Check browser WebRTC support

### Debug Mode

Enable debug logging by opening browser console. The system logs:
- WebRTC connection states
- Signaling server messages
- API call responses
- Error details

## Future Enhancements

- **Video Calling**: Add video support for WhatsApp calls
- **Call Recording**: Record calls for later review
- **Multiple Participants**: Support group calls
- **Call History**: Track and display call logs
- **Advanced Controls**: Hold, transfer, conference features

## API Reference

### WhatsApp Initiate Call

**POST** `/api/whatsapp/initiate-call`

**Request Body:**
```json
{
  "phoneNumber": "+1234567890",
  "roomId": "whatsapp-1234567890-abc123"
}
```

**Response:**
```json
{
  "success": true,
  "callId": "whatsapp-1234567890",
  "roomId": "whatsapp-1234567890-abc123",
  "phoneNumber": "+1234567890",
  "message": "WhatsApp call initiated successfully"
}
```

## Contributing

When adding new features:
1. Update the appropriate component
2. Add proper TypeScript types
3. Update this documentation
4. Test both simulation and real API modes
5. Ensure WebRTC compatibility across browsers
