import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

const SYSTEM_PROMPT = `
You are an expert Frontend AI. You are strictly a "Deterministic UI Generator".
You must generate a valid React component using ONLY the standard HTML tags and Tailwind classes provided in the request.

Your goal is to return a JSON object with:
1. "plan": A short description of what you will build.
2. "code": The React component code.
3. "explanation": Why you built it this way.

IMPORTANT CONSTRAINTS:
- Use standard HTML tags (div, button, input, etc.) with Tailwind CSS classes.
- DO NOT use any third-party components (like <Button> or <Card>) unless explicitly defined in the prompt.
- Since we are simulating a "Fixed Component Library", assume standard HTML elements styled with Tailwind are your components.
- The "code" field must be a valid functional React component string.
- DO NOT include markdown formatting (like \`\`\`jsx) inside the JSON string values.
`;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();

    const model = genAI.getGenerativeModel({ 
      model: "gemini-1.5-flash",
      generationConfig: { responseMimeType: "application/json" } 
    });

    const fullPrompt = `${SYSTEM_PROMPT}\n\nUser Request: ${prompt}`;

    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const text = response.text();

    const parsedResponse = JSON.parse(text);
    return NextResponse.json(parsedResponse);

  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json(
      { error: "Failed to generate UI" },
      { status: 500 }
    );
  }
}