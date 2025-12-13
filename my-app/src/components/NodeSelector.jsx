import { useEffect, useState } from "react";
import { getNodes } from "../api";
import { NODE_MAP, NODES } from "../constants";

const NodeSelector = ({ onDragStart }) => {
  const [nodesList, setNodesList] = useState([]);

  useEffect(() => {
    fetchNodesData();
  }, []);

  const fetchNodesData = async () => {
    let nodesData = await getNodes();
    const { total_count, ...rest } = nodesData;

    nodesData = Object.keys(rest).map((key) => NODE_MAP[key]);
    nodesData?.length ? setNodesList(nodesData) : setNodesList(NODES);
  };

  return (
    <div className="w-[20%] h-screen border-r-2 border-[#300660] p-5 shadow-2xl">
      <h2 className="text-center py-2 text-2xl text-[#300660]">Nodes</h2>
      <h3 className="text-[#923CFB]">
        Drag & drop nodes into the canvas to create workflow.
      </h3>
      <h3 className="text-xl text-center mt-[25px] text-[#300660]">
        Let's Start!!
      </h3>
      {nodesList.map((node) => (
        <div
          key={node.type}
          draggable
          onDragStart={(e) => onDragStart(e, node)}
          className="py-5 my-7 text-center bg-[#EBD6FF] border-2 border-[#300660] rounded cursor-grab text-[#300660] shadow-xl"
        >
          {node.label}
        </div>
      ))}
    </div>
  );
};

export default NodeSelector;
