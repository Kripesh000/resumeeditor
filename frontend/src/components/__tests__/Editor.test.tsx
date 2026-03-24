import { render, screen, fireEvent } from '@testing-library/react';
import { Editor } from '../Editor';
import { expect, it, vi } from 'vitest';

it('renders the editor with initial content', () => {
  render(<Editor content="Hello LaTeX" onChange={() => {}} />);
  expect(screen.getByDisplayValue('Hello LaTeX')).toBeInTheDocument();
});

it('calls onChange when content is edited', () => {
  const onChange = vi.fn();
  render(<Editor content="" onChange={onChange} />);
  
  const textarea = screen.getByPlaceholderText(/Start typing your LaTeX/i);
  fireEvent.change(textarea, { target: { value: 'New Content' } });
  
  expect(onChange).toHaveBeenCalledWith('New Content');
});
