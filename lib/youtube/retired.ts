import "server-only"

// The public label site no longer owns delivery. There is deliberately no
// environment override; the migration replacement is a separate service.
export function legacyYouTubeRetired(): boolean { return true }
export function rejectLegacyYouTubeOperations(): void {
  if (legacyYouTubeRetired()) throw new Error("YouTube operations moved to SUMG Producer Lab; legacy delivery is retired.")
}
