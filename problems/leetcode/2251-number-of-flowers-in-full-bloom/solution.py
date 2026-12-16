import bisect

class Solution:
    def fullBloomFlowers(self, flowers: list[list[int]], people: list[int]) -> list[int]:
        starts = sorted([f[0] for f in flowers])
        ends = sorted([f[1] for f in flowers])
        ans = []
        for p in people:
            started = bisect.bisect_right(starts, p)
            ended = bisect.bisect_left(ends, p)
            ans.append(started - ended)
        return ans