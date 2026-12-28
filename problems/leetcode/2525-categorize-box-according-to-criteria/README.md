# Categorize Box According to Criteria

- Platform: leetcode
- Difficulty: Easy
- Problem: https://leetcode.com/problems/categorize-box-according-to-criteria/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Check the conditions for 'Bulky' and 'Heavy' separately. A box is 'Bulky' if any dimension >= 10^4 or volume >= 10^9. A box is 'Heavy' if mass >= 100. Then return 'Both', 'Neither', 'Bulky', or 'Heavy' based on the boolean flags.

## Complexity
- Time: O(1)
- Space: O(1)

## Edge cases
- Dimensions exactly 10^4
- Volume exactly 10^9
- Mass exactly 100
- Minimum possible values (1 for all)
- Maximum possible values

## Test cases
- length = 1000, width = 35, height = 700, mass = 300
- length = 200, width = 50, height = 800, mass = 50
- length = 10000, width = 1, height = 1, mass = 10
- length = 100, width = 100, height = 100, mass = 100