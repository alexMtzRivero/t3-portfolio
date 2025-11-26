import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { env } from '~/env.js';

// WhatsApp Business API endpoints
const WHATSAPP_API_BASE = 'https://graph.facebook.com/v18.0';
const WHATSAPP_MESSAGES_ENDPOINT = `${WHATSAPP_API_BASE}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

// Removed unused interface

interface WhatsAppCallInitiationRequest {
  messaging_product: 'whatsapp';
  to: string;
  type: 'interactive';
  interactive: {
    type: 'cta_url';
    header: {
      type: 'text';
      text: string;
    };
    body: {
      text: string;
    };
    action: {
      name: 'cta_url';
      parameters: {
        display_text: string;
        url: string;
      };
    };
  };
}

interface CallInitiationRequest {
  phoneNumber: string;
  roomId: string;
}

export async function POST(request: NextRequest) {
  console.log('=== WHATSAPP CALL INITIATION API ROUTE CALLED ===');
  
  try {
    const body = await request.json() as CallInitiationRequest;
    const { phoneNumber, roomId } = body;
    
    console.log('Phone number:', phoneNumber);
    console.log('Room ID:', roomId);
    
    if (!phoneNumber || !roomId) {
      return NextResponse.json(
        { error: 'Phone number and room ID are required' },
        { status: 400 }
      );
    }

    // Validate phone number format
    const cleanedPhone = phoneNumber.replace(/\D/g, '');
    if (cleanedPhone.length < 10 || cleanedPhone.length > 15) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      );
    }

    // Check if WhatsApp credentials are configured
    const hasWhatsAppConfig = env.WHATSAPP_ACCESS_TOKEN && env.WHATSAPP_PHONE_NUMBER_ID;
    
    if (hasWhatsAppConfig) {
      // Real WhatsApp Business API integration
      console.log('Using WhatsApp Business API...');
      
      try {
        // Format phone number for WhatsApp (remove + and ensure it starts with country code)
        const formattedPhone = cleanedPhone.startsWith('1') ? cleanedPhone : `1${cleanedPhone}`;
        
        // Create call initiation message with WebRTC link
        const callInitiationMessage: WhatsAppCallInitiationRequest = {
          messaging_product: 'whatsapp',
          to: formattedPhone,
          type: 'interactive',
          interactive: {
            type: 'cta_url',
            header: {
              type: 'text',
              text: '📞 Incoming Call'
            },
            body: {
              text: `You have an incoming call from Alejandro's portfolio. Click the button below to join the call.`
            },
            action: {
              name: 'cta_url',
              parameters: {
                display_text: 'Join Call',
                url: `${process.env.NEXT_PUBLIC_APP_URL ?? 'https://yourdomain.com'}/call/${roomId}`
              }
            }
          }
        };

        // Send message via WhatsApp Business API
        const response = await fetch(WHATSAPP_MESSAGES_ENDPOINT, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(callInitiationMessage),
        });

        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          console.error('WhatsApp API error:', errorData);
          throw new Error(`WhatsApp API error: ${response.status} - ${JSON.stringify(errorData)}`);
        }

        const result = await response.json() as { messages?: Array<{ id: string }> };
        console.log('WhatsApp message sent successfully:', result);

        // Store call session for tracking
        await storeCallSession(roomId, formattedPhone, result.messages?.[0]?.id);

        return NextResponse.json({
          success: true,
          callId: result.messages?.[0]?.id ?? `whatsapp-${Date.now()}`,
          roomId: roomId,
          phoneNumber: phoneNumber,
          message: 'WhatsApp call invitation sent successfully',
          whatsappMessageId: result.messages?.[0]?.id
        });

      } catch (apiError) {
        console.error('WhatsApp API call failed:', apiError);
        
        // Fallback to simulation if API fails
        console.log('Falling back to simulation mode...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        return NextResponse.json({
          success: true,
          callId: `whatsapp-${Date.now()}`,
          roomId: roomId,
          phoneNumber: phoneNumber,
          message: 'WhatsApp call initiated (simulation mode - API failed)',
          warning: 'WhatsApp API unavailable, using simulation mode'
        });
      }
    } else {
      // Simulate WhatsApp API call when credentials are not configured
      console.log('Simulating WhatsApp call initiation (no credentials configured)...');
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      return NextResponse.json({
        success: true,
        callId: `whatsapp-${Date.now()}`,
        roomId: roomId,
        phoneNumber: phoneNumber,
        message: 'WhatsApp call initiated successfully (simulated)',
        warning: 'WhatsApp credentials not configured, using simulation mode'
      });
    }
    
  } catch (error) {
    console.error("Error initiating WhatsApp call:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Internal server error', details: errorMessage },
      { status: 500 }
    );
  }
}

// Store call session for tracking and webhook handling
async function storeCallSession(roomId: string, phoneNumber: string, messageId?: string) {
  // In a real implementation, you would store this in a database
  // For now, we'll just log it
  console.log('Call session stored:', {
    roomId,
    phoneNumber,
    messageId,
    timestamp: new Date().toISOString(),
    status: 'initiated'
  });
  
  // TODO: Implement database storage
  // await db.callSessions.create({
  //   data: {
  //     roomId,
  //     phoneNumber,
  //     messageId,
  //     status: 'initiated',
  //     createdAt: new Date()
  //   }
  // });
}
