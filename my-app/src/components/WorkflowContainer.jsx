import { useState } from "react";
import { updateWorkflow } from "../api";
import useNodeDrag from "../hooks/useNodeDrag";
import { edgeToApi, nodeToApi } from "../utils";
import FlowCanvas from "./FlowCanvas";
import Header from "./Header";
import NodeSelector from "./NodeSelector";

const WorkflowContainer = () => {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);

  const { onDragStart, onDragOver, onDrop } = useNodeDrag();

  const onSaveWorkflow = async () => {
    const payload = {
      workflowName: "Workflow",
      nodes: Object.fromEntries(nodes.map((n) => [n.id, nodeToApi(n)])),
      edges: edges.map(edgeToApi),
    };

    await updateWorkflow("twflow_b210db0a85", payload);
    window.alert("Workflow saved!");
  };

  return (
    <div>
      <Header onSave={onSaveWorkflow} />
      <main className="flex">
        <NodeSelector onDragStart={onDragStart} />
        <FlowCanvas
          onDragOver={onDragOver}
          onDrop={onDrop}
          onNodesUpdate={setNodes}
          onEdgesUpdate={setEdges}
        />
      </main>
    </div>
  );
};

export default WorkflowContainer;
