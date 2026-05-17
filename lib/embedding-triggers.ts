/**
 * Embedding Update Triggers
 *
 * This module provides functions to automatically trigger embedding updates
 * when user profile data changes (skills, interests, bio, etc.)
 */

import { updateEmbeddingIfNeeded } from "./embeddings";

/**
 * Trigger embedding update after user profile changes
 * This should be called after any changes to:
 * - User skills
 * - User interests
 * - User bio
 * - User location
 *
 * The function checks if an update is actually needed before regenerating.
 */
export async function triggerEmbeddingUpdate(userId: string): Promise<void> {
  try {
    // Run in background - don't block the main request
    // In production, this should be queued to a job queue (e.g., BullMQ, Inngest)
    setImmediate(async () => {
      try {
        const updated = await updateEmbeddingIfNeeded(userId);
        if (updated) {
          console.log(`✅ Embedding updated for user ${userId}`);
        } else {
          console.log(`ℹ️  Embedding already up to date for user ${userId}`);
        }
      } catch (error) {
        console.error(`❌ Failed to update embedding for user ${userId}:`, error);
      }
    });
  } catch (error) {
    // Don't throw - embedding updates should not break the main flow
    console.error("Error triggering embedding update:", error);
  }
}

/**
 * Trigger embedding update with delay
 * Useful for batching multiple rapid changes
 */
export async function triggerEmbeddingUpdateDelayed(
  userId: string,
  delayMs: number = 5000
): Promise<void> {
  try {
    setTimeout(async () => {
      try {
        const updated = await updateEmbeddingIfNeeded(userId);
        if (updated) {
          console.log(`✅ Delayed embedding updated for user ${userId}`);
        }
      } catch (error) {
        console.error(`❌ Failed to update delayed embedding for user ${userId}:`, error);
      }
    }, delayMs);
  } catch (error) {
    console.error("Error triggering delayed embedding update:", error);
  }
}

/**
 * Check if embedding update is needed without triggering it
 * Useful for UI indicators
 */
export async function checkEmbeddingStatus(userId: string): Promise<{
  exists: boolean;
  needsUpdate: boolean;
}> {
  try {
    const { needsEmbeddingUpdate } = await import("./embeddings");
    const needsUpdate = await needsEmbeddingUpdate(userId);

    return {
      exists: !needsUpdate, // If it needs update, it might not exist
      needsUpdate,
    };
  } catch (error) {
    console.error("Error checking embedding status:", error);
    return {
      exists: false,
      needsUpdate: true,
    };
  }
}
