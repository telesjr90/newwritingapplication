# Authentication

## Overview
The application uses JWT-based authentication for securing API endpoints.

## Authentication Flow

1. Login:
```typescript
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "secure-password"
}

Response:
{
  "token": "eyJhbG...",
  "user": {
    "id": "user-123",
    "email": "user@example.com",
    "role": "analyst"
  }
}
```

2. Using Authentication:
```typescript
// Include token in requests
const headers = {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
};

// Example authenticated request
const response = await fetch('/api/analysis', {
  method: 'POST',
  headers,
  body: JSON.stringify({ text: 'Sample text' })
});
```

3. Token Refresh:
```typescript
POST /api/auth/refresh
Authorization: Bearer <current-token>

Response:
{
  "token": "eyJhbG...",
  "expiresIn": 3600
}
```

## Error Handling

Authentication errors follow the standard error format:
```typescript
{
  "error": {
    "code": "AUTH_ERROR",
    "message": "Invalid credentials",
    "details": { ... }
  }
}
```

Common error codes:
- `AUTH_INVALID_CREDENTIALS`: Invalid email or password
- `AUTH_TOKEN_EXPIRED`: JWT token has expired
- `AUTH_TOKEN_INVALID`: Invalid JWT token
- `AUTH_INSUFFICIENT_PERMISSIONS`: User lacks required permissions

## Security Considerations

1. Token Storage:
```typescript
// Store token securely
localStorage.setItem('auth_token', token);

// Clear on logout
localStorage.removeItem('auth_token');
```

2. CSRF Protection:
```typescript
// Include CSRF token in requests
const headers = {
  'X-CSRF-Token': csrfToken,
  'Authorization': `Bearer ${token}`
};
```

3. Token Expiration:
- Access tokens expire after 1 hour
- Refresh tokens expire after 7 days
- Implement automatic token refresh 