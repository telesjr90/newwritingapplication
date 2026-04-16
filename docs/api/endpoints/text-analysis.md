# Text Analysis API

## Overview

The Text Analysis API provides endpoints for analyzing text content, including readability metrics, sentiment analysis, and writing style evaluation.

## Endpoints

### Analyze Text

`POST /api/v1/analyze/text`

Analyzes a text passage and returns various metrics and insights.

#### Request Body

```json
{
  "text": "string",
  "options": {
    "includeReadability": boolean,
    "includeSentiment": boolean,
    "includeStyle": boolean
  }
}
```

#### Response

```json
{
  "readability": {
    "fleschKincaid": number,
    "gunningFog": number,
    "smog": number
  },
  "sentiment": {
    "score": number,
    "magnitude": number,
    "labels": string[]
  },
  "style": {
    "passiveVoice": number,
    "complexity": number,
    "variety": number
  }
}
```

#### Example

```json
// Request
{
  "text": "The quick brown fox jumps over the lazy dog.",
  "options": {
    "includeReadability": true,
    "includeSentiment": true,
    "includeStyle": true
  }
}

// Response
{
  "readability": {
    "fleschKincaid": 84.2,
    "gunningFog": 6.1,
    "smog": 5.8
  },
  "sentiment": {
    "score": 0.2,
    "magnitude": 0.4,
    "labels": ["neutral"]
  },
  "style": {
    "passiveVoice": 0,
    "complexity": 0.3,
    "variety": 0.8
  }
}
```

## Error Responses

### 400 Bad Request

```json
{
  "error": "Invalid input",
  "message": "Text content is required",
  "code": "INVALID_INPUT"
}
```

### 500 Internal Server Error

```json
{
  "error": "Processing error",
  "message": "Failed to analyze text",
  "code": "PROCESSING_ERROR"
}
```

## Implementation Notes

- Text analysis is performed locally using embedded models
- Maximum text length: 50,000 characters
- Response time varies based on text length and analysis options
