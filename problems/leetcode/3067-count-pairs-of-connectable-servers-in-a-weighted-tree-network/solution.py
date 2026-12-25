class Solution:
    def countPairsOfConnectableServers(self, edges: list[list[int]], signalSpeed: int) -> list[int]:
        from collections import defaultdict
        
        n = len(edges) + 1
        adj = defaultdict(list)
        for u, v, w in edges:
            adj[u].append((v, w))
            adj[v].append((u, w))
            
        def dfs(curr, p, dist):
            count = 1 if dist % signalSpeed == 0 else 0
            for neighbor, weight in adj[curr]:
                if neighbor != p:
                    count += dfs(neighbor, curr, dist + weight)
            return count
            
        res = [0] * n
        for i in range(n):
            curr_sum = 0
            pairs = 0
            for neighbor, weight in adj[i]:
                cnt = dfs(neighbor, i, weight)
                pairs += curr_sum * cnt
                curr_sum += cnt
            res[i] = pairs
            
        return res