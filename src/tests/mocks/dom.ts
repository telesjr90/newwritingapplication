export const createMockHTMLElement = (tagName: string = 'div'): HTMLElement => {
    const element = document.createElement(tagName);
    Object.defineProperty(element, 'getBoundingClientRect', {
        value: () => ({
            width: 100,
            height: 100,
            top: 0,
            left: 0,
            bottom: 100,
            right: 100,
            x: 0,
            y: 0,
            toJSON: () => {}
        })
    });
    return element;
};

export const createMockInputElement = (value: string = ''): HTMLInputElement => {
    const input = document.createElement('input');
    input.value = value;
    return input;
};

export const createMockImageElement = (src: string = ''): HTMLImageElement => {
    const img = document.createElement('img');
    img.src = src;
    return img;
}; 