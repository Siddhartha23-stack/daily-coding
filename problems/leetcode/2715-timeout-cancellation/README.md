# Timeout Cancellation

- Platform: leetcode
- Difficulty: Easy
- Problem: https://leetcode.com/problems/timeout-cancellation/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
This problem is typically a JavaScript problem, but since Python is requested, we can simulate the Timeout Cancellation using threading or asynchronous programming. In Python, we can use threading.Timer to delay the execution of the function. The cancel function will call .cancel() on the timer.

## Complexity
- Time: O(1)
- Space: O(1)

## Edge cases
- Cancellation happens before timeout
- Cancellation happens after timeout

## Test cases
- fn = lambda x: x * 5, args = [2], t = 20, cancelTimeMs = 50
- fn = lambda x: x**2, args = [2], t = 100, cancelTimeMs = 50