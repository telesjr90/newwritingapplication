import { act, fireEvent, render, screen } from '../utils/test-utils';
import React from 'react';
;
;
import { ProgressTracking } from '../../components/progress/ProgressTracking';
import { progressTracking } from '../../services/progressTrackingService';

// Mock the progressTracking service
jest.mock('../../services/progressTrackingService', () => ({
  progressTracking: {
    getItems: jest.fn(),
    getStatistics: jest.fn(),
    createItem: jest.fn(),
    updateItem: jest.fn(),
    deleteItem: jest.fn(),
  },
}));

describe('ProgressTracking', () => {
  const mockItems = [
    {
      id: '1',
      title: 'Test Item 1',
      description: 'Description 1',
      status: 'pending',
      progress: 0.5,
      tags: ['tag1', 'tag2'],
      createdAt: new Date('2024-01-01').getTime(),
      updatedAt: new Date('2024-01-02').getTime(),
      dueDate: new Date('2024-02-01').getTime(),
    },
    {
      id: '2',
      title: 'Test Item 2',
      description: 'Description 2',
      status: 'in_progress',
      progress: 0.75,
      tags: ['tag3'],
      createdAt: new Date('2024-01-03').getTime(),
      updatedAt: new Date('2024-01-04').getTime(),
    },
  ];

  const mockStatistics = {
    total: 2,
    byStatus: {
      pending: 1,
      in_progress: 1,
      completed: 0,
      blocked: 0,
      cancelled: 0,
    },
    averageProgress: 0.625,
    overdue: 0,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    jest.spyOn(progressTracking, 'getItems').mockReturnValue(mockItems);
    jest.spyOn(progressTracking, 'getStatistics').mockReturnValue(mockStatistics);
  });

  it('renders the component with initial data', async () => {
    render(<ProgressTracking />);

    // Check header and statistics
    expect(screen.getByText('Progress Tracking')).toBeInTheDocument();
    expect(screen.getByText('Total Items')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
    expect(screen.getByText('62.5%')).toBeInTheDocument();

    // Check items are rendered
    expect(screen.getByText('Test Item 1')).toBeInTheDocument();
    expect(screen.getByText('Test Item 2')).toBeInTheDocument();
    expect(screen.getByText('Description 1')).toBeInTheDocument();
    expect(screen.getByText('Description 2')).toBeInTheDocument();

    // Check tags are rendered
    expect(screen.getByText('tag1')).toBeInTheDocument();
    expect(screen.getByText('tag2')).toBeInTheDocument();
    expect(screen.getByText('tag3')).toBeInTheDocument();
  });

  it('creates a new item', async () => {
    const mockNewItem = {
      id: '3',
      title: 'New Item',
      description: 'New Description',
      status: 'pending',
      progress: 0,
      tags: ['newtag'],
      createdAt: Date.now(),
      updatedAt: Date.now(),
    };

    jest.spyOn(progressTracking, 'createItem').mockReturnValue(mockNewItem);
    const onItemUpdate = jest.fn();

    render(<ProgressTracking onItemUpdate={onItemUpdate} />);

    // Fill in the new item form
    const titleInput = screen.getByPlaceholderText('Title');
    const descInput = screen.getByPlaceholderText('Description');
    const tagsInput = screen.getByPlaceholderText('Tags (comma-separated)');

    await act(async () => {
      fireEvent.change(titleInput, { target: { value: 'New Item' } });
      fireEvent.change(descInput, { target: { value: 'New Description' } });
      fireEvent.change(tagsInput, { target: { value: 'newtag' } });
    });

    // Submit the form
    const createButton = screen.getByText('Create Item');
    await act(async () => {
      fireEvent.click(createButton);
    });

    // Verify the service was called
    expect(progressTracking.createItem).toHaveBeenCalledWith({
      title: 'New Item',
      description: 'New Description',
      tags: ['newtag'],
      status: 'pending',
      progress: 0,
      dependencies: [],
    });

    // Verify callback was called
    expect(onItemUpdate).toHaveBeenCalledWith(mockNewItem);
  });

  it('updates an item status', async () => {
    const mockUpdatedItem = {
      ...mockItems[0],
      status: 'in_progress',
    };

    jest.spyOn(progressTracking, 'updateItem').mockReturnValue(mockUpdatedItem);
    const onItemUpdate = jest.fn();

    render(<ProgressTracking onItemUpdate={onItemUpdate} />);

    // Find and change the status select
    const statusSelect = screen.getAllByRole('combobox')[1]; // First one is the filter
    fireEvent.change(statusSelect, { target: { value: 'in_progress' } });

    // Verify the service was called
    expect(progressTracking.updateItem).toHaveBeenCalledWith('1', {
      status: 'in_progress',
    });

    // Verify callback was called
    expect(onItemUpdate).toHaveBeenCalledWith(mockUpdatedItem);
  });

  it('updates an item progress', async () => {
    const mockUpdatedItem = {
      ...mockItems[0],
      progress: 0.75,
    };

    jest.spyOn(progressTracking, 'updateItem').mockReturnValue(mockUpdatedItem);
    const onItemUpdate = jest.fn();

    render(<ProgressTracking onItemUpdate={onItemUpdate} />);

    // Find and change the progress slider
    const progressSlider = screen.getAllByRole('slider')[0];
    fireEvent.change(progressSlider, { target: { value: '75' } });

    // Verify the service was called
    expect(progressTracking.updateItem).toHaveBeenCalledWith('1', {
      progress: 0.75,
    });

    // Verify callback was called
    expect(onItemUpdate).toHaveBeenCalledWith(mockUpdatedItem);
  });

  it('deletes an item', async () => {
    render(<ProgressTracking />);

    // Find and click the delete button
    const deleteButtons = screen.getAllByText('Delete');
    fireEvent.click(deleteButtons[0]);

    // Verify the service was called
    expect(progressTracking.deleteItem).toHaveBeenCalledWith('1');
  });

  it('filters items by status', async () => {
    const filteredItems = [mockItems[0]];
    jest.spyOn(progressTracking, 'getItems')
      .mockReturnValueOnce(mockItems)
      .mockReturnValueOnce(filteredItems);

    render(<ProgressTracking />);

    // Change the status filter
    const statusFilter = screen.getAllByRole('combobox')[0];
    fireEvent.change(statusFilter, { target: { value: 'pending' } });

    // Verify the service was called with correct filter
    expect(progressTracking.getItems).toHaveBeenCalledWith(
      { status: ['pending'] },
      expect.any(Object)
    );
  });

  it('handles search filter', async () => {
    const filteredItems = [mockItems[0]];
    jest.spyOn(progressTracking, 'getItems')
      .mockReturnValueOnce(mockItems)
      .mockReturnValueOnce(filteredItems);

    render(<ProgressTracking />);

    // Enter search text
    const searchInput = screen.getByPlaceholderText('Search...');
    await act(async () => {
      fireEvent.change(searchInput, { target: { value: 'Test Item 1' } });
    });

    // Verify the service was called with correct filter
    expect(progressTracking.getItems).toHaveBeenCalledWith(
      { searchQuery: 'Test Item 1' },
      expect.any(Object)
    );
  });

  it('displays error message when item creation fails', async () => {
    const error = new Error('Failed to create item');
    jest.spyOn(progressTracking, 'createItem').mockRejectedValue(error);

    render(<ProgressTracking />);

    // Fill in the new item form
    const titleInput = screen.getByPlaceholderText('Title');
    await act(async () => {
      fireEvent.change(titleInput, { target: { value: 'New Item' } });
    });

    // Submit the form
    const createButton = screen.getByText('Create Item');
    await act(async () => {
      fireEvent.click(createButton);
    });

    // Verify error message is displayed
    expect(screen.getByText('Error: Failed to create item')).toBeInTheDocument();
  });

  it('displays error message when item update fails', async () => {
    const error = new Error('Failed to update item');
    jest.spyOn(progressTracking, 'updateItem').mockRejectedValue(error);

    render(<ProgressTracking />);

    // Find and change the status select
    const statusSelect = screen.getAllByRole('combobox')[1];
    await act(async () => {
      fireEvent.change(statusSelect, { target: { value: 'in_progress' } });
    });

    // Verify error message is displayed
    expect(screen.getByText('Error: Failed to update item')).toBeInTheDocument();
  });
}); 