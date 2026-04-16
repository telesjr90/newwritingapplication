

Based on your answers, let me revise the implementation plan to focus on frontend integration and building on existing systems:

1. **Frontend Integration (Priority)**
```
src/components/analysis/
├── AnalysisController.tsx (modify)
│   - Add real-time data handling
│   - Connect to existing WebSocket
│   - Implement UI state management
└── AnalysisContext.tsx (modify)
    - Add UI-specific state management
    - Handle analysis data updates

src/components/visualization/
├── CharacterNetwork.tsx (create)
│   - Use existing analysis data
│   - Focus on visualization only
├── CharacterTimeline.tsx (create)
│   - Display character arcs
│   - Real-time updates via props
└── CharacterMetrics.tsx (create)
    - Show character statistics
    - Update from parent component
```

2. **WebSocket Integration**
```
src/api/websocket/
└── analysisWebSocket.js (enhance)
    - Add analysis-specific event handlers
    - Connect to existing visualization components
    - Implement data transformation for UI

src/hooks/
└── useAnalysisWebSocket.ts (create)
    - Custom hook for WebSocket data
    - Handle UI-specific updates
    - Manage connection state
```

3. **UI Components**
```
src/components/analysis/
├── CharacterAnalysisPanel.tsx (modify)
│   - Connect to WebSocket data
│   - Add real-time updates
│   - Improve error handling
└── CharacterRelationshipView.tsx (modify)
    - Add dynamic updates
    - Enhance visualization
    - Add loading states

src/components/common/
└── AnalysisLoadingStates.tsx (create)
    - Shared loading components
    - Progress indicators
    - Error states
```

4. **Types and Interfaces**
```
src/types/
├── analysis.ts (modify)
│   - Add UI-specific types
│   - WebSocket event types
└── visualization.ts (create)
    - Visualization component props
    - Chart data interfaces
```

5. **Utilities**
```
src/utils/
└── visualizationHelpers.ts (create)
    - Data transformation for charts
    - UI-specific calculations
    - Formatting functions
```

Key Changes from Previous Plan:
1. Removed backend worker modifications
2. Focused on UI components and integration
3. Added visualization-specific utilities
4. Enhanced WebSocket integration
5. Added UI-specific types and interfaces

Implementation Order:
1. Create visualization components
2. Enhance WebSocket integration
3. Add real-time updates to UI
4. Implement loading states
5. Add error handling

