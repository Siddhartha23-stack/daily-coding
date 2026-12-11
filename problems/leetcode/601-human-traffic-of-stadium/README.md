# Human Traffic of Stadium

- Platform: leetcode
- Difficulty: Hard
- Problem: https://leetcode.com/problems/human-traffic-of-stadium/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
This is a SQL problem. We can solve it by filtering rows where people >= 100, then grouping consecutive sequences by subtracting the row number from the id. Finally, we filter groups with a count >= 3.

## Complexity
- Time: O(N log N) due to sorting
- Space: O(N)

## Edge cases
- Fewer than 3 rows total
- No rows with >= 100 people
- All rows with >= 100 people

## Test cases
- stadium = pd.DataFrame({'id': [1, 2, 3, 4, 5, 6, 7, 8], 'visit_date': ['2017-01-01', '2017-01-02', '2017-01-03', '2017-01-04', '2017-01-05', '2017-01-06', '2017-01-07', '2017-01-09'], 'people': [10, 109, 150, 99, 145, 1455, 199, 188]})