import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { env } from '~/env.js';

interface EnableCallsRequest {
  businessPhoneNumber: string;
  accessToken?: string;
  phoneNumberId?: string;
}

export async function POST(request: NextRequest) {
  console.log('=== ENABLE WHATSAPP CALLS API ROUTE CALLED ===');
  
  try {
    const body = await request.json() as EnableCallsRequest;
    const { businessPhoneNumber, accessToken, phoneNumberId } = body;
    
    console.log('Business phone number:', businessPhoneNumber);
    console.log('Access token provided:', !!accessToken);
    console.log('Phone number ID provided:', !!phoneNumberId);
    
    if (!businessPhoneNumber) {
      return NextResponse.json(
        { error: 'Business phone number is required' },
        { status: 400 }
      );
    }

    // Validate phone number format
    const cleanedPhone = businessPhoneNumber.replace(/\D/g, '');
    if (cleanedPhone.length < 10 || cleanedPhone.length > 15) {
      return NextResponse.json(
        { error: 'Invalid phone number format' },
        { status: 400 }
      );
    }

    // Use provided credentials or fall back to environment variables
    const token = accessToken ?? env.WHATSAPP_ACCESS_TOKEN;
    const phoneId = phoneNumberId ?? env.WHATSAPP_PHONE_NUMBER_ID;
    
    if (!token || !phoneId) {
      return NextResponse.json(
        { 
          error: 'WhatsApp credentials not configured',
          message: 'Please provide access token and phone number ID, or configure environment variables'
        },
        { status: 400 }
      );
    }

    // Test the WhatsApp API with the provided credentials
    try {
      const testResponse = await fetch(`https://graph.facebook.com/v18.0/${phoneId}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!testResponse.ok) {
        const errorData = await testResponse.json().catch(() => ({})) as Record<string, unknown>;
        console.error('WhatsApp API test failed:', errorData);
        return NextResponse.json(
          { 
            error: 'WhatsApp API test failed',
            details: errorData,
            message: 'Please check your access token and phone number ID'
          },
          { status: 400 }
        );
      }

      const phoneInfo = await testResponse.json() as { 
        display_phone_number?: string;
        verified_name?: string;
        status?: string;
      };

      console.log('WhatsApp API test successful:', phoneInfo);

      // Test sending a message to verify the setup
      const testMessageResponse = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: businessPhoneNumber,
          type: 'text',
          text: {
            body: 'WhatsApp calls have been enabled for this business number. You can now receive call invitations!'
          }
        }),
      });

      if (!testMessageResponse.ok) {
        const errorData = await testMessageResponse.json().catch(() => ({})) as Record<string, unknown>;
        console.error('Test message failed:', errorData);
        return NextResponse.json(
          { 
            error: 'Failed to send test message',
            details: errorData,
            message: 'Please check if the phone number is registered with WhatsApp'
          },
          { status: 400 }
        );
      }

      const messageResult = await testMessageResponse.json() as { 
        messaging_product: string;
        contacts: Array<{ input: string; wa_id: string }>;
        messages: Array<{ id: string }>;
      };

      console.log('Test message sent successfully:', messageResult);

      return NextResponse.json({
        success: true,
        message: 'WhatsApp calls enabled successfully',
        businessPhoneNumber: businessPhoneNumber,
        phoneInfo: {
          displayPhoneNumber: phoneInfo.display_phone_number,
          verifiedName: phoneInfo.verified_name,
          status: phoneInfo.status
        },
        testMessage: {
          sent: true,
          messageId: messageResult.messages?.[0]?.id
        }
      });

    } catch (apiError) {
      console.error('WhatsApp API error:', apiError);
      return NextResponse.json(
        { 
          error: 'WhatsApp API error',
          details: apiError instanceof Error ? apiError.message : 'Unknown error',
          message: 'Please check your credentials and try again'
        },
        { status: 500 }
      );
    }
    
  } catch (error) {
    console.error("Error enabling WhatsApp calls:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Internal server error', details: errorMessage },
      { status: 500 }
    );
  }
}
