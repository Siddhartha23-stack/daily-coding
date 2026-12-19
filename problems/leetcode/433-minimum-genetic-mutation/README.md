# Minimum Genetic Mutation

- Platform: leetcode
- Difficulty: Medium
- Problem: https://leetcode.com/problems/minimum-genetic-mutation/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Use Breadth-First Search (BFS) to find the shortest path from startGene to endGene. At each step, generate all possible 1-character mutations for the current gene. If a mutated gene is in the bank and has not been visited, add it to the queue with an incremented mutation count. If endGene is reached, return the count.

## Complexity
- Time: O(N * L * 4), where N is the number of genes in the bank, L is the length of the gene string (8), and 4 is the number of possible character choices. Since L is fixed at 8, this is effectively O(N).
- Space: O(N) to store the visited set and the BFS queue, where N is the number of genes in the bank.

## Edge cases
- endGene is not in the bank
- startGene equals endGene
- bank is empty
- No valid mutation path exists

## Test cases
- startGene = "AACCGGTT", endGene = "AACCGGTA", bank = ["AACCGGTA"]
- startGene = "AACCGGTT", endGene = "AAACGGTA", bank = ["AACCGGTA","AACCGCTA","AAACGGTA"]
- startGene = "AAAAACCC", endGene = "AACCCCCC", bank = ["AAAACCCC","AAACCCCC","AACCCCCC"]