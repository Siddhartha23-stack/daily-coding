class Solution:
    def minMutation(self, startGene: str, endGene: str, bank: List[str]) -> int:
        bank_set = set(bank)
        if endGene not in bank_set:
            return -1
        
        queue = deque([(startGene, 0)])
        visited = {startGene}
        chars = ['A', 'C', 'G', 'T']
        
        while queue:
            current, mutations = queue.popleft()
            if current == endGene:
                return mutations
            
            for i in range(len(current)):
                for c in chars:
                    if c != current[i]:
                        neighbor = current[:i] + c + current[i+1:]
                        if neighbor in bank_set and neighbor not in visited:
                            visited.add(neighbor)
                            queue.append((neighbor, mutations + 1))
                            
        return -1