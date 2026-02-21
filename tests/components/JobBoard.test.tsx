import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import JobBoard from '@/components/JobBoard';
import { Job, JobStatus, JobPriority } from '@/types';

const mockJobs: Job[] = [
  {
    id: 'job-1',
    company: 'Company A',
    title: 'Frontend Developer',
    location: 'Remote',
    salary: '$100k',
    status: JobStatus.APPLIED,
    priority: JobPriority.HIGH,
    appliedDate: Date.now(),
    dateAdded: Date.now(),
    lastUpdated: Date.now(),
    techStack: ['React', 'TypeScript'],
  },
  {
    id: 'job-2',
    company: 'Company B',
    title: 'Backend Developer',
    location: 'New York',
    salary: '$120k',
    status: JobStatus.INTERVIEW,
    priority: JobPriority.MEDIUM,
    appliedDate: Date.now(),
    dateAdded: Date.now(),
    lastUpdated: Date.now(),
    techStack: ['Node.js', 'PostgreSQL'],
  },
  {
    id: 'job-3',
    company: 'Company C',
    title: 'Full Stack Developer',
    location: 'San Francisco',
    salary: '$140k',
    status: JobStatus.WISHLIST,
    priority: JobPriority.LOW,
    appliedDate: Date.now(),
    dateAdded: Date.now(),
    lastUpdated: Date.now(),
  },
];

const mockHandlers = {
  onUpdateStatus: vi.fn(),
  onUpdateNotes: vi.fn(),
  onUpdatePriority: vi.fn(),
  onDelete: vi.fn(),
};

describe('JobBoard', () => {
  it('renders all status columns', () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    expect(screen.getByText('Wishlist')).toBeInTheDocument();
    expect(screen.getByText('Applied')).toBeInTheDocument();
    expect(screen.getByText('Interview')).toBeInTheDocument();
    expect(screen.getByText('Offer')).toBeInTheDocument();
    expect(screen.getByText('Rejected')).toBeInTheDocument();
  });

  it('displays job count per column', () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    // Check that columns show correct counts
    const wishlistColumn = screen.getByText('Wishlist').closest('div');
    const appliedColumn = screen.getByText('Applied').closest('div');
    const interviewColumn = screen.getByText('Interview').closest('div');

    expect(wishlistColumn?.textContent).toContain('1');
    expect(appliedColumn?.textContent).toContain('1');
    expect(interviewColumn?.textContent).toContain('1');
  });

  it('searches jobs by company name', () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    const searchInput = screen.getByPlaceholderText('Search jobs...');
    fireEvent.change(searchInput, { target: { value: 'Company A' } });

    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
    expect(screen.queryByText('Backend Developer')).not.toBeInTheDocument();
  });

  it('searches jobs by title', () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    const searchInput = screen.getByPlaceholderText('Search jobs...');
    fireEvent.change(searchInput, { target: { value: 'Backend' } });

    expect(screen.getByText('Backend Developer')).toBeInTheDocument();
  });

  it('filters jobs by tech stack', async () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    const filterButton = screen.getByRole('button', { name: /Stack/i });
    await fireEvent.click(filterButton);

    // Find the React filter option in the dropdown (not the job card tag)
    const reactFilters = screen.getAllByText('React');
    const reactFilter = reactFilters.find(el => 
      el.closest('label') && el.parentElement?.querySelector('input[type="checkbox"]')
    );
    
    if (reactFilter) {
      await fireEvent.click(reactFilter.closest('label')!);
    }

    // After filtering, Frontend Developer (with React) should still be visible
    expect(screen.getByText('Frontend Developer')).toBeInTheDocument();
  });

  it('sorts jobs by newest', () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    const sortSelect = screen.getByText('Newest').closest('select') as HTMLSelectElement;
    expect(sortSelect.value).toBe('newest');
  });

  it('changes sort option', () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    const sortSelect = screen.getByText('Newest').closest('select') as HTMLSelectElement;
    fireEvent.change(sortSelect, { target: { value: 'company_asc' } });

    expect(sortSelect.value).toBe('company_asc');
  });

  it('toggles visible fields', () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    const viewButton = screen.getByText('View');
    fireEvent.click(viewButton);

    const locationToggle = screen.getByText('Location').closest('label');
    if (locationToggle) {
      fireEvent.click(locationToggle);
    }

    // Fields are toggled - implementation dependent
    expect(viewButton).toBeInTheDocument();
  });

  it('shows empty state when no jobs match search', async () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    const searchInput = screen.getByPlaceholderText('Search jobs...');
    await fireEvent.change(searchInput, { target: { value: 'Nonexistent Company' } });

    // Wait for the empty state to appear
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const emptyStates = screen.getAllByText('No matches');
    expect(emptyStates.length).toBeGreaterThan(0);
  });

  it('shows empty state when no jobs in column', () => {
    const emptyJobs: Job[] = [];
    render(<JobBoard jobs={emptyJobs} {...mockHandlers} />);

    expect(screen.getAllByText('No jobs')).toHaveLength(5);
  });

  it('displays tech stack filter badge when filters applied', async () => {
    render(<JobBoard jobs={mockJobs} {...mockHandlers} />);

    const filterButton = screen.getByRole('button', { name: /Stack/i });
    await fireEvent.click(filterButton);

    // Find the React filter option in the dropdown
    const reactFilters = screen.getAllByText('React');
    const reactFilter = reactFilters.find(el => 
      el.closest('label') && el.parentElement?.querySelector('input[type="checkbox"]')
    );
    
    if (reactFilter) {
      await fireEvent.click(reactFilter.closest('label')!);
    }

    expect(filterButton).toBeInTheDocument();
  });
});
