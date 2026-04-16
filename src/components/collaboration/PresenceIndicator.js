"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PresenceIndicator = void 0;
const react_1 = __importDefault(require("react"));
const framer_motion_1 = require("framer-motion");
const PresenceIndicator = ({ users, maxDisplayed = 3 }) => {
    const displayedUsers = users.slice(0, maxDisplayed);
    const remainingCount = Math.max(0, users.length - maxDisplayed);
    return (<div className="flex items-center space-x-1">
      <div className="flex -space-x-2">
        <framer_motion_1.AnimatePresence>
          {displayedUsers.map((user) => (<framer_motion_1.motion.div key={user.id} initial={{ scale: 0, x: 20 }} animate={{ scale: 1, x: 0 }} exit={{ scale: 0, x: -20 }} className="relative" title={`${user.name} (${user.status})`}>
              {user.avatar ? (<img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border-2 border-white"/>) : (<div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center border-2 border-white">
                  <span className="text-sm font-medium text-gray-600">
                    {user.name.charAt(0)}
                  </span>
                </div>)}
              <span className={`absolute bottom-0 right-0 w-3 h-3 rounded-full border-2 border-white ${user.status === 'online' ? 'bg-green-400' :
                user.status === 'away' ? 'bg-yellow-400' :
                    'bg-gray-400'}`}/>
            </framer_motion_1.motion.div>))}
        </framer_motion_1.AnimatePresence>
      </div>
      {remainingCount > 0 && (<div className="ml-2 text-sm text-gray-500">
          +{remainingCount} more
        </div>)}
    </div>);
};
exports.PresenceIndicator = PresenceIndicator;
