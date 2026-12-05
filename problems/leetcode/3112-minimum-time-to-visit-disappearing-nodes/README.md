# Minimum Time to Visit Disappearing Nodes

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/minimum-time-to-visit-disappearing-nodes/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Use Dijkstra's algorithm with a min-priority queue to find the shortest path from node 0 to all other nodes. During the traversal, only consider moving to a neighbor if the arrival time is strictly less than the disappearance time of that neighbor.

## Complexity
- Time: O(E log V + V log V)
- Space: O(V + E)

## Edge cases
- Graph is disconnected
- Node disappears before any edge can be traversed
- Multiple edges between the same nodes
- Single node graph

## Test cases
- n = 3, edges = [[0,1,2],[1,2,1],[0,2,4]], disappear = [1,1,5]
- n = 3, edges = [[0,1,2],[1,2,1],[0,2,4]], disappear = [1,3,5]
- n = 2, edges = [[0,1,1]], disappear = [1,1]