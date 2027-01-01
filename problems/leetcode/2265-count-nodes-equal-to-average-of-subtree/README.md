# Count Nodes Equal to Average of Subtree

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/count-nodes-equal-to-average-of-subtree/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
We can solve this problem using a recursive Depth-First Search (DFS) post-order traversal. For each node, we need to compute the sum of values in its subtree and the number of nodes in its subtree. We can return a tuple of `(sum_val, count)` from each recursive call. As we visit each node, we check if the node's value is equal to `sum_val // count`. If it is, we increment our counter. Finally, we return the total count.

## Complexity
- Time: O(N)
- Space: O(H)

## Edge cases
- Single node tree
- Skewed binary tree (left or right only)
- Tree with all zero values

## Test cases
- [4,8,5,0,1,null,6]
- [1]