class ExamTracker:

    def __init__(self):
        self.times = []
        self.prefix_scores = []
        self.current_sum = 0

    def record(self, time: int, score: int) -> None:
        self.times.append(time)
        self.current_sum += score
        self.prefix_scores.append(self.current_sum)

    def totalScore(self, startTime: int, endTime: int) -> int:
        import bisect
        if not self.times:
            return 0
        
        # Find the first index with time >= startTime
        left = bisect.bisect_left(self.times, startTime)
        # Find the last index with time <= endTime
        right = bisect.bisect_right(self.times, endTime) - 1
        
        if left > right:
            return 0
            
        res = self.prefix_scores[right]
        if left > 0:
            res -= self.prefix_scores[left - 1]
        return res