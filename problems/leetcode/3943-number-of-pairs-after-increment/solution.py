class Solution:
    def numberOfPairs(self, nums1: list[int], nums2: list[int], queries: list[in_t]) -> list[int]:
        import math
        
        n = len(nums2)
        B = int(math.isqrt(n)) + 1
        num_blocks = (n + B - 1) // B
        
        blocks = [{} for _ in range(num_blocks)]
        lazy = [0] * num_blocks
        A = list(nums2)
        
        for i in range(n):
        
            b = i // B
            val = A[i]
            blocks[b][val] = blocks[b].get(val, 0) + 1
            
        ans = []
        
        for q in queries:
            if q[0] == 1:
                _, x, y, val = q
                bx = x // B
                by = y // B
                
                if bx == by:
                    for i in range(x, y + 1):
                        b = bx
                        old_v = A[i]
                        blocks[b][old_v] -= 1
                        if blocks[b][old_v] == 0:
                            del blocks[b][old_v]
                        A[i] += val
                        new_v = A[i]
                        blocks[b][new_v] = blocks[b].get(new_v, 0) + 1
                else:
                    # Left partial block
                    for i in range(x, (bx + 1) * B):
                        b = bx
                        old_v = A[i]
                        blocks[b][old_v] -= 1
                        if blocks[b][old_v] == 0:
                            del blocks[b][old_v]
                        A[i] += val
                        new_v = A[i]
                        blocks[b][new_v] = blocks[b].get(new_v, 0) + 1
                    
                    # Full blocks
                    for b in range(bx + 1, by):
                        lazy[b] += val
                        
                    # Right partial block
                    for i in range(by * B, y + 1):
                        b = by
                        old_v = A[i]
                        blocks[b][old_v] -= 1
                        if blocks[b][old_v] == 0:
                            del blocks[b][old_v]
                        A[i] += val
                        new_v = A[i]
                        blocks[b][new_v] = blocks[b].get(new_v, 0) + 1
            else:
                _, tot = q
                total_count = 0
                for v in nums1:
                    target = tot - v
                    if target < 0:
                        continue
                    cnt = 0
                    for b in range(num_blocks):
                        t = target - lazy[b]
                        if t in blocks[b]:
                            cnt += blocks[b][t]
                    total_count += cnt
                ans.append(total_count)
                
        return ans