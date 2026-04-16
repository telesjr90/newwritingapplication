"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Layout = void 0;
const react_1 = __importDefault(require("react"));
const react_router_dom_1 = require("react-router-dom");
const Layout = () => {
    return (<div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex">
              <div className="flex-shrink-0 flex items-center">
                <span className="text-xl font-bold">Analysis Tool</span>
              </div>
              <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
                <react_router_dom_1.Link to="/analysis/belief-system" className="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                  Belief System
                </react_router_dom_1.Link>
                <react_router_dom_1.Link to="/analysis/cognitive" className="inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium">
                  Cognitive Analysis
                </react_router_dom_1.Link>
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <react_router_dom_1.Outlet />
      </main>
    </div>);
};
exports.Layout = Layout;
