"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.FeedbackForm = void 0;
const react_1 = __importStar(require("react"));
const FeedbackForm = ({ onSubmit }) => {
    const [feedback, setFeedback] = (0, react_1.useState)('');
    const [submitting, setSubmitting] = (0, react_1.useState)(false);
    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!feedback.trim())
            return;
        try {
            setSubmitting(true);
            await onSubmit(feedback);
            setFeedback('');
        }
        finally {
            setSubmitting(false);
        }
    };
    return (<form onSubmit={handleSubmit} className="mt-4">
      <h4 className="text-sm font-medium text-gray-900 mb-2">
        Help us improve
      </h4>
      <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="What were you trying to do when this error occurred?" className="w-full p-2 border rounded text-sm" rows={3} disabled={submitting}/>
      <button type="submit" disabled={submitting || !feedback.trim()} className="mt-2 px-3 py-1 text-sm font-medium text-white bg-blue-600 rounded hover:bg-blue-700 disabled:bg-gray-400">
        {submitting ? 'Sending...' : 'Send Feedback'}
      </button>
    </form>);
};
exports.FeedbackForm = FeedbackForm;
