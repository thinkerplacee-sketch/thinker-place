// src/utils/backgroundQueue.ts

export const backgroundQueue = {
  /**
   * Simulates enqueuing a background task. Runs asynchronously after a specified delay.
   */
  enqueue(taskName: string, taskFn: () => Promise<any>, delayMs: number = 1500): void {
    console.log(`[BACKGROUND QUEUE - ENQUEUE] Task: "${taskName}" enqueued. Execution in ${delayMs}ms.`);
    
    setTimeout(async () => {
      console.log(`[BACKGROUND QUEUE - START] Executing task: "${taskName}"...`);
      try {
        const result = await taskFn();
        console.log(`[BACKGROUND QUEUE - SUCCESS] Completed: "${taskName}"`, result || "");
      } catch (e: any) {
        console.error(`[BACKGROUND QUEUE - FAILURE] Task: "${taskName}" failed:`, e.message || e);
      }
    }, delayMs);
  }
};
export default backgroundQueue;
