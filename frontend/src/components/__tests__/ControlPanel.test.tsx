import { render, screen, fireEvent } from '@testing-library/react';
import { ControlPanel } from '../ControlPanel';
import { expect, it, describe, vi } from 'vitest';

const defaultProps = {
  onRender: vi.fn(),
  onSave: vi.fn(),
  onDownload: vi.fn(),
  loading: false,
  saveLoading: false,
  lastSaved: null as Date | null,
};

describe('ControlPanel', () => {
  it('renders Render Preview button', () => {
    render(<ControlPanel {...defaultProps} />);
    expect(screen.getByText(/Render Preview/i)).toBeInTheDocument();
  });

  it('calls onRender when Render button is clicked', () => {
    const onRender = vi.fn();
    render(<ControlPanel {...defaultProps} onRender={onRender} />);
    fireEvent.click(screen.getByText(/Render Preview/i));
    expect(onRender).toHaveBeenCalled();
  });

  it('shows Rendering... text when loading', () => {
    render(<ControlPanel {...defaultProps} loading={true} />);
    expect(screen.getByText(/Rendering\.\.\./i)).toBeInTheDocument();
  });

  it('disables render button when loading', () => {
    render(<ControlPanel {...defaultProps} loading={true} />);
    const btn = screen.getByText(/Rendering\.\.\./i).closest('button');
    expect(btn).toBeDisabled();
  });

  it('calls onSave when save button is clicked', () => {
    const onSave = vi.fn();
    render(<ControlPanel {...defaultProps} onSave={onSave} />);
    fireEvent.click(screen.getByTitle(/Save to Cloud/i));
    expect(onSave).toHaveBeenCalled();
  });

  it('calls onDownload when download button is clicked', () => {
    const onDownload = vi.fn();
    render(<ControlPanel {...defaultProps} onDownload={onDownload} />);
    fireEvent.click(screen.getByTitle(/Download PDF/i));
    expect(onDownload).toHaveBeenCalled();
  });

  it('shows last saved time when provided', () => {
    const date = new Date(2026, 2, 23, 10, 30);
    render(<ControlPanel {...defaultProps} lastSaved={date} />);
    expect(screen.getByText(/Saved/i)).toBeInTheDocument();
  });

  it('does not show saved time when null', () => {
    render(<ControlPanel {...defaultProps} lastSaved={null} />);
    expect(screen.queryByText(/Saved/i)).not.toBeInTheDocument();
  });

  it('shows save loading state', () => {
    render(<ControlPanel {...defaultProps} saveLoading={true} />);
    expect(screen.getByText(/Saving\.\.\./i)).toBeInTheDocument();
    const saveBtn = screen.getByTitle(/Save to Cloud/i);
    expect(saveBtn).toBeDisabled();
  });

  it('renders download tooltip', () => {
    render(<ControlPanel {...defaultProps} />);
    expect(screen.getByText(/Download PDF/i)).toBeInTheDocument();
  });
});
