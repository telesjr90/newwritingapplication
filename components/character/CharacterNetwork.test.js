"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const CharacterNetwork_1 = require("./CharacterNetwork");
const mockCharacters = [
    {
        id: '1',
        name: 'Character 1',
        type: 'major',
        relationships: [
            { targetId: '2', type: 'friend', strength: 4 },
            { targetId: '3', type: 'enemy', strength: 2 }
        ]
    },
    {
        id: '2',
        name: 'Character 2',
        type: 'minor',
        relationships: [
            { targetId: '1', type: 'friend', strength: 4 }
        ]
    },
    {
        id: '3',
        name: 'Character 3',
        type: 'background',
        relationships: [
            { targetId: '1', type: 'enemy', strength: 2 }
        ]
    }
];
describe('CharacterNetwork', () => {
    it('renders the character network', () => {
        (0, test_utils_1.render)(<CharacterNetwork_1.CharacterNetwork characters={mockCharacters}/>);
        expect(test_utils_1.screen.getByText('Character Relationships')).toBeInTheDocument();
        expect(test_utils_1.screen.getByTestId('character-network')).toBeInTheDocument();
    });
    it('calls onNodeSelect when a node is clicked', () => {
        const onNodeSelect = jest.fn();
        (0, test_utils_1.render)(<CharacterNetwork_1.CharacterNetwork characters={mockCharacters} onNodeSelect={onNodeSelect}/>);
        // Simulate clicking on the first node
        const node = test_utils_1.screen.getByText('Character 1');
        test_utils_1.fireEvent.click(node);
        expect(onNodeSelect).toHaveBeenCalledWith('1');
    });
    it('updates the graph when characters prop changes', () => {
        const { rerender } = (0, test_utils_1.render)(<CharacterNetwork_1.CharacterNetwork characters={mockCharacters}/>);
        const newCharacters = [
            {
                id: '4',
                name: 'Character 4',
                type: 'major',
                relationships: []
            }
        ];
        rerender(<CharacterNetwork_1.CharacterNetwork characters={newCharacters}/>);
        expect(test_utils_1.screen.getByText('Character 4')).toBeInTheDocument();
    });
    it('filters nodes based on search input', () => {
        (0, test_utils_1.render)(<CharacterNetwork_1.CharacterNetwork characters={mockCharacters}/>);
        const searchInput = test_utils_1.screen.getByPlaceholderText('Search characters...');
        test_utils_1.fireEvent.change(searchInput, { target: { value: '2' } });
        expect(test_utils_1.screen.queryByText('Character 1')).not.toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Character 2')).toBeInTheDocument();
    });
    it('shows tooltip with character information on hover', () => {
        (0, test_utils_1.render)(<CharacterNetwork_1.CharacterNetwork characters={mockCharacters}/>);
        const node = test_utils_1.screen.getByText('Character 1');
        test_utils_1.fireEvent.mouseOver(node);
        expect(test_utils_1.screen.getByText('Character 1')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Type: major')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Relationships: friend, enemy')).toBeInTheDocument();
        test_utils_1.fireEvent.mouseOut(node);
        expect(test_utils_1.screen.queryByText('Character 1')).not.toBeInTheDocument();
    });
});
