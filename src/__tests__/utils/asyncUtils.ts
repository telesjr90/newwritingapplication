export const waitForAsync = () => new Promise(resolve => setTimeout(resolve, 0));

export const waitForCondition = async (
    condition: () => boolean,
    timeout: number = 1000,
    interval: number = 50
): Promise<void> => {
    const startTime = Date.now();

    while (!condition()) {
        if (Date.now() - startTime > timeout) {
            throw new Error('Condition not met within timeout');
        }
        await new Promise(resolve => setTimeout(resolve, interval));
    }
};

export const createResolvingPromise = <T>(data: T, delay: number = 0): Promise<T> =>
    new Promise(resolve => setTimeout(() => resolve(data), delay));

export const createRejectingPromise = (error: Error, delay: number = 0): Promise<never> =>
    new Promise((_, reject) => setTimeout(() => reject(error), delay)); 