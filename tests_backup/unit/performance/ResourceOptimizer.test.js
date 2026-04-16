import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { ResourceOptimizer } from '../../../utils/performance/ResourceOptimizer';

describe('Resource Optimizer', () => {
  let optimizer;

  beforeEach(() => {
    optimizer = new ResourceOptimizer();
  });

  afterEach(() => {
    optimizer.dispose();
  });

  it('should optimize images', async () => {
    const mockImage = {
      width: 1000,
      height: 800,
      onload: null
    };

    global.Image = vi.fn(() => mockImage);

    const result = await optimizer.optimizeImage('test.jpg', {
      maxWidth: 500,
      maxHeight: 400,
      quality: 0.8
    });

    expect(result.width).toBe(500);
    expect(result.height).toBe(400);
    expect(result.quality).toBe(0.8);
  });

  it('should handle image optimization errors', async () => {
    const mockImage = {
      width: 1000,
      height: 800,
      onload: null,
      onerror: null
    };

    global.Image = vi.fn(() => mockImage);

    setTimeout(() => {
      mockImage.onerror(new Error('Image load failed'));
    }, 0);

    await expect(optimizer.optimizeImage('invalid.jpg')).rejects.toThrow('Image load failed');
  });

  it('should optimize scripts', async () => {
    const scripts = [
      { src: 'script1.js', async: false, defer: false },
      { src: 'script2.js', async: false, defer: false },
      { src: 'script3.js', async: false, defer: false }
    ];

    const optimizedScripts = optimizer.optimizeScripts(scripts);

    expect(optimizedScripts[0].async).toBe(true);
    expect(optimizedScripts[1].defer).toBe(true);
    expect(optimizedScripts[2].defer).toBe(true);
  });

  it('should optimize styles', () => {
    const styles = [
      { href: 'style1.css', media: 'all' },
      { href: 'style2.css', media: 'all' },
      { href: 'print.css', media: 'print' }
    ];

    const optimizedStyles = optimizer.optimizeStyles(styles);

    expect(optimizedStyles[0].media).toBe('all');
    expect(optimizedStyles[1].media).toBe('all');
    expect(optimizedStyles[2].media).toBe('print');
    expect(optimizedStyles[0].rel).toBe('preload');
    expect(optimizedStyles[0].as).toBe('style');
  });
});
