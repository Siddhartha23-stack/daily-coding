# Number of Pairs After Increment

- Platform: LeetCode
- Difficulty: Hard
- Problem: https://leetcode.com/problems/number-of-pairs-after-increment/
- Accepted verdict: explicitly confirmed by the repository owner on GitHub

## Approach
Since the length of nums1 is very small (at most 5), we can maintain the frequency of each value in nums2 using a hash map or array. For type 1 queries, we update the range in nums2 and update our frequency map accordingly. Since range updates on nums2 can be up to 50,000, we can use a Segment Tree with lazy propagation or simply a Fenwick tree if we only need point queries, but range updates require a segment tree. Alternatively, since nums2 has length up to 50,000, a segment tree supporting range addition and querying frequency of a value is too complex because values can be up to 10^5 + 50000 * 10^5 ≈ 5 * 10^6. However, given nums1.length <= 5, for type 2 query asking for tot, the number of pairs is the sum over all v in nums1 of count(tot - v) in nums2. Thus, we just need to efficiently maintain the frequency of each value in nums2 under range updates. A segment tree where each node maintains the frequency of values in its range can be heavy, but we can also use block decomposition (sqrt decomposition). Given the constraints, a segment tree with lazy propagation where each node maintains a frequency map is too slow, but since range updates add a constant `val` to all elements in `[x, y]`, we can maintain the difference array of nums2. However, we need to quickly query how many elements in nums2 equal a specific value. Since values are up to 5 * 10^6, and nums2 length is 50,000, we can use coordinate compression or bucket/sqrt decomposition. Actually, with `nums1.length <= 5`, we can iterate over all distinct values in `nums1`, say `v`. For a target `tot`, we need to count how many elements in `nums2` equal `tot - v`. Let this target value be `T`. We need to count how many indices in `nums2` have value `T`. Since `nums2` undergoes range additions, this is a standard range add, point query (to get values) or range count problem. Wait, range count is hard, but we can maintain `nums2` using a segment tree where each node stores the minimum, maximum, and the count of the minimum (or similar lazy structure), but since we need exact counts of a specific value, a standard segment tree over the array indices where each node stores a frequency map is O(N log N) per update if implemented with persistent/mergeable treaps, or we can use sqrt decomposition. With sqrt decomposition, we divide nums2 into blocks of size ~sqrt(N). For each block, we maintain a frequency array of its values. A range update affects O(sqrt(N)) blocks fully and O(sqrt(N)) elements partially. For a query, we sum the frequencies of `T` across all blocks.

## Complexity
- Time: O(Q * (sqrt(N) + len(nums1) * num_blocks))
- Space: O(N + num_blocks * distinct_values_per_block)

## Edge cases
- nums1 length is 1
- queries with no valid pairs
- large range updates covering the entire nums2 array

## Test cases
- nums1 = [1, 2], nums2 = [3, 4], queries = [[2, 5], [1, 0, 0, 2], [2, 5]]
- nums1 = [1, 1], nums2 = [2, 2, 3], queries = [[2, 4], [1, 0, 1, 1], [2, 4]]
- nums1 = [2, 5, 8, 4], nums2 = [1, 3, 8], queries = [[2, 9], [1, 1, 2, 1], [2, 10]]