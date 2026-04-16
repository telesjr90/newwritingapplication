"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.sendEventToGoogleAnalytics = void 0;
const axios_1 = __importDefault(require("axios"));
const config_1 = require("./config");
const validation_1 = require("./validation");
const sendEventToGoogleAnalytics = async (clientId, category, action, label) => {
    (0, validation_1.validateInputOrThrow)(clientId, 'clientId', 'client ID');
    (0, validation_1.validateInputOrThrow)(category, 'category', 'category');
    (0, validation_1.validateInputOrThrow)(action, 'action', 'action');
    (0, validation_1.validateInputOrThrow)(label, 'label', 'label');
    const payload = {
        v: '1',
        tid: config_1.config.googleAnalytics.trackingId,
        cid: clientId,
        t: 'event',
        ec: category,
        ea: action,
        el: label,
    };
    try {
        const response = await axios_1.default.post('https://www.google-analytics.com/collect', null, { params: payload });
        return response.status;
    }
    catch (error) {
        console.error('Error sending event to Google Analytics:', error);
        return null;
    }
};
exports.sendEventToGoogleAnalytics = sendEventToGoogleAnalytics;
