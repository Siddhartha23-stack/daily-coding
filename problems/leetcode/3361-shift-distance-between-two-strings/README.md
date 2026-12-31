# Shift Distance Between Two Strings

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/shift-distance-between-two-strings/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
We need to transform string s to string t with the minimum cost. For each character s[i] to t[i], we can either shift forward (using nextCost) or backward (using previousCost). Since we can wrap around ('a' to 'z' and vice versa), we can go from character u to v either directly forward, directly backward, or via all intermediate characters in a cyclic manner. We can precompute prefix sums for both forward and backward costs over a duplicated alphabet (size 52) to efficiently query the minimum cost to go from any character u to any character v in either direction (forward or backward wrapping). Then we sum this minimum cost for all positions.

## Complexity
- Time: O(N + |S|), where N = 26 and |S| is the length of the string.
- Space: O(N) to store the prefix sums.

## Edge cases
- s and t are already identical
- s and t are single characters
- costs are all zeros

## Test cases
- s = "abab", t = "baba", nextCost = [100,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0], previousCost = [1,100,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]
- s = "leet", t = "code", nextCost = [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1], previousCost = [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]