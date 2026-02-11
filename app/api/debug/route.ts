import { NextResponse } from 'next/server';

export async function GET() {
  const apiKey = process.env.GOOGLE_API_KEY;
  
  if (!apiKey) {
    return NextResponse.json({ error: "No API Key found" }, { status: 500 });
  }

  try {
    // We use the raw REST API to list models because it's more reliable for debugging
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`
    );
    
    const data = await response.json();
    
    return NextResponse.json(data);
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}