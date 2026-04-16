import React from 'react';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AnalysisProvider } from '../../contexts/AnalysisContext';
import { BeliefSystemAnalysisView } from '../../components/analysis/BeliefSystemAnalysisView';
import { CognitiveAnalysisView } from '../../components/analysis/CognitiveAnalysisView';

describe('Analysis Routes', () => {
  const renderWithRouter = (route: string) => {
    render(
      <MemoryRouter initialEntries={[route]}>
        <AnalysisProvider>
          <Routes>
            <Route path="/analysis/belief-system" element={<BeliefSystemAnalysisView />} />
            <Route path="/analysis/cognitive" element={<CognitiveAnalysisView />} />
          </Routes>
        </AnalysisProvider>
      </MemoryRouter>
    );
  };

  it('renders belief system analysis view', () => {
    renderWithRouter('/analysis/belief-system');
    expect(screen.getByText('Belief System Analysis')).toBeInTheDocument();
  });

  it('renders cognitive analysis view', () => {
    renderWithRouter('/analysis/cognitive');
    expect(screen.getByText('Cognitive Analysis')).toBeInTheDocument();
  });

  it('handles invalid routes', () => {
    renderWithRouter('/invalid-route');
    expect(screen.queryByText('Belief System Analysis')).not.toBeInTheDocument();
    expect(screen.queryByText('Cognitive Analysis')).not.toBeInTheDocument();
  });
}); 