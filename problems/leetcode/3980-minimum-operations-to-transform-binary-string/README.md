# Minimum Operations to Transform Binary String

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/minimum-operations-to-transform-binary-string/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To find the minimum operations to transform s1 into s2, we can analyze the allowed operations: 1) change '0' to '1' at any index, 2) change two adjacent '1's to '0's. Notice that operation 1 increases the count of '1's, while operation 2 decreases it by 2. However, we can also view this through the parity of the number of '1's or track the mismatches. Specifically, we can iterate through the string and greedily resolve mismatches. A more systematic way for this type of problem with prefix operations is to process from right to left or left to right, maintaining the parity of operations. Actually, notice that operation 2 affects adjacent pairs. Let's track the required state transitions. Since we can change '0' to '1' freely and '11' to '00' freely, we can compute the prefix parities. A standard approach is to iterate from right to left, keeping track of whether we need to invert the current bit due to previous operations.

## Complexity
- Time: O(n)
- Space: O(1)

## Edge cases
- Strings already equal
- Impossible transformations
- Strings of length 1

## Test cases
- s1 = "11", s2 = "00"
- s1 = "01", s2 = "10"
- s1 = "1", s2 = "0"