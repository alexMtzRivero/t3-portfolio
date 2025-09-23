# Call Me - WebRTC Voice Calling Feature

This feature allows users to make voice calls through the website using WebRTC technology.

## Features

- **Room-based calling**: Users can join the same room using a shared room ID
- **Real-time voice communication**: High-quality audio using WebRTC
- **Call controls**: Start/end calls, mute/unmute functionality
- **Responsive design**: Works on desktop and mobile devices
- **Multi-language support**: Integrated with the existing i18n system

## How to Use

### For Users

1. Navigate to the "Call Me" page from the main navigation
2. Enter a room ID or generate one automatically
3. Share the room ID with the person you want to call
4. Click "Start Call" to initiate the connection
5. Both users need to be on the same room ID to connect
6. Use the call controls to manage your call:
   - Mute/Unmute your microphone
   - End the call when finished

### For Developers

#### Starting the Application

1. **Start the Next.js application:**
   ```bash
   npm run dev
   ```

2. **Start the signaling server (in a separate terminal):**
   ```bash
   npm run signaling
   ```

3. **Access the application:**
   - Main site: http://localhost:3000
   - Call Me page: http://localhost:3000/callMe

#### Architecture

The voice calling feature consists of several components:

- **`CallMeClient.tsx`**: Main component that orchestrates the calling experience
- **`useWebRTC.ts`**: Custom hook that handles WebRTC peer connections
- **`RoomSelector.tsx`**: Component for entering/generating room IDs
- **`CallStatus.tsx`**: Component showing call status and connection state
- **`CallControls.tsx`**: Component with call control buttons
- **`signaling-server.js`**: WebSocket server for signaling between peers

#### WebRTC Flow

1. User enters room ID and clicks "Start Call"
2. Browser requests microphone access
3. WebRTC peer connection is established
4. Signaling server facilitates offer/answer exchange
5. ICE candidates are exchanged for NAT traversal
6. Audio stream is established between peers
7. Users can communicate via voice

#### Security Considerations

- The signaling server is basic and should be enhanced for production
- Consider adding authentication and room validation
- Implement rate limiting and abuse prevention
- Add encryption for signaling messages
- Use TURN servers for better connectivity

#### Browser Compatibility

- Chrome/Chromium: Full support
- Firefox: Full support
- Safari: Full support (iOS 11+)
- Edge: Full support

#### Troubleshooting

**Common Issues:**

1. **Microphone not working**: Check browser permissions
2. **Connection failed**: Ensure signaling server is running
3. **No audio**: Check if both users are in the same room
4. **Poor audio quality**: Check network connection

**Debug Steps:**

1. Open browser developer tools
2. Check console for WebRTC errors
3. Verify signaling server is running on port 8080
4. Test with different browsers/devices

## Technical Details

### Dependencies Added

- `ws`: WebSocket library for signaling server

### Files Created

- `src/app/[locale]/callMe/page.tsx` - Main page component
- `src/app/[locale]/callMe/CallMeClient.tsx` - Client component
- `src/app/[locale]/callMe/useWebRTC.ts` - WebRTC hook
- `src/app/[locale]/callMe/RoomSelector.tsx` - Room selection
- `src/app/[locale]/callMe/CallStatus.tsx` - Status display
- `src/app/[locale]/callMe/CallControls.tsx` - Call controls
- `signaling-server.js` - WebSocket signaling server

### Configuration

The signaling server runs on port 8080 by default. To change this, modify the `PORT` variable in `signaling-server.js`.

## Future Enhancements

- Video calling support
- Screen sharing
- Call recording
- Push notifications
- Mobile app integration
- Advanced call controls (hold, transfer)
- Call history and logs
