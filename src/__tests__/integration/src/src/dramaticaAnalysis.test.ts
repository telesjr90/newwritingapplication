import { render, screen, waitFor } from '../utils/test-utils';
import { describe, it, expect, beforeEach, vi } from 'vitest';
;
import { Provider } from 'react-redux';
import { store } from '../../store';
import { DramaticaAnalysisComponent } from '../../components/DramaticaAnalysisComponent';
import { APIService } from '../../services/apiService';

vi.mock('../../services/apiService');

describe('Dramatica Analysis Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should handle complete analysis flow', async () => {
    // Arrange
    const mockAnalysisResult = {
      throughlines: {
        mainCharacter: 'Test Arc'
      }
    };
    
    const mockAPIService = {
      dramaticaAnalysis: vi.fn().mockResolvedValue(mockAnalysisResult),
      baseURL: 'http://test.com'
    };
    
    vi.mocked(APIService.getInstance).mockResolvedValue(mockAPIService);

    // Act
    render(
      <Provider store={store}>
        <DramaticaAnalysisComponent />
      </Provider>
    );

    // Assert
    expect(await screen.findByText('Test Arc')).toBeInTheDocument();
  });

  it('should handle API errors gracefully', async () => {
    // Arrange
    const mockAPIService = {
      dramaticaAnalysis: vi.fn().mockRejectedValue(new Error('API Error')),
      baseURL: 'http://test.com'
    };
    
    vi.mocked(APIService.getInstance).mockResolvedValue(mockAPIService);

    // Act & Assert
    render(
      <Provider store={store}>
        <DramaticaAnalysisComponent />
      </Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Error: Unable to complete analysis')).toBeInTheDocument();
    });
  });
}); 