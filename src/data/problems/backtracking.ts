import type { LeetCodeProblem } from '../../types/problem';

export const backtrackingProblems: LeetCodeProblem[] = [
  {
    id: 17,
    slug: 'letter-combinations-of-a-phone-number',
    title: 'Letter Combinations of a Phone Number',
    difficulty: 'Medium',
    pattern: 'backtracking',
    category: 'Backtracking',
    statement: 'Given a string containing digits from 2-9 inclusive, return all possible letter combinations that the number could represent. Return the answer in any order. A mapping of digits to letters (just like on the telephone buttons) is given below. Note that 1 does not map to any letters.',
    examples: [
      {
        input: 'digits = "23"',
        output: '["ad","ae","af","bd","be","bf","cd","ce","cf"]'
      },
      {
        input: 'digits = ""',
        output: '[]'
      },
      {
        input: 'digits = "2"',
        output: '["a","b","c"]'
      }
    ],
    constraints: [
      '0 <= digits.length <= 4',
      'digits[i] is a digit in the range [\'2\', \'9\'].'
    ],
    pitfalls: [
      'Returning [""] instead of [] when digits is empty.',
      'Forgetting to pop from the shared path buffer on backtrack, causing characters from previous branches to leak.'
    ],
    bruteForce: {
      name: 'Iterative Queue Cartesian Product',
      code: `function letterCombinationsBrute(digits: string): string[] {
  if (!digits) return [];
  const map: Record<string, string> = {
    '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
    '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'
  };
  let queue: string[] = [''];
  for (const d of digits) {
    const letters = map[d];
    const nextQueue: string[] = [];
    for (const prefix of queue) {
      for (const char of letters) nextQueue.push(prefix + char);
    }
    queue = nextQueue;
  }
  return queue;
}`,
      pythonCode: `def letter_combinations_brute(digits: str) -> list[str]:
    if not digits:
        return []
    digit_map = {
        '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
        '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',
    }
    queue = ['']
    for d in digits:
        next_queue = []
        for prefix in queue:
            for ch in digit_map[d]:
                next_queue.append(prefix + ch)
        queue = next_queue
    return queue`,
      complexity: {
        time: 'O(4^N * N)',
        space: 'O(4^N * N)'
      },
      explanation: 'Repeatedly builds full Cartesian products across all letters of each digit using queue replacement.'
    },
    optimal: {
      name: 'Recursive DFS Backtracking with String Buffer',
      code: `function letterCombinations(digits: string): string[] {
  if (digits.length === 0) return [];

  const digitMap: Record<string, string> = {
    '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
    '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz'
  };

  const result: string[] = [];
  const currentCombination: string[] = [];

  function backtrack(index: number) {
    if (index === digits.length) {
      result.push(currentCombination.join(''));
      return;
    }

    const letters = digitMap[digits[index]];
    for (let i = 0; i < letters.length; i++) {
      currentCombination.push(letters[i]);
      backtrack(index + 1);
      currentCombination.pop(); // Backtrack
    }
  }

  backtrack(0);
  return result;
}`,
      pythonCode: `def letter_combinations(digits: str) -> list[str]:
    if not digits:
        return []

    digit_map = {
        '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl',
        '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz',
    }
    result: list[str] = []
    path: list[str] = []

    def backtrack(index: int) -> None:
        if index == len(digits):
            result.append(''.join(path))
            return
        for ch in digit_map[digits[index]]:
            path.append(ch)
            backtrack(index + 1)
            path.pop()

    backtrack(0)
    return result`,
      complexity: {
        time: 'O(4^N * N)',
        space: 'O(N) recursion stack'
      },
      explanation: 'Branch recursively on the letters mapped to each digit. Push the letter into a shared path array, recurse on index + 1, and pop the letter upon return to restore state.',
      whyOptimalIsPreferred: 'Maintains a single reusable path buffer in O(N) recursion memory rather than allocating huge intermediate arrays at every step.',
      patternInvariant: 'State restoration invariant: push choice, recurse down sub-tree, pop choice to leave state clean for sibling branches.'
    },
    defaultInputDescription: 'digits = "23"'
  },
  {
    id: 77,
    slug: 'combinations',
    title: 'Combinations',
    difficulty: 'Medium',
    pattern: 'backtracking',
    category: 'Backtracking',
    statement: 'Given two integers n and k, return all possible combinations of k numbers chosen from the range [1, n]. You may return the answer in any order.',
    examples: [
      {
        input: 'n = 4, k = 2',
        output: '[[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]]',
        explanation: '4 choose 2 = 6 combinations.'
      },
      {
        input: 'n = 1, k = 1',
        output: '[[1]]'
      }
    ],
    constraints: [
      '1 <= n <= 20',
      '1 <= k <= n'
    ],
    pitfalls: [
      'Appending the mutable list reference instead of a shallow copy (current[:]), yielding empty or mutated results.',
      'Off-by-one in the pruning upper bound: using n - need instead of n - need + 1 drops valid combinations.',
      'Iterating from 1 on every recursive call instead of start, producing duplicate permutations of the same combination.'
    ],
    bruteForce: {
      name: 'Full Power Set Generation and Filter',
      code: `function combineBrute(n: number, k: number): number[][] {
  const allSubsets: number[][] = [[]];
  for (let i = 1; i <= n; i++) {
    const len = allSubsets.length;
    for (let j = 0; j < len; j++) {
      allSubsets.push([...allSubsets[j], i]);
    }
  }
  return allSubsets.filter(s => s.length === k);
}`,
      pythonCode: `def combine_brute(n: int, k: int) -> list[list[int]]:
    all_subsets: list[list[int]] = [[]]
    for i in range(1, n + 1):
        for j in range(len(all_subsets)):
            all_subsets.append(all_subsets[j] + [i])
    return [s for s in all_subsets if len(s) == k]`,
      complexity: {
        time: 'O(2^N * N)',
        space: 'O(2^N * N)'
      },
      explanation: 'Generates all 2^N possible subsets and filters out subsets whose size is not equal to k.'
    },
    optimal: {
      name: 'Backtracking with Upper-Bound Pruning',
      code: `function combine(n: number, k: number): number[][] {
  const result: number[][] = [];
  const current: number[] = [];

  function backtrack(start: number) {
    if (current.length === k) {
      result.push([...current]);
      return;
    }

    // Pruning: need (k - current.length) more elements, so i can at most be n - (k - current.length) + 1
    const need = k - current.length;
    for (let i = start; i <= n - need + 1; i++) {
      current.push(i);
      backtrack(i + 1);
      current.pop();
    }
  }

  backtrack(1);
  return result;
}`,
      pythonCode: `def combine(n: int, k: int) -> list[list[int]]:
    result: list[list[int]] = []
    current: list[int] = []

    def backtrack(start: int) -> None:
        if len(current) == k:
            result.append(current[:])
            return

        need = k - len(current)
        for i in range(start, n - need + 2):
            current.append(i)
            backtrack(i + 1)
            current.pop()

    backtrack(1)
    return result`,
      complexity: {
        time: 'O(C(n, k) * k)',
        space: 'O(k) recursion stack'
      },
      explanation: 'Iterate from start up to n - need + 1. If not enough numbers remain to complete a combination of size k, prune the loop immediately.',
      whyOptimalIsPreferred: 'Pruning stops unproductive branches that cannot form a complete size-k combination, achieving optimal O(C(n, k) * k) time.',
      patternInvariant: 'Combinatorial pruning bound: upper bound for branch index is n - (k - current.length) + 1.'
    },
    defaultInputDescription: 'n = 4, k = 2'
  },
  {
    id: 46,
    slug: 'permutations',
    title: 'Permutations',
    difficulty: 'Medium',
    pattern: 'backtracking',
    category: 'Backtracking',
    statement: 'Given an array nums of distinct integers, return all the possible permutations. You can return the answer in any order.',
    examples: [
      {
        input: 'nums = [1,2,3]',
        output: '[[1,2,3],[1,3,2],[2,1,3],[2,3,1],[3,1,2],[3,2,1]]'
      },
      {
        input: 'nums = [0,1]',
        output: '[[0,1],[1,0]]'
      },
      {
        input: 'nums = [1]',
        output: '[[1]]'
      }
    ],
    constraints: [
      '1 <= nums.length <= 6',
      '-10 <= nums[i] <= 10',
      'All the integers of nums are unique.'
    ],
    pitfalls: [
      'Forgetting to copy nums (nums[:]) when appending to result, causing all entries to reference the restored array.',
      'Forgetting to swap back nums[first] and nums[i] after recursion, corrupting subsequent sibling branches.'
    ],
    bruteForce: {
      name: 'Permutation Filtering via Array Scanning',
      code: `function permuteBrute(nums: number[]): number[][] {
  const res: number[][] = [];
  function generate(p: number[]) {
    if (p.length === nums.length) { res.push([...p]); return; }
    for (const num of nums) {
      if (!p.includes(num)) {
        p.push(num);
        generate(p);
        p.pop();
      }
    }
  }
  generate([]);
  return res;
}`,
      pythonCode: `def permute_brute(nums: list[int]) -> list[list[int]]:
    res: list[list[int]] = []

    def generate(p: list[int]) -> None:
        if len(p) == len(nums):
            res.append(p[:])
            return
        for num in nums:
            if num not in p:
                p.append(num)
                generate(p)
                p.pop()

    generate([])
    return res`,
      complexity: {
        time: 'O(N * N!)',
        space: 'O(N)'
      },
      explanation: 'Builds permutations by testing p.includes(num) using linear scans on every recursive call.'
    },
    optimal: {
      name: 'In-Place Swap Backtracking',
      code: `function permute(nums: number[]): number[][] {
  const result: number[][] = [];

  function backtrack(first: number) {
    if (first === nums.length) {
      result.push([...nums]);
      return;
    }

    for (let i = first; i < nums.length; i++) {
      // Swap nums[first] and nums[i]
      [nums[first], nums[i]] = [nums[i], nums[first]];
      backtrack(first + 1);
      // Undo swap
      [nums[first], nums[i]] = [nums[i], nums[first]];
    }
  }

  backtrack(0);
  return result;
}`,
      pythonCode: `def permute(nums: list[int]) -> list[list[int]]:
    result: list[list[int]] = []

    def backtrack(first: int) -> None:
        if first == len(nums):
            result.append(nums[:])
            return

        for i in range(first, len(nums)):
            nums[first], nums[i] = nums[i], nums[first]
            backtrack(first + 1)
            nums[first], nums[i] = nums[i], nums[first]

    backtrack(0)
    return result`,
      complexity: {
        time: 'O(N * N!)',
        space: 'O(N) call stack'
      },
      explanation: 'Permute array in-place by swapping nums[first] with each subsequent candidate nums[i]. Recurse on first + 1, then swap back upon return. Zero auxiliary visited flags or arrays required.',
      whyOptimalIsPreferred: 'In-place swap algorithm avoids maintaining boolean visited sets or array slice searches, minimizing memory overhead.',
      patternInvariant: 'In-place permutation invariant: swapping index first with candidate i partitions into fixed prefix and available suffix.'
    },
    defaultInputDescription: 'nums = [1, 2, 3]'
  },
  {
    id: 39,
    slug: 'combination-sum',
    title: 'Combination Sum',
    difficulty: 'Medium',
    pattern: 'backtracking',
    category: 'Backtracking',
    statement: 'Given an array of distinct integers candidates and a target integer target, return a list of all unique combinations of candidates where the chosen numbers sum to target. You may return the answer in any order. The same number may be chosen from candidates an unlimited number of times. Two combinations are unique if the frequency of at least one of the chosen numbers is different.',
    examples: [
      {
        input: 'candidates = [2,3,6,7], target = 7',
        output: '[[2,2,3],[7]]',
        explanation: '2 and 3 are candidates, and 2 + 2 + 3 = 7. Note that 2 can be used multiple times. 7 is a candidate, and 7 = 7. These are the only two combinations.'
      },
      {
        input: 'candidates = [2,3,5], target = 8',
        output: '[[2,2,2,2],[2,3,3],[3,5]]'
      },
      {
        input: 'candidates = [2], target = 1',
        output: '[]'
      }
    ],
    constraints: [
      '1 <= candidates.length <= 30',
      '2 <= candidates[i] <= 40',
      'All elements of candidates are distinct.',
      '1 <= target <= 40'
    ],
    pitfalls: [
      'Passing i + 1 instead of i to backtrack forbids reusing the same candidate multiple times.',
      'Always starting the loop from 0 instead of start generates duplicate permutations such as [2, 3] and [3, 2].',
      'Missing the remaining_target < 0 base case causes infinite recursion.'
    ],
    bruteForce: {
      name: 'Unconstrained Recursion with Hash Set Deduplication',
      code: `function combinationSumBrute(candidates: number[], target: number): number[][] {
  const seen = new Set<string>();
  const res: number[][] = [];
  function search(remain: number, current: number[]) {
    if (remain === 0) {
      const sorted = [...current].sort((a,b) => a-b);
      const key = sorted.join(',');
      if (!seen.has(key)) { seen.add(key); res.push(sorted); }
      return;
    }
    if (remain < 0) return;
    for (const c of candidates) search(remain - c, [...current, c]);
  }
  search(target, []);
  return res;
}`,
      pythonCode: `def combination_sum_brute(candidates: list[int], target: int) -> list[list[int]]:
    seen: set[tuple[int, ...]] = set()
    res: list[list[int]] = []

    def search(remain: int, current: list[int]) -> None:
        if remain == 0:
            key = tuple(sorted(current))
            if key not in seen:
                seen.add(key)
                res.append(list(key))
            return
        if remain < 0:
            return
        for c in candidates:
            search(remain - c, current + [c])

    search(target, [])
    return res`,
      complexity: {
        time: 'O(N^(target / min))',
        space: 'O(target)'
      },
      explanation: 'Branches in all directions without maintaining a non-decreasing index pointer, resulting in duplicate permutations that require set deduplication.'
    },
    optimal: {
      name: 'Ordered Index-Branching Backtracking (Unlimited Reuse)',
      code: `function combinationSum(candidates: number[], target: number): number[][] {
  const result: number[][] = [];
  const current: number[] = [];

  function backtrack(start: number, remainingTarget: number) {
    if (remainingTarget === 0) {
      result.push([...current]);
      return;
    }
    if (remainingTarget < 0) {
      return;
    }

    for (let i = start; i < candidates.length; i++) {
      current.push(candidates[i]);
      // Pass i as start (not i + 1) to permit reuse of the same element
      backtrack(i, remainingTarget - candidates[i]);
      current.pop();
    }
  }

  backtrack(0, target);
  return result;
}`,
      pythonCode: `def combination_sum(candidates: list[int], target: int) -> list[list[int]]:
    result: list[list[int]] = []
    current: list[int] = []

    def backtrack(start: int, remaining_target: int) -> None:
        if remaining_target == 0:
            result.append(current[:])
            return
        if remaining_target < 0:
            return

        for i in range(start, len(candidates)):
            current.append(candidates[i])
            backtrack(i, remaining_target - candidates[i])
            current.pop()

    backtrack(0, target)
    return result`,
      complexity: {
        time: 'O(2^target)',
        space: 'O(target / minCandidate)'
      },
      explanation: 'Enforce index monotonicity by passing start = i into the recursive call. This prevents duplicate permutations like [2, 3, 2] vs [2, 2, 3] while allowing unlimited reuse of the current candidate.',
      whyOptimalIsPreferred: 'Generates only strictly unique combinations without sorting or hash set deduplication.',
      patternInvariant: 'Index monotonicity constraint: only choose elements at index >= current index to eliminate duplicate permutations by construction.'
    },
    defaultInputDescription: 'candidates = [2, 3, 6, 7], target = 7'
  },
  {
    id: 52,
    slug: 'n-queens-ii',
    title: 'N-Queens II',
    difficulty: 'Hard',
    pattern: 'backtracking',
    category: 'Backtracking',
    statement: 'The n-queens puzzle is the problem of placing n queens on an n x n chessboard such that no two queens attack each other. Given an integer n, return the number of distinct solutions to the n-queens puzzle.',
    examples: [
      {
        input: 'n = 4',
        output: '2',
        explanation: 'There are two distinct solutions to the 4-queens puzzle.'
      },
      {
        input: 'n = 1',
        output: '1'
      }
    ],
    constraints: [
      '1 <= n <= 9'
    ],
    pitfalls: [
      'Confusing the two diagonal keys: main diagonals share (r - c) while anti-diagonals share (r + c).',
      'Forgetting to remove c, d1, and d2 from their sets after returning from backtrack(r + 1).'
    ],
    bruteForce: {
      name: 'Full Board Placement Verification',
      code: `function totalNQueensBrute(n: number): number {
  let count = 0;
  function isSafe(queens: number[], row: number, col: number) {
    for (let r = 0; r < row; r++) {
      const c = queens[r];
      if (c === col || Math.abs(c - col) === Math.abs(r - row)) return false;
    }
    return true;
  }
  function place(r: number, queens: number[]) {
    if (r === n) { count++; return; }
    for (let c = 0; c < n; c++) {
      if (isSafe(queens, r, c)) {
        queens.push(c);
        place(r + 1, queens);
        queens.pop();
      }
    }
  }
  place(0, []);
  return count;
}`,
      pythonCode: `def total_n_queens_brute(n: int) -> int:
    count = 0

    def is_safe(queens: list[int], row: int, col: int) -> bool:
        for r in range(row):
            c = queens[r]
            if c == col or abs(c - col) == abs(r - row):
                return False
        return True

    def place(r: int, queens: list[int]) -> None:
        nonlocal count
        if r == n:
            count += 1
            return
        for c in range(n):
            if is_safe(queens, r, c):
                queens.append(c)
                place(r + 1, queens)
                queens.pop()

    place(0, [])
    return count`,
      complexity: {
        time: 'O(N^N)',
        space: 'O(N)'
      },
      explanation: 'Verifies diagonal collisions by scanning all previously placed queens in O(N) at each placement.'
    },
    optimal: {
      name: 'Bitmask / Hash Set Diagonals Backtracking',
      code: `function totalNQueens(n: number): number {
  let count = 0;
  const cols = new Set<number>();
  const diag1 = new Set<number>(); // (r - c)
  const diag2 = new Set<number>(); // (r + c)

  function backtrack(r: number) {
    if (r === n) {
      count++;
      return;
    }

    for (let c = 0; c < n; c++) {
      const d1 = r - c;
      const d2 = r + c;

      if (cols.has(c) || diag1.has(d1) || diag2.has(d2)) {
        continue;
      }

      cols.add(c);
      diag1.add(d1);
      diag2.add(d2);

      backtrack(r + 1);

      cols.delete(c);
      diag1.delete(d1);
      diag2.delete(d2);
    }
  }

  backtrack(0);
  return count;
}`,
      pythonCode: `def total_n_queens(n: int) -> int:
    count = 0
    cols: set[int] = set()
    diag1: set[int] = set()
    diag2: set[int] = set()

    def backtrack(r: int) -> None:
        nonlocal count
        if r == n:
            count += 1
            return

        for c in range(n):
            d1 = r - c
            d2 = r + c
            if c in cols or d1 in diag1 or d2 in diag2:
                continue

            cols.add(c)
            diag1.add(d1)
            diag2.add(d2)
            backtrack(r + 1)
            cols.remove(c)
            diag1.remove(d1)
            diag2.remove(d2)

    backtrack(0)
    return count`,
      complexity: {
        time: 'O(N!)',
        space: 'O(N)'
      },
      explanation: 'Check columns, major diagonals (r - c), and minor diagonals (r + c) in O(1) time using hash sets. Advance row by row, ensuring no two queens ever attack each other.',
      whyOptimalIsPreferred: 'Checks validity in O(1) time per cell rather than O(N) pairwise loops, achieving the theoretical best time bound O(N!).',
      patternInvariant: 'Diagonal coordinates invariant: all cells on the same positive diagonal share (r - c), and on the same negative diagonal share (r + c).'
    },
    defaultInputDescription: 'n = 4'
  },
  {
    id: 22,
    slug: 'generate-parentheses',
    title: 'Generate Parentheses',
    difficulty: 'Medium',
    pattern: 'backtracking',
    category: 'Backtracking',
    statement: 'Given n pairs of parentheses, write a function to generate all combinations of well-formed parentheses.',
    examples: [
      {
        input: 'n = 3',
        output: '["((()))","(()())","(())()","()(())","()()()"]'
      },
      {
        input: 'n = 1',
        output: '["()"]'
      }
    ],
    constraints: [
      '1 <= n <= 8'
    ],
    pitfalls: [
      'Allowing close_count <= n instead of close_count < open_count generates invalid sequences like ")(".',
      'Checking base case at length == n instead of 2 * n stops generation halfway.'
    ],
    bruteForce: {
      name: 'Generate All 2^(2N) Sequences and Validate',
      code: `function generateParenthesisBrute(n: number): string[] {
  const res: string[] = [];
  function isValid(s: string): boolean {
    let bal = 0;
    for (const c of s) {
      if (c === '(') bal++;
      else bal--;
      if (bal < 0) return false;
    }
    return bal === 0;
  }
  function gen(curr: string) {
    if (curr.length === 2 * n) {
      if (isValid(curr)) res.push(curr);
      return;
    }
    gen(curr + '(');
    gen(curr + ')');
  }
  gen('');
  return res;
}`,
      pythonCode: `def generate_parenthesis_brute(n: int) -> list[str]:
    res: list[str] = []

    def is_valid(s: str) -> bool:
        bal = 0
        for c in s:
            bal += 1 if c == '(' else -1
            if bal < 0:
                return False
        return bal == 0

    def gen(curr: str) -> None:
        if len(curr) == 2 * n:
            if is_valid(curr):
                res.append(curr)
            return
        gen(curr + '(')
        gen(curr + ')')

    gen('')
    return res`,
      complexity: {
        time: 'O(2^(2N) * N)',
        space: 'O(N)'
      },
      explanation: 'Generates all 2^(2N) binary bracket sequences and filters using a validity counter.'
    },
    optimal: {
      name: 'Bounded Pruning Backtracking (Open/Close Counters)',
      code: `function generateParenthesis(n: number): string[] {
  const result: string[] = [];

  function backtrack(currentStr: string, openCount: number, closeCount: number) {
    if (currentStr.length === 2 * n) {
      result.push(currentStr);
      return;
    }

    if (openCount < n) {
      backtrack(currentStr + '(', openCount + 1, closeCount);
    }
    if (closeCount < openCount) {
      backtrack(currentStr + ')', openCount, closeCount + 1);
    }
  }

  backtrack('', 0, 0);
  return result;
}`,
      pythonCode: `def generate_parenthesis(n: int) -> list[str]:
    result: list[str] = []

    def backtrack(current_str: str, open_count: int, close_count: int) -> None:
        if len(current_str) == 2 * n:
            result.append(current_str)
            return

        if open_count < n:
            backtrack(current_str + '(', open_count + 1, close_count)
        if close_count < open_count:
            backtrack(current_str + ')', open_count, close_count + 1)

    backtrack('', 0, 0)
    return result`,
      complexity: {
        time: 'O(4^N / sqrt(N)) (Catalan number C_n)',
        space: 'O(N) recursion stack'
      },
      explanation: 'Prune branches immediately: only add \'(\' if openCount < n, and only add \')\' if closeCount < openCount. Every branch generated is guaranteed to be valid.',
      whyOptimalIsPreferred: 'Explores only valid states, generating exactly C_n sequences (the Catalan number) without wasting work on invalid configurations.',
      patternInvariant: 'Parentheses prefix balance invariant: at any point in a valid prefix, closeCount <= openCount <= n.'
    },
    defaultInputDescription: 'n = 3'
  },
  {
    id: 79,
    slug: 'word-search',
    title: 'Word Search',
    difficulty: 'Medium',
    pattern: 'backtracking',
    category: 'Backtracking',
    statement: 'Given an m x n grid of characters board and a string word, return true if word exists in the grid. The word can be constructed from letters of sequentially adjacent cells, where adjacent cells are horizontally or vertically neighboring. The same letter cell may not be used more than once.',
    examples: [
      {
        input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"',
        output: 'true'
      },
      {
        input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "SEE"',
        output: 'true'
      },
      {
        input: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCB"',
        output: 'false'
      }
    ],
    constraints: [
      'm == board.length',
      'n = board[i].length',
      '1 <= m, n <= 6',
      '1 <= word.length <= 15',
      'board and word consists of only lowercase and uppercase English letters.'
    ],
    pitfalls: [
      'Forgetting to restore board[r][c] after a failed branch permanently blocks that cell for other starting paths.',
      'Checking k == len(word) after bounds/character checks can miss a valid match on the final cell if out-of-bounds neighbors are explored.'
    ],
    bruteForce: {
      name: 'Separate Visited Matrix Allocation per Branch',
      code: `function existBrute(board: string[][], word: string): boolean {
  const m = board.length, n = board[0].length;
  function dfs(r: number, c: number, k: number, visited: Set<string>): boolean {
    if (k === word.length) return true;
    if (r < 0 || r >= m || c < 0 || c >= n) return false;
    const key = \`\${r},\${c}\`;
    if (visited.has(key) || board[r][c] !== word[k]) return false;
    const nextVis = new Set(visited);
    nextVis.add(key);
    return dfs(r+1,c,k+1,nextVis) || dfs(r-1,c,k+1,nextVis) || dfs(r,c+1,k+1,nextVis) || dfs(r,c-1,k+1,nextVis);
  }
  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (dfs(r, c, 0, new Set())) return true;
    }
  }
  return false;
}`,
      pythonCode: `def exist_brute(board: list[list[str]], word: str) -> bool:
    m, n = len(board), len(board[0])

    def dfs(r: int, c: int, k: int, visited: frozenset[tuple[int, int]]) -> bool:
        if k == len(word):
            return True
        if r < 0 or r >= m or c < 0 or c >= n:
            return False
        if (r, c) in visited or board[r][c] != word[k]:
            return False
        next_vis = visited | {(r, c)}
        return (
            dfs(r + 1, c, k + 1, next_vis)
            or dfs(r - 1, c, k + 1, next_vis)
            or dfs(r, c + 1, k + 1, next_vis)
            or dfs(r, c - 1, k + 1, next_vis)
        )

    for r in range(m):
        for c in range(n):
            if dfs(r, c, 0, frozenset()):
                return True
    return False`,
      complexity: {
        time: 'O(M * N * 4^L * L)',
        space: 'O(L^2)'
      },
      explanation: 'Allocates new visited sets on each recursive call, causing heavy garbage collection and slow copying.'
    },
    optimal: {
      name: 'In-Place Character Mutation Backtracking',
      code: `function exist(board: string[][], word: string): boolean {
  const m = board.length;
  const n = board[0].length;

  function dfs(r: number, c: number, k: number): boolean {
    if (k === word.length) return true;
    if (r < 0 || r >= m || c < 0 || c >= n || board[r][c] !== word[k]) {
      return false;
    }

    const temp = board[r][c];
    board[r][c] = '#'; // Mark as visited in-place

    const found = (
      dfs(r + 1, c, k + 1) ||
      dfs(r - 1, c, k + 1) ||
      dfs(r, c + 1, k + 1) ||
      dfs(r, c - 1, k + 1)
    );

    board[r][c] = temp; // Restore original character
    return found;
  }

  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (board[r][c] === word[0] && dfs(r, c, 0)) {
        return true;
      }
    }
  }

  return false;
}`,
      pythonCode: `def exist(board: list[list[str]], word: str) -> bool:
    m, n = len(board), len(board[0])

    def dfs(r: int, c: int, k: int) -> bool:
        if k == len(word):
            return True
        if r < 0 or r >= m or c < 0 or c >= n or board[r][c] != word[k]:
            return False

        temp = board[r][c]
        board[r][c] = '#'
        found = (
            dfs(r + 1, c, k + 1)
            or dfs(r - 1, c, k + 1)
            or dfs(r, c + 1, k + 1)
            or dfs(r, c - 1, k + 1)
        )
        board[r][c] = temp
        return found

    for r in range(m):
        for c in range(n):
            if board[r][c] == word[0] and dfs(r, c, 0):
                return True
    return False`,
      complexity: {
        time: 'O(M * N * 3^L)',
        space: 'O(L) recursion stack'
      },
      explanation: 'Temporarily overwrite board[r][c] with \'#\' to mark as visited in-place, recurse in 4 directions on k + 1, and restore the original character on backtrack.',
      whyOptimalIsPreferred: 'Modifies board in-place with zero memory allocation, reducing auxiliary space to the call stack depth O(L).',
      patternInvariant: 'In-place state marking: mutating the active grid cell to a sentinel (#) and restoring on return eliminates auxiliary visited sets.'
    },
    defaultInputDescription: 'board = [["A","B","C","E"],["S","F","C","S"],["A","D","E","E"]], word = "ABCCED"'
  }
];
