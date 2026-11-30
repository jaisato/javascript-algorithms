import Graph from '../../../data-structures/graph/Graph';
import GraphVertex from '../../../data-structures/graph/GraphVertex';
import GraphEdge from '../../../data-structures/graph/GraphEdge';
import breadthFirstSearch from '../breadth-first-search/breadthFirstSearch';
import depthFirstSearch from '../depth-first-search/depthFirstSearch';
import dijkstra from '../dijkstra/dijkstra';
import bellmanFord from '../bellman-ford/bellmanFord';
import topologicalSort from '../topological-sorting/topologicalSort';
import stronglyConnectedComponents from '../strongly-connected-components/stronglyConnectedComponents';
import detectDirectedCycle from '../detect-cycle/detectDirectedCycle';
import detectUndirectedCycle from '../detect-cycle/detectUndirectedCycle';
import prim from '../prim/prim';
import kruskal from '../kruskal/kruskal';
import articulationPoints from '../articulation-points/articulationPoints';
import graphBridges from '../bridges/graphBridges';
import eulerianPath from '../eulerian-path/eulerianPath';
import hamiltonianCycle from '../hamiltonian-cycle/hamiltonianCycle';
import bfTravellingSalesman from '../travelling-salesman/bfTravellingSalesman';

/*
 * Graph keeps its vertices in an object without a prototype, so a vertex can
 * be called "constructor", "toString" or "__proto__". The algorithms kept
 * their own bookkeeping (visited sets, distances, parents) in plain objects,
 * where those keys hit Object.prototype: the vertex read as already visited,
 * or could not be stored at all.
 *
 * Each algorithm runs twice on the same graph - once with plain keys and once
 * with keys named after Object.prototype members - and has to give the same
 * answer. Results are compared by vertex position, not by key.
 */
const PLAIN_KEYS = ['A', 'B', 'C', 'D'];
const PROTOTYPE_KEYS = ['constructor', 'toString', '__proto__', 'hasOwnProperty'];

function position(key) {
  const plain = PLAIN_KEYS.indexOf(key);
  return plain !== -1 ? plain : PROTOTYPE_KEYS.indexOf(key);
}

const vertexPosition = (vertex) => position(vertex.getKey());
const edgePositions = (edge) => [vertexPosition(edge.startVertex), vertexPosition(edge.endVertex)]
  .sort();
const byJson = (a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b));

/**
 * @param {boolean} isDirected
 * @param {number[][]} edges - [from, to, weight] by vertex position.
 * @param {function(Graph, GraphVertex[]): *} run - returns positions, not keys.
 */
function expectSameResultWithPrototypeKeys(isDirected, edges, run) {
  const results = [PLAIN_KEYS, PROTOTYPE_KEYS].map((keys) => {
    const vertices = keys.map((key) => new GraphVertex(key));
    const graph = new Graph(isDirected);
    vertices.forEach((vertex) => graph.addVertex(vertex));
    edges.forEach(([from, to, weight]) => {
      graph.addEdge(new GraphEdge(vertices[from], vertices[to], weight));
    });

    return run(graph, vertices);
  });

  expect(results[1]).toEqual(results[0]);

  return results[0];
}

// A -> B -> D, A -> C -> D.
const DIAMOND = [[0, 1, 4], [0, 2, 1], [2, 1, 2], [1, 3, 1], [2, 3, 7]];
// A - B - C - D.
const PATH = [[0, 1, 1], [1, 2, 2], [2, 3, 3]];

