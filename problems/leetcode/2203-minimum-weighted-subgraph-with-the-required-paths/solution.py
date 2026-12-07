class Solution:
    def minimumWeight(self, n: int, edges: List[List[int]], src1: int, src2: int, dest: int) -> int:
        import heapq
        
        adj = [[] for _ in range(n)]
        rev_adj = [[] for _ in range(n)]
        
        for u, v, w in edges:
            adj[u].append((v, w))
            rev_adj[v].append((u, w))
            
        def dijkstra(start, graph):
            dist = [float('inf')] * n
            dist[start] = 0
            pq = [(0, start)]
            while pq:
                d, u = heapq.heappop(pq)
                if d > dist[u]:
                    continue
                for v, w in graph[u]:
                    if dist[u] + w < dist[v]:
                        dist[v] = dist[u] + w
                        heapq.heappush(pq, (dist[v], v))
            return dist
            
        dist1 = dijkstra(src1, adj)
        dist2 = dijkstra(src2, adj)
        dist_dest = dijkstra(dest, rev_adj)
        
        ans = float('inf')
        for i in range(n):
            if dist1[i] != float('inf') and dist2[i] != float('inf') and dist_dest[i] != float('inf'):
                ans = min(ans, dist1[i] + dist2[i] + dist_dest[i])
                
        return ans if ans != float('inf') else -1