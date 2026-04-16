"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProgressBar = void 0;
const react_1 = __importDefault(require("react"));
const framer_motion_1 = require("framer-motion");
const ProgressBar = ({ progress, status }) => {
    return (<div className="relative h-2 bg-gray-100 rounded-full overflow-hidden">
            <framer_motion_1.motion.div className="absolute top-0 left-0 h-full bg-blue-500" initial={{ width: 0 }} animate={{ width: `${Math.min(100, progress)}%` }} transition={{ duration: 0.3 }}/>
            {status === 'processing' && progress < 100 && (<framer_motion_1.motion.div className="absolute top-0 left-0 h-full w-full" initial={{ opacity: 0.2 }} animate={{ opacity: 0.4 }} transition={{
                repeat: Infinity,
                repeatType: 'reverse',
                duration: 1
            }} style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
            }}/>)}
        </div>);
};
exports.ProgressBar = ProgressBar;
