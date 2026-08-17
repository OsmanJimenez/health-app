/** Generates a unique string identifier. Implementations live in data or composition root. */
export interface IdGenerator {
  generate(): string;
}
