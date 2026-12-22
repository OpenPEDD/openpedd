// What pedd says when it stops on purpose.

/** An error pedd explains to the person: `main` prints its message and exits with `code`. */
export class PeddError extends Error {
  code: number;
  constructor(message: string, code = 1) {
    super(message);
    this.code = code;
  }
}

/** A command's arguments that are not what it takes: an unknown flag, or a flag without its value. */
export class UsageError extends PeddError {
  constructor(message: string) {
    super(message, 2);
  }
}
