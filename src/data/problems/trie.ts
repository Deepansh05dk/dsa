import type { LeetCodeProblem } from '../../types/problem';

export const trieProblems: LeetCodeProblem[] = [
  {
    id: 208,
    slug: 'implement-trie-prefix-tree',
    title: 'Implement Trie (Prefix Tree)',
    difficulty: 'Medium',
    pattern: 'trie',
    category: 'Trie',
    statement: 'A trie (pronounced as "try") or prefix tree is a tree data structure used to efficiently store and retrieve keys in a dataset of strings. There are various applications of this data structure, such as autocomplete and spellchecker. Implement the Trie class: Trie() Initializes the trie object. void insert(String word) Inserts the string word into the trie. boolean search(String word) Returns true if the string word is in the trie (i.e., was inserted before), and false otherwise. boolean startsWith(String prefix) Returns true if there is a previously inserted string word that has the prefix prefix, and false otherwise.',
    examples: [
      {
        input: '["Trie", "insert", "search", "search", "startsWith", "insert", "search"], [[], ["apple"], ["apple"], ["app"], ["app"], ["app"], ["app"]]',
        output: '[null, null, true, false, true, null, true]',
        explanation: 'Trie trie = new Trie(); trie.insert("apple"); trie.search("apple"); // return True; trie.search("app"); // return False; trie.startsWith("app"); // return True; trie.insert("app"); trie.search("app"); // return True'
      }
    ],
    constraints: [
      '1 <= word.length, prefix.length <= 2000',
      'word and prefix consist only of lowercase English letters.',
      'At most 3 * 10^4 calls in total will be made to insert, search, and startsWith.'
    ],
    pitfalls: [
      'Returning True in search() without checking node.is_end falsely matches stored prefixes like "app" after inserting "apple".',
      'Overwriting or sharing TrieNode mutable dicts via class-level defaults corrupts all nodes simultaneously.'
    ],
    bruteForce: {
      name: 'Set Storage and Linear Prefix Scan',
      code: `class TrieBrute {
  private words = new Set<string>();
  insert(word: string): void { this.words.add(word); }
  search(word: string): boolean { return this.words.has(word); }
  startsWith(prefix: string): boolean {
    for (const w of this.words) {
      if (w.startsWith(prefix)) return true;
    }
    return false;
  }
}`,
      pythonCode: `class TrieBrute:
    def __init__(self) -> None:
        self.words: set[str] = set()

    def insert(self, word: str) -> None:
        self.words.add(word)

    def search(self, word: str) -> bool:
        return word in self.words

    def startsWith(self, prefix: str) -> bool:
        return any(w.startswith(prefix) for w in self.words)`,
      complexity: {
        time: 'insert: O(1), search: O(1), startsWith: O(N * L)',
        space: 'O(N * L)'
      },
      explanation: 'Stores words in a Hash Set. Checking startsWith requires scanning every word in the dictionary.'
    },
    optimal: {
      name: '26-Branch Character Prefix Tree',
      code: `class TrieNode {
  children: Map<string, TrieNode> = new Map();
  isEnd: boolean = false;
}

class Trie {
  private root: TrieNode;

  constructor() {
    this.root = new TrieNode();
  }

  insert(word: string): void {
    let node = this.root;
    for (const char of word) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNode());
      }
      node = node.children.get(char)!;
    }
    node.isEnd = true;
  }

  search(word: string): boolean {
    let node = this.root;
    for (const char of word) {
      if (!node.children.has(char)) return false;
      node = node.children.get(char)!;
    }
    return node.isEnd;
  }

  startsWith(prefix: string): boolean {
    let node = this.root;
    for (const char of prefix) {
      if (!node.children.has(char)) return false;
      node = node.children.get(char)!;
    }
    return true;
  }
}`,
      pythonCode: `class TrieNode:
    def __init__(self) -> None:
        self.children: dict[str, 'TrieNode'] = {}
        self.is_end: bool = False


class Trie:
    def __init__(self) -> None:
        self.root = TrieNode()

    def insert(self, word: str) -> None:
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNode()
            node = node.children[ch]
        node.is_end = True

    def search(self, word: str) -> bool:
        node = self.root
        for ch in word:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return node.is_end

    def startsWith(self, prefix: str) -> bool:
        node = self.root
        for ch in prefix:
            if ch not in node.children:
                return False
            node = node.children[ch]
        return True`,
      complexity: {
        time: 'O(L) for all operations',
        space: 'O(N * L)'
      },
      explanation: 'Each node branches across 26 lowercase English letters. Word insertion, exact search, and prefix testing all execute in O(L) time where L is word length, independent of dictionary size.',
      whyOptimalIsPreferred: 'Guarantees O(L) prefix querying regardless of how many words are stored, eliminating costly linear dictionary scans.',
      patternInvariant: 'Prefix tree sharing: words with common prefixes share common path nodes down from the root.'
    },
    defaultInputDescription: 'insert("apple"), search("apple"), search("app"), startsWith("app")'
  },
  {
    id: 211,
    slug: 'design-add-and-search-words-data-structure',
    title: 'Design Add and Search Words Data Structure',
    difficulty: 'Medium',
    pattern: 'trie',
    category: 'Trie',
    statement: 'Design a data structure that supports adding new words and finding if a string matches any previously added string. Implement the WordDictionary class: WordDictionary() Initializes the object. void addWord(word) Adds word to the data structure, it can be matched later. bool search(word) Returns true if there is any string in the data structure that matches word where dots \'.\' may be matched with any letter.',
    examples: [
      {
        input: '["WordDictionary","addWord","addWord","addWord","search","search","search","search"], [[],["bad"],["dad"],["mad"],["pad"],["bad"],[".ad"],["b.."]]',
        output: '[null,null,null,null,false,true,true,true]',
        explanation: 'WordDictionary wordDictionary = new WordDictionary(); wordDictionary.addWord("bad"); wordDictionary.addWord("dad"); wordDictionary.addWord("mad"); wordDictionary.search("pad"); // return False; wordDictionary.search("bad"); // return True; wordDictionary.search(".ad"); // return True; wordDictionary.search("b.."); // return True'
      }
    ],
    constraints: [
      '1 <= word.length <= 25',
      'word in addWord consists of lowercase English letters.',
      'word in search consist of \'.\' or lowercase English letters.',
      'There will be at most 2 dots in word for search queries.',
      'At most 10^4 calls will be made to addWord and search.'
    ],
    pitfalls: [
      'Returning False as soon as the first wildcard child fails instead of trying all remaining children causes false negatives.',
      'Forgetting to check node.is_end at index == len(word) mistakenly accepts prefixes as complete words.',
      'Using unanchored regex search in brute force matches substrings instead of exact-length words.'
    ],
    bruteForce: {
      name: 'List of Words Regex Matching',
      code: `class WordDictionaryBrute {
  private words: string[] = [];
  addWord(word: string): void { this.words.push(word); }
  search(word: string): boolean {
    const re = new RegExp('^' + word + '$');
    return this.words.some(w => re.test(w));
  }
}`,
      pythonCode: `import re

class WordDictionaryBrute:
    def __init__(self) -> None:
        self.words: list[str] = []

    def addWord(self, word: str) -> None:
        self.words.append(word)

    def search(self, word: str) -> bool:
        pattern = re.compile(word)
        return any(pattern.fullmatch(w) is not None for w in self.words)`,
      complexity: {
        time: 'addWord: O(1), search: O(N * L)',
        space: 'O(N * L)'
      },
      explanation: 'Appends words to a list and evaluates dynamic regexes against all elements on search.'
    },
    optimal: {
      name: 'Trie with Wildcard DFS Backtracking',
      code: `class DictNode {
  children: Map<string, DictNode> = new Map();
  isEnd: boolean = false;
}

class WordDictionary {
  private root: DictNode = new DictNode();

  addWord(word: string): void {
    let node = this.root;
    for (const char of word) {
      if (!node.children.has(char)) {
        node.children.set(char, new DictNode());
      }
      node = node.children.get(char)!;
    }
    node.isEnd = true;
  }

  search(word: string): boolean {
    function dfs(node: DictNode, index: number): boolean {
      if (index === word.length) return node.isEnd;

      const char = word[index];
      if (char === '.') {
        for (const child of node.children.values()) {
          if (dfs(child, index + 1)) return true;
        }
        return false;
      } else {
        if (!node.children.has(char)) return false;
        return dfs(node.children.get(char)!, index + 1);
      }
    }

    return dfs(this.root, 0);
  }
}`,
      pythonCode: `class DictNode:
    def __init__(self) -> None:
        self.children: dict[str, 'DictNode'] = {}
        self.is_end: bool = False


class WordDictionary:
    def __init__(self) -> None:
        self.root = DictNode()

    def addWord(self, word: str) -> None:
        node = self.root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = DictNode()
            node = node.children[ch]
        node.is_end = True

    def search(self, word: str) -> bool:
        def dfs(node: DictNode, index: int) -> bool:
            if index == len(word):
                return node.is_end

            ch = word[index]
            if ch == '.':
                return any(dfs(child, index + 1) for child in node.children.values())
            if ch not in node.children:
                return False
            return dfs(node.children[ch], index + 1)

        return dfs(self.root, 0)`,
      complexity: {
        time: 'O(L) for normal characters, O(26^D) for D wildcards',
        space: 'O(total characters)'
      },
      explanation: 'Store words in a Trie. On search, regular characters traverse child pointers in O(1). When a wildcard \'.\' is encountered, branch recursively through all existing child branches.',
      whyOptimalIsPreferred: 'Direct O(L) search for non-wildcard queries and bounded branching only across valid prefix children rather than testing entire dictionaries.',
      patternInvariant: 'Wildcard expansion on a Trie prunes instantly when child pointers do not exist in the dictionary.'
    },
    defaultInputDescription: 'addWord("bad"), addWord("dad"), search(".ad"), search("b..")'
  },
  {
    id: 212,
    slug: 'word-search-ii',
    title: 'Word Search II',
    difficulty: 'Hard',
    pattern: 'trie',
    category: 'Trie',
    statement: 'Given an m x n board of characters and a list of strings words, return all words on the board. Each word must be constructed from letters of sequentially adjacent cells, where adjacent cells are horizontally or vertically neighboring. The same letter cell may not be used more than once in a word.',
    examples: [
      {
        input: 'board = [["o","a","a","n"],["e","t","a","e"],["i","h","k","r"],["i","f","l","v"]], words = ["oath","pea","eat","rain"]',
        output: '["eat","oath"]'
      },
      {
        input: 'board = [["a","b"],["c","d"]], words = ["abcb"]',
        output: '[]'
      }
    ],
    constraints: [
      'm == board.length',
      'n == board[i].length',
      '1 <= m, n <= 12',
      'board[i][j] is a lowercase English letter.',
      '1 <= words.length <= 3 * 10^4',
      '1 <= words[i].length <= 10',
      'words[i] consists of lowercase English letters.',
      'All the strings of words are unique.'
    ],
    pitfalls: [
      'Failing to clear curr_node.word = None after matching emits duplicate words when multiple board paths spell the same word.',
      'Forgetting to restore board[r][c] = ch after DFS backtracking leaves cells permanently marked as "#".',
      'Skipping leaf-node pruning from the Trie can cause TLE when many long dictionary words share prefixes.'
    ],
    bruteForce: {
      name: 'Repeated Word Search DFS for Every Word',
      code: `function findWordsBrute(board: string[][], words: string[]): string[] {
  const m = board.length, n = board[0].length;
  function exist(word: string): boolean {
    function dfs(r: number, c: number, k: number): boolean {
      if (k === word.length) return true;
      if (r < 0 || r >= m || c < 0 || c >= n || board[r][c] !== word[k]) return false;
      const tmp = board[r][c];
      board[r][c] = '#';
      const found = dfs(r+1,c,k+1) || dfs(r-1,c,k+1) || dfs(r,c+1,k+1) || dfs(r,c-1,k+1);
      board[r][c] = tmp;
      return found;
    }
    for (let r = 0; r < m; r++) {
      for (let c = 0; c < n; c++) {
        if (dfs(r, c, 0)) return true;
      }
    }
    return false;
  }
  return words.filter(w => exist(w));
}`,
      pythonCode: `def find_words_brute(board: list[list[str]], words: list[str]) -> list[str]:
    m, n = len(board), len(board[0])

    def exist(word: str) -> bool:
        def dfs(r: int, c: int, k: int) -> bool:
            if k == len(word):
                return True
            if r < 0 or r >= m or c < 0 or c >= n or board[r][c] != word[k]:
                return False
            tmp = board[r][c]
            board[r][c] = '#'
            found = (
                dfs(r + 1, c, k + 1)
                or dfs(r - 1, c, k + 1)
                or dfs(r, c + 1, k + 1)
                or dfs(r, c - 1, k + 1)
            )
            board[r][c] = tmp
            return found

        for r in range(m):
            for c in range(n):
                if dfs(r, c, 0):
                    return True
        return False

    return [w for w in words if exist(w)]`,
      complexity: {
        time: 'O(W * M * N * 4^L)',
        space: 'O(L)'
      },
      explanation: 'Runs a full 2D grid DFS search for each individual word in the dictionary independently.'
    },
    optimal: {
      name: 'Simultaneous Multi-Word Trie DFS with Node Pruning',
      code: `class TrieNodeWS {
  children: Map<string, TrieNodeWS> = new Map();
  word: string | null = null;
}

function findWords(board: string[][], words: string[]): string[] {
  const root = new TrieNodeWS();

  // Build Trie from word list
  for (const word of words) {
    let node = root;
    for (const char of word) {
      if (!node.children.has(char)) {
        node.children.set(char, new TrieNodeWS());
      }
      node = node.children.get(char)!;
    }
    node.word = word;
  }

  const result: string[] = [];
  const m = board.length;
  const n = board[0].length;

  function dfs(r: number, c: number, parent: TrieNodeWS) {
    const char = board[r][c];
    const currNode = parent.children.get(char);
    if (!currNode) return;

    if (currNode.word !== null) {
      result.push(currNode.word);
      currNode.word = null; // Prevent duplicates
    }

    board[r][c] = '#'; // Mark visited
    const dirs = [[0, 1], [0, -1], [1, 0], [-1, 0]];
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < m && nc >= 0 && nc < n && board[nr][nc] !== '#') {
        dfs(nr, nc, currNode);
      }
    }
    board[r][c] = char; // Restore

    // Optimization: prune leaf nodes
    if (currNode.children.size === 0) {
      parent.children.delete(char);
    }
  }

  for (let r = 0; r < m; r++) {
    for (let c = 0; c < n; c++) {
      if (root.children.has(board[r][c])) {
        dfs(r, c, root);
      }
    }
  }

  return result;
}`,
      pythonCode: `class TrieNodeWS:
    def __init__(self) -> None:
        self.children: dict[str, 'TrieNodeWS'] = {}
        self.word: str | None = None


def find_words(board: list[list[str]], words: list[str]) -> list[str]:
    root = TrieNodeWS()
    for word in words:
        node = root
        for ch in word:
            if ch not in node.children:
                node.children[ch] = TrieNodeWS()
            node = node.children[ch]
        node.word = word

    result = []
    m, n = len(board), len(board[0])

    def dfs(r: int, c: int, parent: TrieNodeWS) -> None:
        ch = board[r][c]
        curr_node = parent.children.get(ch)
        if not curr_node:
            return

        if curr_node.word is not None:
            result.append(curr_node.word)
            curr_node.word = None  # Prevent duplicates

        board[r][c] = '#'  # Mark visited
        for dr, dc in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            nr, nc = r + dr, c + dc
            if 0 <= nr < m and 0 <= nc < n and board[nr][nc] != '#':
                dfs(nr, nc, curr_node)
        board[r][c] = ch  # Restore

        # Prune leaf nodes
        if not curr_node.children:
            del parent.children[ch]

    for r in range(m):
        for c in range(n):
            if board[r][c] in root.children:
                dfs(r, c, root)

    return result`,
      complexity: {
        time: 'O(M * N * 4 * 3^(L - 1))',
        space: 'O(W * L)'
      },
      explanation: 'Insert all words into a prefix Trie. Walk the grid once: a single DFS step simultaneously searches for all words sharing the current character prefix. When a word is matched, set node.word = null and prune dead leaves.',
      whyOptimalIsPreferred: 'Traverses the board only once for the entire dictionary instead of rerunning DFS W times, dramatically pruning invalid search paths in O(1) prefix checks.',
      patternInvariant: 'Prefix-driven search: terminate grid exploration as soon as the accumulated character sequence diverges from all dictionary prefixes.'
    },
    defaultInputDescription: 'board = 4x4 matrix, words = ["oath", "pea", "eat", "rain"]'
  }
];
