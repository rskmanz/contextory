'use client';

import React from 'react';
import { RoutingRule } from '@/types';

interface RoutingRecipeListProps {
  rule: RoutingRule;
}

export function RoutingRecipeList({ rule }: RoutingRecipeListProps) {
  return (
    <div className="bg-white rounded-xl border border-zinc-100 shadow-sm p-8 max-w-3xl mx-auto">
       <div className="flex items-center gap-3 mb-8">
         <div className="w-10 h-10 rounded-lg bg-zinc-100 flex items-center justify-center text-xl">
            {rule.tag === '#meeting' ? '🗓️' : rule.tag === '#research' ? '🔬' : '⚡️'}
         </div>
         <div>
            <h2 className="text-lg font-bold text-zinc-900">{rule.name}</h2>
            <p className="text-xs text-zinc-400 font-medium">Last run: Just now</p>
         </div>
       </div>

       <div className="space-y-6 text-[15px] leading-relaxed text-zinc-600 font-serif">
          {/* Trigger Sentence */}
          <div className="flex items-baseline flex-wrap gap-1.5 p-3 hover:bg-zinc-50 rounded-lg transition-colors cursor-pointer border border-transparent hover:border-zinc-100 group">
             <span className="text-zinc-400 font-sans text-xs uppercase font-bold tracking-wider mr-2">When</span>
             <span>I receive a</span>
             <span className="font-semibold text-zinc-900 border-b-2 border-zinc-200 group-hover:border-indigo-300 transition-colors">
                {rule.trigger?.value || 'Input'}
             </span>
             <span>, start this workflow.</span>
          </div>

          <div className="h-4 flex items-center justify-center">
             <div className="w-0.5 h-full bg-zinc-100" />
          </div>

          {/* Steps */}
          <div className="space-y-1">
             <span className="text-zinc-400 font-sans text-xs uppercase font-bold tracking-wider px-3 block mb-2">Then</span>
             
             {rule.pipeline.map((step, i) => (
                <div key={i} className="group relative p-3 hover:bg-zinc-50 rounded-lg transition-colors border border-transparent hover:border-zinc-100 cursor-pointer">
                   <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-bold text-zinc-800">{i + 1}.</span>
                      <span className="font-semibold text-indigo-600 bg-indigo-50 px-1.5 py-0.5 rounded text-sm font-sans">
                        {step.tool.replace('ai-', 'AI ').replace('-', ' ')}
                      </span>
                      <span>the content to</span>
                      <span className="font-medium text-zinc-900 border-b border-dotted border-zinc-300">
                        {step.label}
                      </span>
                   </div>
                   <p className="text-sm text-zinc-400 mt-1 pl-6 italic">
                     "{step.prompt.substring(0, 60)}..."
                   </p>
                </div>
             ))}
             
             <button className="flex items-center gap-2 text-zinc-400 hover:text-zinc-600 pl-3 mt-4 text-sm font-medium transition-colors">
                <span>+</span> <span>Add another step</span>
             </button>
          </div>
       </div>
    </div>
  );
}
