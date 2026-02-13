"use client";

import { useState } from "react";
import { UIPreview } from "@/components/ui-preview";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Send, Loader2, RotateCcw, ChevronLeft, ChevronRight, Code, Eye } from "lucide-react";

type Message = { role: "user" | "assistant"; content: string; };

export default function Home() {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  
  const [history, setHistory] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [activeTab, setActiveTab] = useState<"preview" | "code">("preview");

  // Initial Placeholder
  const [generatedUI, setGeneratedUI] = useState<string>(`
const App = () => (
  <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-slate-400 border-2 border-dashed rounded-xl bg-slate-50/50">
    <div className="p-4 rounded-full bg-white shadow-sm mb-4">
      <svg className="w-8 h-8 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    </div>
    <p className="text-lg font-medium text-slate-600">Ryze AI Generator</p>
    <p className="text-sm">Type "Create a homepage" to begin.</p>
  </div>
);
render(<App />);
`);

  const handleGenerate = async () => {
    if (!prompt) return;
    
    const newMessage: Message = { role: "user", content: prompt };
    setMessages(prev => [...prev, newMessage]);
    setLoading(true);
    const currentPrompt = prompt;
    
    // CAPTURE CURRENT CODE FOR ITERATION
    // If we have history, use the current visible code as the "Previous Code"
    const currentCode = generatedUI; 
    
    setPrompt("");

    try {
      const response = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          prompt: currentPrompt,
          previousCode: currentCode // <--- THIS IS THE FIX
        }),
      });

      const data = await response.json();

      if (data.code) {
        setGeneratedUI(data.code);
        
        const newHistory = [...history.slice(0, currentIndex + 1), data.code];
        setHistory(newHistory);
        setCurrentIndex(newHistory.length - 1);

        setMessages(prev => [...prev, { role: "assistant", content: data.explanation || "UI Updated." }]);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setLoading(false);
    }
  };

  const rollback = (direction: 'back' | 'forward') => {
    const newIndex = direction === 'back' ? currentIndex - 1 : currentIndex + 1;
    if (newIndex >= 0 && newIndex < history.length) {
      setCurrentIndex(newIndex);
      setGeneratedUI(history[newIndex]);
    }
  };

  return (
    <main className="flex h-screen w-full bg-slate-100 overflow-hidden font-sans">
      {/* LEFT PANEL */}
      <div className="w-1/3 min-w-[350px] bg-white border-r flex flex-col h-full shadow-xl z-10">
        <div className="p-6 border-b bg-white">
          <h1 className="font-bold text-xl text-slate-900 tracking-tight">Ryze AI</h1>
          <p className="text-xs text-slate-500 font-medium uppercase tracking-widest mt-1">Deterministic Agent</p>
        </div>

        <div className="flex-1 overflow-auto p-4 space-y-4 bg-slate-50/50">
          {messages.map((msg, idx) => (
            <div key={idx} className={`p-4 rounded-2xl text-sm shadow-sm border ${
              msg.role === "user" ? "bg-white text-slate-800 ml-8 border-slate-200" : "bg-blue-600 text-white mr-8 border-blue-500"
            }`}>
              <p className="leading-relaxed">{msg.content}</p>
            </div>
          ))}
          {loading && <div className="text-xs text-slate-400 animate-pulse ml-4 italic">Agent is thinking...</div>}
        </div>

        <div className="p-4 border-t bg-white">
          <div className="flex gap-2 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            <Input
              className="border-none bg-transparent focus-visible:ring-0 placeholder:text-slate-400"
              placeholder="Describe your UI..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleGenerate()}
            />
            <Button onClick={handleGenerate} disabled={loading} className="rounded-lg bg-blue-600 hover:bg-blue-700 h-10 w-10 p-0">
              {loading ? <Loader2 className="animate-spin w-4 h-4" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex-1 p-6 h-full flex flex-col gap-4">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 h-full overflow-hidden flex flex-col">
            <div className="bg-white border-b px-6 py-3 flex justify-between items-center">
                <div className="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
                  <button onClick={() => setActiveTab("preview")} className={`flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === "preview" ? "bg-white shadow-sm text-blue-600" : "text-slate-500"}`}><Eye className="w-3.5 h-3.5" /> Preview</button>
                  <button onClick={() => setActiveTab("code")} className={`flex items-center gap-2 px-4 py-1.5 text-xs font-semibold rounded-md transition-all ${activeTab === "code" ? "bg-white shadow-sm text-blue-600" : "text-slate-500"}`}><Code className="w-3.5 h-3.5" /> Code</button>
                </div>

                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                   <Button variant="ghost" size="sm" onClick={() => rollback('back')} disabled={currentIndex <= 0} className="h-8 px-2 text-slate-600"><ChevronLeft className="w-4 h-4" /></Button>
                   <span className="text-[10px] font-bold text-slate-400 px-2 uppercase">v{currentIndex + 1}</span>
                   <Button variant="ghost" size="sm" onClick={() => rollback('forward')} disabled={currentIndex >= history.length - 1} className="h-8 px-2 text-slate-600"><ChevronRight className="w-4 h-4" /></Button>
                </div>
            </div>

            <div className="flex-1 bg-slate-50/30 overflow-hidden relative">
                {activeTab === "preview" ? (
                  <UIPreview code={generatedUI} />
                ) : (
                  <textarea
                    className="w-full h-full p-8 font-mono text-sm bg-slate-950 text-emerald-400 resize-none focus:outline-none"
                    value={generatedUI}
                    onChange={(e) => setGeneratedUI(e.target.value)}
                    spellCheck={false}
                  />
                )}
            </div>
        </div>
      </div>
    </main>
  );
}