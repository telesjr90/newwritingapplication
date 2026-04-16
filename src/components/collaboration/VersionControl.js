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
exports.VersionControl = void 0;
const react_1 = __importStar(require("react"));
const CollaborationContext_1 = require("././contexts/CollaborationContext");
const date_fns_1 = require("date-fns");
const framer_motion_1 = require("framer-motion");
const VersionControl = ({ analysisId }) => {
    const { state, createVersion, switchVersion } = (0, CollaborationContext_1.useCollaboration)();
    const [message, setMessage] = (0, react_1.useState)('');
    const [isCreating, setIsCreating] = (0, react_1.useState)(false);
    const versions = state.versions[analysisId] || [];
    const currentVersion = state.currentVersion;
    const handleCreateVersion = async () => {
        if (!message.trim())
            return;
        try {
            await createVersion({
                message,
                changes: [], // Will be populated by the context
            });
            setMessage('');
            setIsCreating(false);
        }
        catch (error) {
            console.error('Failed to create version:', error);
        }
    };
    return (<div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Version History</h3>
        <button onClick={() => setIsCreating(true)} className="px-4 py-2 bg-blue-500 text-white rounded-lg" disabled={!state.pendingChanges}>
          Create Version
        </button>
      </div>

      <framer_motion_1.AnimatePresence>
        {isCreating && (<framer_motion_1.motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-white p-4 rounded-lg shadow">
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Version description..." className="w-full p-2 border rounded-lg resize-none" rows={3}/>
            <div className="mt-2 flex justify-end space-x-2">
              <button onClick={() => setIsCreating(false)} className="px-4 py-2 text-gray-600">
                Cancel
              </button>
              <button onClick={handleCreateVersion} disabled={!message.trim()} className="px-4 py-2 bg-blue-500 text-white rounded-lg disabled:opacity-50">
                Create
              </button>
            </div>
          </framer_motion_1.motion.div>)}
      </framer_motion_1.AnimatePresence>

      <div className="space-y-2">
        {versions.map((version) => (<framer_motion_1.motion.div key={version.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className={`p-4 rounded-lg border ${version.id === currentVersion
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 bg-white'}`}>
            <div className="flex justify-between items-start">
              <div>
                <div className="font-medium">{version.message}</div>
                <div className="text-sm text-gray-500">
                  {(0, date_fns_1.formatDistanceToNow)(new Date(version.timestamp), {
                addSuffix: true,
            })}
                </div>
              </div>
              {version.id !== currentVersion && (<button onClick={() => switchVersion(version.id)} className="text-blue-500 hover:text-blue-700">
                  Switch to this version
                </button>)}
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {version.changes.length} changes
            </div>
          </framer_motion_1.motion.div>))}
      </div>
    </div>);
};
exports.VersionControl = VersionControl;
