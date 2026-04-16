"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createMockImageElement = exports.createMockInputElement = exports.createMockHTMLElement = void 0;
const createMockHTMLElement = (tagName = 'div') => {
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
            toJSON: () => { }
        })
    });
    return element;
};
exports.createMockHTMLElement = createMockHTMLElement;
const createMockInputElement = (value = '') => {
    const input = document.createElement('input');
    input.value = value;
    return input;
};
exports.createMockInputElement = createMockInputElement;
const createMockImageElement = (src = '') => {
    const img = document.createElement('img');
    img.src = src;
    return img;
};
exports.createMockImageElement = createMockImageElement;
