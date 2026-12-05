# Find Kth Bit in Nth Binary String

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/find-kth-bit-in-nth-binary-string/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
The problem asks for the k-th bit of the n-th binary string $S_n$. We can solve this recursively by analyzing the structure of $S_n$. $S_n$ has a length of $2^n - 1$. The middle element (at position $2^{n-1}$) is always '1'. The left half is $S_{n-1}$, and the right half is the reverse of the inverted $S_{n-1}$. If $k$ is equal to the middle position, return '1'. If $k$ is in the left half ($k < 2^{n-1}$), the answer is the same as the k-th bit in $S_{n-1}$. If $k$ is in the right half ($k > 2^{n-1}$), it corresponds to a mirrored position in the left half, and its value is the inverse of the corresponding bit in $S_{n-1}$.

## Complexity
- Time: O(n)
- Space: O(n)

## Edge cases
- n = 1, k = 1
- k is exactly the middle element
- k is in the first half
- k is in the second half

## Test cases
- 3, 1
- 4, 11
- 1, 1
- 2, 3