export interface AnimationConfig {
  duration?: number;
  easing?: (t: number) => number;
}

interface AnimationState {
  id: number;
  animation: (progress: number) => void;
  config: Required<AnimationConfig>;
  startTime: number;
  isPaused: boolean;
  frameId?: number;
}

export class AnimationManager {
  private animations: Map<number, AnimationState> = new Map();
  private nextId = 1;

  public register(
    animation: (progress: number) => void,
    config: AnimationConfig = {}
  ): number {
    const id = this.nextId++;
    const state: AnimationState = {
      id,
      animation,
      config: {
        duration: config.duration || 1000,
        easing: config.easing || ((t: number) => t),
      },
      startTime: performance.now(),
      isPaused: false,
    };

    this.animations.set(id, state);
    this.startAnimation(state);

    return id;
  }

  public cancel(id: number): void {
    const state = this.animations.get(id);
    if (state && state.frameId !== undefined) {
      cancelAnimationFrame(state.frameId);
      this.animations.delete(id);
    }
  }

  public pause(id: number): void {
    const state = this.animations.get(id);
    if (state) {
      state.isPaused = true;
      if (state.frameId !== undefined) {
        cancelAnimationFrame(state.frameId);
      }
    }
  }

  public resume(id: number): void {
    const state = this.animations.get(id);
    if (state && state.isPaused) {
      state.isPaused = false;
      state.startTime = performance.now() - 
        (state.startTime - performance.now());
      this.startAnimation(state);
    }
  }

  private startAnimation(state: AnimationState): void {
    const animate = (currentTime: number) => {
      if (state.isPaused) return;

      const elapsed = currentTime - state.startTime;
      const progress = Math.min(elapsed / state.config.duration, 1);
      const easedProgress = state.config.easing(progress);

      state.animation(easedProgress);

      if (progress < 1) {
        state.frameId = requestAnimationFrame(animate);
      } else {
        this.animations.delete(state.id);
      }
    };

    state.frameId = requestAnimationFrame(animate);
  }
} 