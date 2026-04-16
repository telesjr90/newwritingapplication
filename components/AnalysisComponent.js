"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_redux_1 = require("react-redux");
const analysisSlice_1 = require("../features/analysisSlice");
const AnalysisComponent = () => {
    const dispatch = (0, react_redux_1.useDispatch)();
    const { data, loading, error } = (0, react_redux_1.useSelector)((state) => state.analysis);
    const handleFileUpload = async (file) => {
        const request = {
            file,
            options: {
            // Add any analysis options here
            }
        };
        await dispatch((0, analysisSlice_1.performStandardAnalysis)(request));
    };
    return (<div>
            {loading && <div>Loading...</div>}
            {error && <div>Error: {error}</div>}
            {data && (<div>
                    {/* Display analysis results */}
                    <pre>{JSON.stringify(data, null, 2)}</pre>
                </div>)}
            <input type="file" onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) {
                handleFileUpload(file);
            }
        }}/>
        </div>);
};
exports.default = AnalysisComponent;
