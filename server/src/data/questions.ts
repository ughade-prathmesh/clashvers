import { BATCH2 } from "./batch2";
import { BATCH3 } from "./batch3";
import { BATCH4 } from "./batch4";
import { BATCH5 } from "./batch5";

export interface Question {
  id: string;
  title: string;
  difficulty: "Easy";
  description: string;
  inputFormat: string;
  outputFormat: string;
  constraints: string;
  tags: string[];
  examples: { input: string; output: string }[];
  supportedLanguages: string[];
  starterCode: Record<string, string>;
  hiddenTests: { input: string; expectedOutput: string }[];
  referenceSolution?: Record<string, string>;
}

export const QUESTIONS: Question[] = [
  ...BATCH2,
  ...BATCH3,
  ...BATCH4,
  ...BATCH5,
  {
    id: "reverse-string",
    title: "Reverse String",
    difficulty: "Easy",
    description: "Given a string, reverse it and print the reversed string.",
    inputFormat: "A single line containing a string s.",
    outputFormat: "The reversed string.",
    constraints: "1 <= s.length <= 1000",
    tags: ["strings"],
    examples: [
      { input: "hello", output: "olleh" },
      { input: "abc", output: "cba" },
    ],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `s = input().strip()
# write your logic here
print(s)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    String s = sc.nextLine();
    // write your logic here
    System.out.println(s);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (s) => {
  // write your logic here
  console.log(s);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  string s;
  getline(cin, s);
  // write your logic here
  cout << s << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "hello", expectedOutput: "olleh" },
      { input: "a", expectedOutput: "a" },
      { input: "ab", expectedOutput: "ba" },
      { input: "racecar", expectedOutput: "racecar" },
      { input: "12345", expectedOutput: "54321" },
    ],
  },
  {
    id: "sum-of-n",
    title: "Sum of First N Natural Numbers",
    difficulty: "Easy",
    description: "Given an integer n, compute the sum of the first n natural numbers (1+2+...+n).",
    inputFormat: "A single integer n.",
    outputFormat: "The sum.",
    constraints: "1 <= n <= 10^6",
    tags: ["math"],
    examples: [
      { input: "5", output: "15" },
      { input: "1", output: "1" },
    ],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print(n)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    // write your logic here
    System.out.println(n);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const n = parseInt(line);
  // write your logic here
  console.log(n);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n;
  cin >> n;
  // write your logic here
  cout << n << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "5", expectedOutput: "15" },
      { input: "1", expectedOutput: "1" },
      { input: "10", expectedOutput: "55" },
      { input: "100", expectedOutput: "5050" },
      { input: "1000000", expectedOutput: "500000500000" },
    ],
  },
  {
    id: "even-or-odd",
    title: "Even or Odd",
    difficulty: "Easy",
    description: "Given an integer n, print 'Even' if it is even, otherwise print 'Odd'.",
    inputFormat: "A single integer n.",
    outputFormat: "'Even' or 'Odd'.",
    constraints: "-10^9 <= n <= 10^9",
    tags: ["math"],
    examples: [
      { input: "4", output: "Even" },
      { input: "7", output: "Odd" },
    ],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print("Even")`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    // write your logic here
    System.out.println("Even");
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const n = parseInt(line);
  // write your logic here
  console.log("Even");
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n;
  cin >> n;
  // write your logic here
  cout << "Even" << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "4", expectedOutput: "Even" },
      { input: "7", expectedOutput: "Odd" },
      { input: "0", expectedOutput: "Even" },
      { input: "-3", expectedOutput: "Odd" },
      { input: "1000000", expectedOutput: "Even" },
    ],
  },
  {
    id: "max-of-two",
    title: "Maximum of Two Numbers",
    difficulty: "Easy",
    description: "Given two integers a and b, print the larger one.",
    inputFormat: "A single line with two space-separated integers a and b.",
    outputFormat: "The maximum value.",
    constraints: "-10^9 <= a,b <= 10^9",
    tags: ["math"],
    examples: [
      { input: "3 7", output: "7" },
      { input: "5 5", output: "5" },
    ],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `a, b = map(int, input().split())
# write your logic here
print(a)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int a = sc.nextInt();
    int b = sc.nextInt();
    // write your logic here
    System.out.println(a);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const [a, b] = line.split(' ').map(Number);
  // write your logic here
  console.log(a);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int a, b;
  cin >> a >> b;
  // write your logic here
  cout << a << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "3 7", expectedOutput: "7" },
      { input: "5 5", expectedOutput: "5" },
      { input: "-1 -5", expectedOutput: "-1" },
      { input: "0 0", expectedOutput: "0" },
      { input: "1000000 -1000000", expectedOutput: "1000000" },
    ],
  },
  {
    id: "factorial",
    title: "Factorial",
    difficulty: "Easy",
    description: "Given a non-negative integer n, compute n! (n factorial).",
    inputFormat: "A single integer n.",
    outputFormat: "n!.",
    constraints: "0 <= n <= 12",
    tags: ["math", "recursion"],
    examples: [
      { input: "5", output: "120" },
      { input: "0", output: "1" },
    ],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print(1)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    // write your logic here
    System.out.println(1);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const n = parseInt(line);
  // write your logic here
  console.log(1);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n;
  cin >> n;
  // write your logic here
  cout << 1 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "0", expectedOutput: "1" },
      { input: "1", expectedOutput: "1" },
      { input: "5", expectedOutput: "120" },
      { input: "10", expectedOutput: "3628800" },
      { input: "12", expectedOutput: "479001600" },
    ],
  },
  {
    id: "fibonacci-nth",
    title: "Nth Fibonacci Number",
    difficulty: "Easy",
    description: "Given n, print the nth Fibonacci number (F(0)=0, F(1)=1).",
    inputFormat: "A single integer n.",
    outputFormat: "F(n).",
    constraints: "0 <= n <= 30",
    tags: ["math", "recursion"],
    examples: [
      { input: "0", output: "0" },
      { input: "10", output: "55" },
    ],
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
  int n;
  cin >> n;
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "0", expectedOutput: "0" },
      { input: "1", expectedOutput: "1" },
      { input: "10", expectedOutput: "55" },
      { input: "20", expectedOutput: "6765" },
      { input: "30", expectedOutput: "832040" },
    ],
  },
  {
    id: "count-vowels",
    title: "Count Vowels",
    difficulty: "Easy",
    description: "Given a string, count the number of vowels (a, e, i, o, u) in it (case-insensitive).",
    inputFormat: "A single line containing a string.",
    outputFormat: "The vowel count.",
    constraints: "1 <= s.length <= 1000",
    tags: ["strings"],
    examples: [
      { input: "hello", output: "2" },
      { input: "AEIOU", output: "5" },
    ],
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
  string s;
  getline(cin, s);
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "hello", expectedOutput: "2" },
      { input: "AEIOU", expectedOutput: "5" },
      { input: "xyz", expectedOutput: "0" },
      { input: "aEiOu", expectedOutput: "5" },
      { input: "programming", expectedOutput: "3" },
    ],
  },
  {
    id: "palindrome-check",
    title: "Palindrome Check",
    difficulty: "Easy",
    description: "Given a string, print 'true' if it is a palindrome, otherwise 'false'. (Case-sensitive, no special handling.)",
    inputFormat: "A single line containing a string s.",
    outputFormat: "'true' or 'false'.",
    constraints: "1 <= s.length <= 1000",
    tags: ["strings"],
    examples: [
      { input: "racecar", output: "true" },
      { input: "hello", output: "false" },
    ],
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
  string s;
  getline(cin, s);
  // write your logic here
  cout << "false" << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "racecar", expectedOutput: "true" },
      { input: "hello", expectedOutput: "false" },
      { input: "a", expectedOutput: "true" },
      { input: "ab", expectedOutput: "false" },
      { input: "aba", expectedOutput: "true" },
    ],
  },
  {
    id: "sum-array",
    title: "Sum of Array Elements",
    difficulty: "Easy",
    description: "Given n followed by n integers on the next line, print their sum.",
    inputFormat: "First line: n. Second line: n space-separated integers.",
    outputFormat: "The sum.",
    constraints: "1 <= n <= 1000, each value in [-10^4, 10^4]",
    tags: ["arrays"],
    examples: [
      { input: "3\n1 2 3", output: "6" },
      { input: "1\n5", output: "5" },
    ],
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
rl.on('line', (l) => { lines.push(l); if (lines.length === 2) { rl.close(); } });
rl.on('close', () => {
  const n = parseInt(lines[0]);
  const arr = lines[1].split(' ').map(Number);
  // write your logic here
  console.log(0);
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n;
  cin >> n;
  vector<int> arr(n);
  for (int i = 0; i < n; i++) cin >> arr[i];
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "3\n1 2 3", expectedOutput: "6" },
      { input: "1\n5", expectedOutput: "5" },
      { input: "4\n-1 -2 -3 -4", expectedOutput: "-10" },
      { input: "5\n0 0 0 0 0", expectedOutput: "0" },
      { input: "2\n10000 -10000", expectedOutput: "0" },
    ],
  },
  {
    id: "max-in-array",
    title: "Maximum Element in Array",
    difficulty: "Easy",
    description: "Given n followed by n integers, print the maximum value.",
    inputFormat: "First line: n. Second line: n space-separated integers.",
    outputFormat: "The maximum value.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays"],
    examples: [
      { input: "4\n1 3 2 4", output: "4" },
      { input: "1\n-5", output: "-5" },
    ],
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
rl.on('line', (l) => { lines.push(l); if (lines.length === 2) { rl.close(); } });
rl.on('close', () => {
  const n = parseInt(lines[0]);
  const arr = lines[1].split(' ').map(Number);
  // write your logic here
  console.log(0);
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n;
  cin >> n;
  vector<int> arr(n);
  for (int i = 0; i < n; i++) cin >> arr[i];
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "4\n1 3 2 4", expectedOutput: "4" },
      { input: "1\n-5", expectedOutput: "-5" },
      { input: "5\n5 4 3 2 1", expectedOutput: "5" },
      { input: "3\n-1 -2 -3", expectedOutput: "-1" },
      { input: "2\n0 0", expectedOutput: "0" },
    ],
  },
];
