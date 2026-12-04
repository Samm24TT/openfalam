// The authoritative schema defines both identifier fields as nonblank strings.
export function isDictionaryIdentifier(value: unknown): value is string {
  return typeof value === "string" && /\S/.test(value);
}

// Limit retries if the random source repeatedly returns a reserved identifier.
const maxAllocationAttempts = 10;

export function allocateDictionaryIdentifier(reservedIds: Set<string>): string {
  for (let attempt = 0; attempt < maxAllocationAttempts; attempt++) {
    const id = crypto.randomUUID();
    if (!reservedIds.has(id)) {
      reservedIds.add(id);
      return id;
    }
  }

  throw new Error(
    `Could not allocate a dictionary identifier after ${maxAllocationAttempts} UUID collisions.`,
  );
}
