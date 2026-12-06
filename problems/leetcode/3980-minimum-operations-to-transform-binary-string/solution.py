class Solution:
    def minOperations(self, s1: str, s2: str) -> int:
        n = len(s1)
        ops = 0
        flipped = 0
        ans = 0
        for i in range(n - 1, -1, -1):
            curr = int(s1[i]) ^ flipped
            target = int(s2[i])
            if curr != target:
                ans += 1
                flipped ^= 1
        return ans