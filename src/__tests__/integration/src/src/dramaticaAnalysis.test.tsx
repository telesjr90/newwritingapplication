import { render, screen } from '../utils/test-utils';
import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';
;
import { Provider } from 'react-redux';
import { store } from '../../store';
import { DramaticaAnalysisComponent } from '../../components/DramaticaAnalysisComponent';
import { AnalysisResult } from '../../services/apiService';
import { MockAPIService } from '../../services/__mocks__/apiService';

// Mock the APIService module
vi.mock('../../services/apiService', () => {
  return {
    APIService: MockAPIService
  };
});

describe('Dramatica Analysis Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    MockAPIService.mockInstance = null;
  });

  it('should handle complete analysis flow', async () => {
    // Arrange
    const mockAnalysisResult: AnalysisResult = {
      throughlines: {
        mainCharacter: 'Test Arc'
      }
    };
    
    const mockService = await MockAPIService.getInstance() as MockAPIService;
    mockService.dramaticaAnalysis.mockResolvedValue(mockAnalysisResult);

    // Act
    render(
      <Provider store={store}>
        <DramaticaAnalysisComponent />
      </Provider>
    );

    // Assert
    const element = await screen.findByText('Test Arc');
    expect(element).toBeInTheDocument();
  });

  it('should handle API errors gracefully', async () => {
    // Arrange
    const mockService = await MockAPIService.getInstance() as MockAPIService;
    mockService.dramaticaAnalysis.mockRejectedValue(new Error('API Error'));

    // Act & Assert
    render(
      <Provider store={store}>
        <DramaticaAnalysisComponent />
      </Provider>
    );

    const element = await screen.findByText('Error: Unable to complete analysis');
    expect(element).toBeInTheDocument();
  });
}); 