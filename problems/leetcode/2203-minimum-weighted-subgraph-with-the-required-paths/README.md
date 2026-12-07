# Minimum Weighted Subgraph With the Required Paths

- Platform: leetcode
- Difficulty: Hard
- Problem: https://leetcode.com/problems/minimum-weighted-subgraph-with-the-required-paths/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To find the minimum weight subgraph such that both src1 and src2 can reach dest, we can observe the structure of the optimal subgraph. The subgraph will consist of a path from src1 to some intermediate node x, a path from src2 to x, and a path from x to dest. Alternatively, since it's a directed graph, we can reverse the graph and find the shortest paths from dest to all nodes. Thus, the problem reduces to finding a node x such that the sum of the shortest path from src1 to x, from src2 to x, and from x to dest is minimized. We can run Dijkstra's algorithm three times: once from src1 on the original graph, once from src2 on the original graph, and once from dest on the reversed graph.

## Complexity
- Time: O((V + E) log V) where V is the number of nodes and E is the number of edges, due to running Dijkstra's algorithm three times.
- Space: O(V + E) to store the graph and priority queues.

## Edge cases
- No path from src1 to dest
- No path from src2 to dest
- src1 and src2 share the meeting node immediately
- Disconnected components

## Test cases
- 6, [[0,2,2],[0,5,6],[1,0,3],[1,4,5],[2,1,1],[2,3,3],[2,3,4],[3,4,2],[4,5,1]], 0, 1, 5
- 3, [[0,1,1],[2,1,1]], 0, 1, 2