import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { env } from '~/env.js';

// WhatsApp webhook verification and message handling
export async function GET(request: NextRequest) {
  console.log('=== WHATSAPP WEBHOOK VERIFICATION ===');
  
  const url = new URL(request.url);
  const mode = url.searchParams.get('hub.mode');
  const token = url.searchParams.get('hub.verify_token');
  const challenge = url.searchParams.get('hub.challenge');

  console.log('Verification params:', { mode, token, challenge });

  // Verify the webhook
  if (mode === 'subscribe' && token === env.WHATSAPP_VERIFY_TOKEN) {
    console.log('Webhook verified successfully');
    return new NextResponse(challenge, { status: 200 });
  } else {
    console.log('Webhook verification failed');
    return new NextResponse('Forbidden', { status: 403 });
  }
}

export async function POST(request: NextRequest) {
  console.log('=== WHATSAPP WEBHOOK MESSAGE RECEIVED ===');
  
  try {
    const body = await request.json();
    console.log('Webhook body:', JSON.stringify(body, null, 2));

    // Verify the webhook signature (in production)
    // const signature = request.headers.get('x-hub-signature-256');
    // if (!verifyWebhookSignature(body, signature)) {
    //   return new NextResponse('Unauthorized', { status: 401 });
    // }

    // Process the webhook data
    if (body.object === 'whatsapp_business_account') {
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          if (change.field === 'messages') {
            await processMessages(change.value);
          }
        }
      }
    }

    return new NextResponse('OK', { status: 200 });
  } catch (error) {
    console.error('Error processing webhook:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

interface WhatsAppMessage {
  id: string;
  from: string;
  timestamp: string;
  type: string;
  text?: {
    body: string;
  };
  interactive?: {
    type: string;
    button_reply?: {
      id: string;
      title: string;
    };
    list_reply?: {
      id: string;
      title: string;
    };
  };
  context?: {
    message_id: string;
  };
}

interface MessageValue {
  messaging_product: string;
  metadata: {
    display_phone_number: string;
    phone_number_id: string;
  };
  contacts?: Array<{
    profile: {
      name: string;
    };
    wa_id: string;
  }>;
  messages?: WhatsAppMessage[];
  statuses?: Array<{
    id: string;
    status: 'sent' | 'delivered' | 'read' | 'failed';
    timestamp: string;
    recipient_id: string;
  }>;
}

async function processMessages(value: MessageValue) {
  console.log('Processing messages:', value);

  // Handle incoming messages
  if (value.messages) {
    for (const message of value.messages) {
      await handleIncomingMessage(message);
    }
  }

  // Handle message status updates
  if (value.statuses) {
    for (const status of value.statuses) {
      await handleMessageStatus(status);
    }
  }
}

async function handleIncomingMessage(message: WhatsAppMessage) {
  console.log('Handling incoming message:', message);

  try {
    // Handle different message types
    switch (message.type) {
      case 'text':
        await handleTextMessage(message);
        break;
      case 'interactive':
        await handleInteractiveMessage(message);
        break;
      default:
        console.log('Unhandled message type:', message.type);
    }
  } catch (error) {
    console.error('Error handling incoming message:', error);
  }
}

async function handleTextMessage(message: WhatsAppMessage) {
  const text = message.text?.body || '';
  const from = message.from;
  
  console.log(`Text message from ${from}: ${text}`);

  // Check if this is a call-related message
  if (text.toLowerCase().includes('call') || text.toLowerCase().includes('join')) {
    // Handle call-related text messages
    await handleCallRelatedMessage(message, text);
  } else {
    // Send a generic response
    await sendTextMessage(from, "Thanks for your message! To start a call, please use the call button in the previous message.");
  }
}

async function handleInteractiveMessage(message: WhatsAppMessage) {
  const interactive = message.interactive;
  const from = message.from;
  
  console.log('Interactive message:', interactive);

  if (interactive?.type === 'cta_url') {
    // Handle call button click
    await handleCallButtonClick(message);
  } else if (interactive?.button_reply) {
    // Handle button reply
    const buttonId = interactive.button_reply.id;
    const buttonTitle = interactive.button_reply.title;
    
    console.log(`Button clicked: ${buttonTitle} (${buttonId})`);
    
    if (buttonId === 'join_call') {
      await handleCallButtonClick(message);
    }
  }
}

async function handleCallButtonClick(message: WhatsAppMessage) {
  const from = message.from;
  console.log(`Call button clicked by ${from}`);
  
  // Extract room ID from the message context or create a new one
  const roomId = extractRoomIdFromMessage(message) || `whatsapp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  
  // Send confirmation message
  await sendTextMessage(from, `Great! I'm connecting you to the call. Room ID: ${roomId}`);
  
  // TODO: Implement actual call connection logic
  // This would involve:
  // 1. Creating a WebRTC room
  // 2. Sending the room details to the caller
  // 3. Establishing the connection
}

async function handleCallRelatedMessage(message: WhatsAppMessage, text: string) {
  const from = message.from;
  
  // Check if user wants to start a call
  if (text.toLowerCase().includes('start call') || text.toLowerCase().includes('call me')) {
    await sendCallInitiationMessage(from);
  } else {
    await sendTextMessage(from, "I can help you start a call. Just say 'start call' or use the call button!");
  }
}

async function handleMessageStatus(status: { id: string; status: string; timestamp: string; recipient_id: string }) {
  console.log('Message status update:', status);
  
  // Update call session status based on message delivery
  // This helps track if the call invitation was received
  if (status.status === 'delivered' || status.status === 'read') {
    // TODO: Update call session in database
    console.log(`Call invitation ${status.status} to ${status.recipient_id}`);
  }
}

async function sendTextMessage(to: string, text: string) {
  try {
    const response = await fetch(`https://graph.facebook.com/v18.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to,
        type: 'text',
        text: {
          body: text
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Failed to send text message:', errorData);
    } else {
      const result = await response.json();
      console.log('Text message sent:', result);
    }
  } catch (error) {
    console.error('Error sending text message:', error);
  }
}

async function sendCallInitiationMessage(to: string) {
  try {
    const roomId = `whatsapp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const response = await fetch(`https://graph.facebook.com/v18.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: to,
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
              url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://yourdomain.com'}/call/${roomId}`
            }
          }
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Failed to send call initiation message:', errorData);
    } else {
      const result = await response.json();
      console.log('Call initiation message sent:', result);
    }
  } catch (error) {
    console.error('Error sending call initiation message:', error);
  }
}

function extractRoomIdFromMessage(message: WhatsAppMessage): string | null {
  // Try to extract room ID from message context or text
  if (message.context?.message_id) {
    // This would be set when we send the call invitation
    return message.context.message_id;
  }
  
  // Could also extract from text if we include it in the message
  const text = message.text?.body || '';
  const roomIdMatch = text.match(/Room ID: (\w+)/);
  return roomIdMatch ? roomIdMatch[1] : null;
}

// Verify webhook signature (for production security)
function verifyWebhookSignature(body: any, signature: string | null): boolean {
  if (!signature || !env.WHATSAPP_VERIFY_TOKEN) {
    return false;
  }
  
  // In production, you should verify the signature using HMAC
  // const crypto = require('crypto');
  // const expectedSignature = crypto
  //   .createHmac('sha256', env.WHATSAPP_VERIFY_TOKEN)
  //   .update(JSON.stringify(body))
  //   .digest('hex');
  // return signature === `sha256=${expectedSignature}`;
  
  // For now, return true (implement proper verification in production)
  return true;
}
