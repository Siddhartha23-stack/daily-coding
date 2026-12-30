# Minimum Window Substring

- Platform: leetcode
- Difficulty: Hard
- Problem: https://leetcode.com/problems/minimum-window-substring/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
We can use the sliding window technique with two pointers, left and right. We maintain a frequency map of characters in t and a count of how many unique characters from t are currently satisfied in the window. As we expand the right pointer, we update the window counts. When all characters are satisfied, we try to contract the window from the left to find the minimum length. We keep track of the minimum window length and its start index.

## Complexity
- Time: O(m + n) where m and n are lengths of s and t
- Space: O(m + n) for the hash maps

## Edge cases
- t is longer than s
- s and t have no characters in common
- s equals t
- t contains duplicate characters

## Test cases
- s = "ADOBECODEBANC", t = "ABC"
- s = "a", t = "a"
- s = "a", t = "aa"