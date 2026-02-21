import { describe, it, expect, vi, beforeEach } from 'vitest';

vi.mock('@/lib/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

const mockDb = {
  update: vi.fn(() => mockDb),
  set: vi.fn(() => mockDb),
  where: vi.fn(() => mockDb),
  returning: vi.fn().mockResolvedValue([]),
  delete: vi.fn(() => mockDb),
};

vi.mock('@/drizzle/db', () => ({
  db: mockDb,
}));

vi.mock('drizzle-orm', () => ({
  eq: vi.fn(),
  and: vi.fn(),
}));

describe('Job API [id]', () => {
  const mockSession = {
    user: {
      id: 'user-123',
      email: 'test@example.com',
    },
  };

  const mockJob = {
    id: 'job-123',
    userId: 'user-123',
    company: 'Test Company',
    title: 'Software Engineer',
    location: 'Remote',
    salary: '$120k',
    status: 'APPLIED',
    priority: 'High',
    dateAdded: new Date('2024-01-15'),
    lastUpdated: new Date('2024-01-15'),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('PATCH /api/jobs/[id]', () => {
    it('should return 401 if not authenticated', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(null);

      const { PATCH } = await import('@/app/api/jobs/[id]/route');
      const request = new Request('http://localhost:3000/api/jobs/job-123', {
        method: 'PATCH',
        body: JSON.stringify({ company: 'Updated' }),
      });
      const response = await PATCH(request, { params: Promise.resolve({ id: 'job-123' }) });

      expect(response.status).toBe(401);
    });

    it('should update job successfully', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(mockSession);

      mockDb.returning.mockResolvedValue([
        { ...mockJob, company: 'Updated Company', lastUpdated: new Date() },
      ]);

      const { PATCH } = await import('@/app/api/jobs/[id]/route');
      const request = new Request('http://localhost:3000/api/jobs/job-123', {
        method: 'PATCH',
        body: JSON.stringify({ company: 'Updated Company' }),
      });
      const response = await PATCH(request, { params: Promise.resolve({ id: 'job-123' }) });

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.job).toBeDefined();
    });

    it('should return 404 if job not found', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(mockSession);

      mockDb.returning.mockResolvedValue([]);

      const { PATCH } = await import('@/app/api/jobs/[id]/route');
      const request = new Request('http://localhost:3000/api/jobs/job-123', {
        method: 'PATCH',
        body: JSON.stringify({ company: 'Updated' }),
      });
      const response = await PATCH(request, { params: Promise.resolve({ id: 'job-123' }) });

      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/jobs/[id]', () => {
    it('should return 401 if not authenticated', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(null);

      const { DELETE } = await import('@/app/api/jobs/[id]/route');
      const request = new Request('http://localhost:3000/api/jobs/job-123', {
        method: 'DELETE',
      });
      const response = await DELETE(request, { params: Promise.resolve({ id: 'job-123' }) });

      expect(response.status).toBe(401);
    });

    it('should delete job successfully', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(mockSession);

      mockDb.returning.mockResolvedValue([mockJob]);

      const { DELETE } = await import('@/app/api/jobs/[id]/route');
      const request = new Request('http://localhost:3000/api/jobs/job-123', {
        method: 'DELETE',
      });
      const response = await DELETE(request, { params: Promise.resolve({ id: 'job-123' }) });

      expect(response.status).toBe(204);
    });

    it('should return 404 if job not found', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(mockSession);

      mockDb.returning.mockResolvedValue([]);

      const { DELETE } = await import('@/app/api/jobs/[id]/route');
      const request = new Request('http://localhost:3000/api/jobs/job-123', {
        method: 'DELETE',
      });
      const response = await DELETE(request, { params: Promise.resolve({ id: 'job-123' }) });

      expect(response.status).toBe(404);
    });
  });
});
