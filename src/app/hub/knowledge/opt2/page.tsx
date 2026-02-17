'use client';

import React from 'react';
import { KnowledgeOptionLayout } from '@/components/hub/knowledge/KnowledgeOptionLayout';

export default function KnowledgeOption2Page() {
    return (
        <KnowledgeOptionLayout
            title="Wiki View"
            subtitle="Theme 2: Document & Reading-Focused"
        >
            <div className="h-full bg-[#FAFAFA] flex justify-center overflow-y-auto">
                <div className="w-full max-w-3xl bg-white min-h-full shadow-sm border-x border-zinc-100 p-16">
                    {/* Wiki Header */}
                    <div className="border-b border-zinc-100 pb-8 mb-8">
                        <div className="flex gap-2 text-xs text-zinc-400 mb-4 font-mono">
                            <span>Product</span> / <span>Strategy</span> / <span>2024</span>
                        </div>
                        <h1 className="text-4xl font-serif font-bold text-zinc-900 mb-4">Q3 Product Strategy</h1>
                        <div className="flex items-center gap-3">
                            <div className="flex -space-x-2">
                                <div className="w-6 h-6 rounded-full bg-blue-100 border border-white" />
                                <div className="w-6 h-6 rounded-full bg-green-100 border border-white" />
                            </div>
                            <span className="text-xs text-zinc-400">Edited 2h ago</span>
                        </div>
                    </div>

                    {/* Content */}
                    <article className="prose prose-zinc max-w-none prose-headings:font-serif">
                        <h3>Executive Summary</h3>
                        <p>
                            We are focusing on stabilizing the core platform while expanding the API capabilities for our enterprise customers.
                        </p>
                        <ul>
                            <li><strong>Stability:</strong> Reduce downtime by 99%</li>
                            <li><strong>Expansion:</strong> Launch v2 API</li>
                        </ul>
                        <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-100 my-6 not-prose">
                            <h4 className="text-sm font-bold text-yellow-800 uppercase tracking-wide mb-1">Key Decision</h4>
                            <p className="text-sm text-yellow-900">We will prioritize stability over new features for Q3.</p>
                        </div>
                    </article>
                </div>
            </div>
        </KnowledgeOptionLayout>
    );
}
