"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = require("@testing-library/react");
const CharacterDetailsPanel_1 = require("./CharacterDetailsPanel");
describe('CharacterDetailsPanel', () => {
    const mockCharacter = {
        id: '1',
        name: 'John Doe',
        type: 'major',
        description: 'Main protagonist',
        relationships: []
    };
    const mockArc = {
        id: '1',
        characterId: '1',
        name: 'John Doe',
        arcPoints: [],
        traits: [
            { name: 'Courage', initialValue: 2, finalValue: 4 },
            { name: 'Wisdom', initialValue: 1, finalValue: 3 }
        ]
    };
    const mockOnUpdate = jest.fn();
    it('renders character details correctly', () => {
        (0, react_1.render)(<CharacterDetailsPanel_1.CharacterDetailsPanel character={mockCharacter} arc={mockArc} onUpdate={mockOnUpdate}/>);
        expect(react_1.screen.getByText('John Doe')).toBeInTheDocument();
        expect(react_1.screen.getByText('Main protagonist')).toBeInTheDocument();
        expect(react_1.screen.getByText('Courage')).toBeInTheDocument();
    });
    it('enables editing mode when edit button is clicked', () => {
        (0, react_1.render)(<CharacterDetailsPanel_1.CharacterDetailsPanel character={mockCharacter} arc={mockArc} onUpdate={mockOnUpdate}/>);
        react_1.fireEvent.click(react_1.screen.getByRole('button'));
        expect(react_1.screen.getByRole('textbox', { name: /description/i })).toBeInTheDocument();
    });
    it('calls onUpdate with modified data when saving', () => {
        (0, react_1.render)(<CharacterDetailsPanel_1.CharacterDetailsPanel character={mockCharacter} arc={mockArc} onUpdate={mockOnUpdate}/>);
        // Enter edit mode
        react_1.fireEvent.click(react_1.screen.getByRole('button'));
        // Modify description
        react_1.fireEvent.change(react_1.screen.getByRole('textbox', { name: /description/i }), {
            target: { value: 'Updated description' }
        });
        // Save changes
        react_1.fireEvent.click(react_1.screen.getByText('Save Changes'));
        expect(mockOnUpdate).toHaveBeenCalledWith(expect.objectContaining({ description: 'Updated description' }), expect.any(Object));
    });
});
