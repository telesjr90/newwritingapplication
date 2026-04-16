'use strict';
import { fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import IdeaGenerationTools from './IdeaGenerationTools';

describe('IdeaGenerationTools', () => {
  it('renders the idea generation tools component', () => {
    render(<IdeaGenerationTools />);
    expect(screen.getByText('Idea Generation Tools')).toBeInTheDocument();
    expect(
      screen.getByPlaceholderText('Enter your idea...')
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Add a tag...')).toBeInTheDocument();
  });

  it('adds ideas to the list', () => {
    render(<IdeaGenerationTools />);
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const button = screen.getByText('Add Idea');
    fireEvent.change(ideaInput, { target: { value: 'New Idea' } });
    fireEvent.click(button);
    expect(screen.getByText('New Idea')).toBeInTheDocument();
  });

  it('adds tags to the idea', () => {
    render(<IdeaGenerationTools />);
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const tagInput = screen.getByPlaceholderText('Add a tag...');
    const addTagButton = screen.getByText('Add Tag');

    fireEvent.change(ideaInput, { target: { value: 'New Idea' } });
    fireEvent.click(screen.getByText('Add Idea'));

    fireEvent.change(tagInput, { target: { value: 'creative' } });
    fireEvent.click(addTagButton);

    expect(screen.getByText('creative')).toBeInTheDocument();
  });

  it('adds comments to the idea', () => {
    render(<IdeaGenerationTools />);
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const commentInput = screen.getByPlaceholderText('Add a comment...');
    const addCommentButton = screen.getByText('Add Comment');

    fireEvent.change(ideaInput, { target: { value: 'New Idea' } });
    fireEvent.click(screen.getByText('Add Idea'));

    fireEvent.change(commentInput, {
      target: { value: 'This is a great idea!' },
    });
    fireEvent.click(addCommentButton);

    expect(screen.getByText('This is a great idea!')).toBeInTheDocument();
  });

  it('filters ideas by tag', () => {
    render(<IdeaGenerationTools />);
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');
    const tagInput = screen.getByPlaceholderText('Add a tag...');
    const addTagButton = screen.getByText('Add Tag');

    // Add first idea with tag
    fireEvent.change(ideaInput, { target: { value: 'First Idea' } });
    fireEvent.click(screen.getByText('Add Idea'));
    fireEvent.change(tagInput, { target: { value: 'creative' } });
    fireEvent.click(addTagButton);

    // Add second idea with different tag
    fireEvent.change(ideaInput, { target: { value: 'Second Idea' } });
    fireEvent.click(screen.getByText('Add Idea'));
    fireEvent.change(tagInput, { target: { value: 'technical' } });
    fireEvent.click(addTagButton);

    // Filter by creative tag
    fireEvent.click(screen.getByText('creative'));

    expect(screen.getByText('First Idea')).toBeInTheDocument();
    expect(screen.queryByText('Second Idea')).not.toBeInTheDocument();
  });

  it('does not add empty ideas', () => {
    render(<IdeaGenerationTools />);
    const button = screen.getByText('Add Idea');
    fireEvent.click(button);
    expect(screen.queryByRole('listitem')).not.toBeInTheDocument();
  });

  it('does not add empty tags', () => {
    render(<IdeaGenerationTools />);
    const addTagButton = screen.getByText('Add Tag');
    fireEvent.click(addTagButton);
    expect(screen.queryByTestId('tag')).not.toBeInTheDocument();
  });

  it('displays version history and allows reverting', () => {
    render(<IdeaGenerationTools />);
    const ideaInput = screen.getByPlaceholderText('Enter your idea...');

    // Add first version
    fireEvent.change(ideaInput, { target: { value: 'Original Idea' } });
    fireEvent.click(screen.getByText('Add Idea'));

    // Edit idea
    fireEvent.click(screen.getByText('Edit'));
    fireEvent.change(ideaInput, { target: { value: 'Modified Idea' } });
    fireEvent.click(screen.getByText('Save'));

    // Open version history
    fireEvent.click(screen.getByText('History'));

    // Verify both versions are shown
    expect(screen.getByText('Original Idea')).toBeInTheDocument();
    expect(screen.getByText('Modified Idea')).toBeInTheDocument();

    // Revert to original
    fireEvent.click(screen.getByText('Revert'));
    expect(screen.getByText('Original Idea')).toBeInTheDocument();
  });
});
