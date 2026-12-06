import GraphVertex from '../../../../data-structures/graph/GraphVertex';
import GraphEdge from '../../../../data-structures/graph/GraphEdge';
import Graph from '../../../../data-structures/graph/Graph';
import eulerianPath from '../eulerianPath';

describe('eulerianPath', () => {
  it('should throw an error when graph is not Eulerian', () => {
    function findEulerianPathInNotEulerianGraph() {
      const vertexA = new GraphVertex('A');
      const vertexB = new GraphVertex('B');
      const vertexC = new GraphVertex('C');
      const vertexD = new GraphVertex('D');
      const vertexE = new GraphVertex('E');

      const edgeAB = new GraphEdge(vertexA, vertexB);
      const edgeAC = new GraphEdge(vertexA, vertexC);
      const edgeBC = new GraphEdge(vertexB, vertexC);
      const edgeBD = new GraphEdge(vertexB, vertexD);
      const edgeCE = new GraphEdge(vertexC, vertexE);

      const graph = new Graph();

      graph
        .addEdge(edgeAB)
        .addEdge(edgeAC)
        .addEdge(edgeBC)
        .addEdge(edgeBD)
        .addEdge(edgeCE);

      eulerianPath(graph);
    }

    expect(findEulerianPathInNotEulerianGraph).toThrow();
  });

  it('should find Eulerian Circuit in graph', () => {
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');
    const vertexE = new GraphVertex('E');
    const vertexF = new GraphVertex('F');
    const vertexG = new GraphVertex('G');

    const edgeAB = new GraphEdge(vertexA, vertexB);
    const edgeAE = new GraphEdge(vertexA, vertexE);
    const edgeAF = new GraphEdge(vertexA, vertexF);
    const edgeAG = new GraphEdge(vertexA, vertexG);
    const edgeGF = new GraphEdge(vertexG, vertexF);
    const edgeBE = new GraphEdge(vertexB, vertexE);
    const edgeEB = new GraphEdge(vertexE, vertexB);
    const edgeBC = new GraphEdge(vertexB, vertexC);
    const edgeED = new GraphEdge(vertexE, vertexD);
    const edgeCD = new GraphEdge(vertexC, vertexD);

    const graph = new Graph();

    graph
      .addEdge(edgeAB)
      .addEdge(edgeAE)
      .addEdge(edgeAF)
      .addEdge(edgeAG)
      .addEdge(edgeGF)
      .addEdge(edgeBE)
      .addEdge(edgeEB)
      .addEdge(edgeBC)
      .addEdge(edgeED)
      .addEdge(edgeCD);

    const graphEdgesCount = graph.getAllEdges().length;

    const eulerianPathSet = eulerianPath(graph);

    expect(eulerianPathSet.length).toBe(graphEdgesCount + 1);

    expect(eulerianPathSet[0].getKey()).toBe(vertexA.getKey());
    expect(eulerianPathSet[1].getKey()).toBe(vertexB.getKey());
    expect(eulerianPathSet[2].getKey()).toBe(vertexE.getKey());
    expect(eulerianPathSet[3].getKey()).toBe(vertexB.getKey());
    expect(eulerianPathSet[4].getKey()).toBe(vertexC.getKey());
    expect(eulerianPathSet[5].getKey()).toBe(vertexD.getKey());
    expect(eulerianPathSet[6].getKey()).toBe(vertexE.getKey());
    expect(eulerianPathSet[7].getKey()).toBe(vertexA.getKey());
    expect(eulerianPathSet[8].getKey()).toBe(vertexF.getKey());
    expect(eulerianPathSet[9].getKey()).toBe(vertexG.getKey());
    expect(eulerianPathSet[10].getKey()).toBe(vertexA.getKey());
  });

  it('should find Eulerian Path in graph', () => {
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');
    const vertexE = new GraphVertex('E');
    const vertexF = new GraphVertex('F');
    const vertexG = new GraphVertex('G');
    const vertexH = new GraphVertex('H');

    const edgeAB = new GraphEdge(vertexA, vertexB);
    const edgeAC = new GraphEdge(vertexA, vertexC);
    const edgeBD = new GraphEdge(vertexB, vertexD);
    const edgeDC = new GraphEdge(vertexD, vertexC);
    const edgeCE = new GraphEdge(vertexC, vertexE);
    const edgeEF = new GraphEdge(vertexE, vertexF);
    const edgeFH = new GraphEdge(vertexF, vertexH);
    const edgeFG = new GraphEdge(vertexF, vertexG);
    const edgeHG = new GraphEdge(vertexH, vertexG);

    const graph = new Graph();

    graph
      .addEdge(edgeAB)
      .addEdge(edgeAC)
      .addEdge(edgeBD)
      .addEdge(edgeDC)
      .addEdge(edgeCE)
      .addEdge(edgeEF)
      .addEdge(edgeFH)
      .addEdge(edgeFG)
      .addEdge(edgeHG);

    const graphEdgesCount = graph.getAllEdges().length;

    const eulerianPathSet = eulerianPath(graph);

    expect(eulerianPathSet.length).toBe(graphEdgesCount + 1);

    expect(eulerianPathSet[0].getKey()).toBe(vertexC.getKey());
    expect(eulerianPathSet[1].getKey()).toBe(vertexA.getKey());
    expect(eulerianPathSet[2].getKey()).toBe(vertexB.getKey());
    expect(eulerianPathSet[3].getKey()).toBe(vertexD.getKey());
    expect(eulerianPathSet[4].getKey()).toBe(vertexC.getKey());
    expect(eulerianPathSet[5].getKey()).toBe(vertexE.getKey());
    expect(eulerianPathSet[6].getKey()).toBe(vertexF.getKey());
    expect(eulerianPathSet[7].getKey()).toBe(vertexH.getKey());
    expect(eulerianPathSet[8].getKey()).toBe(vertexG.getKey());
    expect(eulerianPathSet[9].getKey()).toBe(vertexF.getKey());
  });

  it('should not take a bridge once the first vertex has no edges left', () => {
    // X - V, V - B (the bridge), the cycles V - C - D and B - E - F. After
    // X - V the first vertex, X, had no edges left, and bridges were only
    // looked for from it: none were found, V took V - B first, and the walk
    // ended at B with V - C - D still to go, failing on an undefined edge.
    const vertexX = new GraphVertex('X');
    const vertexV = new GraphVertex('V');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');
    const vertexE = new GraphVertex('E');
    const vertexF = new GraphVertex('F');

    const graph = new Graph();

    graph
      .addEdge(new GraphEdge(vertexX, vertexV))
      .addEdge(new GraphEdge(vertexV, vertexB))
      .addEdge(new GraphEdge(vertexV, vertexC))
      .addEdge(new GraphEdge(vertexC, vertexD))
      .addEdge(new GraphEdge(vertexD, vertexV))
      .addEdge(new GraphEdge(vertexB, vertexE))
      .addEdge(new GraphEdge(vertexE, vertexF))
      .addEdge(new GraphEdge(vertexF, vertexB));

    const path = eulerianPath(graph).map((vertex) => vertex.getKey()).join('');

    expect(path).toBe('XVCDVBEFB');
  });

  it('should give the graph its edges back, in their order', () => {
    // The walk deletes each edge it takes; the graph used to end up empty.
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');

    const graph = new Graph();

    graph
      .addEdge(new GraphEdge(vertexA, vertexB))
      .addEdge(new GraphEdge(vertexB, vertexC))
      .addEdge(new GraphEdge(vertexC, vertexA));

    const path = eulerianPath(graph).map((vertex) => vertex.getKey()).join('');

    expect(path).toBe('ABCA');
    expect(graph.getAllEdges().map((edge) => edge.getKey())).toEqual(['A_B', 'B_C', 'C_A']);
    expect(vertexA.getNeighbors()).toEqual([vertexB, vertexC]);
    expect(vertexB.getNeighbors()).toEqual([vertexA, vertexC]);
    expect(vertexC.getNeighbors()).toEqual([vertexB, vertexA]);
  });

  it('should throw when the edges are not all connected, and keep them', () => {
    // Two separate triangles: every degree is even, but no single walk covers
    // both. It used to fail with a TypeError on an undefined edge.
    const [vertexA, vertexB, vertexC, vertexD, vertexE, vertexF] = 'ABCDEF'
      .split('')
      .map((key) => new GraphVertex(key));

    const graph = new Graph();

    graph
      .addEdge(new GraphEdge(vertexA, vertexB))
      .addEdge(new GraphEdge(vertexB, vertexC))
      .addEdge(new GraphEdge(vertexC, vertexA))
      .addEdge(new GraphEdge(vertexD, vertexE))
      .addEdge(new GraphEdge(vertexE, vertexF))
      .addEdge(new GraphEdge(vertexF, vertexD));

    expect(() => eulerianPath(graph)).toThrow('Eulerian path must have all edges connected');
    expect(graph.getAllEdges().map((edge) => edge.getKey())).toEqual([
      'A_B', 'B_C', 'C_A', 'D_E', 'E_F', 'F_D',
    ]);
  });

  it('should not start the circuit from a vertex with no edges', () => {
    // An isolated vertex has degree 0, so it is even, and when it came first the
    // walk started there: the edges were reported as not connected.
    const [vertexZ, vertexA, vertexB, vertexC] = 'ZABC'
      .split('')
      .map((key) => new GraphVertex(key));

    const graph = new Graph();

    graph
      .addVertex(vertexZ)
      .addEdge(new GraphEdge(vertexA, vertexB))
      .addEdge(new GraphEdge(vertexB, vertexC))
      .addEdge(new GraphEdge(vertexC, vertexA));

    const path = eulerianPath(graph).map((vertex) => vertex.getKey()).join('');

    expect(path).toBe('ABCA');
  });
});
