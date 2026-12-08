# Reshape Data: Pivot

- Platform: leetcode
- Difficulty: Easy
- Problem: https://leetcode.com/problems/reshape-data-pivot/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Use the pandas pivot method to reshape the DataFrame, setting 'month' as the index, 'city' as the columns, and 'temperature' as the values.

## Complexity
- Time: O(N) where N is the number of rows in the DataFrame
- Space: O(N) to store the pivoted DataFrame

## Edge cases
- Missing months for certain cities
- Single city and single month

## Test cases
- DataFrame with Jacksonville and ElPaso across multiple months