# WhatsApp Business API Integration Setup Guide

This guide will walk you through setting up the complete WhatsApp Business API integration for your portfolio's voice calling feature.

## Overview

The WhatsApp integration allows users to:
- Receive call invitations via WhatsApp messages
- Join WebRTC calls through WhatsApp
- Have real-time voice conversations through the browser

## Prerequisites

1. **Meta Developer Account**: You need a Meta (Facebook) developer account
2. **WhatsApp Business Account**: A verified WhatsApp Business account
3. **Domain with HTTPS**: Your application must be accessible via HTTPS
4. **Webhook URL**: A publicly accessible URL for webhook callbacks

## Step 1: Meta Developer Setup

### 1.1 Create Meta Developer Account
1. Go to [Meta for Developers](https://developers.facebook.com/)
2. Sign in with your Facebook account or create one
3. Click "My Apps" → "Create App"
4. Select "Business" as the app type
5. Fill in your app details:
   - App Name: "Your Portfolio WhatsApp Integration"
   - App Contact Email: your-email@example.com
   - Business Use Case: Select appropriate option

### 1.2 Add WhatsApp Product
1. In your app dashboard, click "Add Product"
2. Find "WhatsApp" and click "Set up"
3. You'll see the WhatsApp Business API section

## Step 2: WhatsApp Business API Configuration

### 2.1 Get Your Credentials
After setting up WhatsApp, you'll need these credentials:

1. **Phone Number ID**: Found in the WhatsApp API section
2. **Access Token**: Generate a permanent token (recommended for production)
3. **Verify Token**: Create a custom verification token (keep this secret)

### 2.2 Configure Webhook
1. In the WhatsApp API section, click "Configuration"
2. Set your webhook URL: `https://yourdomain.com/api/whatsapp/webhook`
3. Set your verify token (use the same value as `WHATSAPP_VERIFY_TOKEN`)
4. Subscribe to these webhook fields:
   - `messages`
   - `message_deliveries`
   - `message_reads`

## Step 3: Environment Variables

Create or update your `.env.local` file with the following variables:

```bash
# WhatsApp Business API Configuration
WHATSAPP_ACCESS_TOKEN=your_permanent_access_token_here
WHATSAPP_PHONE_NUMBER_ID=your_phone_number_id_here
WHATSAPP_VERIFY_TOKEN=your_custom_verify_token_here

# Application URL (for call links)
NEXT_PUBLIC_APP_URL=https://yourdomain.com

# Existing variables
OPENAI_API_KEY=your_openai_api_key
NODE_ENV=production
```

### 3.1 Getting Your Access Token

**For Development/Testing:**
- Use the temporary token from the WhatsApp API dashboard
- This token expires in 24 hours

**For Production:**
1. Go to WhatsApp API → Configuration
2. Click "Generate Token" → "Permanent Token"
3. Follow the steps to create a permanent token
4. Store this securely - it won't be shown again

### 3.2 Getting Your Phone Number ID

1. In WhatsApp API dashboard, go to "Phone Numbers"
2. Copy the Phone Number ID (not the actual phone number)
3. This is a numeric ID like `123456789012345`

## Step 4: Deploy Your Application

### 4.1 Deploy to Production
Deploy your application to a platform that supports:
- HTTPS (required for WebRTC)
- WebSocket connections (for signaling server)
- Environment variables

Recommended platforms:
- Vercel (easiest for Next.js)
- Netlify
- AWS
- Google Cloud Platform

### 4.2 Update Webhook URL
After deployment, update your webhook URL in the Meta Developer Console:
```
https://yourdomain.com/api/whatsapp/webhook
```

## Step 5: Test the Integration

### 5.1 Localhost Testing (Development)

**For local development, you can test without WhatsApp credentials:**

1. **Start your development server:**
   ```bash
   npm run dev
   ```

2. **Test in simulation mode:**
   - Go to `http://localhost:3000/callMe`
   - Select "WhatsApp Call"
   - Enter any phone number (e.g., +1234567890)
   - Click "Start WhatsApp Call"
   - The system will simulate the WhatsApp API call

3. **Test WebRTC functionality:**
   - The WebRTC signaling will work locally
   - Audio functionality can be tested
   - Call controls (mute/unmute) will work

**Note:** WebRTC requires HTTPS or localhost, so `http://localhost:3000` works for testing.

### 5.2 Test Webhook Verification
1. Save your webhook configuration in Meta Developer Console
2. Check that verification succeeds
3. If it fails, verify your `WHATSAPP_VERIFY_TOKEN` matches

### 5.3 Test Call Initiation with Real WhatsApp API

**Testing with real WhatsApp requires proper setup:**

1. **Use your own WhatsApp number for testing:**
   - Enter your own phone number (with country code)
   - Example: +1234567890 (US), +447123456789 (UK)

2. **Test the flow:**
   - Go to your portfolio's call page
   - Select "WhatsApp Call"
   - Enter your WhatsApp number
   - Click "Start WhatsApp Call"
   - Check your WhatsApp for the call invitation message

3. **Verify the message:**
   - You should receive an interactive message
   - The message should have a "Join Call" button
   - The button should link to your call page

### 5.4 Test Call Connection
1. Click the "Join Call" button in the WhatsApp message
2. Verify you're redirected to the call page (`/call/[roomId]`)
3. Test audio functionality (mute/unmute, end call)
4. Verify WebRTC connection is established

### 5.5 Testing Numbers and Limitations

**WhatsApp Business API Testing:**

1. **Test Numbers:**
   - Use your own WhatsApp number for initial testing
   - Add up to 5 test numbers in Meta Developer Console
   - Test numbers must be verified WhatsApp accounts

2. **Rate Limits:**
   - Development: 250 messages per day
   - Production: Higher limits based on your business verification

3. **Message Templates:**
   - Interactive messages (like call buttons) work immediately
   - Custom templates need approval (can take 24-48 hours)

**Common Testing Scenarios:**

- ✅ **Simulation Mode**: Works without credentials
- ✅ **Localhost WebRTC**: Works with `http://localhost:3000`
- ✅ **Real API with Test Numbers**: Works with verified test numbers
- ❌ **Real API with Unverified Numbers**: Will fail
- ❌ **HTTP in Production**: WebRTC requires HTTPS

### 5.6 Testing Tools and Utilities

**For easier testing, you can use these tools:**

1. **ngrok for Webhook Testing:**
   ```bash
   # Install ngrok
   npm install -g ngrok
   
   # Expose localhost to internet
   ngrok http 3000
   
   # Use the HTTPS URL for webhook: https://abc123.ngrok.io/api/whatsapp/webhook
   ```

2. **WhatsApp Business API Testing:**
   - Use Meta's Graph API Explorer for testing API calls
   - Test webhook events using webhook.site
   - Monitor API calls in Meta Developer Console

3. **WebRTC Testing:**
   - Test on different browsers (Chrome, Firefox, Safari)
   - Test on mobile devices
   - Use browser dev tools to monitor WebRTC connections

**Quick Test Checklist:**

- [ ] Simulation mode works without credentials
- [ ] WebRTC works on localhost
- [ ] Phone number validation works
- [ ] Call controls (mute/unmute) work
- [ ] Webhook verification succeeds
- [ ] Real WhatsApp messages are sent
- [ ] Call page loads correctly
- [ ] Audio streams work properly

## Step 6: Production Considerations

### 6.1 Security
- **Webhook Signature Verification**: Implement proper signature verification in production
- **Rate Limiting**: Add rate limiting to prevent abuse
- **Input Validation**: Validate all phone numbers and inputs
- **Error Handling**: Implement comprehensive error handling

### 6.2 Monitoring
- **Logging**: Set up proper logging for call sessions
- **Analytics**: Track call success rates and user engagement
- **Error Tracking**: Monitor API failures and webhook errors

### 6.3 Database Integration
Replace the in-memory call session storage with a proper database:
- **PostgreSQL/MySQL**: For relational data
- **MongoDB**: For document-based storage
- **Redis**: For session management

## Step 7: Advanced Features

### 7.1 Message Templates
Create approved message templates for:
- Call invitations
- Call confirmations
- Call reminders
- Call ended notifications

### 7.2 Call Analytics
Implement tracking for:
- Call initiation success rate
- Call connection success rate
- Average call duration
- User engagement metrics

### 7.3 Multi-language Support
Add support for different languages in WhatsApp messages:
- English
- Spanish
- French
- Other languages as needed

## Troubleshooting

### Common Issues

1. **"Webhook verification failed"**
   - Check that `WHATSAPP_VERIFY_TOKEN` matches in both places
   - Ensure your webhook URL is accessible via HTTPS
   - Verify the webhook endpoint is responding correctly

2. **"WhatsApp API error: 400"**
   - Check phone number format (should include country code)
   - Verify access token is valid and not expired
   - Ensure phone number ID is correct

3. **"Call invitation not received"**
   - Verify the phone number is registered with WhatsApp
   - Check that the number is in international format
   - Ensure your WhatsApp Business account is verified

4. **"WebRTC connection failed"**
   - Check that the signaling server is running
   - Verify HTTPS is enabled
   - Check browser console for WebRTC errors

### Debug Mode

Enable debug logging by setting:
```bash
NODE_ENV=development
```

This will show detailed logs for:
- WhatsApp API requests/responses
- WebRTC connection states
- Webhook events
- Call session updates

## API Endpoints Reference

### POST /api/whatsapp/initiate-call
Initiates a WhatsApp call invitation.

**Request:**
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
  "callId": "wamid.xxx",
  "roomId": "whatsapp-1234567890-abc123",
  "phoneNumber": "+1234567890",
  "message": "WhatsApp call invitation sent successfully",
  "whatsappMessageId": "wamid.xxx"
}
```

### GET /api/whatsapp/webhook
Webhook verification endpoint.

### POST /api/whatsapp/webhook
Handles incoming WhatsApp messages and events.

### GET /api/whatsapp/call-status?roomId=xxx
Get call session status.

### POST /api/whatsapp/call-status
Update call session status.

## Support

If you encounter issues:

1. Check the troubleshooting section above
2. Review the browser console for client-side errors
3. Check server logs for API errors
4. Verify all environment variables are set correctly
5. Test with a known working phone number first

## Next Steps

After successful setup:

1. **Customize Messages**: Update the call invitation messages to match your brand
2. **Add Analytics**: Implement call tracking and analytics
3. **Optimize UX**: Improve the call interface based on user feedback
4. **Scale**: Consider implementing call queuing for multiple simultaneous calls
5. **Security**: Add additional security measures for production use

This integration provides a powerful way for visitors to connect with you directly through WhatsApp, combining the convenience of WhatsApp messaging with real-time voice communication.
