import graphBridges from '../bridges/graphBridges';

/**
 * Fleury's algorithm of finding Eulerian Path (visit all graph edges exactly once).
 *
 * @param {Graph} graph
 * @return {GraphVertex[]}
 */
export default function eulerianPath(graph) {
  const eulerianPathVertices = [];

  // Set that contains all vertices with even rank (number of neighbors).
  // Keyed by vertex key, so no prototype: a vertex called "constructor" or
  // "toString" found the inherited function and read as already there, and
  // "__proto__" could not be stored at all (see Graph, which does the same).
  const evenRankVertices = Object.create(null);

  // Set that contains all vertices with odd rank (number of neighbors).
  const oddRankVertices = Object.create(null);

  // Set of all not visited edges.
  const notVisitedEdges = Object.create(null);
  // The edges in the order the graph has them, to put them back (see below).
  const graphEdges = graph.getAllEdges();
  graphEdges.forEach((edge) => {
    notVisitedEdges[edge.getKey()] = edge;
  });

  // Detect whether graph contains Eulerian Circuit or Eulerian Path or none of them.
  /** @params {GraphVertex} vertex */
  graph.getAllVertices().forEach((vertex) => {
    if (vertex.getDegree() % 2) {
      oddRankVertices[vertex.getKey()] = vertex;
    } else {
      evenRankVertices[vertex.getKey()] = vertex;
    }
  });

  // Check whether we're dealing with Eulerian Circuit or Eulerian Path only.
  // Graph would be an Eulerian Circuit in case if all its vertices has even degree.
  // If not all vertices have even degree then graph must contain only two odd-degree
  // vertices in order to have Euler Path.
  const isCircuit = !Object.values(oddRankVertices).length;

  if (!isCircuit && Object.values(oddRankVertices).length !== 2) {
    throw new Error('Eulerian path must contain two odd-ranked vertices');
  }

  // Pick start vertex for traversal.
  let startVertex = null;

  if (isCircuit) {
    // For Eulerian Circuit it doesn't matter from what vertex to start, as long as it
    // has edges: an isolated vertex (degree 0, so even) leaves the walk nowhere to go.
    startVertex = Object.values(evenRankVertices).find((vertex) => vertex.getDegree() > 0);
  } else {
    // For Eulerian Path we need to start from one of two odd-degree vertices.
    const oddVertexKey = Object.keys(oddRankVertices)[0];
    startVertex = oddRankVertices[oddVertexKey];
  }

  // Start traversing the graph.
  // The walk deletes every edge it takes from the graph, which is the caller's:
  // it used to come back with no edges at all. Once the walk is over, finished
  // or not, the graph gets its edges back in their original order.
  try {
    let currentVertex = startVertex;
    while (Object.values(notVisitedEdges).length) {
      // Add current vertex to Eulerian path.
      eulerianPathVertices.push(currentVertex);

      // Detect all bridges in graph.
      // We need to do it in order to not delete bridges if there are other edges
      // exists for deletion.
      const bridges = graphBridges(graph);

      // Peek the next edge to delete from graph.
      const currentEdges = currentVertex.getEdges();
      /** @var {GraphEdge} edgeToDelete */
      let edgeToDelete = null;
      if (currentEdges.length === 1) {
        // If there is only one edge left we need to peek it.
        [edgeToDelete] = currentEdges;
      } else {
        // If there are many edges left then we need to peek any of those except bridges.
        [edgeToDelete] = currentEdges.filter((edge) => !bridges[edge.getKey()]);
      }

      // Nowhere to go while edges are still waiting: they are not connected to
      // this walk (two separate cycles pass the degree checks above), and no
      // single path covers them. It used to fail with a TypeError on undefined.
      if (!edgeToDelete) {
        throw new Error('Eulerian path must have all edges connected');
      }

      // Detect next current vertex.
      if (currentVertex.getKey() === edgeToDelete.startVertex.getKey()) {
        currentVertex = edgeToDelete.endVertex;
      } else {
        currentVertex = edgeToDelete.startVertex;
      }

      // Delete edge from not visited edges set.
      delete notVisitedEdges[edgeToDelete.getKey()];

      // If last edge were deleted then add finish vertex to Eulerian Path.
      if (Object.values(notVisitedEdges).length === 0) {
        eulerianPathVertices.push(currentVertex);
      }

      // Delete the edge from graph.
      graph.deleteEdge(edgeToDelete);
    }
  } finally {
    graph.getAllEdges().forEach((edge) => graph.deleteEdge(edge));
    graphEdges.forEach((edge) => graph.addEdge(edge));
  }

  return eulerianPathVertices;
}
