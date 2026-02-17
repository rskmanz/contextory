'use client';

import React, { useMemo } from 'react';
import { KnowledgeOptionLayout } from '@/components/hub/knowledge/KnowledgeOptionLayout';
import { ReactFlow, Background, Controls } from '@xyflow/react';
import '@xyflow/react/dist/style.css';

// Mock Knowledge Graph
export default function KnowledgeOption1Page() {
    const nodes = useMemo(() => [
        { id: '1', position: { x: 300, y: 300 }, data: { label: 'Product Roadmap' }, style: { background: '#10b981', color: 'white', border: 'none', borderRadius: '50px', padding: '15px 30px', fontWeight: 'bold' } },
        { id: '2', position: { x: 100, y: 150 }, data: { label: 'Q3 Goals' }, style: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px' } },
        { id: '3', position: { x: 500, y: 150 }, data: { label: 'User Research' }, style: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px' } },
        { id: '4', position: { x: 300, y: 500 }, data: { label: 'Market Analysis' }, style: { background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '10px' } },
    ], []);

    const edges = useMemo(() => [
        { id: 'e1-2', source: '1', target: '2', animated: true },
        { id: 'e1-3', source: '1', target: '3', animated: true },
        { id: 'e1-4', source: '1', target: '4', animated: true },
    ], []);

    return (
        <KnowledgeOptionLayout
            title="Knowledge Graph"
            subtitle="Theme 1: Visual & Engineering-Focused"
        >
            <div className="h-full bg-zinc-50 text-zinc-800">
                <ReactFlow nodes={nodes} edges={edges} fitView>
                    <Background />
                    <Controls />
                </ReactFlow>
            </div>
        </KnowledgeOptionLayout>
    );
}
