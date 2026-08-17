/** Returns the current date-time as an ISO 8601 string in UTC. */
export interface Clock {
  now(): string;
}
