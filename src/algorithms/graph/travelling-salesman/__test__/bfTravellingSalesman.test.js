import GraphVertex from '../../../../data-structures/graph/GraphVertex';
import GraphEdge from '../../../../data-structures/graph/GraphEdge';
import Graph from '../../../../data-structures/graph/Graph';
import bfTravellingSalesman from '../bfTravellingSalesman';

describe('bfTravellingSalesman', () => {
  it('should solve problem for simple graph', () => {
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');

    const edgeAB = new GraphEdge(vertexA, vertexB, 1);
    const edgeBD = new GraphEdge(vertexB, vertexD, 1);
    const edgeDC = new GraphEdge(vertexD, vertexC, 1);
    const edgeCA = new GraphEdge(vertexC, vertexA, 1);

    const edgeBA = new GraphEdge(vertexB, vertexA, 5);
    const edgeDB = new GraphEdge(vertexD, vertexB, 8);
    const edgeCD = new GraphEdge(vertexC, vertexD, 7);
    const edgeAC = new GraphEdge(vertexA, vertexC, 4);
    const edgeAD = new GraphEdge(vertexA, vertexD, 2);
    const edgeDA = new GraphEdge(vertexD, vertexA, 3);
    const edgeBC = new GraphEdge(vertexB, vertexC, 3);
    const edgeCB = new GraphEdge(vertexC, vertexB, 9);

    const graph = new Graph(true);
    graph
      .addEdge(edgeAB)
      .addEdge(edgeBD)
      .addEdge(edgeDC)
      .addEdge(edgeCA)
      .addEdge(edgeBA)
      .addEdge(edgeDB)
      .addEdge(edgeCD)
      .addEdge(edgeAC)
      .addEdge(edgeAD)
      .addEdge(edgeDA)
      .addEdge(edgeBC)
      .addEdge(edgeCB);

    const salesmanPath = bfTravellingSalesman(graph);

    expect(salesmanPath.length).toBe(4);

    expect(salesmanPath[0].getKey()).toEqual(vertexA.getKey());
    expect(salesmanPath[1].getKey()).toEqual(vertexB.getKey());
    expect(salesmanPath[2].getKey()).toEqual(vertexD.getKey());
    expect(salesmanPath[3].getKey()).toEqual(vertexC.getKey());
  });

  it('should only return tours that visit every vertex', () => {
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');

    // A -> B -> A is a cheap way back to A, but it leaves C and D out. The only
    // tour is A -> C -> D -> B -> A.
    const graph = new Graph(true);
    graph
      .addEdge(new GraphEdge(vertexA, vertexB, 1))
      .addEdge(new GraphEdge(vertexB, vertexA, 1))
      .addEdge(new GraphEdge(vertexA, vertexC, 5))
      .addEdge(new GraphEdge(vertexC, vertexD, 5))
      .addEdge(new GraphEdge(vertexD, vertexB, 5));

    const salesmanPath = bfTravellingSalesman(graph);

    // It used to be A, B.
    expect(salesmanPath.map((vertex) => vertex.getKey())).toEqual(['A', 'C', 'D', 'B']);
  });

  it('should count the edge back to the start in the tour weight', () => {
    const vertexA = new GraphVertex('A');
    const vertexB = new GraphVertex('B');
    const vertexC = new GraphVertex('C');
    const vertexD = new GraphVertex('D');

    // Two tours: A -> B -> C -> D -> A weighs 1 + 1 + 1 + 100 = 103, and
    // A -> D -> C -> B -> A weighs 5 + 5 + 5 + 1 = 16. Leaving out the way back
    // the first one looked like 3 against 15.
    const graph = new Graph(true);
    graph
      .addEdge(new GraphEdge(vertexA, vertexB, 1))
      .addEdge(new GraphEdge(vertexB, vertexC, 1))
      .addEdge(new GraphEdge(vertexC, vertexD, 1))
      .addEdge(new GraphEdge(vertexD, vertexA, 100))
      .addEdge(new GraphEdge(vertexA, vertexD, 5))
      .addEdge(new GraphEdge(vertexD, vertexC, 5))
      .addEdge(new GraphEdge(vertexC, vertexB, 5))
      .addEdge(new GraphEdge(vertexB, vertexA, 1));

    const salesmanPath = bfTravellingSalesman(graph);

    // It used to be A, B, C, D.
    expect(salesmanPath.map((vertex) => vertex.getKey())).toEqual(['A', 'D', 'C', 'B']);
  });
});
