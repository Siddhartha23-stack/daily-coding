class Solution:
    def earliestFullBloom(self, plantTime: List[int], growTime: List[int]) -> int:
        seeds = sorted(zip(plantTime, growTime), key=lambda x: x[1], reverse=True)
        current_plant_time = 0
        max_bloom_time = 0
        for p, g in seeds:
            current_plant_time += p
            max_bloom_time = max(max_bloom_time, current_plant_time + g)
        return max_bloom_time