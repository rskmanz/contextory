'use client';

import React from 'react';
import { IdeasOptionLayout } from '@/components/hub/ideas/IdeasOptionLayout';
import ReactFlow, { Background, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

const MOCK_NODES = [
    { id: '1', position: { x: 100, y: 100 }, data: { label: 'New Product Idea' }, style: { background: '#fff', border: '1px solid #e4e4e7', padding: '10px', borderRadius: '8px', width: 180, boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' } },
    { id: '2', position: { x: 350, y: 150 }, data: { label: 'Feature: AI Chat' }, style: { background: '#eff6ff', border: '1px solid #bfdbfe', padding: '10px', borderRadius: '8px', width: 150, color: '#1e3a8a' } },
    { id: '3', position: { x: 150, y: 300 }, data: { label: 'Market Research' }, style: { background: '#fdf4ff', border: '1px solid #f0abfc', padding: '10px', borderRadius: '8px', width: 150, color: '#86198f' } },
    { id: '4', position: { x: 500, y: 50 }, data: { label: 'Competitor Analysis' }, style: { background: '#fffbeb', border: '1px solid #fcd34d', padding: '10px', borderRadius: '8px', width: 150, color: '#92400e' } },
];

const MOCK_EDGES = [
    { id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: '#cbd5e1' } },
    { id: 'e1-3', source: '1', target: '3', style: { stroke: '#cbd5e1' } },
];

export default function IdeasOption1Page() {
    return (
        <IdeasOptionLayout
            title="Capture & Brainstorm"
            subtitle="Theme 1: Visual Canvas"
        >
            <div className="h-full w-full bg-zinc-50">
                <ReactFlow
                    nodes={MOCK_NODES}
                    edges={MOCK_EDGES}
                    fitView
                >
                    <Background color="#e4e4e7" gap={16} size={1} />
                    <Controls />
                </ReactFlow>
                <div className="absolute top-4 left-4 bg-white p-3 rounded-xl border border-zinc-200 shadow-sm z-10 w-64">
                    <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">Quick Add</h3>
                    <div className="flex gap-2">
                        <div className="w-8 h-8 rounded border border-zinc-200 bg-white shadow-sm flex items-center justify-center cursor-move">⬜️</div>
                        <div className="w-8 h-8 rounded border border-zinc-200 bg-blue-50 shadow-sm flex items-center justify-center cursor-move text-blue-500">🟦</div>
                        <div className="w-8 h-8 rounded border border-zinc-200 bg-purple-50 shadow-sm flex items-center justify-center cursor-move text-purple-500">🟪</div>
                        <div className="w-8 h-8 rounded border border-zinc-200 bg-amber-50 shadow-sm flex items-center justify-center cursor-move text-amber-500">🟨</div>
                    </div>
                </div>
            </div>
        </IdeasOptionLayout>
    );
}
