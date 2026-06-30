/** Read a dotted path (e.g. "user.email") from an arbitrary payload. */
function readPath(source: unknown, path: string): unknown {
  return path.split('.').reduce<unknown>((acc, key) => {
    if (acc && typeof acc === 'object') {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, source);
}

/**
 * Remap a payload using { outputKey: 'dotted.input.path' }.
 * Returns the raw payload unchanged when no transform is given.
 */
export function applyTransform(
  payload: unknown,
  transform: Record<string, string> | null,
): unknown {
  if (!transform) return payload;
  const out: Record<string, unknown> = {};
  for (const [outKey, path] of Object.entries(transform)) {
    out[outKey] = readPath(payload, path);
  }
  return out;
}
