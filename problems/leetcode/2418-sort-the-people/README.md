# Sort the People

- Platform: leetcode
- Difficulty: Easy
- Problem: https://leetcode.com/problems/sort-the-people/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Pair each name with its corresponding height, sort the pairs in descending order based on the height, and then extract the sorted names.

## Complexity
- Time: O(n log n)
- Space: O(n)

## Edge cases
- Minimum length of 1
- Heights in already descending order
- Heights in ascending order

## Test cases
- names = [\"Mary\",\"John\",\"Emma\"], heights = [180,165,170]
- names = [\"Alice\",\"Bob\",\"Bob\"], heights = [155,185,150]