export function resolveFieldNotePublishedAt(
  isPublished: boolean,
  requestedPublishedAt: string | null | undefined,
  existingPublishedAt?: Date | null
): Date | null {
  if (isPublished) {
    if (requestedPublishedAt) return new Date(requestedPublishedAt);
    return existingPublishedAt ?? new Date();
  }

  if (requestedPublishedAt === undefined) return existingPublishedAt ?? null;
  return requestedPublishedAt ? new Date(requestedPublishedAt) : null;
}

export function serializeFieldNoteTimestamp(value: unknown): string {
  const date =
    value instanceof Date
      ? value
      : typeof value === "string"
        ? new Date(value)
        : null;

  if (!date || Number.isNaN(date.getTime())) {
    throw new TypeError("Invalid field note timestamp.");
  }

  return date.toISOString();
}

export function serializeNullableFieldNoteTimestamp(
  value: unknown
): string | null {
  return value === null || value === undefined
    ? null
    : serializeFieldNoteTimestamp(value);
}
