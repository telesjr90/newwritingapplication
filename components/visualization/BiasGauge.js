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
exports.BiasGauge = void 0;
const react_1 = __importStar(require("react"));
const framer_motion_1 = require("framer-motion");
const BiasGauge = ({ bias, onBiasClick }) => {
    const [isHovered, setIsHovered] = (0, react_1.useState)(false);
    const [isExpanded, setIsExpanded] = (0, react_1.useState)(false);
    const timeoutRef = (0, react_1.useRef)();
    const percentage = bias.severity * 100;
    const color = bias.severity > 0.7 ? 'red' :
        bias.severity > 0.4 ? 'yellow' :
            'green';
    const handleMouseEnter = () => {
        setIsHovered(true);
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
        timeoutRef.current = setTimeout(() => {
            setIsExpanded(true);
        }, 1000);
    };
    const handleMouseLeave = () => {
        setIsHovered(false);
        setIsExpanded(false);
        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }
    };
    return (<framer_motion_1.motion.div className="relative w-full" layout>
      <framer_motion_1.motion.div className="relative h-4 bg-gray-200 rounded-full overflow-hidden cursor-pointer" whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onMouseEnter={handleMouseEnter} onMouseLeave={handleMouseLeave} onClick={() => {
            onBiasClick?.(bias);
            setIsExpanded(!isExpanded);
        }}>
        <framer_motion_1.motion.div className={`absolute top-0 left-0 h-full bg-${color}-500`} initial={{ width: 0 }} animate={{ width: `${percentage}%` }} transition={{ duration: 0.5, ease: "easeOut" }}/>
        <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center text-xs font-medium">
          {percentage.toFixed(0)}%
        </div>
      </framer_motion_1.motion.div>

      <framer_motion_1.AnimatePresence>
        {(isHovered || isExpanded) && (<framer_motion_1.motion.div initial={{ opacity: 0, height: 0 }} animate={{
                opacity: 1,
                height: 'auto',
                transition: { duration: 0.2 }
            }} exit={{ opacity: 0, height: 0 }} className="absolute top-full mt-2 left-0 w-full bg-white p-2 rounded shadow-lg text-xs z-10">
            <p className="font-medium">{bias.name}</p>
            <p className="text-gray-600 mt-1">{bias.description}</p>
            {isExpanded && bias.occurrences.length > 0 && (<framer_motion_1.motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-2 border-t pt-2">
                <p className="font-medium">Occurrences:</p>
                <ul className="mt-1 space-y-1">
                  {bias.occurrences.map((occurrence, index) => (<li key={index} className="text-gray-600">
                      {occurrence.text}
                    </li>))}
                </ul>
              </framer_motion_1.motion.div>)}
          </framer_motion_1.motion.div>)}
      </framer_motion_1.AnimatePresence>
    </framer_motion_1.motion.div>);
};
exports.BiasGauge = BiasGauge;
