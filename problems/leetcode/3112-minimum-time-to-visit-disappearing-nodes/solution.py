import heapq
from typing import List

class Solution:
    def minimumTime(self, n: int, edges: List[List[int]], disappear: List[int]) -> List[int]:
        adj = [[] for _ in range(n)]
        for u, v, length in edges:
            adj[u].append((v, length))
            adj[v].append((u, length))
        
        dist = [-1] * n
        dist[0] = 0
        pq = [(0, 0)]
        
        while pq:
            d, u = heapq.heappop(pq)
            if d != dist[u]:
                continue
            for v, length in adj[u]:
                nd = d + length
                if nd < disappear[v] and (dist[v] == -1 or nd < dist[v]):
                    dist[v] = nd
                    heapq.heappush(pq, (nd, v))
                    
        return dist