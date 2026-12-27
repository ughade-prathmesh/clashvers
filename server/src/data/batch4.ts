import { Question } from "./questions";

export const BATCH4: Question[] = [
  {
    id: "count-occurrences",
    title: "Count Occurrences",
    difficulty: "Easy",
    description: "Given n, an array, and a value x, count how many times x appears.",
    inputFormat: "First line: n. Second line: n integers. Third line: x.",
    outputFormat: "Count.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "hash-maps"],
    examples: [{ input: "5\n1 2 2 3 2\n2", output: "3" }, { input: "3\n1 2 3\n5", output: "0" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
x = int(input())
# write your logic here
print(0)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    int x = sc.nextInt();
    // write your logic here
    System.out.println(0);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on('line', (l) => { lines.push(l); if (lines.length === 3) rl.close(); });
rl.on('close', () => {
  const n = parseInt(lines[0]);
  const arr = lines[1].split(' ').map(Number);
  const x = parseInt(lines[2]);
  // write your logic here
  console.log(0);
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  int x; cin >> x;
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "5\n1 2 2 3 2\n2", expectedOutput: "3" },
      { input: "3\n1 2 3\n5", expectedOutput: "0" },
      { input: "1\n7\n7", expectedOutput: "1" },
      { input: "4\n1 1 1 1\n1", expectedOutput: "4" },
      { input: "4\n1 2 3 4\n0", expectedOutput: "0" },
    ],
  },
  {
    id: "unique-elements",
    title: "Count Unique Elements",
    difficulty: "Easy",
    description: "Given n followed by n integers, print the number of distinct values.",
    inputFormat: "First line: n. Second line: n space-separated integers.",
    outputFormat: "Count of distinct values.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "hash-maps"],
    examples: [{ input: "5\n1 2 2 3 3", output: "3" }, { input: "4\n1 1 1 1", output: "1" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
# write your logic here
print(0)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    // write your logic here
    System.out.println(0);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on('line', (l) => { lines.push(l); if (lines.length === 2) rl.close(); });
rl.on('close', () => {
  const n = parseInt(lines[0]);
  const arr = lines[1].split(' ').map(Number);
  // write your logic here
  console.log(0);
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "5\n1 2 2 3 3", expectedOutput: "3" },
      { input: "4\n1 1 1 1", expectedOutput: "1" },
      { input: "1\n42", expectedOutput: "1" },
      { input: "6\n1 2 3 4 5 6", expectedOutput: "6" },
      { input: "5\n-1 -1 -2 -2 -3", expectedOutput: "3" },
    ],
  },
  {
    id: "two-sum-exists",
    title: "Two Sum Exists",
    difficulty: "Easy",
    description: "Given n, an array, and target x, print 'true' if any two distinct elements sum to x, else 'false'.",
    inputFormat: "First line: n. Second line: n integers. Third line: x.",
    outputFormat: "'true' or 'false'.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "hash-maps"],
    examples: [{ input: "4\n1 2 3 4\n5", output: "true" }, { input: "3\n1 2 3\n10", output: "false" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
x = int(input())
# write your logic here
print("false")`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    int x = sc.nextInt();
    // write your logic here
    System.out.println("false");
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on('line', (l) => { lines.push(l); if (lines.length === 3) rl.close(); });
rl.on('close', () => {
  const n = parseInt(lines[0]);
  const arr = lines[1].split(' ').map(Number);
  const x = parseInt(lines[2]);
  // write your logic here
  console.log("false");
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  int x; cin >> x;
  // write your logic here
  cout << "false" << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "4\n1 2 3 4\n5", expectedOutput: "true" },
      { input: "3\n1 2 3\n10", expectedOutput: "false" },
      { input: "2\n1 1\n2", expectedOutput: "true" },
      { input: "1\n5\n10", expectedOutput: "false" },
      { input: "4\n-1 0 1 2\n1", expectedOutput: "true" },
    ],
  },
  {
    id: "valid-parentheses",
    title: "Valid Parentheses",
    difficulty: "Easy",
    description: "Given a string of brackets '()[]{}', print 'true' if valid, else 'false'.",
    inputFormat: "A single line containing a string s.",
    outputFormat: "'true' or 'false'.",
    constraints: "1 <= s.length <= 1000",
    tags: ["strings", "stacks"],
    examples: [{ input: "()", output: "true" }, { input: "(]", output: "false" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `s = input().strip()
# write your logic here
print("false")`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    String s = sc.nextLine();
    // write your logic here
    System.out.println("false");
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (s) => {
  // write your logic here
  console.log("false");
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  string s; getline(cin, s);
  // write your logic here
  cout << "false" << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "()", expectedOutput: "true" },
      { input: "(]", expectedOutput: "false" },
      { input: "()[]{}", expectedOutput: "true" },
      { input: "(]", expectedOutput: "false" },
      { input: "{[]}", expectedOutput: "true" },
    ],
  },
  {
    id: "stack-min",
    title: "Min Stack Query",
    difficulty: "Easy",
    description: "Given operations: push x, pop, top, getMin. Print results of 'top' and 'getMin' queries each on new line.",
    inputFormat: "First line: number of ops. Then each op: 'push x', 'pop', 'top', or 'getMin'.",
    outputFormat: "One line per top/getMin query.",
    constraints: "1 <= ops <= 100",
    tags: ["stacks"],
    examples: [{ input: "6\npush 3\npush 1\ngetMin\ntop\npop\ngetMin", output: "1\n1\n3" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `import sys
lines = sys.stdin.read().splitlines()
n = int(lines[0])
# write your logic here
`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    sc.nextLine();
    // write your logic here
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on('line', (l) => lines.push(l));
rl.on('close', () => {
  const n = parseInt(lines[0]);
  // write your logic here
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n; cin.ignore();
  // write your logic here
  return 0;
}`,
    },
    hiddenTests: [
      { input: "6\npush 3\npush 1\ngetMin\ntop\npop\ngetMin", expectedOutput: "1\n1\n3" },
      { input: "4\npush 5\ntop\ngetMin\npop", expectedOutput: "5\n5" },
      { input: "3\npush -1\ngetMin\ntop", expectedOutput: "-1\n-1" },
      { input: "5\npush 2\npush 2\npop\ntop\ngetMin", expectedOutput: "2\n2" },
      { input: "2\npush 10\ngetMin", expectedOutput: "10" },
    ],
  },
  {
    id: "queue-basic",
    title: "Queue Operations",
    difficulty: "Easy",
    description: "Given operations: enqueue x, dequeue, front. Print front value on 'front' queries.",
    inputFormat: "First line: number of ops. Then each op.",
    outputFormat: "One line per front query. dequeue on empty prints 'empty'.",
    constraints: "1 <= ops <= 100",
    tags: ["queues"],
    examples: [{ input: "5\nenqueue 1\nenqueue 2\nfront\ndequeue\nfront", output: "1\n2" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `import sys
lines = sys.stdin.read().splitlines()
n = int(lines[0])
# write your logic here
`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    sc.nextLine();
    // write your logic here
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on('line', (l) => lines.push(l));
rl.on('close', () => {
  const n = parseInt(lines[0]);
  // write your logic here
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n; cin.ignore();
  // write your logic here
  return 0;
}`,
    },
    hiddenTests: [
      { input: "5\nenqueue 1\nenqueue 2\nfront\ndequeue\nfront", expectedOutput: "1\n2" },
      { input: "3\nfront\nenqueue 5\nfront", expectedOutput: "empty\n5" },
      { input: "4\nenqueue 10\ndequeue\nfront\nenqueue 20", expectedOutput: "empty" },
      { input: "2\nenqueue 7\nfront", expectedOutput: "7" },
      { input: "6\nenqueue 1\nenqueue 2\ndequeue\nfront\ndequeue\nfront", expectedOutput: "2\nempty" },
    ],
  },
  {
    id: "binary-to-decimal",
    title: "Binary to Decimal",
    difficulty: "Easy",
    description: "Given a binary string, print its decimal value.",
    inputFormat: "A single line containing a binary string.",
    outputFormat: "Decimal value.",
    constraints: "1 <= length <= 30",
    tags: ["math", "strings"],
    examples: [{ input: "1010", output: "10" }, { input: "111", output: "7" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `s = input().strip()
# write your logic here
print(0)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    String s = sc.nextLine();
    // write your logic here
    System.out.println(0);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (s) => {
  // write your logic here
  console.log(0);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  string s; cin >> s;
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "1010", expectedOutput: "10" },
      { input: "111", expectedOutput: "7" },
      { input: "0", expectedOutput: "0" },
      { input: "1", expectedOutput: "1" },
      { input: "11111111", expectedOutput: "255" },
    ],
  },
  {
    id: "decimal-to-binary",
    title: "Decimal to Binary",
    difficulty: "Easy",
    description: "Given a non-negative integer n, print its binary representation.",
    inputFormat: "A single integer n.",
    outputFormat: "Binary string.",
    constraints: "0 <= n <= 10^6",
    tags: ["math", "strings"],
    examples: [{ input: "10", output: "1010" }, { input: "0", output: "0" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print(0)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    // write your logic here
    System.out.println(0);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const n = parseInt(line);
  // write your logic here
  console.log(0);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "10", expectedOutput: "1010" },
      { input: "0", expectedOutput: "0" },
      { input: "1", expectedOutput: "1" },
      { input: "255", expectedOutput: "11111111" },
      { input: "1000000", expectedOutput: "11110100001001000000" },
    ],
  },
];
