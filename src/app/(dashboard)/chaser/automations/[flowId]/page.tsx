"use client";

import { useParams } from "next/navigation";
import { FlowEditor } from "../_components/flow-editor";

export default function AutomationEditorPage() {
  const { flowId } = useParams<{ flowId: string }>();
  return <FlowEditor flowId={flowId} />;
}
