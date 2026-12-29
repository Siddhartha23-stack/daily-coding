# Delete Operation for Two Strings

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/delete-operation-for-two-strings/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To find the minimum number of steps to make two strings identical by only deleting characters, we can find the length of the Longest Common Subsequence (LCS) of the two strings. Let the length of word1 be m and word2 be n, and the length of their LCS be lcs_len. The minimum deletions required would be (m - lcs_len) + (n - lcs_len). We can use dynamic programming to find the LCS length.

## Complexity
- Time: O(m * n)
- Space: O(m * n)

## Edge cases
- Strings are already identical
- No characters in common
- One string is empty (though constraints say length >= 1)
- One string is a substring of the other

## Test cases
- word1 = "sea", word2 = "eat"
- word1 = "leetcode", word2 = "etco"
- word1 = "a", word2 = "a"
- word1 = "abc", word2 = "def"