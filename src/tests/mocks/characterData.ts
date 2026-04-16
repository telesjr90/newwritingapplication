export const mockCharacterNodes = [
    {
        id: '1',
        name: 'John Doe',
        type: 'major' as const,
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
        type: 'minor' as const,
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

export const mockCharacterArc = {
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