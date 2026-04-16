"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileUpload = void 0;
const react_1 = __importDefault(require("react"));
const react_dropzone_1 = require("react-dropzone");
const lucide_react_1 = require("lucide-react");
const FileUpload = ({ onFileSelect }) => {
    const handleFileUpload = async (file) => {
        try {
            const text = await file.text();
            onFileSelect(text);
        }
        catch (error) {
            console.error('Error reading file:', error);
        }
    };
    const { getRootProps, getInputProps, isDragActive } = (0, react_dropzone_1.useDropzone)({
        accept: {
            'text/plain': ['.txt'],
            'text/csv': ['.csv'],
            'application/json': ['.json']
        },
        multiple: false,
        onDrop: async ([file]) => {
            if (file) {
                await handleFileUpload(file);
            }
        }
    });
    return (<div {...getRootProps()} className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
        ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-500'}`}>
      <input {...getInputProps()}/>
      <lucide_react_1.Upload className="mx-auto h-12 w-12 text-gray-400 mb-4"/>
      <p className="text-gray-600">
        {isDragActive
            ? 'Drop the file here'
            : 'Drag and drop a text file here, or click to select'}
      </p>
      <p className="text-sm text-gray-500 mt-2">
        Supported formats: .txt, .csv, .json
      </p>
    </div>);
};
exports.FileUpload = FileUpload;
