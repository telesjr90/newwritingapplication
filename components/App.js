"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const react_redux_1 = require("react-redux");
const Sidebar_1 = __importDefault(require("./Sidebar"));
const TextAnalyzer_1 = __importDefault(require("./TextAnalyzer"));
const Visualization_1 = __importDefault(require("./Visualization"));
const ErrorBoundary_1 = __importDefault(require("./ErrorBoundary"));
const ThemeContext_1 = require("./ThemeContext");
const ErrorNotifications_1 = __importDefault(require("./ErrorNotifications"));
const App = () => {
    const theme = (0, react_redux_1.useSelector)((state) => state.ui.theme);
    const sidebarOpen = (0, react_redux_1.useSelector)((state) => state.ui.sidebarOpen);
    return (<ThemeContext_1.ThemeProvider>
            <div className={`app ${theme}`}>
                <ErrorBoundary_1.default>
                    <div className="flex h-screen">
                        <Sidebar_1.default className={`transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-0'}`}/>
                        <main className="flex-1 overflow-hidden">
                            <div className="h-full flex flex-col">
                                <TextAnalyzer_1.default className="p-4"/>
                                <Visualization_1.default className="flex-1"/>
                            </div>
                        </main>
                    </div>
                    <ErrorNotifications_1.default />
                </ErrorBoundary_1.default>
            </div>
        </ThemeContext_1.ThemeProvider>);
};
exports.default = App;
