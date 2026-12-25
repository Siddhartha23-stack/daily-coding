# Count Pairs of Connectable Servers in a Weighted Tree Network

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/count-pairs-of-connectable-servers-in-a-weighted-tree-network/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
For each node c, we can treat it as the root of the tree and examine its connected components formed by its neighbors. For each neighbor, we perform a DFS to count how many nodes in that subtree have a total distance from c that is divisible by signalSpeed. Let these counts for the subtrees be $cnt_1, cnt_2, \dots, cnt_k$. The number of valid pairs passing through c from different subtrees is given by the sum of products of counts from distinct subtrees, which can be efficiently calculated by maintaining a running sum of previous counts.

## Complexity
- Time: O(n^2) in the worst case (e.g., star graph), where n is the number of servers, because we might visit each node multiple times from each neighbor.
- Space: O(n) for the adjacency list and recursion stack.

## Edge cases
- n = 2
- signalSpeed greater than any path weight
- All weights divisible by signalSpeed

## Test cases
- edges = [[0,1,1],[1,2,5],[2,3,13],[3,4,9],[4,5,2]], signalSpeed = 1
- edges = [[0,6,3],[6,5,3],[0,3,1],[3,2,7],[3,1,6],[3,4,2]], signalSpeed = 3