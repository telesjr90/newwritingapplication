# Hooks Architecture Guide

## Core Hooks System
**Location:** \src/hooks/core\

| Hook | Description | Type Definitions |
|------|-------------|------------------|
| useWebSocket | Manages WebSocket connections with auto-reconnect | WebSocketConfig |

## Feature-Specific Hooks

### Analysis Feature (\src/features/analysis/hooks\)
| Hook | Description | Parameters |
|------|-------------|------------|
| useAnalysis | Handles document analysis pipeline | AnalysisParams |

### Characters Feature (\src/features/characters/hooks\)
| Hook | Description | Detection Options |
|------|-------------|-------------------|
| useCharacterDetection | Detects characters and relationships | DetectionOptions |

## Usage Examples
\\\	ypescript
// Core hook
import { useWebSocket } from '@/hooks/core/useWebSocket'

// Feature hooks
import { useAnalysis } from '@/features/analysis/hooks/useAnalysis'
import { useCharacterDetection } from '@/features/characters/hooks/useCharacterDetection'
\\\

## Testing Strategy
- Unit tests colocated with hooks
- Integration tests in feature test directories
- Type validation tests
- Mock implementations for WebSocket
