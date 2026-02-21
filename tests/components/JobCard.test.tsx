import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import JobCard, { VisibleFields } from '@/components/JobCard';
import { Job, JobStatus, JobPriority } from '@/types';

const mockJob: Job = {
  id: 'job-123',
  company: 'Test Company',
  title: 'Software Engineer',
  location: 'San Francisco, CA',
  salary: '$120k - $150k',
  status: JobStatus.APPLIED,
  priority: JobPriority.HIGH,
  appliedDate: Date.now(),
  dateAdded: Date.now(),
  lastUpdated: Date.now(),
  url: 'https://example.com/job',
  description: 'We are looking for a Software Engineer...',
  techStack: ['React', 'TypeScript', 'Node.js'],
  notes: 'Great opportunity!',
};

const mockHandlers = {
  onUpdateStatus: vi.fn(),
  onUpdateNotes: vi.fn(),
  onUpdatePriority: vi.fn(),
  onDelete: vi.fn(),
};

const defaultVisibleFields: VisibleFields = {
  location: true,
  salary: true,
  techStack: true,
  description: true,
  appliedDate: true,
};

describe('JobCard', () => {
  it('renders job information correctly', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={defaultVisibleFields}
      />
    );

    expect(screen.getByText('Software Engineer')).toBeInTheDocument();
    expect(screen.getByText('Test Company')).toBeInTheDocument();
    expect(screen.getByText('San Francisco, CA')).toBeInTheDocument();
    expect(screen.getByText('$120k - $150k')).toBeInTheDocument();
  });

  it('displays status badge correctly', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={defaultVisibleFields}
      />
    );

    // Find the status badge in the job card header (not the dropdown)
    const statusBadges = screen.getAllByText('APPLIED');
    expect(statusBadges[0]).toBeInTheDocument();
    expect(statusBadges[0].className).toContain('bg-blue-50');
  });

  it('displays priority with flag icon', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={defaultVisibleFields}
      />
    );

    expect(screen.getByText('High')).toBeInTheDocument();
  });

  it('shows tech stack tags', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={{ ...defaultVisibleFields, techStack: true }}
      />
    );

    expect(screen.getByText('React')).toBeInTheDocument();
    expect(screen.getByText('TypeScript')).toBeInTheDocument();
  });

  it('shows notes preview when notes exist', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={defaultVisibleFields}
      />
    );

    expect(screen.getByText('Notes')).toBeInTheDocument();
    expect(screen.getByText('Great opportunity!')).toBeInTheDocument();
  });

  it('calls onDelete when delete button clicked', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={defaultVisibleFields}
      />
    );

    const deleteButton = screen.getByTitle('Delete');
    fireEvent.click(deleteButton);

    expect(mockHandlers.onDelete).toHaveBeenCalledWith('job-123');
  });

  it('calls onUpdatePriority when priority button clicked', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={defaultVisibleFields}
      />
    );

    const priorityButton = screen.getByText('High').closest('button');
    if (priorityButton) {
      fireEvent.click(priorityButton);
    }

    expect(mockHandlers.onUpdatePriority).toHaveBeenCalled();
  });

  it('hides location when location field is hidden', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={{ ...defaultVisibleFields, location: false }}
      />
    );

    expect(screen.queryByText('San Francisco, CA')).not.toBeInTheDocument();
  });

  it('hides salary when salary field is hidden', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={{ ...defaultVisibleFields, salary: false }}
      />
    );

    expect(screen.queryByText('$120k - $150k')).not.toBeInTheDocument();
  });

  it('shows external link button when URL exists', () => {
    render(
      <JobCard
        job={mockJob}
        {...mockHandlers}
        visibleFields={defaultVisibleFields}
      />
    );

    const linkButton = screen.getByTitle('View Job Post');
    expect(linkButton).toBeInTheDocument();
  });

  it('hides external link button when URL does not exist', () => {
    const jobWithoutUrl = { ...mockJob, url: undefined };
    render(
      <JobCard
        job={jobWithoutUrl}
        {...mockHandlers}
        visibleFields={defaultVisibleFields}
      />
    );

    const linkButton = screen.queryByTitle('View Job Post');
    expect(linkButton).not.toBeInTheDocument();
  });
});
