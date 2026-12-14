import type { PatternMeta } from '../types/problem';

export const PATTERNS: PatternMeta[] = [
  {
    slug: 'array-string',
    name: 'Array / String',
    description: 'Fundamental in-place manipulations, two-pass traversals, prefix running sums, and string parsing.',
    keyInvariant: 'Linear indices with sequential access; maintain bounds and track prefix/suffix state.',
    recognitionCues: [
      'In-place element removal or deduplication without allocating extra memory',
      'Stock trading profit maximization with single or multi-transaction limits',
      'Roman numeral conversion, word reversing, or text formatting'
    ],
    icon: 'Layers',
    problemCount: 24,
    template: {
      title: 'In-Place Read/Write & Prefix-Suffix Pass',
      whenToUse: 'Need O(1) extra space array mutation, cyclic shifts, or product/sum excluding self.',
      watchOut: 'Iterate backward when merging into an array with trailing buffer; check empty/length-1 bounds.',
      python: `def transform_in_place(nums: list[int]) -> int:
    write = 0
    for read in range(len(nums)):
        if keep(nums[read]):
            nums[write] = nums[read]
            write += 1
    return write`,
      typescript: `function transformInPlace(nums: number[]): number {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (keep(nums[read])) nums[write++] = nums[read];
  }
  return write;
}`
    },
  },
  {
    slug: 'two-pointers',
    name: 'Two Pointers',
    description: 'Converging or parallel pointers moving inward or in lockstep across sorted or linear sequences.',
    keyInvariant: 'Monotonicity in sorted data allows eliminating redundant search spaces in O(1) per step.',
    recognitionCues: [
      'Sorted array search for target pair sums or triplets (e.g., 2Sum II, 3Sum)',
      'Palindrome verification by comparing outer characters moving inward',
      'Container area maximization constrained by the shorter boundary line'
    ],
    icon: 'ArrowLeftRight',
    problemCount: 5,
    template: {
      title: 'Converging Inward Two Pointers',
      whenToUse: 'Sorted pair/triplet search, palindrome symmetry, or greedy area maximization.',
      watchOut: 'Skip duplicate values after finding a match in 3Sum; use left < right vs left <= right carefully.',
      python: `def two_pointers(arr: list[int], target: int) -> list[int]:
    left, right = 0, len(arr) - 1
    while left < right:
        curr = arr[left] + arr[right]
        if curr == target:
            return [left, right]
        if curr < target:
            left += 1
        else:
            right -= 1
    return []`,
      typescript: `function twoPointers(arr: number[], target: number): number[] {
  let left = 0, right = arr.length - 1;
  while (left < right) {
    const curr = arr[left] + arr[right];
    if (curr === target) return [left, right];
    if (curr < target) left++;
    else right--;
  }
  return [];
}`
    },
  },
  {
    slug: 'sliding-window',
    name: 'Sliding Window',
    description: 'Dynamic range [L, R] expanding and contracting to find optimal contiguous subarrays or substrings.',
    keyInvariant: 'Window validity preserves monotonic condition; expand R to satisfy, shrink L to minimize.',
    recognitionCues: [
      'Contiguous subarray with sum >= target or exact length constraint',
      'Longest substring without repeating characters or with k distinct characters',
      'Minimum window substring containing all characters of a template'
    ],
    icon: 'Maximize2',
    problemCount: 4,
    template: {
      title: 'Variable-Size Sliding Window',
      whenToUse: 'Optimal contiguous subarray or substring satisfying a monotonic frequency/sum condition.',
      watchOut: 'Update min-length answers inside the shrink while-loop; max-length answers outside it.',
      python: `def sliding_window(s: str) -> int:
    counts = {}
    left = best = 0
    for right, ch in enumerate(s):
        counts[ch] = counts.get(ch, 0) + 1
        while not is_valid(counts):
            counts[s[left]] -= 1
            left += 1
        best = max(best, right - left + 1)
    return best`,
      typescript: `function slidingWindow(s: string): number {
  const counts = new Map<string, number>();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    counts.set(s[right], (counts.get(s[right]) ?? 0) + 1);
    while (!isValid(counts)) {
      counts.set(s[left], counts.get(s[left])! - 1);
      left++;
    }
    best = Math.max(best, right - left + 1);
  }
  return best;
}`
    },
  },
  {
    slug: 'matrix',
    name: 'Matrix',
    description: '2D grid transformations, spiral boundaries, cell simulations, and 90-degree in-place rotations.',
    keyInvariant: 'Coordinate mappings (r, c) with boundary shrinkage and state bitflags for in-place updates.',
    recognitionCues: [
      'Spiral or diagonal traversal with 4 dynamic wall boundaries',
      'In-place grid rotation by transposing and reversing rows',
      'Conway Game of Life or Zeroing matrix without secondary grid memory'
    ],
    icon: 'Grid',
    problemCount: 5,
    template: {
      title: '4-Wall Boundary Traversal / In-Place Marker',
      whenToUse: 'Spiral order, 90-degree rotation (transpose + reverse rows), or O(1) space grid flagging.',
      watchOut: 'After shrinking top/right walls in spiral traversal, re-check top <= bottom and left <= right.',
      python: `def spiral_bounds(grid: list[list[int]]) -> list[int]:
    top, bottom = 0, len(grid) - 1
    left, right = 0, len(grid[0]) - 1
    res = []
    while top <= bottom and left <= right:
        for c in range(left, right + 1): res.append(grid[top][c])
        top += 1
        for r in range(top, bottom + 1): res.append(grid[r][right])
        right -= 1
        if top <= bottom:
            for c in range(right, left - 1, -1): res.append(grid[bottom][c])
            bottom -= 1
        if left <= right:
            for r in range(bottom, top - 1, -1): res.append(grid[r][left])
            left += 1
    return res`,
      typescript: `function spiralBounds(grid: number[][]): number[] {
  let top = 0, bottom = grid.length - 1, left = 0, right = grid[0].length - 1;
  const res: number[] = [];
  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) res.push(grid[top][c]);
    top++;
    for (let r = top; r <= bottom; r++) res.push(grid[r][right]);
    right--;
    if (top <= bottom) { for (let c = right; c >= left; c--) res.push(grid[bottom][c]); bottom--; }
    if (left <= right) { for (let r = bottom; r >= top; r--) res.push(grid[r][left]); left++; }
  }
  return res;
}`
    },
  },
  {
    slug: 'hashmap',
    name: 'Hashmap',
    description: 'Constant-time O(1) key-value lookups, frequency counting, complement matching, and group clustering.',
    keyInvariant: 'Trading O(N) space for O(1) access to previously seen values or canonical sorted keys.',
    recognitionCues: [
      'Finding pair complement: target - current_val in single pass',
      'Anagram grouping by sorted signature or character count tuple',
      'Isomorphic character mapping verification with bidirectional maps'
    ],
    icon: 'Hash',
    problemCount: 9,
    template: {
      title: 'Complement / Frequency Hash Map',
      whenToUse: 'O(1) membership, two-sum complements, isomorphism bijection, or O(N) sequence streaks.',
      watchOut: 'Bijections require checking both s->t and t->s; in Longest Consecutive Sequence only start at num-1 absent.',
      python: `def lookup_pattern(nums: list[int], target: int) -> list[int]:
    seen = {}
    for i, x in enumerate(nums):
        need = target - x
        if need in seen:
            return [seen[need], i]
        seen[x] = i
    return []`,
      typescript: `function lookupPattern(nums: number[], target: number): number[] {
  const seen = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const need = target - nums[i];
    if (seen.has(need)) return [seen.get(need)!, i];
    seen.set(nums[i], i);
  }
  return [];
}`
    },
  },
  {
    slug: 'intervals',
    name: 'Intervals',
    description: 'Sorting intervals by start/end times and resolving overlaps, merges, or minimal resource cuts.',
    keyInvariant: 'Ordering by start time transforms 2D overlapping checks into 1D adjacent comparisons.',
    recognitionCues: [
      'Merging overlapping calendar meetings or contiguous ranges',
      'Inserting new interval into an already sorted non-overlapping list',
      'Minimum arrows to burst balloons by tracking greedy interval endpoints'
    ],
    icon: 'Split',
    problemCount: 4,
    template: {
      title: 'Sort by Start + Greedy Merge',
      whenToUse: 'Overlapping ranges, interval insertion, or greedy arrow/meeting endpoint cuts.',
      watchOut: 'Merge intervals sort by start; greedy non-overlapping cuts (balloons) sort by end.',
      python: `def merge_intervals(intervals: list[list[int]]) -> list[list[int]]:
    intervals.sort(key=lambda x: x[0])
    merged = [intervals[0]]
    for start, end in intervals[1:]:
        if start <= merged[-1][1]:
            merged[-1][1] = max(merged[-1][1], end)
        else:
            merged.append([start, end])
    return merged`,
      typescript: `function mergeIntervals(intervals: number[][]): number[][] {
  intervals.sort((a, b) => a[0] - b[0]);
  const merged = [intervals[0]];
  for (let i = 1; i < intervals.length; i++) {
    const [start, end] = intervals[i];
    if (start <= merged[merged.length - 1][1]) {
      merged[merged.length - 1][1] = Math.max(merged[merged.length - 1][1], end);
    } else {
      merged.push([start, end]);
    }
  }
  return merged;
}`
    },
  },
  {
    slug: 'stack',
    name: 'Stack',
    description: 'LIFO evaluation for nested syntax, bracket validation, monotonic scans, and expression parsing.',
    keyInvariant: 'Most recent unresolved scope or open delimiter must match first before earlier ones.',
    recognitionCues: [
      'Nested bracket balancing: parentheses, braces, square brackets',
      'Directory path normalization containing relative ../ and ./ segments',
      'Arithmetic expression evaluation with precedence (RPN or infix calculator)'
    ],
    icon: 'SquareStack',
    problemCount: 5,
    template: {
      title: 'LIFO Scope & Expression Stack',
      whenToUse: 'Balanced delimiters, Unix path simplification, RPN, or nested calculator scopes.',
      watchOut: 'Check stack is non-empty before popping; handle negative numbers and multi-digit parsing.',
      python: `def validate_stack(s: str) -> bool:
    pairs = {')': '(', ']': '[', '}': '{'}
    stack = []
    for ch in s:
        if ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
        else:
            stack.append(ch)
    return not stack`,
      typescript: `function validateStack(s: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const stack: string[] = [];
  for (const ch of s) {
    if (ch in pairs) {
      if (stack.pop() !== pairs[ch]) return false;
    } else stack.push(ch);
  }
  return stack.length === 0;
}`
    },
  },
  {
    slug: 'linked-list',
    name: 'Linked List',
    description: 'Sequential pointer manipulations, sentinel dummy nodes, fast/slow cycle detection, and list reversals.',
    keyInvariant: 'Sentinel dummy node eliminates edge cases for head updates; pointer order avoids orphan nodes.',
    recognitionCues: [
      'Reversing single subsegment or entire linked list in-place',
      'Cycle detection or finding middle node using Floyd slow/fast pointers',
      'Merging k sorted lists or partitioned nodes around pivot value'
    ],
    icon: 'Link2',
    problemCount: 11,
    template: {
      title: 'Dummy Sentinel + Pointer Reversal',
      whenToUse: 'Head-mutating operations, sub-list reversal, k-group reversal, or Floyd cycle detection.',
      watchOut: 'Always save nxt = curr.next before rewiring curr.next; return dummy.next.',
      python: `def reverse_list(head):
    prev, curr = None, head
    while curr:
        nxt = curr.next
        curr.next = prev
        prev, curr = curr, nxt
    return prev`,
      typescript: `function reverseList(head: ListNode | null): ListNode | null {
  let prev: ListNode | null = null, curr = head;
  while (curr) {
    const nxt = curr.next;
    curr.next = prev;
    prev = curr;
    curr = nxt;
  }
  return prev;
}`
    },
  },
  {
    slug: 'binary-tree-general',
    name: 'Binary Tree General',
    description: 'Recursive divide-and-conquer, depth-first traversals (pre/in/post-order), and tree reconstructions.',
    keyInvariant: 'Subtree optimality: root combines answers computed independently from left and right children.',
    recognitionCues: [
      'Maximum tree depth, diameter, or path sum calculation',
      'Lowest Common Ancestor (LCA) in recursive tree traversal',
      'Reconstructing tree from preorder and inorder traversal arrays'
    ],
    icon: 'GitFork',
    problemCount: 14,
    template: {
      title: 'Post-Order Subtree Divide & Conquer',
      whenToUse: 'Tree height, diameter, max path sum, LCA, or structural symmetry/equality.',
      watchOut: 'Distinguish global best (updated via both children) from single-branch value returned to parent.',
      python: `def dfs_tree(node) -> int:
    if not node:
        return 0
    left = dfs_tree(node.left)
    right = dfs_tree(node.right)
    return 1 + max(left, right)`,
      typescript: `function dfsTree(node: TreeNode | null): number {
  if (!node) return 0;
  const left = dfsTree(node.left);
  const right = dfsTree(node.right);
  return 1 + Math.max(left, right);
}`
    },
  },
  {
    slug: 'binary-tree-bfs',
    name: 'Binary Tree BFS',
    description: 'Level-order breadth-first search using queues, level batch processing, and zigzag traversals.',
    keyInvariant: 'Queue length snapshot at start of each iteration processes exact tree levels independently.',
    recognitionCues: [
      'Level-order list of node values from top to bottom',
      'Right-side view or left-side view of a tree',
      'Average value of nodes on each level'
    ],
    icon: 'Network',
    problemCount: 4,
    template: {
      title: 'Level-Snapshot Queue BFS',
      whenToUse: 'Per-level averages, right-side view, zigzag traversal, or level-order grouping.',
      watchOut: 'Capture level_size = len(queue) before the inner loop so new children stay in the next level.',
      python: `from collections import deque

def level_order(root) -> list[list[int]]:
    if not root:
        return []
    q, res = deque([root]), []
    while q:
        level = []
        for _ in range(len(q)):
            node = q.popleft()
            level.append(node.val)
            if node.left: q.append(node.left)
            if node.right: q.append(node.right)
        res.append(level)
    return res`,
      typescript: `function levelOrder(root: TreeNode | null): number[][] {
  if (!root) return [];
  const q: TreeNode[] = [root], res: number[][] = [];
  while (q.length) {
    const size = q.length, level: number[] = [];
    for (let i = 0; i < size; i++) {
      const node = q.shift()!;
      level.push(node.val);
      if (node.left) q.push(node.left);
      if (node.right) q.push(node.right);
    }
    res.push(level);
  }
  return res;
}`
    },
  },
  {
    slug: 'binary-search-tree',
    name: 'Binary Search Tree',
    description: 'BST ordering properties: left < root < right; in-order traversal yields strictly sorted sequence.',
    keyInvariant: 'In-order traversal visits BST keys in strictly monotonic increasing order.',
    recognitionCues: [
      'Validating whether a binary tree satisfies the BST invariant',
      'Finding the kth smallest or largest value in a BST',
      'Minimum absolute difference between any two nodes in BST'
    ],
    icon: 'GitCommit',
    problemCount: 3,
    template: {
      title: 'In-Order Sorted Traversal / Bounds Check',
      whenToUse: 'Kth smallest element, minimum difference in BST, or range-bounded BST validation.',
      watchOut: 'Use (-inf, +inf) bounds rather than only comparing immediate child values.',
      python: `def is_valid_bst(node, low=float('-inf'), high=float('inf')) -> bool:
    if not node:
        return True
    if not (low < node.val < high):
        return False
    return is_valid_bst(node.left, low, node.val) and is_valid_bst(node.right, node.val, high)`,
      typescript: `function isValidBST(node: TreeNode | null, low = -Infinity, high = Infinity): boolean {
  if (!node) return true;
  if (node.val <= low || node.val >= high) return false;
  return isValidBST(node.left, low, node.val) && isValidBST(node.right, node.val, high);
}`
    },
  },
  {
    slug: 'graph-general',
    name: 'Graph General',
    description: 'Depth-first search, connected components, cycle detection, topological sorting, and cloning.',
    keyInvariant: 'Visited tracking prevents infinite cycles; in-degree array detects DAG topological ordering.',
    recognitionCues: [
      'Number of islands in a grid via connected component exploration',
      'Course prerequisite dependencies (topological sort via Kahn algorithm or DFS)',
      'Deep cloning a connected undirected graph with cycle memory'
    ],
    icon: 'Share2',
    problemCount: 6,
    template: {
      title: 'Graph DFS & Kahn Topological Sort',
      whenToUse: 'Connected components, graph cloning, cycle detection, or DAG dependency ordering.',
      watchOut: 'Mark visited when enqueuing (not dequeuing) to prevent duplicate pushes; track 3 states (0/1/2) for directed cycles.',
      python: `def dfs_graph(node, graph: dict, visited: set) -> None:
    visited.add(node)
    for nei in graph[node]:
        if nei not in visited:
            dfs_graph(nei, graph, visited)`,
      typescript: `function dfsGraph(node: number, graph: Map<number, number[]>, visited: Set<number>): void {
  visited.add(node);
  for (const nei of graph.get(node) ?? []) {
    if (!visited.has(nei)) dfsGraph(nei, graph, visited);
  }
}`
    },
  },
  {
    slug: 'graph-bfs',
    name: 'Graph BFS',
    description: 'Shortest path exploration in unweighted graphs, state transitions, and minimum mutation ladders.',
    keyInvariant: 'First time a state is visited via BFS queue marks the globally shortest path distance.',
    recognitionCues: [
      'Shortest word transformation sequence (Word Ladder)',
      'Minimum dice throws on Snakes and Ladders board',
      'Minimum genetic mutations between starting and target gene strings'
    ],
    icon: 'Compass',
    problemCount: 3,
    template: {
      title: 'Unweighted Shortest-Path BFS',
      whenToUse: 'Minimum moves, word ladder, genetic mutations, or board shortest path.',
      watchOut: 'Mark start state visited immediately before entering the BFS loop; return distance as soon as target is popped.',
      python: `from collections import deque

def shortest_path_bfs(start, target, neighbors) -> int:
    q = deque([(start, 0)])
    visited = {start}
    while q:
        state, steps = q.popleft()
        if state == target:
            return steps
        for nxt in neighbors(state):
            if nxt not in visited:
                visited.add(nxt)
                q.append((nxt, steps + 1))
    return -1`,
      typescript: `function shortestPathBfs<T>(start: T, target: T, neighbors: (s: T) => T[]): number {
  const q: Array<[T, number]> = [[start, 0]];
  const visited = new Set<T>([start]);
  while (q.length) {
    const [state, steps] = q.shift()!;
    if (state === target) return steps;
    for (const nxt of neighbors(state)) {
      if (!visited.has(nxt)) { visited.add(nxt); q.push([nxt, steps + 1]); }
    }
  }
  return -1;
}`
    },
  },
  {
    slug: 'trie',
    name: 'Trie',
    description: 'Prefix tree data structure for dictionary lookups, autocomplete, wildcard searching, and word boggles.',
    keyInvariant: 'Shared prefix paths reduce space and allow O(L) lookup independent of dictionary size.',
    recognitionCues: [
      'Prefix-based word search with startsWith and insert operations',
      'Wildcard pattern matching with . substituting any character',
      '2D grid word boggle search with multiple dictionary words'
    ],
    icon: 'FolderTree',
    problemCount: 3,
    template: {
      title: 'Prefix Trie Node & Search',
      whenToUse: 'Prefix matching, dictionary autocomplete, wildcard `.`, or multi-word grid search.',
      watchOut: 'Distinguish prefix existence (startsWith) from full word termination (node.is_end).',
      python: `class TrieNode:
    def __init__(self):
        self.children = {}
        self.is_end = False

def insert(root: TrieNode, word: str) -> None:
    node = root
    for ch in word:
        node = node.children.setdefault(ch, TrieNode())
    node.is_end = True`,
      typescript: `class TrieNode {
  children = new Map<string, TrieNode>();
  isEnd = false;
}
function insert(root: TrieNode, word: string): void {
  let node = root;
  for (const ch of word) {
    if (!node.children.has(ch)) node.children.set(ch, new TrieNode());
    node = node.children.get(ch)!;
  }
  node.isEnd = true;
}`
    },
  },
  {
    slug: 'backtracking',
    name: 'Backtracking',
    description: 'Systematic exploration of decision trees with choice making, constraint pruning, and state restoration.',
    keyInvariant: 'Always undo state modifications after returning from recursive exploration branch.',
    recognitionCues: [
      'Generating all permutations, combinations, or power set subsets',
      'Solving N-Queens, Sudoku, or grid word searches',
      'Generating well-formed parentheses pairs'
    ],
    icon: 'Undo2',
    problemCount: 7,
    template: {
      title: 'Choose-Explore-Undo Backtracking',
      whenToUse: 'Exhaustive combinations, permutations, subsets, or constraint satisfaction (N-Queens/Word Search).',
      watchOut: 'Append a copy path[:] when recording results; use start index for combinations vs used[] for permutations.',
      python: `def backtrack(start: int, path: list[int], nums: list[int], res: list[list[int]]) -> None:
    res.append(path[:])
    for i in range(start, len(nums)):
        path.append(nums[i])
        backtrack(i + 1, path, nums, res)
        path.pop()`,
      typescript: `function backtrack(start: number, path: number[], nums: number[], res: number[][]): void {
  res.push([...path]);
  for (let i = start; i < nums.length; i++) {
    path.push(nums[i]);
    backtrack(i + 1, path, nums, res);
    path.pop();
  }
}`
    },
  },
  {
    slug: 'divide-and-conquer',
    name: 'Divide & Conquer',
    description: 'Splitting problems into independent subproblems, solving recursively, and recombining solutions.',
    keyInvariant: 'Master Theorem efficiency: reducing problem size logarithmically at each recursion depth.',
    recognitionCues: [
      'Sorting a linked list in O(N log N) using merge sort',
      'Constructing balanced BST from sorted array',
      'Merging k sorted lists using divide-and-conquer pair merges'
    ],
    icon: 'Scissors',
    problemCount: 4,
    template: {
      title: 'Split-Solve-Merge Divide & Conquer',
      whenToUse: 'Sorted array -> balanced BST, merge sort on linked lists, or k-way list merging.',
      watchOut: 'Find slow/fast midpoint cleanly and sever left.next = None before recursing on linked lists.',
      python: `def divide_conquer(nums: list[int], l: int, r: int):
    if l > r:
        return None
    mid = (l + r) // 2
    node = TreeNode(nums[mid])
    node.left = divide_conquer(nums, l, mid - 1)
    node.right = divide_conquer(nums, mid + 1, r)
    return node`,
      typescript: `function divideConquer(nums: number[], l: number, r: number): TreeNode | null {
  if (l > r) return null;
  const mid = Math.floor((l + r) / 2);
  const node = new TreeNode(nums[mid]);
  node.left = divideConquer(nums, l, mid - 1);
  node.right = divideConquer(nums, mid + 1, r);
  return node;
}`
    },
  },
  {
    slug: 'kadanes-algorithm',
    name: "Kadane's Algorithm",
    description: 'Optimal maximum subarray sum tracking contiguous positive momentum in linear time.',
    keyInvariant: 'At index i, max sum is either extending previous sum or resetting to current element.',
    recognitionCues: [
      'Finding contiguous subarray with largest sum in one pass',
      'Maximum sum circular subarray with wrap-around boundaries'
    ],
    icon: 'TrendingUp',
    problemCount: 2,
    template: {
      title: "Kadane's Local vs Global Max",
      whenToUse: 'Maximum subarray sum in O(N) time and O(1) space (linear or circular).',
      watchOut: 'Initialize best = curr = nums[0] (not 0) so all-negative arrays return the largest negative element.',
      python: `def max_subarray(nums: list[int]) -> int:
    curr = best = nums[0]
    for x in nums[1:]:
        curr = max(x, curr + x)
        best = max(best, curr)
    return best`,
      typescript: `function maxSubarray(nums: number[]): number {
  let curr = nums[0], best = nums[0];
  for (let i = 1; i < nums.length; i++) {
    curr = Math.max(nums[i], curr + nums[i]);
    best = Math.max(best, curr);
  }
  return best;
}`
    },
  },
  {
    slug: 'binary-search',
    name: 'Binary Search',
    description: 'Logarithmic O(log N) search space reduction via monotonic predicate evaluation.',
    keyInvariant: 'Search predicate partitions space into [true, ..., true, false, ..., false].',
    recognitionCues: [
      'Finding target index or insertion position in sorted sequence',
      'Finding peak element or rotation pivot in shifted sorted array',
      'Median of two sorted arrays by binary searching partition splits'
    ],
    icon: 'Search',
    problemCount: 7,
    template: {
      title: 'Monotonic Predicate Binary Search',
      whenToUse: 'Sorted target/range search, rotated arrays, peak finding, or partitioned median.',
      watchOut: 'Decide upfront: inclusive [l, r] with l <= r and mid +- 1, or lower-bound [l, r) with l < r.',
      python: `def binary_search(nums: list[int], target: int) -> int:
    l, r = 0, len(nums) - 1
    while l <= r:
        mid = l + (r - l) // 2
        if nums[mid] == target:
            return mid
        if nums[mid] < target:
            l = mid + 1
        else:
            r = mid - 1
    return -1`,
      typescript: `function binarySearch(nums: number[], target: number): number {
  let l = 0, r = nums.length - 1;
  while (l <= r) {
    const mid = l + ((r - l) >> 1);
    if (nums[mid] === target) return mid;
    if (nums[mid] < target) l = mid + 1;
    else r = mid - 1;
  }
  return -1;
}`
    },
  },
  {
    slug: 'heap',
    name: 'Heap',
    description: 'Priority queue tracking top-k extreme elements or streaming medians in logarithmic time.',
    keyInvariant: 'Root element always maintains min or max invariant for immediate O(1) retrieval.',
    recognitionCues: [
      'Kth largest or smallest element in unsorted array without full sorting',
      'Continuous median calculation from data stream using dual min/max heaps',
      'IPO capital maximization with greedy priority queues'
    ],
    icon: 'Mountain',
    problemCount: 4,
    template: {
      title: 'Bounded Top-K Min-Heap',
      whenToUse: 'Kth largest/smallest, K smallest pairs, IPO greedy selection, or streaming median (two heaps).',
      watchOut: 'In Python heapq is a min-heap; negate values for a max-heap and keep heap size capped at k.',
      python: `import heapq

def kth_largest(nums: list[int], k: int) -> int:
    heap = []
    for x in nums:
        heapq.heappush(heap, x)
        if len(heap) > k:
            heapq.heappop(heap)
    return heap[0]`,
      typescript: `function kthLargest(nums: number[], k: number): number {
  const heap: number[] = [];
  for (const x of nums) {
    heap.push(x);
    heap.sort((a, b) => a - b); // Conceptual min-heap invariant
    if (heap.length > k) heap.shift();
  }
  return heap[0];
}`
    },
  },
  {
    slug: 'bit-manipulation',
    name: 'Bit Manipulation',
    description: 'Bitwise operations (AND, OR, XOR, shifts) for constant-time arithmetic and unique element isolation.',
    keyInvariant: 'XOR self-cancellation: a ^ a = 0 and a ^ 0 = a isolates odd-occurring elements.',
    recognitionCues: [
      'Single non-repeating number where others repeat twice or thrice',
      'Hamming weight: counting number of set 1-bits via n & (n - 1)',
      'Binary addition or bit reversal of 32-bit integers'
    ],
    icon: 'Cpu',
    problemCount: 6,
    template: {
      title: 'Bitwise Mask, Shift & Brian Kernighan',
      whenToUse: 'Odd-occurrence XOR isolation, popcount via n & (n - 1), bit reversal, or bitwise range AND.',
      watchOut: 'In Python, integers have arbitrary precision; mask with & 0xFFFFFFFF when simulating 32-bit unsigned behavior.',
      python: `def hamming_weight(n: int) -> int:
    count = 0
    while n:
        n &= n - 1
        count += 1
    return count`,
      typescript: `function hammingWeight(n: number): number {
  let count = 0;
  while (n !== 0) {
    n &= n - 1;
    count++;
  }
  return count;
}`
    },
  },
  {
    slug: 'math',
    name: 'Math',
    description: 'Numerical algorithms, base arithmetic, geometry, modular arithmetic, and integer square roots.',
    keyInvariant: 'Mathematical properties bypass brute force simulation through direct closed forms or bounds.',
    recognitionCues: [
      'Integer palindrome check without converting number to string',
      'Factorial trailing zeroes by counting factors of 5',
      'Fast exponentiation (Pow(x, n)) using logarithmic binary squaring'
    ],
    icon: 'Calculator',
    problemCount: 6,
    template: {
      title: 'Binary Exponentiation & Digit Arithmetic',
      whenToUse: 'Fast pow(x, n), integer sqrt, factorial trailing zeros, or collinear GCD slopes.',
      watchOut: 'Handle negative exponents (x = 1/x, n = -n) and n == 0 before the squaring loop.',
      python: `def fast_pow(x: float, n: int) -> float:
    if n < 0:
        x, n = 1 / x, -n
    res = 1.0
    while n:
        if n & 1:
            res *= x
        x *= x
        n >>= 1
    return res`,
      typescript: `function fastPow(x: number, n: number): number {
  if (n < 0) { x = 1 / x; n = -n; }
  let res = 1;
  while (n > 0) {
    if (n % 2 === 1) res *= x;
    x *= x;
    n = Math.floor(n / 2);
  }
  return res;
}`
    },
  },
  {
    slug: '1d-dp',
    name: '1D DP',
    description: 'One-dimensional optimal substructure with overlapping subproblems and memoized transitions.',
    keyInvariant: 'State at index i depends on a fixed constant number of previous optimal states.',
    recognitionCues: [
      'Climbing stairs or Fibonacci recurrence: dp[i] = dp[i-1] + dp[i-2]',
      'House Robber: dp[i] = max(dp[i-1], dp[i-2] + nums[i])',
      'Coin Change: minimum coins to achieve target amount'
    ],
    icon: 'ListOrdered',
    problemCount: 5,
    template: {
      title: '1D Bottom-Up Tabulation',
      whenToUse: 'Linear optimal choices (House Robber, Coin Change, Word Break, LIS).',
      watchOut: 'Verify base cases dp[0] and whether unreachable states should be initialized to +inf instead of 0.',
      python: `def min_cost_dp(n: int, coins: list[int]) -> int:
    dp = [float('inf')] * (n + 1)
    dp[0] = 0
    for amt in range(1, n + 1):
        for c in coins:
            if amt >= c:
                dp[amt] = min(dp[amt], dp[amt - c] + 1)
    return -1 if dp[n] == float('inf') else dp[n]`,
      typescript: `function minCostDp(n: number, coins: number[]): number {
  const dp = Array(n + 1).fill(Infinity);
  dp[0] = 0;
  for (let amt = 1; amt <= n; amt++) {
    for (const c of coins) {
      if (amt >= c) dp[amt] = Math.min(dp[amt], dp[amt - c] + 1);
    }
  }
  return dp[n] === Infinity ? -1 : dp[n];
}`
    },
  },
  {
    slug: 'multidimensional-dp',
    name: 'Multidimensional DP',
    description: '2D grid DP, sequence alignment, string edits, and state-machine stock trading with transaction limits.',
    keyInvariant: 'Matrix cell dp[i][j] represents subproblem optimal value up to prefix lengths i and j.',
    recognitionCues: [
      'Minimum path sum or unique paths across a 2D grid with obstacles',
      'Edit distance between two strings with insert/delete/replace operations',
      'Longest palindromic substring or interleaving string validation'
    ],
    icon: 'Table',
    problemCount: 9,
    template: {
      title: '2D Prefix / Grid State Transition',
      whenToUse: 'Grid paths, Edit Distance, Interleaving String, or stock trading with transaction states.',
      watchOut: 'Allocate (m + 1) x (n + 1) when empty-prefix base cases (row 0 / col 0) are needed.',
      python: `def grid_dp(m: int, n: int) -> list[list[int]]:
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])
    return dp`,
      typescript: `function gridDp(m: number, n: number): number[][] {
  const dp = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return dp;
}`
    },
  },
];
