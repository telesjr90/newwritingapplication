import axios from 'axios';
import { config } from '@/utils/config';
import { validateInputOrThrow } from '@/utils/validation';

export const sendEventToGoogleAnalytics = async (
    clientId: string,
    category: string,
    action: string,
    label: string
) => {
    validateInputOrThrow(clientId, 'clientId', 'client ID');
    validateInputOrThrow(category, 'category', 'category');
    validateInputOrThrow(action, 'action', 'action');
    validateInputOrThrow(label, 'label', 'label');

    const payload = {
        v: '1',
        tid: config.googleAnalytics.trackingId,
        cid: clientId,
        t: 'event',
        ec: category,
        ea: action,
        el: label,
    };

    try {
        const response = await axios.post('https://www.google-analytics.com/collect', null, { params: payload });
        return response.status;
    } catch (error) {
        console.error('Error sending event to Google Analytics:', error);
        return null;
    }
}; 