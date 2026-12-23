class Solution:
    def numSub(self, s: str) -> int:
        MOD = 10**9 + 7
        total = 0
        current_streak = 0
        for char in s:
            if char == '1':
                current_streak += 1
                total = (total + current_streak) % MOD
            else:
                current_streak = 0
        return total