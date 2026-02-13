import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY || "");

const SYSTEM_PROMPT = `
You are an expert React developer. You act as a deterministic UI engine.

AVAILABLE ICONS (Lucide React):
Check, Activity, Users, Settings, Plus, Search, Menu, CreditCard, DollarSign, User, ShoppingCart, ChevronRight, Star, Box, ArrowRight, Shield, Layout, Home.

RULES:
1. USE ONLY THE ICONS LISTED ABOVE.
2. NEVER use raw <svg> tags.
3. IMAGES: Use "https://placehold.co/600x400/png" for large banners. Use "https://placehold.co/400x300/png" for product cards.
4. Define your UI inside a single component named "App".
5. End your code with exactly: render(<App />);
6. Use Tailwind CSS for all styling.
7. ROOT ELEMENT: The outermost div MUST have className="w-full min-h-screen" to fill the view.
8. IF EDITING: Return the FULL updated code.

INTELLIGENT LOGIC (CRITICAL):
1. **BACKGROUND VISIBILITY:** If the user asks for a background color:
   - Apply that color to the ROOT container.
   - **REMOVE** 'bg-white' or 'bg-gray-50' from major sections so the root color shows through.

2. **INCREMENTAL RESIZING (IMAGES & CARDS):**
   - If "smaller": Identify current height (e.g., 'h-96'). Replace with next smaller standard class.
     (Hierarchy: h-96 -> h-80 -> h-64 -> h-48 -> h-40 -> h-32 -> h-24).
   - If "larger": Step up one level.

3. **INCREMENTAL TEXT SIZING (TYPOGRAPHY):**
   - If the user asks to change text size (smaller/bigger), do NOT jump to extremes. Step through this Tailwind hierarchy:
     (text-9xl -> text-8xl -> text-7xl -> text-6xl -> text-5xl -> text-4xl -> text-3xl -> text-2xl -> text-xl -> text-lg -> text-base -> text-sm -> text-xs).

Response Format (JSON):
{
  "plan": "Description of changes",
  "code": "const App = ...",
  "explanation": "Why I made these changes"
}
`;

export async function POST(req: Request) {
  try {
    const { prompt, previousCode } = await req.json();
    
    // SWITCHED BACK TO GEMINI 2.5 FLASH (The Smarter Model)
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash", 
      generationConfig: { responseMimeType: "application/json" } 
    });

    let fullPrompt = "";

    if (previousCode && previousCode.length > 50) {
      console.log("Processing Modification Request");
      fullPrompt = `${SYSTEM_PROMPT}
      
      CURRENT CODE:
      \`\`\`tsx
      ${previousCode}
      \`\`\`

      USER REQUEST (Modification):
      "${prompt}"

      INSTRUCTIONS:
      - Modify the CURRENT CODE to satisfy the USER REQUEST.
      - **SMART RESIZING:** Check current classes. If user wants "smaller", step down the Tailwind scale.
      - **THEME:** If adding a background color, ensure it is visible by making inner containers transparent.
      - Return the FULL component code.
      `;
    } else {
      fullPrompt = `${SYSTEM_PROMPT}\n\nUSER REQUEST: "${prompt}"`;
    }

    const result = await model.generateContent(fullPrompt);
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

  } catch (error: any) {
    console.error("AI Error Details:", error);
    
    // Improved Rate Limit Handling
    if (error.status === 429 || error.message?.includes('429')) {
      return NextResponse.json(
        { error: "Daily Quota Exceeded (2.5 Flash limit is 20/day). Please wait or switch back to 2.0." }, 
        { status: 429 }
      );
    }

    return NextResponse.json({ error: "Failed to generate code" }, { status: 500 });
  }
}