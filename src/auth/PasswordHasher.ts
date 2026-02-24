import bcrypt from "bcryptjs";

const COST_FACTOR = 10;

export class PasswordHasher {
  hash(password: string): string {
    return bcrypt.hashSync(password, COST_FACTOR);
  }

  compare(password: string, hash: string): boolean {
    return bcrypt.compareSync(password, hash);
  }
}
