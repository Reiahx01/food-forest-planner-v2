import "server-only";

export interface PlannerUser {
  id: string;
  displayName: string;
}

/**
 * Single authorization choke point for every server action and API route.
 *
 * TODO(auth): replace this stub with a real session (Auth.js or Better Auth
 * with passkeys). Rules that already hold everywhere and must keep holding:
 * - every server action calls requireUser() before it reads or writes data;
 * - every server action validates its input with Zod first;
 * - server-only modules never import into client bundles (this file imports
 *   "server-only" to enforce exactly that).
 */
export async function requireUser(): Promise<PlannerUser> {
  return { id: "local-stub", displayName: "Local gardener" };
}
