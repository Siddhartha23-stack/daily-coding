# Battleships in a Board

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/battleships-in-a-board/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
To count the number of battleships in O(1) extra memory and without modifying the board, we can count the top-left cell of each battleship. A cell 'X' is the top-left cell of a battleship if and only if it has no 'X' to its left and no 'X' above it.

## Complexity
- Time: O(m * n)
- Space: O(1)

## Edge cases
- Single cell board with '.'
- Single cell board with 'X'
- Board with only horizontal battleships
- Board with only vertical battleships

## Test cases
- [["X",".",".","X"],[вии".",".",".","X"],[ ".",".",".","X"]]
- [["."]]