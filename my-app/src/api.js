const BASE_API = import.meta.env.VITE_BASE_API || "https://rubik.valyx.com";

export const request = async (path, params = {}) => {
  const url = `${BASE_API}${path}`;
  const res = await fetch(url, {
    headers: { "Content-Type": "application/json" },
    ...params,
  });
  const data = await res.text().catch(() => "");
  const content = data ? JSON.parse(data) : null;
  if (!res.ok) {
    const err = new Error(`API ${res.status} ${res.statusText}`);
    err.status = res.status;
    err.payload = content;
    throw err;
  }
  return content;
};

//get nodes by type
export const getNodes = async (nodeType) => {
  const node = nodeType ? `?node_type=${encodeURIComponent(nodeType)}` : "";
  return request(`/nodes${node}`);
};

//get particular node details
export const getNodeDetails = async (nodeName) => {
  if (!nodeName) throw new Error("nodeName is required");
  return request(`/nodeDetails/${encodeURIComponent(nodeName)}`);
};

// Get workflow by id
export const getWorkflow = async (workflowId) => {
  if (!workflowId) throw new Error("workflow id is required");
  return request(`/workflows/${encodeURIComponent(workflowId)}`);
};

// Update existing workflow
export const updateWorkflow = async (workflowId, payload = {}) => {
  if (!workflowId) throw new Error("workflow id is required");
  return request(`/workflow/update/${encodeURIComponent(workflowId)}`, {
    method: "PUT",
    body: JSON.stringify(payload),
  });
};
