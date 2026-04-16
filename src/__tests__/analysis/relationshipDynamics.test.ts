import { RelationshipDynamicsAnalyzer } from '../utils/relationshipDynamicsAnalyzer';
import { DynamicFlowAnalyzer } from '../utils/dynamicFlowAnalyzer';

describe('Relationship Dynamics Analysis', () => {
    const dynamicsAnalyzer = new RelationshipDynamicsAnalyzer();
    const flowAnalyzer = new DynamicFlowAnalyzer();

    test('analyzes dynamic flows comprehensively', async () => {
        const relationships = createTestRelationships();
        const flows = await flowAnalyzer.identifyPatterns(relationships);

        expect(flows).toHaveLength.greaterThan(0);
        expect(flows[0].intensity.current).toBeGreaterThan(0);
        expect(flows[0].characteristics.stability).toBeDefined();
    });

    test('identifies and analyzes tension patterns', async () => {
        const analysis = await dynamicsAnalyzer.analyzeDynamics(
            createTestRelationships(),
            createTestContext()
        );

        expect(analysis.tensions.points).toHaveLength.greaterThan(0);
        expect(analysis.tensions.networks).toBeDefined();
        expect(analysis.tensions.resolution.probability).toBeGreaterThan(0);
    });

    test('evaluates system equilibrium', async () => {
        const analysis = await dynamicsAnalyzer.analyzeDynamics(
            createTestRelationships(),
            createTestContext()
        );

        expect(analysis.equilibrium.state.stability).toBeGreaterThan(0);
        expect(analysis.equilibrium.forces.stabilizing).toHaveLength.greaterThan(0);
        expect(analysis.equilibrium.transitions.historical).toBeDefined();
    });

    test('tracks and analyzes disruptions', async () => {
        const analysis = await dynamicsAnalyzer.analyzeDynamics(
            createTestRelationships(),
            createTestContext()
        );

        expect(analysis.disruptions.events).toHaveLength.greaterThan(0);
        expect(analysis.disruptions.impact.immediate).toBeDefined();
        expect(analysis.disruptions.resilience.score).toBeGreaterThan(0);
    });
}); 