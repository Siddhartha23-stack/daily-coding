# Maximize the Number of Target Nodes After Connecting Trees II

- Platform: leetcode
- Difficulty: Hard
- Problem: https://leetcode.com/problems/maximize-the-number-of-target-nodes-after-connecting-trees-ii/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To solve this problem, we need to find the maximum number of target nodes for each node in the first tree after optimally connecting one node from the first tree to one node in the second tree. A node v is a target to u if the distance between them is even. This means trees are bipartite, and we can color the nodes into two sets (even distance from root and odd distance from root). For each tree, we can compute the size of the even set and the odd set. If we connect node u from tree 1 to node v from tree 2, the parity of the distance between u and any node x in tree 1 remains unchanged, and the parity of the distance between u and any node y in tree 2 depends on the parity of the distance between v and y in tree 2 and the parity of the distance from u to v (which is 1 edge, thus flipping parities). Specifically, we should connect to a node in the second tree that maximizes the number of nodes of the same parity. Thus, for the second tree, we find max(even_count, odd_count). For each node in the first tree, its answer will be (its component count in tree 1 based on its parity) + max(even_count_2, odd_count_2).

## Complexity
- Time: O(N + M)
- Space: O(N + M)

## Edge cases
- Smallest trees with 2 nodes
- Linear trees (chains)
- Star graphs

## Test cases
- edges1 = [[0,1],[0,2],[2,3],[2,4]], edges2 = [[0,1],[0,2],[0,3],[2,7],[1,4],[4,5],[4,6]]
- edges1 = [[0,1],[0,2],[0,3],[0,4]], edges2 = [[0,1],[1,2],[2,3]]