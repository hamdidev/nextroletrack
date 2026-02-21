import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import AddJobModal from '@/components/AddJobModal';
import { JobStatus, JobPriority } from '@/types';

vi.mock('@/services/geminiService', () => ({
  parseJobDescription: vi.fn().mockResolvedValue(null),
}));

const mockHandlers = {
  onAdd: vi.fn(),
  onClose: vi.fn(),
};

describe('AddJobModal', () => {
  it('renders modal when isOpen is true', () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    expect(screen.getByText('Add New Application')).toBeInTheDocument();
    expect(screen.getByText('Track a new opportunity')).toBeInTheDocument();
  });

  it('does not render modal when isOpen is false', () => {
    render(
      <AddJobModal
        isOpen={false}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    expect(screen.queryByText('Add New Application')).not.toBeInTheDocument();
  });

  it('has required form fields', () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    expect(screen.getByPlaceholderText(/e.g. Acme Corp/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e.g. Senior Frontend Engineer/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/e.g. San Francisco/i)).toBeInTheDocument();
    // Check for date input by type
    expect(screen.getByDisplayValue(/^20\d{2}-\d{2}-\d{2}$/)).toBeInTheDocument();
  });

  it('shows AI Smart Fill section', () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    expect(screen.getByText('Smart Fill')).toBeInTheDocument();
    expect(
      screen.getByText('Auto-fill from Description')
    ).toBeInTheDocument();
  });

  it('validates URL format', async () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    const urlInput = screen.getByPlaceholderText('https://...');
    fireEvent.change(urlInput, { target: { value: 'invalid-url' } });

    expect(
      await screen.findByText('URL must start with http:// or https://')
    ).toBeInTheDocument();
  });

  it('submits form with valid data', async () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    await fireEvent.change(screen.getByPlaceholderText(/e.g. Acme Corp/i), {
      target: { value: 'Test Company' },
    });
    await fireEvent.change(screen.getByPlaceholderText(/e.g. Senior Frontend Engineer/i), {
      target: { value: 'Software Engineer' },
    });

    const submitButton = screen.getByRole('button', { name: /Save Job/i });
    await fireEvent.click(submitButton);

    expect(mockHandlers.onAdd).toHaveBeenCalled();
    const submittedJob = mockHandlers.onAdd.mock.calls[0][0];
    expect(submittedJob.company).toBe('Test Company');
    expect(submittedJob.title).toBe('Software Engineer');
  });

  it('calls onClose when cancel button clicked', () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    const cancelButton = screen.getByText('Cancel');
    fireEvent.click(cancelButton);

    expect(mockHandlers.onClose).toHaveBeenCalled();
  });

  it('calls onClose when close icon clicked', async () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    // Find the close button by its SVG icon (X)
    const closeButtons = screen.getAllByRole('button');
    const closeButton = closeButtons.find(btn => btn.querySelector('svg'));
    
    if (closeButton) {
      await fireEvent.click(closeButton);
      expect(mockHandlers.onClose).toHaveBeenCalled();
    }
  });

  it('has default status as WISHLIST', async () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    // Find the status select
    const statusSelect = screen.getAllByRole('combobox').find(
      (el) => el.querySelector('option[value="WISHLIST"]')
    );
    expect(statusSelect).toHaveValue('WISHLIST');
  });

  it('has default priority as MEDIUM', () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    const prioritySelect = screen.getAllByRole('combobox')[1] as HTMLSelectElement;
    expect(prioritySelect.value).toBe('Medium');
  });

  it('allows entering tech stack as comma-separated values', () => {
    render(
      <AddJobModal
        isOpen={true}
        onClose={mockHandlers.onClose}
        onAdd={mockHandlers.onAdd}
      />
    );

    const techInput = screen.getByPlaceholderText(
      'React, Node.js, TypeScript...'
    );
    fireEvent.change(techInput, {
      target: { value: 'React, TypeScript, Node.js' },
    });

    expect(techInput).toHaveValue('React, TypeScript, Node.js');
  });
});
