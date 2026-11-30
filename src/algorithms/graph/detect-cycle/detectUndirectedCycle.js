import depthFirstSearch from '../depth-first-search/depthFirstSearch';

/**
 * Detect cycle in undirected graph using Depth First Search.
 *
 * @param {Graph} graph
 */
export default function detectUndirectedCycle(graph) {
  let cycle = null;

  // List of vertices that we have visited.
  // Keyed by vertex key, so no prototype: a vertex called "constructor" or
  // "toString" found the inherited function and read as already there, and
  // "__proto__" could not be stored at all (see Graph, which does the same).
  const visitedVertices = Object.create(null);

  // List of parents vertices for every visited vertex.
  const parents = Object.create(null);

  // Callbacks for DFS traversing.
  const callbacks = {
    allowTraversal: ({ currentVertex, nextVertex }) => {
      // Don't allow further traversal in case if cycle has been detected.
      if (cycle) {
        return false;
      }

      // Don't allow traversal from child back to its parent.
      const currentVertexParent = parents[currentVertex.getKey()];
      const currentVertexParentKey = currentVertexParent ? currentVertexParent.getKey() : null;

      return currentVertexParentKey !== nextVertex.getKey();
    },
    enterVertex: ({ currentVertex, previousVertex }) => {
      if (visitedVertices[currentVertex.getKey()]) {
        // Compile cycle path based on parents of previous vertices.
        cycle = Object.create(null);

        // Reached again from its own parent: a second edge between the two
        // (A_B and B_A), so they are the whole cycle. The walk below goes up
        // from previousVertex looking for currentVertex, which here is below
        // it, and ran off the root with a TypeError.
        if (parents[currentVertex.getKey()] === previousVertex) {
          cycle[currentVertex.getKey()] = previousVertex;
          cycle[previousVertex.getKey()] = currentVertex;
          return;
        }

        let currentCycleVertex = currentVertex;
        let previousCycleVertex = previousVertex;

        while (previousCycleVertex.getKey() !== currentVertex.getKey()) {
          cycle[currentCycleVertex.getKey()] = previousCycleVertex;
          currentCycleVertex = previousCycleVertex;
          previousCycleVertex = parents[previousCycleVertex.getKey()];
        }

        cycle[currentCycleVertex.getKey()] = previousCycleVertex;
      } else {
        // Add next vertex to visited set.
        visitedVertices[currentVertex.getKey()] = currentVertex;
        parents[currentVertex.getKey()] = previousVertex;
      }
    },
  };

  // Start DFS traversing from every vertex an earlier pass has not reached.
  //
  // One pass only covers the connected component of the vertex it starts
  // from. It used to be the only pass, from the first vertex, so a cycle in
  // any other component went unnoticed: with A - B and C - D - E - C this
  // returned null while detectUndirectedCycleUsingDisjointSet() said true. It
  // also means an empty graph returns null instead of throwing.
  graph.getAllVertices().forEach((startVertex) => {
    if (!cycle && !visitedVertices[startVertex.getKey()]) {
      depthFirstSearch(graph, startVertex, callbacks);
    }
  });

  return cycle;
}
