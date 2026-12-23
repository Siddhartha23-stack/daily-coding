# Number of Substrings With Only 1s

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/number-of-substrings-with-only-1s/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
We can iterate through the binary string and count the consecutive '1's. When we encounter a '1', we increment the current streak of consecutive '1's and add this streak count to our total sum. If we encounter a '0', we reset the streak to 0. Since the result can be large, we take modulo 10^9 + 7 at each addition.

## Complexity
- Time: O(N)
- Space: O(1)

## Edge cases
- String with only '0's
- String with only '1's
- Single character '1'
- Single character '0'

## Test cases
- "0110111"
- "101"
- "111111"
- "000"