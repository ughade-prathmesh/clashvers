import { Question } from "./questions";

export const BATCH3: Question[] = [
  {
    id: "string-length",
    title: "String Length",
    difficulty: "Easy",
    description: "Given a string, print its length.",
    inputFormat: "A single line containing a string s.",
    outputFormat: "The length of s.",
    constraints: "1 <= s.length <= 1000",
    tags: ["strings"],
    examples: [{ input: "hello", output: "5" }, { input: "a", output: "1" }],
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
  string s; getline(cin, s);
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "hello", expectedOutput: "5" },
      { input: "a", expectedOutput: "1" },
      { input: "abcde", expectedOutput: "5" },
      { input: "hello world", expectedOutput: "11" },
      { input: "1234567890", expectedOutput: "10" },
    ],
  },
  {
    id: "sum-digits",
    title: "Sum of Digits",
    difficulty: "Easy",
    description: "Given a non-negative integer n, print the sum of its digits.",
    inputFormat: "A single integer n.",
    outputFormat: "Sum of digits.",
    constraints: "0 <= n <= 10^9",
    tags: ["math"],
    examples: [{ input: "123", output: "6" }, { input: "0", output: "0" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print(0)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    long n = sc.nextLong();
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
  long long n; cin >> n;
  // write your logic here
  cout << 0 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "123", expectedOutput: "6" },
      { input: "0", expectedOutput: "0" },
      { input: "999", expectedOutput: "27" },
      { input: "1000000000", expectedOutput: "1" },
      { input: "555", expectedOutput: "15" },
    ],
  },
  {
    id: "gcd-of-two",
    title: "GCD of Two Numbers",
    difficulty: "Easy",
    description: "Given two integers a and b, print their greatest common divisor.",
    inputFormat: "A single line with two space-separated integers a and b.",
    outputFormat: "The GCD.",
    constraints: "1 <= a, b <= 10^9",
    tags: ["math"],
    examples: [{ input: "12 18", output: "6" }, { input: "7 5", output: "1" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `a, b = map(int, input().split())
# write your logic here
print(1)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    long a = sc.nextLong();
    long b = sc.nextLong();
    // write your logic here
    System.out.println(1);
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const [a, b] = line.split(' ').map(Number);
  // write your logic here
  console.log(1);
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  long long a, b; cin >> a >> b;
  // write your logic here
  cout << 1 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "12 18", expectedOutput: "6" },
      { input: "7 5", expectedOutput: "1" },
      { input: "100 100", expectedOutput: "100" },
      { input: "1 1000000000", expectedOutput: "1" },
      { input: "24 36", expectedOutput: "12" },
    ],
  },
  {
    id: "lcm-of-two",
    title: "LCM of Two Numbers",
    difficulty: "Easy",
    description: "Given two integers a and b, print their least common multiple.",
    inputFormat: "A single line with two space-separated integers a and b.",
    outputFormat: "The LCM.",
    constraints: "1 <= a, b <= 10^4",
    tags: ["math"],
    examples: [{ input: "4 6", output: "12" }, { input: "5 7", output: "35" }],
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
      { input: "4 6", expectedOutput: "12" },
      { input: "5 7", expectedOutput: "35" },
      { input: "1 1", expectedOutput: "1" },
      { input: "10 10", expectedOutput: "10" },
      { input: "6 8", expectedOutput: "24" },
    ],
  },
  {
    id: "is-prime",
    title: "Prime Check",
    difficulty: "Easy",
    description: "Given an integer n, print 'true' if it is prime, otherwise 'false'.",
    inputFormat: "A single integer n.",
    outputFormat: "'true' or 'false'.",
    constraints: "2 <= n <= 10^6",
    tags: ["math"],
    examples: [{ input: "7", output: "true" }, { input: "10", output: "false" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print("false")`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    // write your logic here
    System.out.println("false");
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  const n = parseInt(line);
  // write your logic here
  console.log("false");
  rl.close();
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  // write your logic here
  cout << "false" << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "7", expectedOutput: "true" },
      { input: "10", expectedOutput: "false" },
      { input: "2", expectedOutput: "true" },
      { input: "999983", expectedOutput: "true" },
      { input: "9", expectedOutput: "false" },
    ],
  },
  {
    id: "count-primes",
    title: "Count Primes up to N",
    difficulty: "Easy",
    description: "Given n, count how many prime numbers exist from 2 to n inclusive.",
    inputFormat: "A single integer n.",
    outputFormat: "Count of primes.",
    constraints: "2 <= n <= 1000",
    tags: ["math"],
    examples: [{ input: "10", output: "4" }, { input: "2", output: "1" }],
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
      { input: "10", expectedOutput: "4" },
      { input: "2", expectedOutput: "1" },
      { input: "1", expectedOutput: "0" },
      { input: "100", expectedOutput: "25" },
      { input: "50", expectedOutput: "15" },
    ],
  },
  {
    id: "fizzbuzz-n",
    title: "FizzBuzz Single",
    difficulty: "Easy",
    description: "Given n, print 'Fizz' if divisible by 3, 'Buzz' if by 5, 'FizzBuzz' if by both, else the number.",
    inputFormat: "A single integer n.",
    outputFormat: "The FizzBuzz result.",
    constraints: "1 <= n <= 10^5",
    tags: ["math", "strings"],
    examples: [{ input: "15", output: "FizzBuzz" }, { input: "7", output: "7" }],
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
  int n; cin >> n;
  // write your logic here
  cout << n << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "15", expectedOutput: "FizzBuzz" },
      { input: "7", expectedOutput: "7" },
      { input: "3", expectedOutput: "Fizz" },
      { input: "5", expectedOutput: "Buzz" },
      { input: "30", expectedOutput: "FizzBuzz" },
    ],
  },
  {
    id: "reverse-array",
    title: "Reverse Array",
    difficulty: "Easy",
    description: "Given n followed by n integers, print them in reverse order space-separated.",
    inputFormat: "First line: n. Second line: n space-separated integers.",
    outputFormat: "Reversed array.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays"],
    examples: [{ input: "3\n1 2 3", output: "3 2 1" }, { input: "1\n5", output: "5" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
# write your logic here
print(' '.join(map(str, arr)))`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    // write your logic here
    for (int i = 0; i < n; i++) System.out.print(arr[i] + (i < n-1 ? " " : ""));
    System.out.println();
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
  console.log(arr.join(' '));
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  // write your logic here
  for (int i=0;i<n;i++) cout << arr[i] << (i<n-1?" ":"");
  cout << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "3\n1 2 3", expectedOutput: "3 2 1" },
      { input: "1\n5", expectedOutput: "5" },
      { input: "2\n10 20", expectedOutput: "20 10" },
      { input: "4\n-1 -2 -3 -4", expectedOutput: "-4 -3 -2 -1" },
      { input: "5\n1 1 1 1 1", expectedOutput: "1 1 1 1 1" },
    ],
  },
  {
    id: "linear-search",
    title: "Linear Search",
    difficulty: "Easy",
    description: "Given n, an array of n integers, and a target x, print the index of x (0-based) or -1 if not found.",
    inputFormat: "First line: n. Second line: n integers. Third line: x.",
    outputFormat: "Index or -1.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "searching"],
    examples: [{ input: "4\n1 2 3 4\n3", output: "2" }, { input: "3\n5 6 7\n10", output: "-1" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
x = int(input())
# write your logic here
print(-1)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    int x = sc.nextInt();
    // write your logic here
    System.out.println(-1);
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
  console.log(-1);
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  int x; cin >> x;
  // write your logic here
  cout << -1 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "4\n1 2 3 4\n3", expectedOutput: "2" },
      { input: "3\n5 6 7\n10", expectedOutput: "-1" },
      { input: "1\n42\n42", expectedOutput: "0" },
      { input: "5\n1 2 3 4 5\n1", expectedOutput: "0" },
      { input: "5\n1 2 3 4 5\n5", expectedOutput: "4" },
    ],
  },
  {
    id: "binary-search",
    title: "Binary Search",
    difficulty: "Easy",
    description: "Given a sorted array of n integers and a target x, print its index (0-based) or -1.",
    inputFormat: "First line: n. Second line: n sorted integers. Third line: x.",
    outputFormat: "Index or -1.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays", "searching"],
    examples: [{ input: "5\n1 2 3 4 5\n3", output: "2" }, { input: "4\n1 3 5 7\n2", output: "-1" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
x = int(input())
# write your logic here
print(-1)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    int x = sc.nextInt();
    // write your logic here
    System.out.println(-1);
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
  console.log(-1);
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  int x; cin >> x;
  // write your logic here
  cout << -1 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "5\n1 2 3 4 5\n3", expectedOutput: "2" },
      { input: "4\n1 3 5 7\n2", expectedOutput: "-1" },
      { input: "1\n42\n42", expectedOutput: "0" },
      { input: "6\n2 4 6 8 10 12\n12", expectedOutput: "5" },
      { input: "3\n1 2 3\n0", expectedOutput: "-1" },
    ],
  },
  {
    id: "bubble-sort",
    title: "Bubble Sort",
    difficulty: "Easy",
    description: "Given n followed by n integers, sort them in ascending order and print space-separated.",
    inputFormat: "First line: n. Second line: n space-separated integers.",
    outputFormat: "Sorted array.",
    constraints: "1 <= n <= 100",
    tags: ["sorting"],
    examples: [{ input: "4\n4 3 2 1", output: "1 2 3 4" }, { input: "3\n1 2 3", output: "1 2 3" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
# write your logic here
print(' '.join(map(str, arr)))`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    // write your logic here
    for (int i = 0; i < n; i++) System.out.print(arr[i] + (i < n-1 ? " " : ""));
    System.out.println();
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
  console.log(arr.join(' '));
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  // write your logic here
  for (int i=0;i<n;i++) cout << arr[i] << (i<n-1?" ":"");
  cout << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "4\n4 3 2 1", expectedOutput: "1 2 3 4" },
      { input: "3\n1 2 3", expectedOutput: "1 2 3" },
      { input: "5\n5 4 3 2 1", expectedOutput: "1 2 3 4 5" },
      { input: "1\n42", expectedOutput: "42" },
      { input: "4\n-1 -3 -2 -4", expectedOutput: "-4 -3 -2 -1" },
    ],
  },
];