describe('graph algorithms with prototype-named vertex keys', () => {
  it('breadth-first and depth-first search visit every vertex', () => {
    ['bfs', 'dfs'].forEach((kind) => {
      const entered = expectSameResultWithPrototypeKeys(true, DIAMOND, (graph, vertices) => {
        const order = [];
        const traverse = kind === 'bfs' ? breadthFirstSearch : depthFirstSearch;
        traverse(graph, vertices[0], {
          enterVertex: ({ currentVertex }) => order.push(vertexPosition(currentVertex)),
        });
        return order;
      });

      expect(entered.slice().sort()).toEqual([0, 1, 2, 3]);
    });
  });

  it('dijkstra and bellman-ford find the same distances and paths', () => {
    [dijkstra, bellmanFord].forEach((shortestPaths) => {
      const result = expectSameResultWithPrototypeKeys(true, DIAMOND, (graph, vertices) => {
        const { distances, previousVertices } = shortestPaths(graph, vertices[0]);
        return vertices.map((vertex) => [
          distances[vertex.getKey()],
          previousVertices[vertex.getKey()] && vertexPosition(previousVertices[vertex.getKey()]),
        ]);
      });

      expect(result).toEqual([[0, null], [3, 2], [1, 0], [4, 1]]);
    });
  });

  it('topological sort orders every vertex after its predecessors', () => {
    const order = expectSameResultWithPrototypeKeys(true, DIAMOND, (graph) => {
      return topologicalSort(graph).map(vertexPosition);
    });

    expect(order).toEqual([0, 2, 1, 3]);
  });

  it('strongly connected components are all found', () => {
    // A <-> B -> C <-> D.
    const edges = [[0, 1], [1, 0], [1, 2], [2, 3], [3, 2]];
    const components = expectSameResultWithPrototypeKeys(true, edges, (graph) => {
      return stronglyConnectedComponents(graph)
        .map((component) => component.map(vertexPosition).sort())
        .sort(byJson);
    });

    expect(components).toEqual([[0, 1], [2, 3]]);
  });

  it('cycles are detected in directed and undirected graphs', () => {
    // A -> B -> C -> A, C -> D.
    const directedCycle = expectSameResultWithPrototypeKeys(
      true,
      [[0, 1], [1, 2], [2, 0], [2, 3]],
      (graph) => {
        const cycle = detectDirectedCycle(graph);
        return cycle && Object.keys(cycle).map(position).sort();
      },
    );

    expect(directedCycle).toEqual([0, 1, 2]);

    // A - B - C - A, C - D.
    const undirectedCycle = expectSameResultWithPrototypeKeys(
      false,
      [[0, 1], [1, 2], [2, 0], [2, 3]],
      (graph) => {
        const cycle = detectUndirectedCycle(graph);
        return cycle && Object.keys(cycle).map(position).sort();
      },
    );

    expect(undirectedCycle).toEqual([0, 1, 2]);
  });

  it('prim and kruskal span every vertex', () => {
    // A - B (1), B - C (2), A - C (3), C - D (1).
    const edges = [[0, 1, 1], [1, 2, 2], [0, 2, 3], [2, 3, 1]];

    [prim, kruskal].forEach((minimumSpanningTree) => {
      const tree = expectSameResultWithPrototypeKeys(false, edges, (graph) => {
        return minimumSpanningTree(graph).getAllEdges().map(edgePositions).sort(byJson);
      });

      expect(tree).toEqual([[0, 1], [1, 2], [2, 3]]);
    });
  });

  it('articulation points and bridges of a path are all found', () => {
    const points = expectSameResultWithPrototypeKeys(false, PATH, (graph) => {
      return Object.values(articulationPoints(graph)).map(vertexPosition).sort();
    });

    expect(points).toEqual([1, 2]);

    const bridges = expectSameResultWithPrototypeKeys(false, PATH, (graph) => {
      return Object.values(graphBridges(graph)).map(edgePositions).sort(byJson);
    });

    expect(bridges).toEqual([[0, 1], [1, 2], [2, 3]]);
  });

  it('eulerian path walks the whole path', () => {
    const path = expectSameResultWithPrototypeKeys(false, PATH, (graph) => {
      return eulerianPath(graph).map(vertexPosition);
    });

    expect(path).toEqual([0, 1, 2, 3]);

    // C - A - B - D: "__proto__" is now an end of the path, one of the two
    // odd-ranked vertices. In a plain object it was not stored, only one was
    // counted and there was no path.
    const edges = [[2, 0], [0, 1], [1, 3]];
    const fromProto = expectSameResultWithPrototypeKeys(false, edges, (graph) => {
      return eulerianPath(graph).map(vertexPosition);
    });

    expect(fromProto).toEqual([2, 0, 1, 3]);
  });

  it('hamiltonian cycles and the travelling salesman tour cover every vertex', () => {
    // Every vertex linked to every other one.
    const complete = [[0, 1, 1], [1, 2, 1], [2, 3, 1], [3, 0, 1], [0, 2, 5], [1, 3, 5]];

    const cycles = expectSameResultWithPrototypeKeys(false, complete, (graph) => {
      return hamiltonianCycle(graph).map((cycle) => cycle.map(vertexPosition));
    });

    expect(cycles.length).toBeGreaterThan(0);

    const tour = expectSameResultWithPrototypeKeys(false, complete, (graph) => {
      return bfTravellingSalesman(graph).map(vertexPosition);
    });

    expect(tour.slice().sort()).toEqual([0, 1, 2, 3]);
  });
});
