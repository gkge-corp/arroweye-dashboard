"use client";

import { Background, ReactFlow, ReactFlowProvider, useReactFlow } from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { TriangleAlert } from "lucide-react";
import { useMemo, type DragEvent } from "react";
import { useFlowActivity } from "@/hooks/chaser/use-flow-activity";
import { useFlowEditor, type FlowEditorState } from "@/hooks/chaser/use-flow-editor";
import { STEP_DRAG_TYPE, STEP_WIDTH } from "@/lib/automations/flow-graph";
import { FlowEditorContext } from "./flow-editor-context";
import { FlowActivitySheet } from "./flow-activity-sheet";
import { FlowToolbar } from "./flow-toolbar";
import { StepEdgeView } from "./step-edge";
import { StepNodeView } from "./step-node";
import { StepPalette } from "./step-palette";
import { StepSettingsPanel } from "./step-settings-panel";
import { FlowEditorSkeleton } from "../../_components/chaser-skeletons";

const nodeTypes = { step: StepNodeView };
const edgeTypes = { step: StepEdgeView };

function ProblemsList({ editor }: { editor: FlowEditorState }) {
  const { fitView } = useReactFlow();
  if (editor.problems.length === 0) return null;

  const focus = (nodeId: string | null) => {
    if (!nodeId) return;
    editor.setSelectedId(nodeId);
    fitView({ nodes: [{ id: nodeId }], duration: 300, maxZoom: 1.2 });
  };

  return (
    <div className="absolute bottom-3 left-3 z-10 max-w-sm space-y-1 rounded-xl border border-amber-200 bg-amber-50 p-3 text-[12px] text-amber-900 shadow-sm dark:border-amber-500/30 dark:bg-amber-950 dark:text-amber-200">
      <p className="flex items-center gap-1.5 font-medium">
        <TriangleAlert className="size-3.5" /> Fix before publishing
      </p>
      <ul className="space-y-0.5">
        {editor.problems.map((problem, index) => (
          <li key={index}>
            <button type="button" onClick={() => focus(problem.node_id)} className="text-left hover:underline">
              {problem.message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function FlowCanvas({ editor }: { editor: FlowEditorState }) {
  const activity = useFlowActivity(editor.flow!.id, Boolean(editor.flow!.invitation), editor.saveNow);
  const { screenToFlowPosition } = useReactFlow();
  const context = useMemo(
    () => ({
      specOf: editor.specOf,
      problems: editor.problems,
      warnings: editor.warnings,
      onFix: editor.applyFix,
      insertEdgeId: editor.insertEdgeId,
      onInsert: editor.setInsertEdgeId,
    }),
    [editor.specOf, editor.problems, editor.warnings, editor.applyFix, editor.insertEdgeId, editor.setInsertEdgeId],
  );
  const selectedSpec = editor.selected ? editor.specOf(editor.selected.data.type) : undefined;

  const allowDrop = (e: DragEvent) => {
    if (!e.dataTransfer.types.includes(STEP_DRAG_TYPE)) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  };

  // Centres the new step under the cursor.
  const dropStep = (e: DragEvent) => {
    const spec = editor.specOf(e.dataTransfer.getData(STEP_DRAG_TYPE));
    if (!spec) return;
    e.preventDefault();
    const point = screenToFlowPosition({ x: e.clientX, y: e.clientY });
    editor.addStep(spec, { x: point.x - STEP_WIDTH / 2, y: point.y - 28 });
  };

  return (
    <FlowEditorContext.Provider value={context}>
      <div className="flex h-[calc(100dvh-7rem)] min-h-[520px] flex-col overflow-hidden rounded-xl bg-white dark:bg-zinc-950">
        <FlowToolbar editor={editor} onOpenActivity={activity.open} />
        <div className="flex min-h-0 flex-1">
          <StepPalette
            specs={editor.catalog?.nodes ?? []}
            isInserting={Boolean(editor.insertEdgeId)}
            onPick={editor.addStep}
            onCancelInsert={() => editor.setInsertEdgeId(null)}
          />
          <div className="relative min-w-0 flex-1 overflow-hidden rounded-xl bg-zinc-50 dark:bg-zinc-900/40" onDragOver={allowDrop} onDrop={dropStep}>
            <ReactFlow
              nodes={editor.nodes}
              edges={editor.edges}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              onNodesChange={editor.onNodesChange}
              onEdgesChange={editor.onEdgesChange}
              onConnect={editor.onConnect}
              onNodeDragStart={editor.recordHistory}
              onSelectionDragStart={editor.recordHistory}
              onBeforeDelete={async () => {
                editor.recordHistory();
                return true;
              }}
              onNodeClick={(_, node) => editor.setSelectedId(node.id)}
              onPaneClick={() => {
                editor.setSelectedId(null);
                editor.setInsertEdgeId(null);
              }}
              deleteKeyCode={["Backspace", "Delete"]}
              connectionRadius={40}
              fitView
              fitViewOptions={{ padding: 0.3, maxZoom: 1 }}
              proOptions={{ hideAttribution: true }}
            >
              <Background gap={20} size={1} />
            </ReactFlow>
            <ProblemsList editor={editor} />
          </div>
          {editor.selected && selectedSpec && (
            <StepSettingsPanel
              key={editor.selected.id}
              flowId={editor.flow!.id}
              node={editor.selected}
              spec={selectedSpec}
              routerFields={editor.catalog?.router_fields ?? []}
              problems={[...editor.problems, ...editor.warnings].filter((problem) => problem.node_id === editor.selected?.id)}
              onChange={(config) => editor.updateConfig(editor.selected!.id, config)}
              onRemove={() => editor.removeStep(editor.selected!.id)}
              onClose={() => editor.setSelectedId(null)}
            />
          )}
        </div>
      </div>
      <FlowActivitySheet activity={activity} templateOf={editor.templateOf} />
    </FlowEditorContext.Provider>
  );
}

function FlowEditorBody({ flowId }: { flowId: string }) {
  const editor = useFlowEditor(flowId);
  if (editor.isLoading) return <FlowEditorSkeleton />;
  if (editor.isError || !editor.flow) return <p className="text-[14px] text-zinc-500">This automation could not be found.</p>;
  return <FlowCanvas editor={editor} />;
}

export function FlowEditor({ flowId }: { flowId: string }) {
  return (
    <ReactFlowProvider>
      <FlowEditorBody flowId={flowId} />
    </ReactFlowProvider>
  );
}
