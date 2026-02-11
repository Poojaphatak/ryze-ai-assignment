"use client";

import React from "react";
import { LiveProvider, LiveError, LivePreview } from "react-live";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
// UPDATED: Massive import of icons to prevent ReferenceErrors
import { 
  Check, Activity, Users, Settings, Plus, Search, Menu, 
  CreditCard, DollarSign, User, ShoppingCart, ChevronRight, 
  Star, Box, ArrowRight, Shield, Layout, Home
} from "lucide-react";

// UPDATED: Add all these icons to the scope
const scope = {
  React, Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle,
  Button, Input, 
  Check, Activity, Users, Settings, Plus, Search, Menu, 
  CreditCard, DollarSign, User, ShoppingCart, ChevronRight, 
  Star, Box, ArrowRight, Shield, Layout, Home
};

export function UIPreview({ code }: { code: string }) {
  const transformCode = (code: string) => {
    // Safety check: ensure render(<App />) exists
    if (code.includes('render(<App />)')) return code;
    return `${code}\n\nrender(<App />);`;
  };

  return (
    <div className="h-full w-full bg-slate-50 border rounded-xl overflow-hidden relative shadow-inner">
      <LiveProvider code={code} scope={scope} noInline={true} transformCode={transformCode}>
        {/* UPDATED: The [&_svg] classes FORCE all icons to be small (20px) */}
        <div className="h-full overflow-auto p-4 md:p-8 flex flex-col items-center [&_svg]:!w-5 [&_svg]:!h-5 [&_svg]:inline-block">
          {/* Scale down slightly to fit full homepages nicely */}
          <div className="w-full max-w-6xl transform scale-[0.98] origin-top transition-all">
            <LivePreview className="w-full" />
          </div>
        </div>
        
        {/* Error bar at the bottom */}
        <LiveError className="absolute bottom-0 w-full max-h-32 overflow-auto bg-red-50 text-red-700 text-[10px] p-2 font-mono border-t border-red-100 whitespace-pre-wrap opacity-90 hover:opacity-100" />
      </LiveProvider>
    </div>
  );
}