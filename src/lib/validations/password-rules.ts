export const PASSWORD_RULES: [label: string, test: (v: string) => boolean][] = [
  ["At least 12 characters", (v) => v.length >= 12],
  ["A lowercase letter", (v) => /[a-z]/.test(v)],
  ["An uppercase letter", (v) => /[A-Z]/.test(v)],
  ["A number", (v) => /[0-9]/.test(v)],
  ["A symbol, such as ! @ # ?", (v) => /[!@#$%^&*()_+\-=\[\]{};':"|<>?,./`~\\]/.test(v)],
];
