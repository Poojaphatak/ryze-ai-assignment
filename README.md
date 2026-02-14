# Ryze AI Generator

A **UI Generator** powered by Google's **Gemini 2.5 Flash**. This agent transforms natural language prompts into production-ready React + Tailwind CSS components with intelligent, incremental iteration capabilities.

![Project Screenshot](./public/screenshot1.png) 
![Project Screenshot](./public/screenshot2.png) 
## Features

###  Intelligent "Agentic" Workflow
Unlike standard text-to-code wrappers, Ryze AI understands **context** and **design constraints**:
- **Incremental Iteration:** Recognizes requests like *"make the text smaller"* and intelligently steps down Tailwind classes (e.g., `text-4xl` → `text-2xl`) rather than guessing random sizes.
- **Theme Awareness:** Automatically detects contrast issues. If you ask for a *Dark Mode* background, the agent strips conflicting white backgrounds from inner cards to ensure visibility.
- **Strict Determinism:** Enforces specific component structures and icon libraries (Lucide React) to prevent hallucinations and broken raw SVGs.

###  Core Functionality
- **Real-Time Generation:** Streams valid, renderable React code in seconds.
- **Live Preview & Code Editor:** Instantly view the UI or switch to the "Code" tab to make manual tweaks.
- **Version Control (Time Travel):** Built-in history stack allows users to **Rollback** and **Redo** changes to previous versions.
- **Visual Safety:** CSS isolation ensures generated components (like SVGs) never break the layout or overflow the container.

##  Tech Stack

- **Framework:** Next.js 14 (App Router)
- **AI Model:** Google Gemini 2.5 Flash (via Google Generative AI SDK)
- **Styling:** Tailwind CSS
- **Sandboxing:** `react-live` for safe component rendering
- **Icons:** `lucide-react` (Scoped for deterministic generation)

## Getting Started

### 1. Clone the Repository
```bash
git clone [https://github.com/YOUR_USERNAME/ryze-ai-generator.git](https://github.com/YOUR_USERNAME/ryze-ai-generator.git)
cd ryze-ai-generator
2. Install Dependencies
Bash
npm install
3. Configure Environment
Create a .env.local file in the root directory and add your Google Gemini API key:

Bash
GOOGLE_API_KEY=your_api_key_here
4. Run the Development Server
Bash
npm run dev
Open http://localhost:3000 with your browser to see the result.

How the "Brain" Works
The core logic lives in app/api/generate/route.ts. We use a sophisticated System Prompt to enforce strict rules:

Smart Sizing Logic
The agent doesn't just "guess" sizes. It adheres to a strict hierarchy for incremental adjustments:

User: "Make it smaller"
Agent Logic: Detects current h-64. Steps down to next standard class h-48.

Theme Enforcement
To prevent the "Layer Cake" problem (where white cards hide dark backgrounds), the agent follows a conditional logic:

User: "Change background to Dark Blue"
Agent Logic: Sets root to bg-blue-900. CRITICAL: Scans inner containers for bg-white and replaces them with bg-white/10 (Glassmorphism) to ensure the background is visible.

Usage Examples
Prompt 1 (Generation):

"Create a modern pricing table with 3 cards."

Prompt 2 (Iteration):

"Change the background to dark slate and make the product images smaller."

Prompt 3 (Refinement):

"Make the title text larger and add a 'Popular' badge to the middle card."

License
This project is open source and available under the MIT License.


