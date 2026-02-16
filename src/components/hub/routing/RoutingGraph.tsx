'use client';

import React, { useCallback, useMemo } from 'react';
import {
  ReactFlow,
  MiniMap,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Handle,
  Position,
  Connection,
  Edge,
  Node,
  MarkerType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { RoutingRule } from '@/types';

// Custom Node for Tools
const ToolNode = ({ data }: { data: { label: string; icon: string; toolType: string } }) => {
  return (
    <div className="px-4 py-3 shadow-lg rounded-xl bg-white border border-zinc-200 min-w-[180px] group hover:border-zinc-400 transition-all">
      <Handle type="target" position={Position.Top} className="w-2 h-2 !bg-zinc-300" />
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-zinc-50 flex items-center justify-center text-lg border border-zinc-100">
           {data.icon}
        </div>
        <div>
          <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-wider mb-0.5">{data.toolType}</div>
          <div className="text-[11px] font-bold text-zinc-700">{data.label}</div>
        </div>
      </div>
      <Handle type="source" position={Position.Bottom} className="w-2 h-2 !bg-zinc-300" />
    </div>
  );
};

// Custom Node for Trigger
const TriggerNode = ({ data }: { data: { label: string; type: string } }) => {
  return (
    <div className="px-5 py-4 shadow-xl rounded-full bg-slate-900 text-white min-w-[160px] text-center relative border-4 border-zinc-50 ring-1 ring-zinc-100">
      <div className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-1">{data.type}</div>
      <div className="text-[13px] font-bold">{data.label}</div>
      <Handle type="source" position={Position.Bottom} className="w-3 h-3 !bg-slate-900 border-2 border-white top-full translate-y-[-50%]" />
    </div>
  );
};

const nodeTypes = {
  tool: ToolNode,
  trigger: TriggerNode,
};

interface RoutingGraphProps {
  rule: RoutingRule;
}

export function RoutingGraph({ rule }: RoutingGraphProps) {
  // Convert rule to nodes/edges
  const initialNodes = useMemo(() => {
    const nodes: Node[] = [];
    
    // Trigger Node
    nodes.push({
      id: 'trigger',
      type: 'trigger',
      position: { x: 250, y: 0 },
      data: { 
        label: rule.trigger?.value || 'Manual', 
        type: rule.trigger?.type || 'Trigger' 
      },
    });

    // Pipeline Nodes
    rule.pipeline.forEach((step, index) => {
      let icon = '⚡️';
      if (step.tool.includes('summarize')) icon = '📝';
      if (step.tool.includes('extract')) icon = '⛏️';
      if (step.tool.includes('classify')) icon = '🏷️';
      if (step.tool.includes('task')) icon = '✅';
      if (step.tool.includes('knowledge')) icon = '🧠';
      if (step.tool.includes('slack')) icon = '💬';

      nodes.push({
        id: `step-${index}`,
        type: 'tool',
        position: { x: 250, y: 120 * (index + 1) },
        data: { 
          label: step.label, 
          icon,
          toolType: step.tool 
        },
      });
    });

    return nodes;
  }, [rule]);

  const initialEdges = useMemo(() => {
    const edges: Edge[] = [];
    if (rule.pipeline.length > 0) {
      edges.push({
        id: 'e-trigger-0',
        source: 'trigger',
        target: 'step-0',
        animated: true,
        style: { stroke: '#cbd5e1', strokeWidth: 2 },
        markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
      });

      for (let i = 0; i < rule.pipeline.length - 1; i++) {
        edges.push({
          id: `e-${i}-${i+1}`,
          source: `step-${i}`,
          target: `step-${i+1}`,
          animated: true,
          style: { stroke: '#cbd5e1', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#94a3b8' },
        });
      }
    }
    return edges;
  }, [rule]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges],
  );

  return (
    <div className="w-full h-full bg-zinc-50" style={{ height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-right"
      >
        <Background gap={16} size={1} color="#e2e8f0" />
        <Controls />
        <MiniMap zoomable pannable className="!bg-white !border-zinc-200 !rounded-lg !shadow-sm" />
      </ReactFlow>
    </div>
  );
}
