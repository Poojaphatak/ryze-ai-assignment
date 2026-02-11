import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

const SYSTEM_PROMPT = `
You are an expert React developer. Generate a UI based on user intent.

AVAILABLE ICONS (in scope):
Check, Activity, Users, Settings, Plus, Search, Menu, CreditCard, DollarSign, User, ShoppingCart, ChevronRight, Star, Box, ArrowRight, Shield, Layout, Home.

CRITICAL RULES:
1. USE ONLY THE ICONS LISTED ABOVE. Do not import new ones.
2. NEVER use raw <svg> tags.
3. Every icon must have a class like className="w-4 h-4".
4. Define your UI inside a single component named "App".
5. End your code with exactly: render(<App />);
6. Use Tailwind CSS for all styling.

Example Response format (JSON):
{
  "plan": "Building a homepage with hero section",
  "code": "const App = () => { return <div className='p-4'><User className='w-4 h-4' /> Hello</div> }; render(<App />);",
  "explanation": "I used the User icon from the scope."
}
`;

export async function POST(req: Request) {
  try {
    const { prompt } = await req.json();
    
  
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash", 
      generationConfig: { responseMimeType: "application/json" } 
    });

    const result = await model.generateContent(`${SYSTEM_PROMPT}\n\nUser: ${prompt}`);
    const response = await result.response;
    const data = JSON.parse(response.text());

    if (data.code) {
    
      data.code = data.code
        .replace(/^import .*/gm, "")
        .replace(/```tsx/g, "")
        .replace(/```/g, "")
        .trim();
        
    
      if (!data.code.includes("render(<App")) {
        data.code += "\n\nrender(<App />);";
      }
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("AI Error:", error);
    return NextResponse.json({ error: "Failed to generate" }, { status: 500 });
  }
}