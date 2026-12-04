# Find Smallest Letter Greater Than Target

- Platform: LeetCode
- Difficulty: Easy
- Problem: https://leetcode.com/problems/find-smallest-letter-greater-than-target/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Since the array 'letters' is sorted in non-decreasing order, we can use binary search to find the smallest character strictly greater than the target. If no such character exists (i.e., target is greater than or equal to the largest character in the array), we return the first character of the array due to the wrap-around requirement.

## Complexity
- Time: O(log N)
- Space: O(1)

## Edge cases
- Target is smaller than the first element
- Target is greater than or equal to the last element
- All elements are the same except one

## Test cases
- letters = ["c", "f", "j"], target = "a"
- letters = ["c", "f", "j"], target = "c"
- letters = ["x", "x", "y", "y"], target = "z"