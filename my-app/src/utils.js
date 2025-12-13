//map API node to canvas node
export function apiToNode(node) {
  const id = String(node.nodeId || node.id);
  const params = node.nodeParams?.params ?? {};
  const type = (node.nodeType || "").toLowerCase();
  const label = node.nodeName || node.activityName || id;

  return {
    id,
    position: { x: 0, y: 0 },
    data: {
      label,
      nodeName: node.activityName || null,
      type: type,
      params,
      raw: node,
    },
    type: "node",
  };
}

//map API edge to canvas edge
export function apiToEdge(edge = {}) {
  const source = edge.sourceNodeId ?? edge.fromNodeId;
  const target = edge.targetNodeId ?? edge.toNodeId;
  const id = edge.edgeId ?? edge.id ?? `${source}-${target}`;

  return {
    id: String(id),
    source: source ? String(source) : null,
    target: target ? String(target) : null,
  };
}

//map created node to API node
export function nodeToApi(node) {
  return {
    nodeId: node.id,
    nodeType: node.data.type,
    nodeName: node.data.label,
    nodeParams: {},
  };
}

//map created edge to API edge
export function edgeToApi(edge) {
  return {
    edgeId: edge.edgeId ?? edge.id ?? `${edge.source}-${edge.target}`,
    fromNodeId: String(edge.source),
    toNodeId: String(edge.target),
  };
}

//calculate layout and node positions for workflows
export function computeLayout(nodes = [], edges = [], params = {}) {
  const X_GAP = params.hGap || 220;
  const Y_GAP = params.vGap || 140;
  const START_X = params.startX || 40;
  const START_Y = params.startY || 40;

  const nodeMap = new Map(nodes.map((n) => [String(n.id), { ...n }]));

  const incomingEdgeCount = new Map();
  const nextNodes = new Map();

  nodeMap.forEach((_, id) => {
    incomingEdgeCount.set(id, 0);
    nextNodes.set(id, []);
  });

  edges.forEach((e) => {
    const s = String(e.source);
    const t = String(e.target);
    if (nextNodes.get(s)) {
      nextNodes.get(s)?.push(t);
    }
    incomingEdgeCount.set(t, (incomingEdgeCount.get(t) || 0) + 1);
  });

  const roots = [...incomingEdgeCount.entries()]
    .filter((entry) => {
      const incomingEdges = entry[1];
      return incomingEdges === 0;
    })
    .map(([id]) => id);

  const startNodes = roots.length ? roots : [...nodeMap.keys()];

  const level = new Map(nodes.map((n) => [String(n.id), -1]));
  startNodes.forEach((id) => level.set(id, 0));

  const arr = [...startNodes];

  while (arr.length) {
    const id = arr.shift();
    const currLevel = level.get(id);

    nextNodes.get(id)?.forEach((child) => {
      const prev = level.get(child);
      const next = currLevel + 1;
      if (next > prev) {
        level.set(child, next);
        arr.push(child);
      }
    });
  }

  const levels = {};
  level.forEach((l, id) => {
    if (!levels[l]) levels[l] = [];
    levels[l].push(id);
  });

  const positioned = [];
  Object.keys(levels)
    .map(Number)
    .sort((a, b) => a - b)
    .forEach((l) => {
      levels[l].sort().forEach((id, index) => {
        const x = START_X + index * X_GAP;
        const y = START_Y + l * Y_GAP;
        positioned.push({
          ...nodeMap.get(id),
          id,
          position: { x, y },
        });
      });
    });

  return positioned;
}
