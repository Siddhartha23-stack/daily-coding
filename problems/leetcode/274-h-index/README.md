# H-Index

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/h-index/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To find the h-index, we can sort the citations array in descending order. Then, we iterate through the sorted array where the index i represents having at least i + 1 papers with at least citations[i] citations. The h-index is the largest i + 1 such that citations[i] >= i + 1.

## Complexity
- Time: O(n log n) due to sorting, where n is the number of papers.
- Space: O(1) or O(n) depending on the sorting algorithm implementation in Python.

## Edge cases
- All citations are 0
- Single paper with 0 citations
- Single paper with many citations
- All papers have the same number of citations

## Test cases
- [3, 0, 6, 1, 5]
- [1, 3, 1]
- [0]
- [100]
- [5, 5, 5, 5, 5]