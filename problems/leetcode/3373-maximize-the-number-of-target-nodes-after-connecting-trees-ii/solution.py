class Solution:
    def maxTargetNodes(self, edges1: List[List[int]], edges2: List[List[int]]) -> List[int]:
        def get_counts(edges):
            n = len(edges) + 1
            adj = [[] for _ in range(n)]
            for u, v in edges:
                adj[u].append(v)
                adj[v].append(u)
            
            depth = [0] * n
            q = [0]
            depth[0] = 0
            visited = [False] * n
            visited[0] = True
            
            parities = [0, 0]
            q_idx = 0
            while q_idx < len(q):
                u = q[q_idx]
                q_idx += 1
                parities[depth[u] % 2] += 1
                for v in adj[u]:
                    if not visited[v]:
                        visited[v] = True
                        depth[v] = depth[u] + 1
                        q.append(v)
            
            return depth, parities

        depth1, parities1 = get_counts(edges1)
        depth2, parities2 = get_counts(edges2)
        
        max_tree2 = max(parities2)
        
        ans = []
        for d in depth1:
            p = d % 2
            ans.append(parities1[p] + max_tree2)
            
        return ans