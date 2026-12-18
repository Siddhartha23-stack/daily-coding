# Earliest Possible Day of Full Bloom

- Platform: leetcode
- Difficulty: Hard
- Problem: https://leetcode.com/problems/earliest-possible-day-of-full-bloom/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To minimize the bloom day for all flowers, we should use a greedy strategy. Seeds with longer grow times should be planted first because they take the longest time to bloom after being planted. We pair each seed's plantTime and growTime, sort the seeds in descending order of their growTimes, and then iterate through the sorted seeds to calculate the cumulative plant time and the maximum completion time (bloom day).

## Complexity
- Time: O(n log n) due to sorting the seeds based on growTime.
- Space: O(n) to store the combined plant and grow times.

## Edge cases
- n = 1
- All seeds have identical plant times and grow times
- Extremely large plant or grow times

## Test cases
- plantTime = [1,4,3], growTime = [2,3,1]
- plantTime = [1,2,3,2], growTime = [2,1,2,1]
- plantTime = [1], growTime = [1]