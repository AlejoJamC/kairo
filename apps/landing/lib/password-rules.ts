export type PasswordCheck = {
  length: boolean;
  letterAndNumber: boolean;
  match: boolean;
  /** 0 (nothing typed) to 4. */
  score: 0 | 1 | 2 | 3 | 4;
  ready: boolean;
};

/** The requirements and strength of a new password and its confirmation. */
export function checkPassword(password: string, confirmation: string): PasswordCheck {
  const length = password.length >= 8;
  const letterAndNumber = /[A-Za-z]/.test(password) && /[0-9]/.test(password);
  const match = password.length > 0 && password === confirmation;
  let score: PasswordCheck["score"] = 0;
  if (password.length > 0) score = 1;
  if (length) score = 2;
  if (length && letterAndNumber) score = 3;
  if (length && letterAndNumber && password.length >= 12) score = 4;
  return { length, letterAndNumber, match, score, ready: length && letterAndNumber && match };
}
