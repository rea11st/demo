export async function retryWithBackoff<T>(
  fn: () => Promise<T>,
  retries = 5,
  delayMs = 500,
  factor = 2
): Promise<T> {
  let attempt = 0;
  let delay = delayMs;

  while (true) {
    try {
      return await fn();
    } catch (err) {
      attempt++;

      if (attempt > retries) {
        throw err;
      }

      await new Promise((res) => setTimeout(res, delay));
      delay *= factor;
    }
  }
}
