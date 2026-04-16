import { fireEvent, render } from '../utils/test-utils';
import React from 'react';
;
import { memoWithMetrics, useMemoizedCallback, memoDeep } from '../../components/MemoizedComponent';

describe('Memoization Utilities', () => {
    // Test component that receives a value and an onChange handler
    interface TestComponentProps {
        value: string;
        onChange: (value: string) => void;
        complexProp?: { nested: { value: number } };
    }

    const TestComponent: React.FC<TestComponentProps> = ({ value, onChange, complexProp }) => (
        <div>
            <span data-testid="value">{value}</span>
            <button onClick={() => onChange(value + '1')} data-testid="button">
                Update
            </button>
            {complexProp && (
                <span data-testid="complex">{complexProp.nested.value}</span>
            )}
        </div>
    );

    describe('memoWithMetrics', () => {
        it('should memoize component and prevent unnecessary renders', () => {
            const renderSpy = jest.fn();
            const MemoizedTest = memoWithMetrics(({ value, onChange }) => {
                renderSpy();
                return <TestComponent value={value} onChange={onChange} />;
            });

            const onChange = jest.fn();
            const { rerender } = render(
                <MemoizedTest value="test" onChange={onChange} />
            );

            expect(renderSpy).toHaveBeenCalledTimes(1);

            // Rerender with same props
            rerender(<MemoizedTest value="test" onChange={onChange} />);
            expect(renderSpy).toHaveBeenCalledTimes(1);

            // Rerender with different props
            rerender(<MemoizedTest value="different" onChange={onChange} />);
            expect(renderSpy).toHaveBeenCalledTimes(2);
        });

        it('should work with custom comparison function', () => {
            const renderSpy = jest.fn();
            const customCompare = (prev: TestComponentProps, next: TestComponentProps) =>
                prev.value === next.value;

            const MemoizedTest = memoWithMetrics(
                ({ value, onChange }) => {
                    renderSpy();
                    return <TestComponent value={value} onChange={onChange} />;
                },
                { customCompare }
            );

            const { rerender } = render(
                <MemoizedTest
                    value="test"
                    onChange={() => {}}
                />
            );

            expect(renderSpy).toHaveBeenCalledTimes(1);

            // Rerender with different onChange but same value
            rerender(
                <MemoizedTest
                    value="test"
                    onChange={() => console.log('different')}
                />
            );

            // Should not rerender due to custom comparison
            expect(renderSpy).toHaveBeenCalledTimes(1);
        });
    });

    describe('useMemoizedCallback', () => {
        it('should memoize callbacks and maintain reference equality', () => {
            const callbackSpy = jest.fn();
            
            const TestHook: React.FC<{ dep: string }> = ({ dep }) => {
                const callback = useMemoizedCallback(
                    () => callbackSpy(dep),
                    [dep],
                    { name: 'test-callback' }
                );

                return (
                    <button onClick={callback} data-testid="button">
                        Click
                    </button>
                );
            };

            const { getByTestId, rerender } = render(<TestHook dep="initial" />);
            const button = getByTestId('button');

            // First click
            fireEvent.click(button);
            expect(callbackSpy).toHaveBeenCalledWith('initial');

            // Rerender with same dep
            rerender(<TestHook dep="initial" />);
            fireEvent.click(button);
            expect(callbackSpy).toHaveBeenCalledTimes(2);

            // Rerender with different dep
            rerender(<TestHook dep="changed" />);
            fireEvent.click(button);
            expect(callbackSpy).toHaveBeenCalledWith('changed');
        });
    });

    describe('memoDeep', () => {
        it('should perform deep comparison of props', () => {
            const renderSpy = jest.fn();
            const MemoizedTest = memoDeep(({ value, onChange, complexProp }) => {
                renderSpy();
                return <TestComponent value={value} onChange={onChange} complexProp={complexProp} />;
            });

            const complexProp = { nested: { value: 42 } };
            const { rerender } = render(
                <MemoizedTest
                    value="test"
                    onChange={() => {}}
                    complexProp={complexProp}
                />
            );

            expect(renderSpy).toHaveBeenCalledTimes(1);

            // Rerender with new object with same values
            rerender(
                <MemoizedTest
                    value="test"
                    onChange={() => {}}
                    complexProp={{ nested: { value: 42 } }}
                />
            );

            // Should not rerender due to deep comparison
            expect(renderSpy).toHaveBeenCalledTimes(1);

            // Rerender with different values
            rerender(
                <MemoizedTest
                    value="test"
                    onChange={() => {}}
                    complexProp={{ nested: { value: 43 } }}
                />
            );

            // Should rerender due to actual value change
            expect(renderSpy).toHaveBeenCalledTimes(2);
        });
    });
}); 