"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mockBeliefSystem = void 0;
exports.mockBeliefSystem = {
    hierarchy: {
        core: {
            fundamentalBeliefs: [
                { id: '1', content: 'Truth is absolute', strength: 0.8 }
            ],
            weight: 0.9,
            stability: 0.7
        },
        supporting: {
            beliefs: [
                { id: '2', content: 'Evidence matters', coreBeliefId: '1', strength: 0.6 }
            ],
            connections: [
                { sourceId: '1', targetId: '2', strength: 0.7 }
            ],
            flexibility: 0.4
        }
    },
    networks: [],
    conflicts: [],
    values: {
        core: [],
        hierarchy: [],
        alignment: {
            beliefAlignment: 0.8,
            behaviorAlignment: 0.7,
            decisionAlignment: 0.9
        }
    }
};
