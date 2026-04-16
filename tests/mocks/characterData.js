"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockCharacterArc = exports.mockCharacterNodes = void 0;
exports.mockCharacterNodes = [
    {
        id: '1',
        name: 'John Doe',
        type: 'major',
        description: 'Main protagonist',
        relationships: [
            {
                targetId: '2',
                type: 'friend',
                strength: 4
            }
        ]
    },
    {
        id: '2',
        name: 'Jane Smith',
        type: 'minor',
        description: 'Supporting character',
        relationships: [
            {
                targetId: '1',
                type: 'friend',
                strength: 4
            }
        ]
    }
];
exports.mockCharacterArc = {
    id: '1',
    characterId: '1',
    description: 'Hero\'s journey',
    progression: [
        { point: 'Beginning', status: 'Ordinary World' },
        { point: 'Middle', status: 'Tests and Challenges' },
        { point: 'End', status: 'Return with Elixir' }
    ],
    connections: ['2']
};
