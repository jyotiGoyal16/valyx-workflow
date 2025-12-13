export default function useNodeDrag() {
  const onDragStart = (event, nodeInfo) => {
    event.dataTransfer.setData("nodeType", nodeInfo.type);
  };

  const onDragOver = (event) => {
    event.preventDefault();
  };

  const onDrop = (event) => {
    event.preventDefault();

    const type = event.dataTransfer.getData("nodeType");

    return {
      id: Date.now().toString(),
      type: "node",
      position: { x: event.clientX, y: event.clientY },
      data: { label: `${type} node`, type, editing: true },
    };
  };

  return { onDragStart, onDragOver, onDrop };
}
