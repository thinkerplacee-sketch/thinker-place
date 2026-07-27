// src/utils/backgroundQueue.ts

export const backgroundQueue = {
  /**
   * Simulates enqueuing a background task. Runs asynchronously after a specified delay.
   */
  enqueue(taskName: string, taskFn: () => Promise<any>, delayMs: number = 1500): void {
    setTimeout(async () => {
      try {
        const result = await taskFn();
      } catch (e: any) {
        console.error(`[BACKGROUND QUEUE - FAILURE] Task: "${taskName}" failed:`, e.message || e);
      }
    }, delayMs);
  },
};
export default backgroundQueue;
