import GraphVertex from '../../../../data-structures/graph/GraphVertex';
import GraphEdge from '../../../../data-structures/graph/GraphEdge';
import Graph from '../../../../data-structures/graph/Graph';
import detectUndirectedCycle from '../detectUndirectedCycle';

describe('detectUndirectedCycle', () => {
  it('should detect undirected cycle', () => {
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');
    const vertexE = new GraphVertex('E');
    const vertexF = new GraphVertex('F');

    const edgeAF = new GraphEdge(vertexA, vertexF);
    const edgeAB = new GraphEdge(vertexA, vertexB);
    const edgeBE = new GraphEdge(vertexB, vertexE);
    const edgeBC = new GraphEdge(vertexB, vertexC);
    const edgeCD = new GraphEdge(vertexC, vertexD);
    const edgeDE = new GraphEdge(vertexD, vertexE);

    const graph = new Graph();
    graph
      .addEdge(edgeAF)
      .addEdge(edgeAB)
      .addEdge(edgeBE)
      .addEdge(edgeBC)
      .addEdge(edgeCD);

    expect(detectUndirectedCycle(graph)).toBeNull();

    graph.addEdge(edgeDE);

    expect(detectUndirectedCycle(graph)).toEqual({
      B: vertexC,
      C: vertexD,
      D: vertexE,
      E: vertexB,
    });
  });

  it('should detect a cycle outside the component of the first vertex', () => {
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');
    const vertexE = new GraphVertex('E');

    // A - B on its own, and the cycle C - D - E - C apart from it.
    const graph = new Graph();
    graph
      .addEdge(new GraphEdge(vertexA, vertexB))
      .addEdge(new GraphEdge(vertexC, vertexD))
      .addEdge(new GraphEdge(vertexD, vertexE))
      .addEdge(new GraphEdge(vertexE, vertexC));

    expect(detectUndirectedCycle(graph)).toEqual({
      C: vertexE,
      D: vertexC,
      E: vertexD,
    });
  });

  it('should find no cycle in an empty graph or in a forest', () => {
    expect(detectUndirectedCycle(new Graph())).toBeNull();

    const graph = new Graph();
    graph
      .addEdge(new GraphEdge(new GraphVertex('A'), new GraphVertex('B')))
      .addEdge(new GraphEdge(new GraphVertex('C'), new GraphVertex('D')));

    expect(detectUndirectedCycle(graph)).toBeNull();
  });

  it('should detect the cycle of two edges between the same two vertices', () => {
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');

    // A - B on its own, then C - D twice (C_D and D_C). It used to throw a
    // TypeError; in the first component too.
    const graph = new Graph();
    graph
      .addEdge(new GraphEdge(vertexA, vertexB))
      .addEdge(new GraphEdge(vertexB, vertexC))
      .addEdge(new GraphEdge(vertexC, vertexD))
      .addEdge(new GraphEdge(vertexD, vertexC));

    expect(detectUndirectedCycle(graph)).toEqual({
      C: vertexD,
      D: vertexC,
    });
  });
});
