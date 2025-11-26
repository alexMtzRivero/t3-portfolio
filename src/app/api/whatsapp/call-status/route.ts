import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';
import { env } from '~/env.js';

// In-memory storage for call sessions (replace with database in production)
const callSessions = new Map<string, {
  roomId: string;
  phoneNumber: string;
  messageId?: string;
  status: 'initiated' | 'connecting' | 'connected' | 'disconnected' | 'failed';
  createdAt: Date;
  updatedAt: Date;
  participants: string[];
}>();

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const roomId = url.searchParams.get('roomId');
  
  if (!roomId) {
    return NextResponse.json(
      { error: 'Room ID is required' },
      { status: 400 }
    );
  }

  const session = callSessions.get(roomId);
  
  if (!session) {
    return NextResponse.json(
      { error: 'Call session not found' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    session: {
      roomId: session.roomId,
      phoneNumber: session.phoneNumber,
      status: session.status,
      createdAt: session.createdAt,
      updatedAt: session.updatedAt,
      participants: session.participants
    }
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, status, participantId } = body;
    
    if (!roomId || !status) {
      return NextResponse.json(
        { error: 'Room ID and status are required' },
        { status: 400 }
      );
    }

    let session = callSessions.get(roomId);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Call session not found' },
        { status: 404 }
      );
    }

    // Update session status
    session.status = status;
    session.updatedAt = new Date();
    
    if (participantId && !session.participants.includes(participantId)) {
      session.participants.push(participantId);
    }

    callSessions.set(roomId, session);

    // If call is connected, send status update via WhatsApp
    if (status === 'connected' && session.phoneNumber) {
      await sendCallStatusUpdate(session.phoneNumber, 'Call connected successfully!');
    } else if (status === 'disconnected' && session.phoneNumber) {
      await sendCallStatusUpdate(session.phoneNumber, 'Call ended. Thank you for calling!');
    }

    return NextResponse.json({
      success: true,
      message: 'Call status updated successfully',
      session: {
        roomId: session.roomId,
        status: session.status,
        updatedAt: session.updatedAt,
        participants: session.participants
      }
    });

  } catch (error) {
    console.error('Error updating call status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Create a new call session
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId, phoneNumber, messageId } = body;
    
    if (!roomId || !phoneNumber) {
      return NextResponse.json(
        { error: 'Room ID and phone number are required' },
        { status: 400 }
      );
    }

    const session = {
      roomId,
      phoneNumber,
      messageId,
      status: 'initiated' as const,
      createdAt: new Date(),
      updatedAt: new Date(),
      participants: []
    };

    callSessions.set(roomId, session);

    return NextResponse.json({
      success: true,
      message: 'Call session created successfully',
      session: {
        roomId: session.roomId,
        phoneNumber: session.phoneNumber,
        status: session.status,
        createdAt: session.createdAt
      }
    });

  } catch (error) {
    console.error('Error creating call session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// Delete a call session
export async function DELETE(request: NextRequest) {
  try {
    const body = await request.json();
    const { roomId } = body;
    
    if (!roomId) {
      return NextResponse.json(
        { error: 'Room ID is required' },
        { status: 400 }
      );
    }

    const session = callSessions.get(roomId);
    
    if (!session) {
      return NextResponse.json(
        { error: 'Call session not found' },
        { status: 404 }
      );
    }

    callSessions.delete(roomId);

    return NextResponse.json({
      success: true,
      message: 'Call session deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting call session:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

async function sendCallStatusUpdate(phoneNumber: string, message: string) {
  if (!env.WHATSAPP_ACCESS_TOKEN || !env.WHATSAPP_PHONE_NUMBER_ID) {
    console.log('WhatsApp credentials not configured, skipping status update');
    return;
  }

  try {
    const response = await fetch(`https://graph.facebook.com/v18.0/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phoneNumber,
        type: 'text',
        text: {
          body: message
        }
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Failed to send call status update:', errorData);
    } else {
      console.log('Call status update sent successfully');
    }
  } catch (error) {
    console.error('Error sending call status update:', error);
  }
}

// Get all active call sessions (for debugging)
export async function PATCH(request: NextRequest) {
  const activeSessions = Array.from(callSessions.values()).map(session => ({
    roomId: session.roomId,
    phoneNumber: session.phoneNumber,
    status: session.status,
    createdAt: session.createdAt,
    updatedAt: session.updatedAt,
    participants: session.participants
  }));

  return NextResponse.json({
    success: true,
    sessions: activeSessions,
    total: activeSessions.length
  });
}
