/** Built-in beginner-friendly samples (analysis only — never executed). */

export const PYTHON_SAMPLE = `def get_user_name(users, user_id):
    count = 0
    user = users.get(user_id)
    return user.name.upper()
`;

export const C_SAMPLE = `#include <stdio.h>
#include <stdlib.h>

int main(void) {
    char name[16];
    gets(name);
    int *scores = (int *)malloc(10 * sizeof(int));
    scores[0] = 42;
    printf("%s %d\\n", name, scores[0]);
    return 0;
}
`;

export function sampleFor(language) {
  return language === 'python' ? PYTHON_SAMPLE : C_SAMPLE;
}
