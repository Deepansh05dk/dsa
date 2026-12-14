import type { SchemaRole } from '../types/problem';

export interface ProblemSchemaEntry {
  schemaRole: SchemaRole;
  anchorId?: number;
  deltaNote?: string;
}

/**
 * Schema compression map across all 150 LeetCode problems:
 * - ~30 Anchor problems represent canonical algorithmic schemas.
 * - ~120 Delta problems link to an Anchor with a 1-sentence Delta describing what changes.
 */
export const PROBLEM_SCHEMA_MAP: Record<number, ProblemSchemaEntry> = {
  // === 1D DP (5) ===
  70: { schemaRole: 'anchor' }, // Climbing Stairs (rolling 2-state Fibonacci DP)
  198: { schemaRole: 'anchor' }, // House Robber (pick/skip 1D DP)
  322: { schemaRole: 'anchor' }, // Coin Change (unbounded knapsack / min-state DP)
  139: { schemaRole: 'delta', anchorId: 322, deltaNote: 'Boolean reachability dp[i] = any(dp[i - len(w)] and s[i-len(w):i] == w) over dictionary words.' },
  300: { schemaRole: 'delta', anchorId: 198, deltaNote: 'Compare against all earlier j < i where nums[j] < nums[i] (or maintain tails array with binary search for O(N log N)).' },

  // === Array / String (24) ===
  26: { schemaRole: 'anchor' }, // Remove Duplicates from Sorted Array (in-place read/write pointer)
  88: { schemaRole: 'delta', anchorId: 26, deltaNote: 'Write from the back (index m + n - 1) descending so unread elements in nums1 are never overwritten.' },
  27: { schemaRole: 'delta', anchorId: 26, deltaNote: 'Overwrite nums[write] whenever nums[read] != val instead of checking against previous element.' },
  80: { schemaRole: 'delta', anchorId: 26, deltaNote: 'Compare nums[read] against nums[write - 2] instead of nums[write - 1] to allow at most two duplicates.' },
  189: { schemaRole: 'delta', anchorId: 26, deltaNote: 'Reverse the whole array, then reverse [0..k-1] and [k..n-1] in-place (after k %= n).' },
  169: { schemaRole: 'anchor' }, // Majority Element (Boyer-Moore voting / frequency invariant)
  121: { schemaRole: 'anchor' }, // Best Time to Buy and Sell Stock (running prefix min + max profit)
  122: { schemaRole: 'delta', anchorId: 121, deltaNote: 'Sum every positive adjacent gain max(0, prices[i] - prices[i - 1]) instead of tracking one global min.' },
  55: { schemaRole: 'anchor' }, // Jump Game (greedy farthest-reachable index)
  45: { schemaRole: 'delta', anchorId: 55, deltaNote: 'Track currentJumpEnd; increment jumps and advance boundary to farthest whenever i reaches currentJumpEnd.' },
  274: { schemaRole: 'delta', anchorId: 169, deltaNote: 'Bucket-count citations capped at n, then scan from n down until cumulative papers >= h.' },
  380: { schemaRole: 'delta', anchorId: 26, deltaNote: 'Pair a dynamic array with a value->index map; delete in O(1) by swapping with the last element and popping.' },
  238: { schemaRole: 'anchor' }, // Product of Array Except Self (prefix/suffix two-pass)
  134: { schemaRole: 'delta', anchorId: 55, deltaNote: 'If total gas >= total cost a unique start exists; reset start = i + 1 whenever running tank drops < 0.' },
  135: { schemaRole: 'delta', anchorId: 238, deltaNote: 'Run two passes (left-to-right then right-to-left) taking max whenever neighbor rating is strictly higher.' },
  42: { schemaRole: 'delta', anchorId: 167, deltaNote: 'Track leftMax and rightMax walls inward; trap water at the shorter wall side each step.' },
  13: { schemaRole: 'anchor' }, // Roman to Integer (linear string scan / lookahead)
  12: { schemaRole: 'delta', anchorId: 13, deltaNote: 'Greedily subtract descending (value, symbol) pairs including subtractive 900/400/90/40/9/4 tokens.' },
  58: { schemaRole: 'delta', anchorId: 13, deltaNote: 'Scan backward from the end, skip trailing spaces, then count non-space characters.' },
  14: { schemaRole: 'delta', anchorId: 13, deltaNote: 'Compare character i across all strings vertically (or sort first/last strings and compare ends).' },
  151: { schemaRole: 'delta', anchorId: 13, deltaNote: 'Trim/split words ignoring extra whitespace and reverse word order (or reverse string + reverse each word).' },
  6: { schemaRole: 'delta', anchorId: 13, deltaNote: 'Maintain numRows string buffers and flip step direction (+1 / -1) at row 0 and row numRows - 1.' },
  28: { schemaRole: 'delta', anchorId: 13, deltaNote: 'Slide window of len(needle) (or build KMP LPS array) to match needle inside haystack.' },
  68: { schemaRole: 'delta', anchorId: 13, deltaNote: 'Greedily pack words per line, then distribute gap spaces evenly (left-biased) except left-aligning the last line.' },

  // === Two Pointers (5) ===
  125: { schemaRole: 'anchor' }, // Valid Palindrome (inward symmetric pointers)
  392: { schemaRole: 'delta', anchorId: 125, deltaNote: 'Move two parallel forward pointers across s and t, advancing pS only on character match.' },
  167: { schemaRole: 'anchor' }, // Two Sum II (sorted inward monotonic pointers)
  11: { schemaRole: 'delta', anchorId: 167, deltaNote: 'Compute width * min(h[L], h[R]) and always move the pointer with the smaller height inward.' },
  15: { schemaRole: 'delta', anchorId: 167, deltaNote: 'Sort array, fix nums[i], run Two Sum II for target = -nums[i], and skip duplicate i and L values.' },

  // === Sliding Window (4) ===
  209: { schemaRole: 'anchor' }, // Minimum Size Subarray Sum (shrink-while-valid min window)
  3: { schemaRole: 'anchor' }, // Longest Substring Without Repeating Characters (shrink-until-valid max window)
  30: { schemaRole: 'delta', anchorId: 3, deltaNote: 'Run word-length-aligned sliding windows across wordLen offsets with a word-frequency map.' },
  76: { schemaRole: 'delta', anchorId: 209, deltaNote: 'Track matched character count against target frequency map; shrink L while have == need to minimize window.' },

  // === Matrix (5) ===
  54: { schemaRole: 'anchor' }, // Spiral Matrix (4-wall shrinking boundary traversal)
  48: { schemaRole: 'delta', anchorId: 54, deltaNote: 'Transpose along main diagonal (swap [r][c] with [c][r]) then reverse each row for 90-degree clockwise turn.' },
  36: { schemaRole: 'delta', anchorId: 54, deltaNote: 'Track seen digits in rows[r], cols[c], and boxes[(r//3, c//3)] sets in a single pass.' },
  73: { schemaRole: 'anchor' }, // Set Matrix Zeroes (in-place O(1) state markers)
  289: { schemaRole: 'delta', anchorId: 73, deltaNote: 'Encode state transitions in-place with temporary markers (e.g. 2 = alive->dead, 3 = dead->alive) before normalizing.' },

  // === Hashmap (9) ===
  1: { schemaRole: 'anchor' }, // Two Sum (complement map)
  242: { schemaRole: 'anchor' }, // Valid Anagram (frequency map / signature)
  383: { schemaRole: 'delta', anchorId: 242, deltaNote: 'Verify magazine letter counts cover every character in ransomNote (no exact-equality check).' },
  205: { schemaRole: 'delta', anchorId: 242, deltaNote: 'Maintain two maps s->t and t->s (bijection) to forbid two characters mapping to the same target.' },
  290: { schemaRole: 'delta', anchorId: 242, deltaNote: 'Bidirectional bijection check (char->word and word->char) across pattern characters and space-split words.' },
  49: { schemaRole: 'delta', anchorId: 242, deltaNote: 'Key dictionary buckets by sorted string or 26-int frequency tuple to cluster anagrams.' },
  202: { schemaRole: 'delta', anchorId: 1, deltaNote: 'Track seen sums in a hash set (or Floyd fast/slow pointers) to detect non-1 cycles.' },
  219: { schemaRole: 'delta', anchorId: 1, deltaNote: 'Store last seen index (or keep a k-sized sliding set) and check i - seen[val] <= k.' },
  128: { schemaRole: 'delta', anchorId: 1, deltaNote: 'Put all numbers in a Set; only count upward streaks from roots where (num - 1) is absent.' },

  // === Intervals (4) ===
  56: { schemaRole: 'anchor' }, // Merge Intervals (sort by start + greedy merge)
  228: { schemaRole: 'delta', anchorId: 56, deltaNote: 'Array is already sorted; group consecutive numbers where nums[i] == nums[i-1] + 1 into "a->b" ranges.' },
  57: { schemaRole: 'delta', anchorId: 56, deltaNote: 'Append non-overlapping left intervals, merge overlapping ones into newInterval, then append remaining right intervals.' },
  452: { schemaRole: 'delta', anchorId: 56, deltaNote: 'Sort by end coordinate instead of start; shoot a new arrow whenever nextStart > currentArrowEnd.' },

  // === Stack (5) ===
  20: { schemaRole: 'anchor' }, // Valid Parentheses (delimiter matching stack)
  71: { schemaRole: 'delta', anchorId: 20, deltaNote: 'Split by "/", pop stack on "..", ignore "" and ".", then join with leading "/".' },
  155: { schemaRole: 'delta', anchorId: 20, deltaNote: 'Store (val, runningMin) pairs on the stack so getMin() stays O(1) across pushes and pops.' },
  150: { schemaRole: 'delta', anchorId: 20, deltaNote: 'Push numbers; on operator pop b then a (watch operand order for - and /!) and truncate division toward zero.' },
  224: { schemaRole: 'delta', anchorId: 20, deltaNote: 'Maintain running result, current sign, and push (prevResult, prevSign) onto stack at "(".' },

  // === Linked List (11) ===
  141: { schemaRole: 'anchor' }, // Linked List Cycle (Floyd fast/slow pointers)
  21: { schemaRole: 'anchor' }, // Merge Two Sorted Lists (dummy sentinel + splice)
  92: { schemaRole: 'anchor' }, // Reverse Linked List II (in-place pointer reversal)
  2: { schemaRole: 'delta', anchorId: 21, deltaNote: 'Walk both lists with a dummy head, propagating carry = total // 10 until both lists and carry are 0.' },
  138: { schemaRole: 'delta', anchorId: 21, deltaNote: 'Map old_node -> copy_node (or interleave clones A->A\'->B->B\') before wiring next and random pointers.' },
  25: { schemaRole: 'delta', anchorId: 92, deltaNote: 'Verify k nodes remain before reversing each k-group subsegment and re-attaching groupPrev.' },
  19: { schemaRole: 'delta', anchorId: 141, deltaNote: 'Advance fast n+1 steps ahead of slow from dummy so slow lands right before the node to delete.' },
  82: { schemaRole: 'delta', anchorId: 21, deltaNote: 'Use dummy sentinel; when curr.next.val == curr.next.next.val, skip all nodes matching that duplicate value.' },
  61: { schemaRole: 'delta', anchorId: 141, deltaNote: 'Compute length and k %= length, close list into a ring, then break after (length - k) steps.' },
  86: { schemaRole: 'delta', anchorId: 21, deltaNote: 'Maintain two dummy lists (before < x and after >= x) and concatenate beforeTail.next = afterDummy.next.' },
  146: { schemaRole: 'delta', anchorId: 92, deltaNote: 'Combine key->Node hashmap with a doubly linked list (or OrderedDict) for O(1) move-to-front and tail eviction.' },

  // === Binary Tree General (14) ===
  104: { schemaRole: 'anchor' }, // Maximum Depth of Binary Tree (post-order subtree recursion)
  105: { schemaRole: 'anchor' }, // Construct Binary Tree from Preorder and Inorder (index-map tree reconstruction)
  100: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Recurse simultaneously on (p.left, q.left) and (p.right, q.right), checking structural and value equality.' },
  226: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Swap node.left and node.right while recursing over both subtrees.' },
  101: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Mirror-compare (left.left, right.right) and (left.right, right.left) recursively.' },
  106: { schemaRole: 'delta', anchorId: 105, deltaNote: 'Root comes from the end of postorder; build the right subtree before the left subtree when popping from rear.' },
  117: { schemaRole: 'delta', anchorId: 102, deltaNote: 'Use level-order traversal (or dummy head + next-level pointer) to wire node.next across each depth.' },
  114: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Reverse post-order (right, left, root) tracking prev node, or rewire left subtree tail to node.right.' },
  112: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Subtract node.val down root-to-leaf paths and check leaf condition (!left && !right && rem == 0).' },
  129: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Pass running = running * 10 + node.val downward and sum values at leaves.' },
  124: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Clamp negative child gains to 0, update global max with left + node.val + right, return single-branch gain.' },
  173: { schemaRole: 'delta', anchorId: 98, deltaNote: 'Simulate iterative inorder DFS with an explicit stack pushing left spines lazily on next().' },
  222: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Compare leftmost and rightmost depths; if equal return 2^h - 1 in O(1) for that subtree, else recurse.' },
  236: { schemaRole: 'delta', anchorId: 104, deltaNote: 'Return node if it equals p or q; if both left and right return non-null, current node is LCA.' },

  // === Binary Tree BFS (4) ===
  102: { schemaRole: 'anchor' }, // Binary Tree Level Order Traversal (queue-size snapshot BFS)
  199: { schemaRole: 'delta', anchorId: 102, deltaNote: 'Run level-snapshot BFS and record only the last node popped at each level (i == levelSize - 1).' },
  637: { schemaRole: 'delta', anchorId: 102, deltaNote: 'Accumulate levelSum across the levelSize snapshot and append levelSum / levelSize.' },
  103: { schemaRole: 'delta', anchorId: 102, deltaNote: 'Reverse (or fill from right-to-left) the level array on odd depth levels.' },

  // === Binary Search Tree (3) ===
  98: { schemaRole: 'anchor' }, // Validate Binary Search Tree (bounds / inorder BST property)
  530: { schemaRole: 'delta', anchorId: 98, deltaNote: 'Inorder traversal yields sorted keys; track prev value and minimize node.val - prev.' },
  230: { schemaRole: 'delta', anchorId: 98, deltaNote: 'Inorder traversal visits keys ascending; decrement k and stop as soon as k == 0.' },

  // === Graph General (6) ===
  200: { schemaRole: 'anchor' }, // Number of Islands (grid flood-fill DFS)
  207: { schemaRole: 'anchor' }, // Course Schedule (directed cycle / Kahn topological sort)
  130: { schemaRole: 'delta', anchorId: 200, deltaNote: 'Flood-fill only from border "O" cells to mark safe cells, then flip remaining "O"s to "X".' },
  133: { schemaRole: 'delta', anchorId: 200, deltaNote: 'Map oldNode -> clonedNode before recursing neighbors so cyclic edges reuse existing clones.' },
  399: { schemaRole: 'delta', anchorId: 200, deltaNote: 'Model equations as weighted directed graph (u->v: val, v->u: 1/val) and multiply edge weights along DFS/BFS path.' },
  210: { schemaRole: 'delta', anchorId: 207, deltaNote: 'Identical Kahn in-degree BFS, returning the popped ordering if its length equals numCourses.' },

  // === Graph BFS (3) ===
  127: { schemaRole: 'anchor' }, // Word Ladder (unweighted state-space shortest-path BFS)
  909: { schemaRole: 'delta', anchorId: 127, deltaNote: 'BFS over square numbers 1..n^2 with 1..6 die transitions, mapping square ID to (r, c) snake-grid coordinates.' },
  433: { schemaRole: 'delta', anchorId: 127, deltaNote: 'Same single-character mutation BFS over 8-char ACGT strings constrained to the bank set.' },

  // === Trie (3) ===
  208: { schemaRole: 'anchor' }, // Implement Trie (Prefix Tree)
  211: { schemaRole: 'delta', anchorId: 208, deltaNote: 'Branch DFS across all node.children keys whenever the search character is wildcard ".".' },
  212: { schemaRole: 'delta', anchorId: 208, deltaNote: 'Build a Trie from words, run 4-dir grid backtracking pruning paths missing from Trie, and remove matched leaves.' },

  // === Backtracking (7) ===
  77: { schemaRole: 'anchor' }, // Combinations (start-index choose-explore-undo)
  17: { schemaRole: 'delta', anchorId: 77, deltaNote: 'Branch across digit-to-letters mapping at depth idx rather than scanning start..n.' },
  46: { schemaRole: 'delta', anchorId: 77, deltaNote: 'Loop all indices 0..n-1 with a used[] boolean array instead of advancing a start index.' },
  39: { schemaRole: 'delta', anchorId: 77, deltaNote: 'Recurse with the same index i (allowing reuse) until remaining target == 0 or < 0.' },
  52: { schemaRole: 'delta', anchorId: 77, deltaNote: 'Place 1 queen per row tracking occupied cols, (r - c) diagonals, and (r + c) anti-diagonals in O(1).' },
  22: { schemaRole: 'delta', anchorId: 77, deltaNote: 'Branch "(" when open < n and ")" only when close < open.' },
  79: { schemaRole: 'delta', anchorId: 200, deltaNote: 'Backtrack 4-directionally from matching cells, restoring the temporarily marked cell on return.' },

  // === Divide & Conquer (4) ===
  148: { schemaRole: 'anchor' }, // Sort List (split midpoint + merge two halves)
  108: { schemaRole: 'delta', anchorId: 148, deltaNote: 'Pick mid = (l + r) // 2 as root and build left/right subtrees on [l, mid-1] and [mid+1, r].' },
  427: { schemaRole: 'delta', anchorId: 148, deltaNote: 'Recurse on 4 quadrants; if all 4 are leaves with the same val, collapse into a single leaf.' },
  23: { schemaRole: 'delta', anchorId: 148, deltaNote: 'Pairwise merge adjacent lists bottom-up in log(k) rounds (or use a k-sized min-heap).' },

  // === Kadane's Algorithm (2) ===
  53: { schemaRole: 'anchor' }, // Maximum Subarray
  918: { schemaRole: 'delta', anchorId: 53, deltaNote: 'Take max(maxKadane, totalSum - minKadane) to cover wrap-around, guarding when all numbers are negative.' },

  // === Binary Search (7) ===
  35: { schemaRole: 'anchor' }, // Search Insert Position (standard lower-bound binary search)
  33: { schemaRole: 'anchor' }, // Search in Rotated Sorted Array (half-sorted predicate)
  74: { schemaRole: 'delta', anchorId: 35, deltaNote: 'Treat m x n matrix as virtual 1D sorted array using row = mid // n, col = mid % n.' },
  162: { schemaRole: 'delta', anchorId: 35, deltaNote: 'Compare nums[mid] vs nums[mid + 1] to move toward the ascending slope where a peak is guaranteed.' },
  34: { schemaRole: 'delta', anchorId: 35, deltaNote: 'Run biased binary search twice: continue left on match for first index, right on match for last index.' },
  153: { schemaRole: 'delta', anchorId: 33, deltaNote: 'Compare nums[mid] vs nums[right]: if nums[mid] > nums[right] pivot is right, else r = mid.' },
  4: { schemaRole: 'delta', anchorId: 33, deltaNote: 'Binary search partition cut i on the smaller array so maxLeft <= minRight across both arrays.' },

  // === Heap (4) ===
  215: { schemaRole: 'anchor' }, // Kth Largest Element in an Array (bounded min-heap of size k)
  373: { schemaRole: 'delta', anchorId: 215, deltaNote: 'Seed min-heap with (nums1[i] + nums2[0], i, 0) and push next pair (i, j + 1) on each pop.' },
  295: { schemaRole: 'delta', anchorId: 215, deltaNote: 'Balance a lower max-heap and upper min-heap within size difference <= 1 to read median in O(1).' },
  502: { schemaRole: 'delta', anchorId: 215, deltaNote: 'Sort projects by min capital; unlock affordable ones into a max-heap of profits up to k times.' },

  // === Bit Manipulation (6) ===
  136: { schemaRole: 'anchor' }, // Single Number (XOR self-cancellation)
  191: { schemaRole: 'anchor' }, // Number of 1 Bits (bit mask & shift)
  190: { schemaRole: 'delta', anchorId: 191, deltaNote: 'Shift result left and OR with (n & 1), repeating 32 times while shifting n right.' },
  67: { schemaRole: 'delta', anchorId: 191, deltaNote: 'Walk both binary strings from right to left adding bitA + bitB + carry.' },
  137: { schemaRole: 'delta', anchorId: 136, deltaNote: 'Sum bit counts mod 3 per bit position (or track ones/twos bitmasks) to cancel triples.' },
  201: { schemaRole: 'delta', anchorId: 191, deltaNote: 'Shift left and right rightward together until left == right to find the common binary prefix.' },

  // === Math (6) ===
  50: { schemaRole: 'anchor' }, // Pow(x, n) (binary exponentiation)
  9: { schemaRole: 'delta', anchorId: 50, deltaNote: 'Reverse only the right half of digits while x > reversedHalf to avoid overflow and string allocation.' },
  66: { schemaRole: 'delta', anchorId: 50, deltaNote: 'Walk digits right-to-left turning 9s to 0s; return early on first digit < 9, else prepend 1.' },
  172: { schemaRole: 'delta', anchorId: 50, deltaNote: 'Sum n // 5 + n // 25 + n // 125... since factors of 5 always limit trailing zeroes.' },
  69: { schemaRole: 'delta', anchorId: 35, deltaNote: 'Binary search mid in [0, x] checking mid * mid <= x.' },
  149: { schemaRole: 'delta', anchorId: 1, deltaNote: 'Reduce (dx, dy) by gcd from each anchor point and count max collinear slope frequency in a hashmap.' },

  // === Multidimensional DP (9) ===
  64: { schemaRole: 'anchor' }, // Minimum Path Sum (2D grid DP)
  72: { schemaRole: 'anchor' }, // Edit Distance (2D sequence alignment DP)
  120: { schemaRole: 'delta', anchorId: 64, deltaNote: 'Iterate bottom-up from second-to-last row: dp[c] = triangle[r][c] + min(dp[c], dp[c + 1]).' },
  63: { schemaRole: 'delta', anchorId: 64, deltaNote: 'Sum paths from top and left cells, resetting dp[r][c] = 0 whenever grid[r][c] == 1.' },
  5: { schemaRole: 'delta', anchorId: 72, deltaNote: 'Expand around each of 2n - 1 centers (or fill diagonal DP dp[l][r] = s[l]==s[r] and dp[l+1][r-1]).' },
  97: { schemaRole: 'delta', anchorId: 72, deltaNote: 'dp[i][j] = (dp[i-1][j] and s1[i-1]==s3[i+j-1]) or (dp[i][j-1] and s2[j-1]==s3[i+j-1]).' },
  123: { schemaRole: 'delta', anchorId: 121, deltaNote: 'Track 4 state variables (buy1, sell1, buy2, sell2) updated in order across each price.' },
  188: { schemaRole: 'delta', anchorId: 121, deltaNote: 'Track buy[k+1] and sell[k+1] state arrays across each price (or greedy sum if k >= n//2).' },
  221: { schemaRole: 'delta', anchorId: 64, deltaNote: 'If cell == "1", dp[r][c] = 1 + min(top, left, top-left) and track maxSide^2.' },
};
