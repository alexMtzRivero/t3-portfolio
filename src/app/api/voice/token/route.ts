import type { NextRequest } from 'next/server';
import { NextResponse } from 'next/server';

export async function POST(_request: NextRequest) {
  console.log('=== VOICE TOKEN API ROUTE CALLED ===');
  
  try {
    const apiKey = process.env.OPENAI_API_KEY;
    console.log('API Key from process.env:', apiKey ? 'Set' : 'Not set');
    
    if (!apiKey) {
      console.error('OPENAI_API_KEY not found in environment variables');
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }
    
    console.log('Making request to OpenAI API...');
    
    const response = await fetch("https://api.openai.com/v1/realtime/client_secrets", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        session: {
          type: "realtime",
          model: "gpt-realtime"
        }
      }),
    });

    console.log('OpenAI API response status:', response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`OpenAI API error: ${response.status} ${response.statusText}`, errorText);
      return NextResponse.json(
        { error: 'Failed to generate client token', details: errorText },
        { status: response.status }
      );
    }

    const data = await response.json() as { value: string };
    console.log('Token generated successfully');
    return NextResponse.json({ token: data.value });
  } catch (error) {
    console.error("Error generating client token:", error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Internal server error', details: errorMessage },
      { status: 500 }
    );
  }
}