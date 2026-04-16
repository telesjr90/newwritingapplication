import React from 'react';
import { render } from '@testing-library/react';
import { Progress } from '../../components/design-system/Progress';
import { themeVariants, viewports } from './setup';

describe('Progress Component Visual Tests', () => {
  // Test all variants in different themes
  themeVariants.forEach(theme => {
    describe(`Theme: ${theme}`, () => {
      beforeEach(() => {
        document.documentElement.setAttribute('data-theme', theme);
      });

      test('Linear Progress renders correctly', async () => {
        const { container } = render(
          <Progress
            variant="linear"
            value={75}
            showValue
            label="Download Progress"
          />
        );
        expect(container).toMatchImageSnapshot();
      });

      test('Circular Progress renders correctly', async () => {
        const { container } = render(
          <Progress
            variant="circular"
            value={60}
            showValue
            size="large"
            status="success"
          />
        );
        expect(container).toMatchImageSnapshot();
      });

      test('Steps Progress renders correctly', async () => {
        const { container } = render(
          <Progress
            variant="steps"
            value={3}
            total={5}
            showValue
            valueFormat="fraction"
          />
        );
        expect(container).toMatchImageSnapshot();
      });

      test('Countdown Progress renders correctly', async () => {
        const { container } = render(
          <Progress
            variant="countdown"
            value={30}
            total={60}
            showValue
            status="warning"
          />
        );
        expect(container).toMatchImageSnapshot();
      });
    });
  });

  // Test responsive behavior
  viewports.forEach(viewport => {
    describe(`Viewport: ${viewport.name}`, () => {
      beforeEach(() => {
        window.innerWidth = viewport.width;
        window.innerHeight = viewport.height;
      });

      test('Progress component is responsive', async () => {
        const { container } = render(
          <div style={{ width: '100%' }}>
            <Progress
              variant="linear"
              value={50}
              showValue
              label="Responsive Test"
            />
          </div>
        );
        expect(container).toMatchImageSnapshot();
      });
    });
  });

  // Test animations
  test('Progress animation renders correctly', async () => {
    const { container } = render(
      <Progress
        variant="linear"
        value={0}
        animation="smooth"
        status="default"
      />
    );

    // Take snapshots at different animation states
    expect(container).toMatchImageSnapshot();
    
    // Update progress
    render(
      <Progress
        variant="linear"
        value={50}
        animation="smooth"
        status="default"
      />,
      { container }
    );
    
    // Wait for animation
    await new Promise(resolve => setTimeout(resolve, 300));
    expect(container).toMatchImageSnapshot();
  });

  // Test error states
  test('Progress error states render correctly', async () => {
    const { container } = render(
      <>
        <Progress
          variant="linear"
          value={75}
          status="error"
          showValue
        />
        <Progress
          variant="circular"
          value={75}
          status="error"
          showValue
        />
      </>
    );
    expect(container).toMatchImageSnapshot();
  });
}); 