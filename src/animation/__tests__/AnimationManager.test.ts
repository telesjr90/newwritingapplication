import { AnimationManager } from '../AnimationManager';

describe('AnimationManager', () => {
  let animationManager: AnimationManager;
  let mockRequestAnimationFrame: jest.SpyInstance;
  let mockCancelAnimationFrame: jest.SpyInstance;

  beforeEach(() => {
    jest.useFakeTimers();
    mockRequestAnimationFrame = jest.spyOn(window, 'requestAnimationFrame')
      .mockImplementation((callback: FrameRequestCallback) => {
        return window.setTimeout(() => callback(performance.now()), 16);
      });
    mockCancelAnimationFrame = jest.spyOn(window, 'cancelAnimationFrame')
      .mockImplementation(window.clearTimeout);
    animationManager = new AnimationManager();
  });

  afterEach(() => {
    jest.useRealTimers();
    mockRequestAnimationFrame.mockRestore();
    mockCancelAnimationFrame.mockRestore();
  });

  describe('animation registration', () => {
    it('should register and run animations', () => {
      const mockAnimation = jest.fn();
      const id = animationManager.register(mockAnimation);

      expect(id).toBeDefined();
      expect(mockRequestAnimationFrame).toHaveBeenCalled();

      // Advance timers to trigger animation frame
      jest.advanceTimersByTime(16);
      expect(mockAnimation).toHaveBeenCalled();
    });

    it('should cancel animations', () => {
      const mockAnimation = jest.fn();
      const id = animationManager.register(mockAnimation);

      animationManager.cancel(id);
      jest.advanceTimersByTime(16);

      expect(mockAnimation).not.toHaveBeenCalled();
      expect(mockCancelAnimationFrame).toHaveBeenCalled();
    });
  });

  describe('animation timing', () => {
    it('should respect animation duration', () => {
      const mockAnimation = jest.fn();
      const duration = 1000;
      const startTime = performance.now();

      animationManager.register(mockAnimation, { duration });

      // Simulate multiple animation frames
      for (let i = 0; i < 10; i++) {
        jest.advanceTimersByTime(16);
        const time = startTime + (i + 1) * 16;
        mockRequestAnimationFrame.mock.calls[i][0](time);
      }

      expect(mockAnimation).toHaveBeenCalledTimes(10);
    });

    it('should handle easing functions', () => {
      const mockAnimation = jest.fn();
      const easingFn = (t: number) => t * t;
      
      animationManager.register(mockAnimation, { 
        duration: 1000,
        easing: easingFn
      });

      jest.advanceTimersByTime(16);
      mockRequestAnimationFrame.mock.calls[0][0](performance.now());

      expect(mockAnimation).toHaveBeenCalledWith(expect.any(Number));
    });
  });

  describe('animation control', () => {
    it('should pause and resume animations', () => {
      const mockAnimation = jest.fn();
      const id = animationManager.register(mockAnimation);

      animationManager.pause(id);
      jest.advanceTimersByTime(16);
      expect(mockAnimation).not.toHaveBeenCalled();

      animationManager.resume(id);
      jest.advanceTimersByTime(16);
      expect(mockAnimation).toHaveBeenCalled();
    });

    it('should handle multiple animations', () => {
      const mockAnimation1 = jest.fn();
      const mockAnimation2 = jest.fn();

      animationManager.register(mockAnimation1);
      animationManager.register(mockAnimation2);

      // Simulate multiple animation frames
      for (let i = 0; i < 5; i++) {
        jest.advanceTimersByTime(16);
        mockRequestAnimationFrame.mock.calls[i][0](performance.now());
      }

      expect(mockAnimation1).toHaveBeenCalled();
      expect(mockAnimation2).toHaveBeenCalled();
    });
  });
}); 