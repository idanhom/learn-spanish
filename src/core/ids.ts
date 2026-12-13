/** Random UUID for events and devices (ARC-06). Uses the platform's crypto, never a network service. */
export function newId(): string {
  return crypto.randomUUID();
}
