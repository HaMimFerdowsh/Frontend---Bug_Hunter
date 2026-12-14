export const LANGUAGES = [
  { id: 'python', label: 'Python', monaco: 'python' },
  { id: 'javascript', label: 'JavaScript', monaco: 'javascript' },
  { id: 'typescript', label: 'TypeScript', monaco: 'typescript' },
  { id: 'c', label: 'C', monaco: 'c' },
  { id: 'cpp', label: 'C++', monaco: 'cpp' },
  { id: 'java', label: 'Java', monaco: 'java' },
  { id: 'csharp', label: 'C#', monaco: 'csharp' },
  { id: 'go', label: 'Go', monaco: 'go' },
];

export const QUICK_EXAMPLES = [
  {
    id: 'python-colon',
    label: 'Missing colon (Python)',
    language: 'python',
    code: `def greet_user(name)
    print("Hello, " + name + "!")

greet_user("Alex")`,
  },
  {
    id: 'python-eq',
    label: '= instead of == (Python)',
    language: 'python',
    code: `score = 10
if score = 10:
    print("Perfect score!")`,
  },
  {
    id: 'c-scanf',
    label: 'Missing & in scanf (C)',
    language: 'c',
    code: `#include <stdio.h>

int main() {
    int age;
    scanf("%d", age);
    printf("Age: %d\\n", age);
    return 0;
}`,
  },
];

export const COMMON_BUGS = [
  {
    id: 'missing-colon',
    title: 'Missing Colon in Python',
    language: 'python',
    languageLabel: 'Python',
    summary:
      'Forgetting a colon (:) at the end of def, if, for, or while stops Python from knowing where the code block starts.',
    before: `def greet_user(name)
    print("Hello, " + name)`,
    after: `def greet_user(name):
    print("Hello, " + name)`,
    fullBuggyCode: `def greet_user(name)
    print("Hello, " + name + "!")

greet_user("Alex")`,
  },
  {
    id: 'assignment-in-if',
    title: 'Using = Instead of ==',
    language: 'python',
    languageLabel: 'Python',
    summary:
      'A single = assigns a value to a variable, while == checks if two values are equal. Using = inside an if-statement causes a syntax error in Python.',
    before: `if score = 10:
    print("Perfect!")`,
    after: `if score == 10:
    print("Perfect!")`,
    fullBuggyCode: `score = 10
if score = 10:
    print("Perfect score!")`,
  },
  {
    id: 'wrong-indentation',
    title: 'Wrong Indentation',
    language: 'python',
    languageLabel: 'Python',
    summary:
      'Python uses spaces to group code inside functions and loops. Forgetting to indent the body causes an IndentationError.',
    before: `def greet_user(name):
print("Hello, " + name)`,
    after: `def greet_user(name):
    print("Hello, " + name)`,
    fullBuggyCode: `def greet_user(name):
print("Hello, " + name + "!")

greet_user("Sam")`,
  },
  {
    id: 'none-before-guard',
    title: 'Using .get() Without Checking None',
    language: 'python',
    languageLabel: 'Python',
    summary:
      'dict.get() returns None when a key is missing. Accessing .upper() or .name right away crashes with AttributeError.',
    before: `user = users.get(user_id)
return user.upper()`,
    after: `user = users.get(user_id)
if user is None:
    return ""
return user.upper()`,
    fullBuggyCode: `def get_user_name(users, user_id):
    user = users.get(user_id)
    return user.upper()`,
  },
  {
    id: 'c-semicolon',
    title: 'Missing Semicolon',
    language: 'c',
    languageLabel: 'C / C++ / Java',
    summary:
      'Forgetting a semicolon (;) at the end of a statement stops the compiler from knowing where one instruction ends.',
    before: `int score = 10
printf("Score: %d\\n", score);`,
    after: `int score = 10;
printf("Score: %d\\n", score);`,
    fullBuggyCode: `#include <stdio.h>

int main() {
    int score = 10
    printf("Score: %d\\n", score);
    return 0;
}`,
  },
  {
    id: 'js-equality',
    title: 'Loose Equality (== instead of ===)',
    language: 'javascript',
    languageLabel: 'JavaScript',
    summary:
      'In JavaScript, == converts types automatically (so "5" == 5 is true), which causes surprising bugs. Prefer ===.',
    before: `if (count == "5") {
  console.log("Five");
}`,
    after: `if (count === 5) {
  console.log("Five");
}`,
    fullBuggyCode: `const count = 5;
if (count == "5") {
  console.log("Five");
}`,
  },
];
