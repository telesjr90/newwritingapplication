"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const react_1 = __importDefault(require("react"));
const test_utils_1 = require("../../types/test-utils");
const CollaborativeWorkspace_1 = __importDefault(require("./CollaborativeWorkspace"));
const firebaseConfig_1 = require("../../firebaseConfig");
// Mock Firebase
jest.mock('../../firebaseConfig', () => ({
    database: {
        ref: jest.fn().mockReturnThis(),
        on: jest.fn((event, callback) => {
            if (event === 'value') {
                callback({
                    val: () => ({
                        '1': { text: 'Existing Idea 1' },
                        '2': { text: 'Existing Idea 2' },
                    }),
                });
            }
        }),
        push: jest.fn(),
    },
}));
describe('CollaborativeWorkspace', () => {
    it('renders the Collaborative Workspace component', () => {
        (0, test_utils_1.render)(<CollaborativeWorkspace_1.default />);
        expect(test_utils_1.screen.getByText('Collaborative Workspace')).toBeInTheDocument();
        expect(test_utils_1.screen.getByPlaceholderText('Add a new idea...')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Add Idea')).toBeInTheDocument();
    });
    it('adds a new idea', () => {
        (0, test_utils_1.render)(<CollaborativeWorkspace_1.default />);
        const input = test_utils_1.screen.getByPlaceholderText('Add a new idea...');
        const button = test_utils_1.screen.getByText('Add Idea');
        test_utils_1.fireEvent.change(input, { target: { value: 'New Idea' } });
        test_utils_1.fireEvent.click(button);
        expect(firebaseConfig_1.database.ref).toHaveBeenCalledWith('ideas'); // Check if ref was called
        expect(firebaseConfig_1.database.ref().push).toHaveBeenCalledWith(expect.objectContaining({
            text: 'New Idea',
            createdAt: expect.any(Number),
        })); // Check if push was called with the correct data
    });
    it('displays existing ideas', () => {
        (0, test_utils_1.render)(<CollaborativeWorkspace_1.default />);
        expect(test_utils_1.screen.getByText('Existing Idea 1')).toBeInTheDocument();
        expect(test_utils_1.screen.getByText('Existing Idea 2')).toBeInTheDocument();
    });
    it('displays a notification when a new idea is added', () => {
        (0, test_utils_1.render)(<CollaborativeWorkspace_1.default />);
        // Simulate adding a new idea
        const newIdea = { text: 'Another New Idea' };
        firebaseConfig_1.database.ref().push.mockImplementationOnce((idea) => {
            // Simulate the child_added event
            const ideasRef = firebaseConfig_1.database.ref('ideas');
            ideasRef.on('child_added', (snapshot) => {
                snapshot.val = () => newIdea; // Mock the new idea
            });
        });
        const input = test_utils_1.screen.getByPlaceholderText('Add a new idea...');
        const button = test_utils_1.screen.getByText('Add Idea');
        test_utils_1.fireEvent.change(input, { target: { value: 'Another New Idea' } });
        test_utils_1.fireEvent.click(button);
        expect(test_utils_1.screen.getByText('A new idea has been added!')).toBeInTheDocument();
    });
});
