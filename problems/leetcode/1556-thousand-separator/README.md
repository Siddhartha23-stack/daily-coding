# Thousand Separator

- Platform: leetcode
- Difficulty: Easy
- Problem: https://leetcode.com/problems/thousand-separator/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Convert the integer to a string, reverse it, group the characters in chunks of 3, join them with dots, and reverse the result back.

## Complexity
- Time: O(log10(n))
- Space: O(log10(n))

## Edge cases
- n = 0
- n = 999
- n = 1000
- n = 2147483647

## Test cases
- 987
- 1234
- 0
- 123456789