import { Chat } from '../components/Chat';
import { fireEvent, render, screen, userEvent, waitFor } from './utils';

const mockMessages = [
  {
    id: '1',
    text: 'Hello',
    sender: 'user',
    timestamp: new Date().toISOString(),
  },
  {
    id: '2',
    text: 'Hi there!',
    sender: 'system',
    timestamp: new Date().toISOString(),
  },
];

const mockSendMessage = jest.fn();
const mockOnError = jest.fn();

describe('Chat Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders chat component', () => {
    render(
      <Chat
        messages={mockMessages}
        onSendMessage={mockSendMessage}
        onError={mockOnError}
      />
    );
    expect(screen.getByRole('textbox')).toBeInTheDocument();
    expect(screen.getByText('Hello')).toBeInTheDocument();
    expect(screen.getByText('Hi there!')).toBeInTheDocument();
  });

  test('sends message on form submission', async () => {
    render(
      <Chat
        messages={mockMessages}
        onSendMessage={mockSendMessage}
        onError={mockOnError}
      />
    );

    const input = screen.getByRole('textbox');
    const text = 'New message';

    await userEvent.type(input, text);
    fireEvent.submit(screen.getByRole('form'));

    expect(mockSendMessage).toHaveBeenCalledWith(text);
    expect(input).toHaveValue('');
  });

  test('handles empty message submission', async () => {
    render(
      <Chat
        messages={mockMessages}
        onSendMessage={mockSendMessage}
        onError={mockOnError}
      />
    );

    fireEvent.submit(screen.getByRole('form'));

    expect(mockSendMessage).not.toHaveBeenCalled();
  });

  test('displays error message when offline', async () => {
    const error = new Error('No internet connection');
    mockSendMessage.mockRejectedValueOnce(error);

    render(
      <Chat
        messages={mockMessages}
        onSendMessage={mockSendMessage}
        onError={mockOnError}
      />
    );

    const input = screen.getByRole('textbox');
    await userEvent.type(input, 'Test message');
    fireEvent.submit(screen.getByRole('form'));

    await waitFor(() => {
      expect(mockOnError).toHaveBeenCalledWith(error);
    });
  });

  test('displays message history in correct order', () => {
    const historicalMessages = [
      {
        id: '1',
        text: 'First',
        sender: 'user',
        timestamp: '2024-01-01T00:00:00Z',
      },
      {
        id: '2',
        text: 'Second',
        sender: 'system',
        timestamp: '2024-01-01T00:01:00Z',
      },
      {
        id: '3',
        text: 'Third',
        sender: 'user',
        timestamp: '2024-01-01T00:02:00Z',
      },
    ];

    render(
      <Chat
        messages={historicalMessages}
        onSendMessage={mockSendMessage}
        onError={mockOnError}
      />
    );

    const messages = screen.getAllByRole('listitem');
    expect(messages).toHaveLength(3);
    expect(messages[0]).toHaveTextContent('First');
    expect(messages[1]).toHaveTextContent('Second');
    expect(messages[2]).toHaveTextContent('Third');
  });

  test('handles real-time message updates', async () => {
    const { rerender } = render(
      <Chat
        messages={mockMessages}
        onSendMessage={mockSendMessage}
        onError={mockOnError}
      />
    );

    const newMessage = {
      id: '3',
      text: 'New real-time message',
      sender: 'system',
      timestamp: new Date().toISOString(),
    };

    rerender(
      <Chat
        messages={[...mockMessages, newMessage]}
        onSendMessage={mockSendMessage}
        onError={mockOnError}
      />
    );

    expect(screen.getByText('New real-time message')).toBeInTheDocument();
  });
});
