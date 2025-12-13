import { useState, useRef, useEffect } from "react";
import { Handle, Position } from "@xyflow/react";

const Node = ({ id, data }) => {
  const isTrigger = data.type === "trigger";

  const [editing, setEditing] = useState(Boolean(data?.editing));
  const [label, setLabel] = useState(data.label ?? "");
  const inputRef = useRef(null);

  useEffect(() => {
    setLabel(data.label ?? "");
  }, [data.label]);

  useEffect(() => {
    if (data?.editing) {
      setEditing(true);
    }
  }, [data?.editing]);

  useEffect(() => {
    if (editing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [editing]);

  const save = () => {
    setEditing(false);

    window.dispatchEvent(
      new CustomEvent("nodeLabelChange", {
        detail: { id, label: label.trim() || data.label || "" },
      })
    );
  };

  return (
    <div className="relative px-3 py-2 shadow select-none w-48 text-center bg-[#EBD6FF] border-2 border-[#300660] rounded cursor-grab">
      {editing ? (
        <input
          ref={inputRef}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={save}
          onKeyDown={(e) => e.key === "Enter" && save()}
          className="w-full text-sm text-[#300660] px-1 py-1 border rounded bg-white"
        />
      ) : (
        <div
          className="text-sm font-medium text-[#300660] break-words"
          onDoubleClick={() => setEditing(true)}
          title="Double-click to edit"
        >
          {label}
        </div>
      )}

      {!isTrigger && (
        <Handle
          type="target"
          position={Position.Left}
          className="bg-[#923CFB]! w-3! h-3!"
          style={{ top: "50%", transform: "translateY(-50%)" }}
        />
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="bg-[#300660]! w-3! h-3!"
        style={{ top: "50%", transform: "translateY(-50%)" }}
      />
    </div>
  );
};

export default Node;
