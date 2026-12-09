# Longest Happy Prefix

- Platform: leetcode
- Difficulty: Hard
- Problem: https://leetcode.com/problems/longest-happy-prefix/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Use the KMP algorithm's LPS (Longest Prefix Suffix) array. The value of the last element in the LPS array will give the length of the longest happy prefix.

## Complexity
- Time: O(n)
- Space: O(n)

## Edge cases
- Single character string
- String with all identical characters
- String with no proper happy prefix

## Test cases
- s = "level"
- s = "ababab"
- s = "leetcodeleet"
- s = "a"