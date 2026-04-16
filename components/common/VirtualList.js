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
exports.VirtualList = VirtualList;
const react_1 = __importStar(require("react"));
const react_virtual_1 = require("@tanstack/react-virtual");
function VirtualList({ items, height, itemHeight, renderItem, overscan = 5 }) {
    const parentRef = (0, react_1.useRef)(null);
    const [isScrolling, setIsScrolling] = (0, react_1.useState)(false);
    const virtualizer = (0, react_virtual_1.useVirtualizer)({
        count: items.length,
        getScrollElement: () => parentRef.current,
        estimateSize: () => itemHeight,
        overscan,
        onChange: () => setIsScrolling(true)
    });
    (0, react_1.useEffect)(() => {
        if (isScrolling) {
            const timer = setTimeout(() => setIsScrolling(false), 150);
            return () => clearTimeout(timer);
        }
    }, [isScrolling]);
    return (<div ref={parentRef} className="overflow-auto" style={{ height }}>
      <div style={{
            height: `${virtualizer.getTotalSize()}px`,
            width: '100%',
            position: 'relative'
        }}>
        {virtualizer.getVirtualItems().map(virtualRow => (<div key={virtualRow.index} className={`ListItem ${isScrolling ? 'is-scrolling' : ''}`} style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: `${virtualRow.size}px`,
                transform: `translateY(${virtualRow.start}px)`,
                willChange: isScrolling ? 'transform' : undefined
            }}>
            {renderItem(items[virtualRow.index])}
          </div>))}
      </div>
    </div>);
}
