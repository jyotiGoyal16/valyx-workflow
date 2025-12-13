import { useCallback, useEffect, useRef, useState } from "react";
import {
  ReactFlow,
  addEdge,
  useNodesState,
  useEdgesState,
  Background,
  Controls,
} from "@xyflow/react";
import Edge from "./Edge";
import Node from "./Node";
import { getWorkflow } from "../api";
import { apiToNode, apiToEdge, computeLayout } from "../utils";

const FlowCanvas = ({ onDragOver, onDrop, onNodesUpdate, onEdgesUpdate }) => {
  const edgeTypes = { edge: Edge };
  const nodeTypes = { node: Node };

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const reactFlowWrapper = useRef(null);

  useEffect(() => {
    fetchWorkflows();
  }, []);

  useEffect(() => {
    window.addEventListener("nodeLabelChange", handleNodeChange);
    return () =>
      window.removeEventListener("nodeLabelChange", handleNodeChange);
  }, [setNodes]);

  useEffect(() => {
    onNodesUpdate && onNodesUpdate(nodes);
  }, [nodes]);

  useEffect(() => {
    onEdgesUpdate && onEdgesUpdate(edges);
  }, [edges]);

  const handleNodeChange = (e) => {
    console.log(e);
    const { id, label } = e.detail || {};

    setNodes((nodes) =>
      nodes.map((n) =>
        n.id === id
          ? {
              ...n,
              data: { ...(n.data || {}), label: label, editing: false },
            }
          : n
      )
    );
  };

  const fetchWorkflows = async () => {
    const workflowId = import.meta.env.VITE_WORKFLOW_ID || "twflow_b210db0a85";

    try {
      const workflow = await getWorkflow(workflowId);
      const def = workflow.definition ?? workflow;
      const nodesObj = def.nodes ?? {};
      const edgesArr = def.edges ?? [];

      const wfNodes = Object.values(nodesObj).map(apiToNode);
      const wfEdges = edgesArr.map(apiToEdge);

      const layout = computeLayout(wfNodes, wfEdges);
      const finalNodes = layout;

      setNodes(finalNodes);
      setEdges(wfEdges);
    } catch (err) {
      console.error("Failed to load workflow:", err);
    }
  };

  const onConnect = useCallback(
    (connection) => {
      const edge = { ...connection };
      setEdges((eds) => addEdge(edge, eds));
    },
    [setEdges]
  );

  const handleDrop = (event) => {
    event.preventDefault();

    const droppedNode = onDrop ? onDrop(event) : null;
    if (!droppedNode) return;

    const bounds = reactFlowWrapper.current?.getBoundingClientRect();
    const clientX = event.clientX - (bounds?.left ?? 0);
    const clientY = event.clientY - (bounds?.top ?? 0);

    let canvasPos;
    if (reactFlowInstance && typeof reactFlowInstance.project === "function") {
      canvasPos = reactFlowInstance.project({ x: clientX, y: clientY });
    } else if (
      //mapping the position manually on canvas
      reactFlowInstance &&
      typeof reactFlowInstance.getViewport === "function"
    ) {
      const {
        x: vx = 0,
        y: vy = 0,
        zoom = 1,
      } = reactFlowInstance.getViewport();
      canvasPos = { x: (clientX - vx) / zoom, y: (clientY - vy) / zoom };
    } else {
      canvasPos = { x: clientX, y: clientY };
    }

    const nodeToAdd = {
      ...droppedNode,
      position: { x: Math.round(canvasPos.x), y: Math.round(canvasPos.y) },
      data: {
        ...(droppedNode.data || {}),
        label:
          (droppedNode.data && droppedNode.data.label) ||
          `${droppedNode.type} node`,
        editing: true,
      },
    };

    setNodes((nds) => nds.concat(nodeToAdd));
  };

  return (
    <div
      ref={reactFlowWrapper}
      className="w-full h-[90vh]"
      onDrop={handleDrop}
      onDragOver={onDragOver}
    >
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onInit={(inst) => setReactFlowInstance(inst)}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        edgeTypes={edgeTypes}
        nodeTypes={nodeTypes}
        fitView
      >
        <Background />
        <Controls />
      </ReactFlow>
    </div>
  );
};

export default FlowCanvas;
