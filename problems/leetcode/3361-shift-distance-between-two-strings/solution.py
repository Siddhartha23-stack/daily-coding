class Solution:
    def shiftDistance(self, s: str, t: str, nextCost: List[int], previousCost: List[int]) -> int:
        n = 26
        # Double the costs to handle wrap around easily with prefix sums
        next_costs = nextCost + nextCost
        prev_costs = previousCost + previousCost
        
        next_pref = [0] * (2 * n + 1)
        prev_pref = [0] * (2 * n + 1)
        
        for i in range(2 * n):
            next_pref[i + 1] = next_pref[i] + next_costs[i]
            prev_pref[i + 1] = prev_pref[i] + prev_costs[i]
            
        def get_forward_cost(u: int, v: int) -> int:
            # u to v forward
            if u <= v:
                return next_pref[v] - next_pref[u]
            else:
                return next_pref[v + n] - next_pref[u]
                
        def get_backward_cost(u: int, v: int) -> int:
            # u to v backward
            if u >= v:
                return prev_pref[u + 1] - prev_pref[v + 1]
            else:
                return prev_pref[u + 1 + n] - prev_pref[v + 1]

        total_cost = 0
        for sc, tc in zip(s, t):
            u = ord(sc) - ord('a')
            v = ord(tc) - ord('a')
            c_forward = get_forward_cost(u, v)
            c_backward = get_backward_cost(u, v)
            total_cost += min(c_forward, c_backward)
            
        return total_cost