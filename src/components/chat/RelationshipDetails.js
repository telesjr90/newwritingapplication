"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RelationshipDetails = void 0;
const react_1 = __importDefault(require("react"));
const framer_motion_1 = require("framer-motion");
const lucide_react_1 = require("lucide-react");
const RelationshipDetails = ({ source, target, onClose, onUpdateRelationship }) => {
    const relationshipTypes = [
        'family',
        'friend',
        'ally',
        'enemy',
        'mentor',
        'student',
        'rival'
    ];
    const currentRelationship = source.relationships.find(r => r.targetId === target.id);
    return (<framer_motion_1.motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute bottom-0 left-0 right-0 bg-white p-4 shadow-lg rounded-t-lg">
            <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">
                    {source.name} → {target.name}
                </h3>
                <button onClick={onClose} className="p-1 hover:bg-gray-100 rounded-full">
                    <lucide_react_1.X className="h-5 w-5"/>
                </button>
            </div>

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Relationship Type
                    </label>
                    <div className="flex flex-wrap gap-2">
                        {relationshipTypes.map(type => (<button key={type} onClick={() => onUpdateRelationship(type)} className={`px-3 py-1 rounded-full text-sm
                                    ${currentRelationship?.type === type
                ? 'bg-blue-500 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}>
                                {type}
                            </button>))}
                    </div>
                </div>

                <div className="flex justify-end">
                    <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-md">
                        Done
                    </button>
                </div>
            </div>
        </framer_motion_1.motion.div>);
};
exports.RelationshipDetails = RelationshipDetails;
