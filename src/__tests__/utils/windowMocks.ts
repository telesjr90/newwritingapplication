import { vi } from 'vitest';

export const mockWindowProperties = () => {
    const originalWindow = { ...window };
    const mockWindow = {
        innerWidth: 1024,
        innerHeight: 768,
        scrollTo: vi.fn(),
        scrollBy: vi.fn(),
        localStorage: {
            getItem: vi.fn(),
            setItem: vi.fn(),
            removeItem: vi.fn(),
            clear: vi.fn()
        },
        sessionStorage: {
            getItem: vi.fn(),
            setItem: vi.fn(),
            removeItem: vi.fn(),
            clear: vi.fn()
        }
    };

    beforeAll(() => {
        Object.defineProperties(window, {
            innerWidth: { value: mockWindow.innerWidth },
            innerHeight: { value: mockWindow.innerHeight },
            scrollTo: { value: mockWindow.scrollTo },
            scrollBy: { value: mockWindow.scrollBy },
            localStorage: { value: mockWindow.localStorage },
            sessionStorage: { value: mockWindow.sessionStorage }
        });
    });

    afterAll(() => {
        Object.defineProperties(window, {
            innerWidth: { value: originalWindow.innerWidth },
            innerHeight: { value: originalWindow.innerHeight },
            scrollTo: { value: originalWindow.scrollTo },
            scrollBy: { value: originalWindow.scrollBy },
            localStorage: { value: originalWindow.localStorage },
            sessionStorage: { value: originalWindow.sessionStorage }
        });
    });

    return mockWindow;
}; 