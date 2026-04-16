"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const ConflictResolutionAnalysis_1 = __importDefault(require("./ConflictResolutionAnalysis"));
const mockCharacters = [
    {
        id: '1',
        name: 'Character 1',
        type: 'major',
        relationships: []
    },
    {
        id: '2',
        name: 'Character 2',
        type: 'minor',
        relationships: []
    }
];
const mockConflicts = [
    {
        characterId: '1',
        type: 'interpersonal',
        intensity: 5,
        resolution: true
    },
    {
        characterId: '2',
        type: 'plot',
        intensity: 3,
        resolution: false
    },
    {
        characterId: '3', // Unknown character
        type: 'thematic',
        intensity: 4,
        resolution: true
    }
];
describe('ConflictResolutionAnalysis', () => {
    it('renders the conflict resolution analysis table', () => {
        (0, test_utils_1.render)(<ConflictResolutionAnalysis_1.default characters={mockCharacters} conflicts={mockConflicts}/>);
        expect(test_utils_1.screen.getByText('Conflict Resolution Analysis')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Character')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Conflict Type')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Intensity')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Resolution Status')).toBeInTheDocument();
    });
    it('displays conflicts correctly', () => {
        (0, test_utils_1.render)(<ConflictResolutionAnalysis_1.default characters={mockCharacters} conflicts={mockConflicts}/>);
        expect(test_utils_1.screen.getByText('Character 1')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('interpersonal')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('5')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Resolved')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Character 2')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('plot')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('3')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Unresolved')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Unknown')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('thematic')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('4')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Resolved')).toBeInTheDocument();
    });
});
