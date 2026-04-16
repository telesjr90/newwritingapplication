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
exports.TraceViewer = void 0;
const react_1 = __importStar(require("react"));
const tracing_1 = require("././services/tracing");
const TraceViewer = () => {
    const [selectedSpanId, setSelectedSpanId] = (0, react_1.useState)();
    const spans = tracing_1.tracing.getCompletedSpans();
    const spanTree = (0, react_1.useMemo)(() => {
        const tree = {};
        spans.forEach(span => {
            if (!span.parentId) {
                tree[span.id] = { ...span, children: [] };
            }
            else if (tree[span.parentId]) {
                tree[span.parentId].children.push(span);
            }
        });
        return tree;
    }, [spans]);
    const renderSpan = (span, depth = 0) => (<div key={span.id} className={`p-2 cursor-pointer hover:bg-gray-50 ${selectedSpanId === span.id ? 'bg-blue-50' : ''}`} style={{ marginLeft: `${depth * 20}px` }} onClick={() => setSelectedSpanId(span.id)}>
      <div className="flex justify-between items-center">
        <div className="font-medium">{span.name}</div>
        <div className="text-sm text-gray-500">
          {((span.endTime - span.startTime) || 0).toFixed(2)}ms
        </div>
      </div>
      {span.children?.map((child) => renderSpan(child, depth + 1))}
    </div>);
    const selectedSpan = spans.find(s => s.id === selectedSpanId);
    return (<div className="grid grid-cols-3 gap-4">
      <div className="col-span-2 bg-white rounded-lg shadow overflow-auto max-h-[600px]">
        {Object.values(spanTree).map(span => renderSpan(span))}
      </div>
      {selectedSpan && (<div className="bg-white rounded-lg shadow p-4">
          <h3 className="font-medium mb-4">Span Details</h3>
          <dl className="space-y-2">
            <dt className="text-sm text-gray-500">Name</dt>
            <dd>{selectedSpan.name}</dd>
            <dt className="text-sm text-gray-500">Duration</dt>
            <dd>{((selectedSpan.endTime - selectedSpan.startTime) || 0).toFixed(2)}ms</dd>
            <dt className="text-sm text-gray-500">Status</dt>
            <dd>{selectedSpan.status}</dd>
            <dt className="text-sm text-gray-500">Attributes</dt>
            <dd>
              <pre className="text-sm bg-gray-50 p-2 rounded">
                {JSON.stringify(selectedSpan.attributes, null, 2)}
              </pre>
            </dd>
            <dt className="text-sm text-gray-500">Events</dt>
            <dd>
              <ul className="space-y-2">
                {selectedSpan.events.map((event, index) => (<li key={index} className="text-sm">
                    {event.name} - {new Date(event.timestamp).toLocaleTimeString()}
                  </li>))}
              </ul>
            </dd>
          </dl>
        </div>)}
    </div>);
};
exports.TraceViewer = TraceViewer;
