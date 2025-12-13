const Header = ({ onSave }) => {
  const workflowId = import.meta.env.VITE_WORKFLOW_ID || "twflow_b210db0a85";

  return (
    <header className="flex bg-[#EBD6FF] justify-between items-center border-b-2 border-[#300660] shadow-xl p-5">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl text-[#300660] mr-5">Workflow Manager</h1>
        <div className="px-4 py-2 text-sm text-[#300660] border border-[#300660]">
          Workflow ID: {workflowId}
        </div>
      </div>
      <button
        className="px-4 py-2 bg-[#923CFB] text-white rounded cursor-pointer"
        onClick={onSave}
      >
        Save Workflow
      </button>
    </header>
  );
};

export default Header;
