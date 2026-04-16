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
const react_1 = __importStar(require("react"));
const InspirationalResources = () => {
    const [resources, setResources] = (0, react_1.useState)([
        {
            id: '1',
            title: 'The Power of Now',
            description: 'A guide to spiritual enlightenment.',
            link: 'https://www.example.com/power-of-now',
        },
        {
            id: '2',
            title: 'Creative Confidence',
            description: 'Unleashing the creative potential within us all.',
            link: 'https://www.example.com/creative-confidence',
        },
    ]);
    const [newResource, setNewResource] = (0, react_1.useState)({
        id: '',
        title: '',
        description: '',
        link: '',
    });
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setNewResource({ ...newResource, [name]: value });
    };
    const handleAddResource = () => {
        if (newResource.title && newResource.link) {
            setResources([...resources, { ...newResource, id: Date.now().toString() }]);
            setNewResource({ id: '', title: '', description: '', link: '' });
        }
    };
    return (<div className="inspirational-resources">
      <h2>Inspirational Resources</h2>
      <input type="text" name="title" value={newResource.title} onChange={handleInputChange} placeholder="Resource Title"/>
      <textarea name="description" value={newResource.description} onChange={handleInputChange} placeholder="Resource Description"/>
      <input type="text" name="link" value={newResource.link} onChange={handleInputChange} placeholder="Resource Link"/>
      <button onClick={handleAddResource}>Add Resource</button>
      <ul>
        {resources.map(resource => (<li key={resource.id}>
            <h3>{resource.title}</h3>
            <p>{resource.description}</p>
            <a href={resource.link} target="_blank" rel="noopener noreferrer">View Resource</a>
          </li>))}
      </ul>
    </div>);
};
exports.default = InspirationalResources;
