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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importStar(require("react"));
const react_redux_1 = require("react-redux");
const analysisSlice_1 = require("../store/slices/analysisSlice");
const Button_1 = __importDefault(require("./common/Button"));
const TextArea_1 = __importDefault(require("./common/TextArea"));
const ProgressBar_1 = __importDefault(require("./common/ProgressBar"));
const AnalysisOptions_1 = __importDefault(require("./AnalysisOptions"));
const TextAnalyzer = ({ className }) => {
    const dispatch = (0, react_redux_1.useDispatch)();
    const [text, setText] = (0, react_1.useState)('');
    const { status, progress, error } = (0, react_redux_1.useSelector)((state) => state.analysis);
    const handleAnalyze = (0, react_1.useCallback)(async () => {
        if (text.trim()) {
            await dispatch((0, analysisSlice_1.analyzeText)(text));
        }
    }, [dispatch, text]);
    const handleTextChange = (0, react_1.useCallback)((event) => {
        setText(event.target.value);
    }, []);
    const handleOptionsChange = (0, react_1.useCallback)((newOptions) => {
        dispatch((0, analysisSlice_1.setOptions)(newOptions));
    }, [dispatch]);
    return (<div className={className}>
            <div className="mb-4">
                <TextArea_1.default value={text} onChange={handleTextChange} placeholder="Enter text to analyze..." className="w-full h-40" disabled={status === 'loading'}/>
            </div>

            <div className="flex items-center space-x-4 mb-4">
                <Button_1.default onClick={handleAnalyze} disabled={!text.trim() || status === 'loading'} className="primary">
                    {status === 'loading' ? 'Analyzing...' : 'Analyze Text'}
                </Button_1.default>

                <AnalysisOptions_1.default onChange={handleOptionsChange}/>
            </div>

            {status === 'loading' && (<ProgressBar_1.default progress={progress} className="mb-4"/>)}

            {error && (<div className="text-red-500 mb-4">
                    Error: {error}
                </div>)}
        </div>);
};
exports.default = TextAnalyzer;
