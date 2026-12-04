# First Matching Character From Both Ends

- Platform: LeetCode
- Difficulty: Easy
- Problem: https://leetcode.com/problems/first-matching-character-from-both-ends/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Iterate through the string from index 0 to n-1. For each index i, check if s[i] == s[n - i - 1]. If it does, return the current index i immediately as we are looking for the smallest index. If the loop finishes without finding any such index, return -1.

## Complexity
- Time: O(n)
- Space: O(1)

## Edge cases
- String of length 1
- String with all identical characters
- String with no matching characters except at the middle for odd length
- String with no matches at all

## Test cases
- abcacbd
- abc
- abcdab
- a
- aaaa
- abacaba