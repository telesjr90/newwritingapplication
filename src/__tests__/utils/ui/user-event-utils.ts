import userEvent from '@testing-library/user-event';
import { waitForAsync } from './asyncUtils';

export const simulateUserTyping = async (
    element: HTMLElement,
    text: string,
    options: { delay?: number } = {}
) => {
    const user = userEvent.setup({ delay: options.delay });
    await user.type(element, text);
};

export const simulateUserClick = async (
    element: HTMLElement,
    options: { delay?: number } = {}
) => {
    const user = userEvent.setup({ delay: options.delay });
    await user.click(element);
};

export const simulateUserInteraction = async (
    element: HTMLElement,
    interaction: 'hover' | 'focus' | 'blur',
    options: { delay?: number } = {}
) => {
    const user = userEvent.setup({ delay: options.delay });
    switch (interaction) {
        case 'hover':
            await user.hover(element);
            break;
        case 'focus':
            await user.tab();
            break;
        case 'blur':
            element.blur();
            break;
    }
    await waitForAsync();
}; 