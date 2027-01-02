# Contains Duplicate II

- Platform: leetcode
- Difficulty: Easy
- Problem: https://leetcode.com/problems/contains-duplicate-ii/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
We can use a hash map to keep track of the most recent index of each element we encounter as we iterate through the array. If we find an element that is already in the hash map, we check if the difference between the current index and the stored index is less than or equal to k. If it is, we return true. Otherwise, we update the element's index in the hash map. If we finish the loop without finding any such pair, we return false.

## Complexity
- Time: O(N)
- Space: O(N)

## Edge cases
- k = 0
- Array with all unique elements
- Array with all identical elements
- k larger than array length

## Test cases
- nums = [1,2,3,1], k = 3
- nums = [1,0,1,1], k = 1
- nums = [1,2,3,1,2,3], k = 2