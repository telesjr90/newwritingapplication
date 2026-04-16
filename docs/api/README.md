# API Documentation

## Overview

This documentation covers the API endpoints and data schemas used in the Writing Assistant application.

## Endpoints

- [Text Analysis](/api/endpoints/text-analysis.md)
- [Story Structure](/api/endpoints/story-structure.md)
- [Character Analysis](/api/endpoints/character-analysis.md)
- [Plot Analysis](/api/endpoints/plot-analysis.md)

## Data Schemas

- [Text Metrics](/api/schemas/text-metrics.md)
- [Story Elements](/api/schemas/story-elements.md)
- [Character Profiles](/api/schemas/character-profiles.md)
- [Plot Structure](/api/schemas/plot-structure.md)

## Authentication

The application runs locally and does not require authentication for API access.

## Rate Limiting

As the application runs locally, there are no rate limits imposed on API endpoints.

## Error Handling

All API endpoints follow a consistent error handling pattern:

- 400: Bad Request - Invalid input parameters
- 404: Not Found - Requested resource not found
- 500: Internal Server Error - Processing error

## Versioning

The API is versioned through the URL path. Current version: v1
