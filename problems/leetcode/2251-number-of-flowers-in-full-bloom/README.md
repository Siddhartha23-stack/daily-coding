# Number of Flowers in Full Bloom

- Platform: leetcode
- Difficulty: Hard
- Problem: https://leetcode.com/problems/number-of-flowers-in-full-bloom/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To find the number of flowers in full bloom for each person, we can separate the start times and end times of the flowers and sort them. For each person's arrival time, we can use binary search (bisect) to find how many flowers have started blooming before or at that time, and how many flowers have finished blooming before that time. The difference gives the number of flowers in full bloom.

## Complexity
- Time: O((N + M) log N) where N is the number of flowers and M is the number of people
- Space: O(N) to store the sorted start and end arrays

## Edge cases
- Person arrives before any flower blooms
- Person arrives after all flowers have died
- Flowers bloom and die on the exact same day
- Multiple flowers with identical start and end times

## Test cases
- flowers = [[1,6],[3,7],[9,12],[4,13]], people = [2,3,7,11]
- flowers = [[1,10],[3,3]], people = [3,3,2]