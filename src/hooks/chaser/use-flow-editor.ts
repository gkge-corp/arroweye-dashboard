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
  shiftFrom,
  toCanvas,
  toGraph,
  type StepEdge,
  type StepNode,
} from "@/lib/automations/flow-graph";
import { getFlow, getFlowCatalog, getFlows, pauseFlow, publishFlow, resumeFlow, updateFlow } from "@/services/api/chaser-flows";
import type { FlowDetail, FlowFix, FlowWarning, GraphProblem, NodeSpec } from "@/types/automations";
import { useUnloadWarning } from "@/hooks/use-unsaved-warning";
import { useFlowHistory, type Canvas } from "./use-flow-history";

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
  const [warnings, setWarnings] = useState<FlowWarning[]>([]);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const loaded = useRef(false);
  const savedSnapshot = useRef("");

  const specs = useMemo(() => new Map((catalogQuery.data?.nodes ?? []).map((spec) => [spec.type, spec])), [catalogQuery.data]);
  const specOf = useCallback((type: string) => specs.get(type), [specs]);

  // A cached copy may be behind, and autosave would put it back over newer edits, so wait for the fetch.
  const isLoadingDraft = flowQuery.isFetching && !loaded.current;

  // Load the draft into the canvas once; after that the canvas is the source of truth.
  useEffect(() => {
    const flow = flowQuery.data;
    if (!flow || isLoadingDraft || loaded.current) return;
    loaded.current = true;
    const canvas = toCanvas(flow.graph);
    setNodes(canvas.nodes);
    setEdges(canvas.edges);
    setName(flow.name);
    setProblems(flow.problems);
    setWarnings(flow.warnings);
    // Built the same way as the live snapshot: stored JSON comes back with its keys reordered.
    savedSnapshot.current = JSON.stringify({ name: flow.name, graph: toGraph(canvas.nodes, canvas.edges) });
  }, [flowQuery.data, isLoadingDraft, setNodes, setEdges]);

  const graph = useMemo(() => toGraph(nodes, edges), [nodes, edges]);
  const snapshot = useMemo(() => JSON.stringify({ name, graph }), [name, graph]);
  const isDirty = loaded.current && snapshot !== savedSnapshot.current;

  const applyServerFlow = useCallback(
    (flow: FlowDetail) => {
      queryClient.setQueryData(["chaser", "flow", flowId], flow);
      setProblems(flow.problems);
      setWarnings(flow.warnings);
    },
    [queryClient, flowId],
  );

  const save = useMutation({
    mutationFn: (body: string) => updateFlow(flowId, JSON.parse(body)),
    // One at a time, so a slow older save can't land on top of a newer one.
    scope: { id: `flow-${flowId}` },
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

  useUnloadWarning(isDirty);

  // Leaving the editor before autosave runs saves straight away.
  const unsaved = useRef<string | null>(null);
  useEffect(() => {
    unsaved.current = isDirty ? snapshot : null;
  }, [isDirty, snapshot]);
  useEffect(
    () => () => {
      if (!unsaved.current) return;
      save
        .mutateAsync(unsaved.current)
        .then(() => queryClient.invalidateQueries({ queryKey: ["chaser", "flows"] }))
        .catch((error: unknown) => console.error("Saving the automation on leaving failed:", error));
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const publish = useMutation({
    mutationFn: async () => {
      if (isDirty) await save.mutateAsync(snapshot);
      return publishFlow(flowId);
    },
    onSuccess: (flow) => {
      applyServerFlow(flow);
      toast.success(`Published version ${flow.published_version}${flow.status === "paused" ? ". It's still paused." : ""}`);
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

  const [isConfirmingPause, setIsConfirmingPause] = useState(false);
  const togglePause = useMutation({
    mutationFn: () => (flowQuery.data?.status === "paused" ? resumeFlow(flowId) : pauseFlow(flowId)),
    onSuccess: (flow) => {
      applyServerFlow(flow);
      setIsConfirmingPause(false);
      toast.success(flow.status === "paused" ? "Automation paused" : "Automation running again");
    },
  });

  const restoreCanvas = useCallback(
    (canvas: Canvas) => {
      setNodes(canvas.nodes);
      setEdges(canvas.edges);
    },
    [setNodes, setEdges],
  );
  const history = useFlowHistory({ nodes, edges }, restoreCanvas);

  const addConnection = useCallback(
    (connection: Connection) => {
      history.record();
      const handle = connection.sourceHandle ?? "next";
      setEdges((current) =>
        addEdge(
          { ...connection, id: edgeId(connection.source, handle, connection.target), sourceHandle: handle, type: "step" },
          // One connection per output: a new one replaces the old.
          current.filter((edge) => !(edge.source === connection.source && (edge.sourceHandle ?? "next") === handle)),
        ),
      );
    },
    [setEdges, history.record],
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
    history.record();
    if (spec.group === "trigger") return replaceTrigger(spec, dropAt);

    const config = defaultConfig(spec);
    const firstOutput = outputsOf(spec, config)[0]?.id;
    const edge = dropAt ? undefined : edges.find((item) => item.id === insertEdgeId);
    const anchor = dropAt ? undefined : nodes.find((node) => node.id === (edge?.source ?? selectedId));
    const target = edge && nodes.find((node) => node.id === edge.target);
    const position = dropAt ?? target?.position ?? positionAfter(anchor, nodes);
    const step: StepNode = { id: newId(spec.type), type: "step", position, data: { type: spec.type, config } };

    setNodes((current) => [...(target ? shiftFrom(target.id, current, edges) : current), step]);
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
    history.record();
    setNodes((current) => current.map((node) => (node.id === nodeId ? { ...node, data: { ...node.data, config } } : node)));
    const node = nodes.find((item) => item.id === nodeId);
    const spec = node && specOf(node.data.type);
    if (!spec) return;
    const outputs = new Set(outputsOf(spec, config).map((output) => output.id));
    setEdges((current) => current.filter((edge) => edge.source !== nodeId || outputs.has(edge.sourceHandle ?? "next")));
  };

  const removeStep = (nodeId: string) => {
    history.record();
    setNodes((current) => current.filter((node) => node.id !== nodeId));
    setEdges((current) => current.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
    setSelectedId(null);
  };

  /** The email template an Email task owner step uses, for previews. */
  const templateOf = (nodeId: string) => {
    const template = nodes.find((node) => node.id === nodeId)?.data.config.template;
    return typeof template === "string" ? template : null;
  };

  /** A warning's suggested fix: a new step just before the node, or on one of its loose outputs. */
  const applyFix = (nodeId: string, fix: FlowFix) => {
    const node = nodes.find((item) => item.id === nodeId);
    const spec = specOf(fix.step);
    if (!node || !spec) return;
    history.record();
    // A step put before the node takes its place, and the node and what follows move right.
    const position = fix.type === "connect" ? positionAfter(node, nodes) : node.position;
    const step: StepNode = { id: newId(spec.type), type: "step", position, data: { type: spec.type, config: defaultConfig(spec) } };

    setNodes((current) => [...(fix.type === "insert_before" ? shiftFrom(nodeId, current, edges) : current), step]);
    if (fix.type === "connect") {
      setEdges((current) => [...current, { id: edgeId(nodeId, fix.handle, step.id), source: nodeId, target: step.id, sourceHandle: fix.handle, type: "step" }]);
    } else {
      setEdges((current) => [
        ...current.map((edge) =>
          edge.target === nodeId ? { ...edge, id: edgeId(edge.source, edge.sourceHandle ?? "next", step.id), target: step.id } : edge,
        ),
        { id: edgeId(step.id, "next", nodeId), source: step.id, target: nodeId, sourceHandle: "next", type: "step" },
      ]);
    }
    setSelectedId(step.id);
  };

  const flow = flowQuery.data;
  const sheetProjects = flowsQuery.data?.projects ?? [];
  // A project whose sheet was disconnected still shows as the current choice.
  const projects = flow && !sheetProjects.some((p) => p.id === flow.project.id) ? [flow.project, ...sheetProjects] : sheetProjects;
  return {
    flow,
    catalog: catalogQuery.data,
    isLoading: isLoadingDraft || flowQuery.isLoading || catalogQuery.isLoading,
    isError: flowQuery.isLoadingError || catalogQuery.isLoadingError,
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
    applyFix,
    templateOf,
    /** Call before React Flow changes the canvas itself (dragging, deleting), so it can be undone. */
    recordHistory: history.record,
    undo: history.undo,
    redo: history.redo,
    canUndo: history.canUndo,
    canRedo: history.canRedo,
    problems,
    warnings,
    saveState,
    retrySave: () => save.mutate(snapshot),
    /** Saves pending edits first, so a test runs what's on the canvas. */
    saveNow: () => (isDirty ? save.mutateAsync(snapshot).then(() => undefined) : Promise.resolve()),
    publish: () => publish.mutate(),
    isPublishing: publish.isPending,
    projects,
    moveProject: (campaignId: number) => moveProject.mutate(campaignId),
    isMovingProject: moveProject.isPending,
    togglePause: () => (flowQuery.data?.status === "paused" ? togglePause.mutate() : setIsConfirmingPause(true)),
    isConfirmingPause,
    cancelPause: () => setIsConfirmingPause(false),
    confirmPause: () => togglePause.mutate(),
    isTogglingPause: togglePause.isPending,
    hasUnpublishedChanges: isDirty || Boolean(flow?.has_unpublished_changes),
  };
}

export type FlowEditorState = ReturnType<typeof useFlowEditor>;
