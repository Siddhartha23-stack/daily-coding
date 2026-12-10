# Design Exam Scores Tracker

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/design-exam-scores-tracker/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To design the ExamTracker class efficiently, we can store the timestamps and compute the prefix sums of the scores. Since record() is called with strictly increasing times, the timestamps list will be naturally sorted. For totalScore(startTime, endTime), we can use binary search (bisect_left and bisect_right) to find the range of indices where the exam times fall within [startTime, endTime]. Then, we can use the prefix sum array to calculate the total score in O(log N) time.

## Complexity
- Time: O(log N) for totalScore using binary search, and O(1) amortized for record.
- Space: O(N) to store the times and prefix sums, where N is the number of records.

## Edge cases
- No exams fall within the requested time range.
- Interval matches a single exam exactly.
- Interval covers all exams.
- StartTime and endTime are outside of any recorded exams.

## Test cases
- Input: ["ExamTracker", "record", "totalScore", "record", "totalScore", "totalScore", "totalScore", "totalScore"], [[], [1, 98], [1, 1], [5, 99], [1, 3], [1, 5], [3, 4], [2, 5]]
- Output: [null, null, 98, null, 98, 197, 0, 99]