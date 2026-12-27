// Batch 2: questions 11-20
import { Question } from "./questions";

export const BATCH2: Question[] = [
  {
    id: "min-in-array",
    title: "Minimum Element in Array",
    difficulty: "Easy",
    description: "Given n followed by n integers, print the minimum value.",
    inputFormat: "First line: n. Second line: n space-separated integers.",
    outputFormat: "The minimum value.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays"],
    examples: [{ input: "4\n4 3 2 1", output: "1" }, { input: "1\n5", output: "5" }],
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
      { input: "4\n4 3 2 1", expectedOutput: "1" },
      { input: "1\n5", expectedOutput: "5" },
      { input: "3\n-1 -2 -3", expectedOutput: "-3" },
      { input: "2\n0 0", expectedOutput: "0" },
      { input: "5\n10 20 30 40 50", expectedOutput: "10" },
    ],
  },
  {
    id: "count-even",
    title: "Count Even Numbers",
    difficulty: "Easy",
    description: "Given n followed by n integers, count how many are even.",
    inputFormat: "First line: n. Second line: n space-separated integers.",
    outputFormat: "Count of even numbers.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "math"],
    examples: [{ input: "4\n1 2 3 4", output: "2" }, { input: "3\n1 3 5", output: "0" }],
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
      { input: "4\n1 2 3 4", expectedOutput: "2" },
      { input: "3\n1 3 5", expectedOutput: "0" },
      { input: "5\n2 4 6 8 10", expectedOutput: "5" },
      { input: "1\n0", expectedOutput: "1" },
      { input: "4\n-2 -4 -6 -8", expectedOutput: "4" },
    ],
  },
  {
    id: "sum-even-numbers",
    title: "Sum of Even Numbers",
    difficulty: "Easy",
    description: "Given n followed by n integers, print the sum of even numbers only.",
    inputFormat: "First line: n. Second line: n integers.",
    outputFormat: "Sum of evens.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "math"],
    examples: [{ input: "4\n1 2 3 4", output: "6" }, { input: "3\n1 3 5", output: "0" }],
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
      { input: "4\n1 2 3 4", expectedOutput: "6" },
      { input: "3\n1 3 5", expectedOutput: "0" },
      { input: "5\n2 4 6 8 10", expectedOutput: "30" },
      { input: "1\n0", expectedOutput: "0" },
      { input: "3\n-2 -4 -6", expectedOutput: "-12" },
    ],
  },
  {
    id: "sum-odd-numbers",
    title: "Sum of Odd Numbers",
    difficulty: "Easy",
    description: "Given n followed by n integers, print the sum of odd numbers only.",
    inputFormat: "First line: n. Second line: n integers.",
    outputFormat: "Sum of odds.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "math"],
    examples: [{ input: "4\n1 2 3 4", output: "4" }, { input: "3\n2 4 6", output: "0" }],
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
      { input: "4\n1 2 3 4", expectedOutput: "4" },
      { input: "3\n2 4 6", expectedOutput: "0" },
      { input: "5\n1 3 5 7 9", expectedOutput: "25" },
      { input: "1\n0", expectedOutput: "0" },
      { input: "3\n-1 -3 -5", expectedOutput: "-9" },
    ],
  },
  {
    id: "abs-difference",
    title: "Absolute Difference",
    difficulty: "Easy",
    description: "Given two integers a and b, print their absolute difference.",
    inputFormat: "A single line with two space-separated integers.",
    outputFormat: "Absolute difference.",
    constraints: "-10^9 <= a,b <= 10^9",
    tags: ["math"],
    examples: [{ input: "5 3", output: "2" }, { input: "3 5", output: "2" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `a, b = map(int, input().split())
# write your logic here
print(0)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    long a = sc.nextLong();
    long b = sc.nextLong();
    // write your logic here
    System.out.println(0);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const [a, b] = line.split(' ').map(Number);
  // write your logic here
  console.log(0);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  long long a, b; cin >> a >> b;
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "5 3", expectedOutput: "2" },
      { input: "3 5", expectedOutput: "2" },
      { input: "0 0", expectedOutput: "0" },
      { input: "-5 -3", expectedOutput: "2" },
      { input: "1000000000 -1000000000", expectedOutput: "2000000000" },
    ],
  },
  {
    id: "product-array",
    title: "Product of Array Elements",
    difficulty: "Easy",
    description: "Given n followed by n integers, print their product.",
    inputFormat: "First line: n. Second line: n integers.",
    outputFormat: "Product.",
    constraints: "1 <= n <= 10, each value in [-10, 10]",
    tags: ["arrays", "math"],
    examples: [{ input: "3\n2 3 4", output: "24" }, { input: "2\n5 0", output: "0" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
# write your logic here
print(1)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    // write your logic here
    System.out.println(1);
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
  console.log(1);
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  // write your logic here
  cout << 1 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "3\n2 3 4", expectedOutput: "24" },
      { input: "2\n5 0", expectedOutput: "0" },
      { input: "1\n7", expectedOutput: "7" },
      { input: "4\n-1 -2 -3 -4", expectedOutput: "24" },
      { input: "2\n10 10", expectedOutput: "100" },
    ],
  },
  {
    id: "average-array",
    title: "Average of Array",
    difficulty: "Easy",
    description: "Given n followed by n integers, print the integer average (floor division).",
    inputFormat: "First line: n. Second line: n integers.",
    outputFormat: "Integer average.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "math"],
    examples: [{ input: "4\n1 2 3 4", output: "2" }, { input: "3\n10 20 30", output: "20" }],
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
      { input: "4\n1 2 3 4", expectedOutput: "2" },
      { input: "3\n10 20 30", expectedOutput: "20" },
      { input: "1\n5", expectedOutput: "5" },
      { input: "2\n1 2", expectedOutput: "1" },
      { input: "3\n-1 -2 -3", expectedOutput: "-2" },
    ],
  },
  {
    id: "swap-two-numbers",
    title: "Swap Two Numbers",
    difficulty: "Easy",
    description: "Given two integers a and b, print them swapped (b a).",
    inputFormat: "A single line with two space-separated integers.",
    outputFormat: "Swapped values.",
    constraints: "-10^9 <= a,b <= 10^9",
    tags: ["math"],
    examples: [{ input: "3 7", output: "7 3" }, { input: "5 5", output: "5 5" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `a, b = map(int, input().split())
# write your logic here
print(a, b)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    long a = sc.nextLong();
    long b = sc.nextLong();
    // write your logic here
    System.out.println(a + " " + b);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const [a, b] = line.split(' ').map(Number);
  // write your logic here
  console.log(a, b);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  long long a, b; cin >> a >> b;
  // write your logic here
  cout << a << " " << b << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "3 7", expectedOutput: "7 3" },
      { input: "5 5", expectedOutput: "5 5" },
      { input: "0 0", expectedOutput: "0 0" },
      { input: "-1 -2", expectedOutput: "-2 -1" },
      { input: "1000000 -1000000", expectedOutput: "-1000000 1000000" },
    ],
  },
  {
    id: "char-to-ascii",
    title: "Character to ASCII",
    difficulty: "Easy",
    description: "Given a single character, print its ASCII value.",
    inputFormat: "A single character.",
    outputFormat: "ASCII value.",
    constraints: "Single printable character.",
    tags: ["strings"],
    examples: [{ input: "A", output: "65" }, { input: "a", output: "97" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `c = input().strip()
# write your logic here
print(0)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    char c = sc.next().charAt(0);
    // write your logic here
    System.out.println(0);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (c) => {
  // write your logic here
  console.log(0);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  char c; cin >> c;
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "A", expectedOutput: "65" },
      { input: "a", expectedOutput: "97" },
      { input: "0", expectedOutput: "48" },
      { input: " ", expectedOutput: "32" },
      { input: "Z", expectedOutput: "90" },
    ],
  },
  {
    id: "ascii-to-char",
    title: "ASCII to Character",
    difficulty: "Easy",
    description: "Given an ASCII value, print the corresponding character.",
    inputFormat: "A single integer n.",
    outputFormat: "Character.",
    constraints: "32 <= n <= 126",
    tags: ["strings"],
    examples: [{ input: "65", output: "A" }, { input: "97", output: "a" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print("")`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    // write your logic here
    System.out.println("");
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const n = parseInt(line);
  // write your logic here
  console.log("");
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  // write your logic here
  cout << "" << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "65", expectedOutput: "A" },
      { input: "97", expectedOutput: "a" },
      { input: "48", expectedOutput: "0" },
      { input: "32", expectedOutput: " " },
      { input: "90", expectedOutput: "Z" },
    ],
  },
];
