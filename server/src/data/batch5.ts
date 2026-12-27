import { Question } from "./questions";

export const BATCH5: Question[] = [
  {
    id: "sum-first-last",
    title: "Sum of First and Last Digit",
    difficulty: "Easy",
    description: "Given a positive integer n, print the sum of its first and last digit.",
    inputFormat: "A single integer n.",
    outputFormat: "Sum of first and last digit.",
    constraints: "10 <= n <= 10^9",
    tags: ["math"],
    examples: [{ input: "1234", output: "5" }, { input: "56", output: "11" }],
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
      { input: "1234", expectedOutput: "5" },
      { input: "56", expectedOutput: "11" },
      { input: "10", expectedOutput: "1" },
      { input: "999", expectedOutput: "18" },
      { input: "1000000000", expectedOutput: "1" },
    ],
  },
  {
    id: "power-of-two",
    title: "Power of Two Check",
    difficulty: "Easy",
    description: "Given n, print 'true' if n is a power of two, else 'false'.",
    inputFormat: "A single integer n.",
    outputFormat: "'true' or 'false'.",
    constraints: "1 <= n <= 10^9",
    tags: ["math", "bit-manipulation"],
    examples: [{ input: "8", output: "true" }, { input: "6", output: "false" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print("false")`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    long n = sc.nextLong();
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
  long long n; cin >> n;
  // write your logic here
  cout << "false" << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "8", expectedOutput: "true" },
      { input: "6", expectedOutput: "false" },
      { input: "1", expectedOutput: "true" },
      { input: "16", expectedOutput: "true" },
      { input: "15", expectedOutput: "false" },
    ],
  },
  {
    id: "count-digits",
    title: "Count Digits",
    difficulty: "Easy",
    description: "Given a non-negative integer n, print the number of digits.",
    inputFormat: "A single integer n.",
    outputFormat: "Digit count.",
    constraints: "0 <= n <= 10^9",
    tags: ["math"],
    examples: [{ input: "12345", output: "5" }, { input: "0", output: "1" }],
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
      { input: "12345", expectedOutput: "5" },
      { input: "0", expectedOutput: "1" },
      { input: "7", expectedOutput: "1" },
      { input: "1000000000", expectedOutput: "10" },
      { input: "99", expectedOutput: "2" },
    ],
  },
  {
    id: "armstrong-number",
    title: "Armstrong Number",
    difficulty: "Easy",
    description: "Given n, print 'true' if it is an Armstrong number (sum of cubes of digits equals n), else 'false'.",
    inputFormat: "A single integer n.",
    outputFormat: "'true' or 'false'.",
    constraints: "0 <= n <= 10^4",
    tags: ["math"],
    examples: [{ input: "153", output: "true" }, { input: "100", output: "false" }],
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
      { input: "153", expectedOutput: "true" },
      { input: "100", expectedOutput: "false" },
      { input: "0", expectedOutput: "true" },
      { input: "370", expectedOutput: "true" },
      { input: "371", expectedOutput: "true" },
    ],
  },
  {
    id: "palindrome-number",
    title: "Palindrome Number",
    difficulty: "Easy",
    description: "Given n, print 'true' if n is a palindrome number, else 'false'.",
    inputFormat: "A single integer n.",
    outputFormat: "'true' or 'false'.",
    constraints: "0 <= n <= 10^9",
    tags: ["math"],
    examples: [{ input: "121", output: "true" }, { input: "123", output: "false" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
# write your logic here
print("false")`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    long n = sc.nextLong();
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
  long long n; cin >> n;
  // write your logic here
  cout << "false" << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "121", expectedOutput: "true" },
      { input: "123", expectedOutput: "false" },
      { input: "0", expectedOutput: "true" },
      { input: "1221", expectedOutput: "true" },
      { input: "10", expectedOutput: "false" },
    ],
  },
  {
    id: "merge-sorted-arrays",
    title: "Merge Two Sorted Arrays",
    difficulty: "Easy",
    description: "Given two sorted arrays, merge them into one sorted array and print space-separated.",
    inputFormat: "First line: n. Second: n ints. Third: m. Fourth: m ints.",
    outputFormat: "Merged sorted array.",
    constraints: "1 <= n,m <= 100",
    tags: ["arrays", "sorting"],
    examples: [{ input: "3\n1 3 5\n2\n2 4", output: "1 2 3 4 5" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
a = list(map(int, input().split()))
m = int(input())
b = list(map(int, input().split()))
# write your logic here
print(' '.join(map(str, a + b)))`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] a = new int[n];
    for (int i=0;i<n;i++) a[i]=sc.nextInt();
    int m = sc.nextInt();
    int[] b = new int[m];
    for (int i=0;i<m;i++) b[i]=sc.nextInt();
    // write your logic here
  }
}`,
      javascript: `const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin });
const lines = [];
rl.on('line', (l) => { lines.push(l); if (lines.length === 4) rl.close(); });
rl.on('close', () => {
  const n = parseInt(lines[0]);
  const a = lines[1].split(' ').map(Number);
  const m = parseInt(lines[2]);
  const b = lines[3].split(' ').map(Number);
  // write your logic here
  console.log(a.concat(b).join(' '));
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> a(n);
  for (int i=0;i<n;i++) cin >> a[i];
  int m; cin >> m;
  vector<int> b(m);
  for (int i=0;i<m;i++) cin >> b[i];
  // write your logic here
  return 0;
}`,
    },
    hiddenTests: [
      { input: "3\n1 3 5\n2\n2 4", expectedOutput: "1 2 3 4 5" },
      { input: "1\n1\n1\n2", expectedOutput: "1 2" },
      { input: "2\n1 2\n2\n3 4", expectedOutput: "1 2 3 4" },
      { input: "2\n1 1\n2\n1 1", expectedOutput: "1 1 1 1" },
      { input: "1\n5\n1\n3", expectedOutput: "3 5" },
    ],
  },
  {
    id: "remove-duplicates",
    title: "Remove Duplicates from Sorted Array",
    difficulty: "Easy",
    description: "Given a sorted array, print unique elements space-separated.",
    inputFormat: "First line: n. Second line: n sorted integers.",
    outputFormat: "Unique elements.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays"],
    examples: [{ input: "6\n1 1 2 2 3 3", output: "1 2 3" }, { input: "4\n1 2 3 4", output: "1 2 3 4" }],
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
  return 0;
}`,
    },
    hiddenTests: [
      { input: "6\n1 1 2 2 3 3", expectedOutput: "1 2 3" },
      { input: "4\n1 2 3 4", expectedOutput: "1 2 3 4" },
      { input: "5\n1 1 1 1 1", expectedOutput: "1" },
      { input: "1\n5", expectedOutput: "5" },
      { input: "3\n-1 -1 0", expectedOutput: "-1 0" },
    ],
  },
  {
    id: "running-sum",
    title: "Running Sum of Array",
    difficulty: "Easy",
    description: "Given n followed by n integers, print the running sum array space-separated.",
    inputFormat: "First line: n. Second line: n integers.",
    outputFormat: "Running sums.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays"],
    examples: [{ input: "4\n1 2 3 4", output: "1 3 6 10" }, { input: "3\n1 1 1", output: "1 2 3" }],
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
  return 0;
}`,
    },
    hiddenTests: [
      { input: "4\n1 2 3 4", expectedOutput: "1 3 6 10" },
      { input: "3\n1 1 1", expectedOutput: "1 2 3" },
      { input: "1\n5", expectedOutput: "5" },
      { input: "2\n-1 1", expectedOutput: "-1 0" },
      { input: "5\n0 0 0 0 0", expectedOutput: "0 0 0 0 0" },
    ],
  },
  {
    id: "second-largest",
    title: "Second Largest Element",
    difficulty: "Easy",
    description: "Given n followed by n integers, print the second largest distinct value, or -1 if none.",
    inputFormat: "First line: n. Second line: n integers.",
    outputFormat: "Second largest or -1.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays"],
    examples: [{ input: "5\n1 2 3 4 5", output: "4" }, { input: "3\n5 5 5", output: "-1" }],
    supportedLanguages: ["python", "java", "javascript", "cpp"],
    starterCode: {
      python: `n = int(input())
arr = list(map(int, input().split()))
# write your logic here
print(-1)`,
      java: `import java.util.Scanner;
public class Main {
  public static void main(String[] args) {
    Scanner sc = new Scanner(System.in);
    int n = sc.nextInt();
    int[] arr = new int[n];
    for (int i = 0; i < n; i++) arr[i] = sc.nextInt();
    // write your logic here
    System.out.println(-1);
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
  console.log(-1);
});`,
      cpp: `#include <bits/stdc++.h>
using namespace std;
int main() {
  int n; cin >> n;
  vector<int> arr(n);
  for (int i=0;i<n;i++) cin >> arr[i];
  // write your logic here
  cout << -1 << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "5\n1 2 3 4 5", expectedOutput: "4" },
      { input: "3\n5 5 5", expectedOutput: "-1" },
      { input: "2\n1 2", expectedOutput: "1" },
      { input: "4\n10 20 30 40", expectedOutput: "30" },
      { input: "1\n42", expectedOutput: "-1" },
    ],
  },
  {
    id: "count-negatives",
    title: "Count Negative Numbers",
    difficulty: "Easy",
    description: "Given n followed by n integers, count how many are negative.",
    inputFormat: "First line: n. Second line: n integers.",
    outputFormat: "Count of negatives.",
    constraints: "1 <= n <= 1000",
    tags: ["arrays"],
    examples: [{ input: "4\n-1 2 -3 4", output: "2" }, { input: "3\n1 2 3", output: "0" }],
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
      { input: "4\n-1 2 -3 4", expectedOutput: "2" },
      { input: "3\n1 2 3", expectedOutput: "0" },
      { input: "3\n-1 -2 -3", expectedOutput: "3" },
      { input: "1\n0", expectedOutput: "0" },
      { input: "5\n-5 -4 -3 -2 -1", expectedOutput: "5" },
    ],
  },
  {
    id: "string-reverse-words",
    title: "Reverse Words in Sentence",
    difficulty: "Easy",
    description: "Given a sentence, reverse the order of words and print.",
    inputFormat: "A single line containing a sentence.",
    outputFormat: "Reversed word order.",
    constraints: "1 <= words <= 10",
    tags: ["strings"],
    examples: [{ input: "hello world", output: "world hello" }, { input: "a b c", output: "c b a" }],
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
  string s; getline(cin, s);
  // write your logic here
  cout << s << endl;
  return 0;
}`,
    },
    hiddenTests: [
      { input: "hello world", expectedOutput: "world hello" },
      { input: "a b c", expectedOutput: "c b a" },
      { input: "one", expectedOutput: "one" },
      { input: "the quick brown fox", expectedOutput: "fox brown quick the" },
      { input: "hello", expectedOutput: "hello" },
    ],
  },
];
