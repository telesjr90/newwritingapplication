
export const mockApi = jest.fn();

export const mockApiResponse = {
    success: true,
    data: {
        id: '123',
        type: 'test',
        attributes: {
            name: 'Test Item',
            description: 'Test Description'
        }
    }
};

export const mockApiError = {
    response: {
        status: 400,
        data: {
            error: 'Bad Request',
            message: 'Invalid input'
        }
    }
};

export const mockNetworkError = {
    request: {},
    message: 'Network Error'
};

export const mockAuthError = {
    response: {
        status: 401,
        data: {
            error: 'Unauthorized',
            message: 'Invalid credentials'
        }
    }
};
