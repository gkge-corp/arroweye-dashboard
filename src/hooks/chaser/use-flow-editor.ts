"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { addEdge, useEdgesState, useNodesState, type Connection, type XYPosition } from "@xyflow/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  defaultConfig,
  edgeId,
  insertOnEdge,
  newId,
  outputsOf,
  positionAfter,
  toCanvas,
  toGraph,
  type StepEdge,
  type StepNode,
} from "@/lib/automations/flow-graph";
import { getFlow, getFlowCatalog, getFlows, pauseFlow, publishFlow, resumeFlow, updateFlow } from "@/services/api/chaser-flows";
import type { FlowDetail, GraphProblem, NodeSpec } from "@/types/automations";

const AUTOSAVE_MS = 1200;

export type SaveState = "saved" | "unsaved" | "saving" | "error";

export function useFlowEditor(flowId: string) {
  const queryClient = useQueryClient();
  const catalogQuery = useQuery({ queryKey: ["chaser", "flow-catalog"], queryFn: getFlowCatalog, staleTime: Infinity });
  const flowQuery = useQuery({ queryKey: ["chaser", "flow", flowId], queryFn: () => getFlow(flowId) });
  const flowsQuery = useQuery({ queryKey: ["chaser", "flows"], queryFn: getFlows });

  const [nodes, setNodes, onNodesChange] = useNodesState<StepNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<StepEdge>([]);
  const [name, setName] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [insertEdgeId, setInsertEdgeId] = useState<string | null>(null);
  const [problems, setProblems] = useState<GraphProblem[]>([]);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const loaded = useRef(false);
  const savedSnapshot = useRef("");

  const specs = useMemo(() => new Map((catalogQuery.data?.nodes ?? []).map((spec) => [spec.type, spec])), [catalogQuery.data]);
  const specOf = useCallback((type: string) => specs.get(type), [specs]);

  // Load the draft into the canvas once; after that the canvas is the source of truth.
  useEffect(() => {
    const flow = flowQuery.data;
    if (!flow || loaded.current) return;
    loaded.current = true;
    const canvas = toCanvas(flow.graph);
    setNodes(canvas.nodes);
    setEdges(canvas.edges);
    setName(flow.name);
    setProblems(flow.problems);
    // Built the same way as the live snapshot: stored JSON comes back with its keys reordered.
    savedSnapshot.current = JSON.stringify({ name: flow.name, graph: toGraph(canvas.nodes, canvas.edges) });
  }, [flowQuery.data, setNodes, setEdges]);

  const graph = useMemo(() => toGraph(nodes, edges), [nodes, edges]);
  const snapshot = useMemo(() => JSON.stringify({ name, graph }), [name, graph]);
  const isDirty = loaded.current && snapshot !== savedSnapshot.current;

  const applyServerFlow = useCallback(
    (flow: FlowDetail) => {
      queryClient.setQueryData(["chaser", "flow", flowId], flow);
      setProblems(flow.problems);
    },
    [queryClient, flowId],
  );

  const save = useMutation({
    mutationFn: (body: string) => updateFlow(flowId, JSON.parse(body)),
    onMutate: () => setSaveState("saving"),
    onSuccess: (flow, body) => {
      savedSnapshot.current = body;
      applyServerFlow(flow);
      setSaveState("saved");
    },
    onError: () => setSaveState("error"),
  });

  useEffect(() => {
    if (!isDirty) return;
    setSaveState("unsaved");
    const timer = setTimeout(() => save.mutate(snapshot), AUTOSAVE_MS);
    return () => clearTimeout(timer);
    // save.mutate is stable; snapshot drives the debounce.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [snapshot, isDirty]);

  const publish = useMutation({
    mutationFn: async () => {
      if (isDirty) await save.mutateAsync(snapshot);
      return publishFlow(flowId);
    },
    onSuccess: (flow) => {
      applyServerFlow(flow);
      toast.success(`Published version ${flow.published_version}`);
    },
  });

  const moveProject = useMutation({
    mutationFn: (campaignId: number) => updateFlow(flowId, { campaign_id: campaignId }),
    onSuccess: (flow) => {
      applyServerFlow(flow);
      queryClient.invalidateQueries({ queryKey: ["chaser", "flows"] });
      toast.success(`Now runs against ${flow.project.title}`);
    },
  });

  const togglePause = useMutation({
    mutationFn: () => (flowQuery.data?.status === "paused" ? resumeFlow(flowId) : pauseFlow(flowId)),
    onSuccess: (flow) => {
      applyServerFlow(flow);
      toast.success(flow.status === "paused" ? "Automation paused" : "Automation running again");
    },
  });

  const addConnection = useCallback(
    (connection: Connection) => {
      const handle = connection.sourceHandle ?? "next";
      setEdges((current) =>
        addEdge(
          { ...connection, id: edgeId(connection.source, handle, connection.target), sourceHandle: handle, type: "step" },
          // One connection per output: a new one replaces the old.
          current.filter((edge) => !(edge.source === connection.source && (edge.sourceHandle ?? "next") === handle)),
        ),
      );
    },
    [setEdges],
  );

  const replaceTrigger = (spec: NodeSpec, dropAt?: XYPosition) => {
    const trigger = nodes.find((node) => specOf(node.data.type)?.group === "trigger");
    if (!trigger) {
      setNodes((current) => [...current, { id: newId("trigger"), type: "step", position: dropAt ?? { x: 0, y: 0 }, data: { type: spec.type, config: defaultConfig(spec) } }]);
      return;
    }
    setNodes((current) =>
      current.map((node) => (node.id === trigger.id ? { ...node, data: { type: spec.type, config: defaultConfig(spec) } } : node)),
    );
    setSelectedId(trigger.id);
  };

  /** Adds a step: where it was dropped, on the chosen connection, after the selected step, or on its own. */
  const addStep = (spec: NodeSpec, dropAt?: XYPosition) => {
    if (spec.group === "trigger") return replaceTrigger(spec, dropAt);

    const config = defaultConfig(spec);
    const firstOutput = outputsOf(spec, config)[0]?.id;
    const edge = dropAt ? undefined : edges.find((item) => item.id === insertEdgeId);
    const anchor = dropAt ? undefined : nodes.find((node) => node.id === (edge?.source ?? selectedId));
    const position = dropAt ?? positionAfter(anchor, nodes);
    const step: StepNode = { id: newId(spec.type), type: "step", position, data: { type: spec.type, config } };

    setNodes((current) => [...current, step]);
    if (edge) {
      setEdges((current) => [...current.filter((item) => item.id !== edge.id), ...insertOnEdge(edge, step, firstOutput)]);
    } else if (anchor) {
      const anchorSpec = specOf(anchor.data.type);
      const freeOutput = anchorSpec
        ? outputsOf(anchorSpec, anchor.data.config).find((output) => !edges.some((item) => item.source === anchor.id && item.sourceHandle === output.id))
        : undefined;
      if (freeOutput) addConnection({ source: anchor.id, sourceHandle: freeOutput.id, target: step.id, targetHandle: null });
    }
    setInsertEdgeId(null);
    setSelectedId(step.id);
  };

  /** New settings for a step; connections from Router branches that were removed go too. */
  const updateConfig = (nodeId: string, config: Record<string, unknown>) => {
    setNodes((current) => current.map((node) => (node.id === nodeId ? { ...node, data: { ...node.data, config } } : node)));
    const node = nodes.find((item) => item.id === nodeId);
    const spec = node && specOf(node.data.type);
    if (!spec) return;
    const outputs = new Set(outputsOf(spec, config).map((output) => output.id));
    setEdges((current) => current.filter((edge) => edge.source !== nodeId || outputs.has(edge.sourceHandle ?? "next")));
  };

  const removeStep = (nodeId: string) => {
    setNodes((current) => current.filter((node) => node.id !== nodeId));
    setEdges((current) => current.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedId(null);
  };

  const flow = flowQuery.data;
  const sheetProjects = flowsQuery.data?.projects ?? [];
  // A project whose sheet was disconnected still shows as the current choice.
  const projects = flow && !sheetProjects.some((p) => p.id === flow.project.id) ? [flow.project, ...sheetProjects] : sheetProjects;
  return {
    flow,
    catalog: catalogQuery.data,
    isLoading: flowQuery.isLoading || catalogQuery.isLoading,
    isError: flowQuery.isError || catalogQuery.isError,
    specOf,
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect: addConnection,
    name,
    setName,
    selected: nodes.find((node) => node.id === selectedId) ?? null,
    setSelectedId,
    insertEdgeId,
    setInsertEdgeId,
    addStep,
    updateConfig,
    removeStep,
    problems,
    saveState,
    retrySave: () => save.mutate(snapshot),
    publish: () => publish.mutate(),
    isPublishing: publish.isPending,
    projects,
    moveProject: (campaignId: number) => moveProject.mutate(campaignId),
    isMovingProject: moveProject.isPending,
    togglePause: () => togglePause.mutate(),
    isTogglingPause: togglePause.isPending,
    hasUnpublishedChanges: isDirty || Boolean(flow?.has_unpublished_changes),
  };
}

export type FlowEditorState = ReturnType<typeof useFlowEditor>;
