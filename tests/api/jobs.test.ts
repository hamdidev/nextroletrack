import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

// Mock modules
vi.mock('@/lib/auth', () => ({
  auth: {
    api: {
      getSession: vi.fn(),
    },
  },
}));

const mockDb = {
  select: vi.fn(() => mockDb),
  from: vi.fn(() => mockDb),
  where: vi.fn(() => mockDb),
  orderBy: vi.fn().mockResolvedValue([]),
  insert: vi.fn(() => mockDb),
  values: vi.fn(() => mockDb),
  returning: vi.fn().mockResolvedValue([]),
  update: vi.fn(() => mockDb),
  set: vi.fn(() => mockDb),
  delete: vi.fn(() => mockDb),
};

vi.mock('@/drizzle/db', () => ({
  db: mockDb,
}));

vi.mock('drizzle-orm', () => ({
  eq: vi.fn(),
  desc: vi.fn(),
  and: vi.fn(),
}));

describe('Jobs API', () => {
  const mockSession = {
    user: {
      id: 'user-123',
      email: 'test@example.com',
      name: 'Test User',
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
    url: 'https://example.com/job',
    description: 'Test job description',
    notes: 'Test notes',
    techStack: ['React', 'TypeScript'],
    appliedDate: new Date('2024-01-15'),
    interviewDate: null,
    followUpDate: null,
    dateAdded: new Date('2024-01-15'),
    lastUpdated: new Date('2024-01-15'),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('GET /api/jobs', () => {
    it('should return 401 if not authenticated', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(null);

      const { GET } = await import('@/app/api/jobs/route');
      const request = new Request('http://localhost:3000/api/jobs');
      const response = await GET(request);

      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should return jobs for authenticated user', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(mockSession);

      mockDb.orderBy.mockResolvedValue([mockJob]);

      const { GET } = await import('@/app/api/jobs/route');
      const request = new Request('http://localhost:3000/api/jobs');
      const response = await GET(request);

      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.jobs).toBeDefined();
      expect(Array.isArray(data.jobs)).toBe(true);
    });
  });

  describe('POST /api/jobs', () => {
    it('should return 401 if not authenticated', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(null);

      const { POST } = await import('@/app/api/jobs/route');
      const request = new Request('http://localhost:3000/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: 'Test', title: 'Role' }),
      });
      const response = await POST(request);

      expect(response.status).toBe(401);
    });

    it('should return 400 if company or title missing', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(mockSession);

      const { POST } = await import('@/app/api/jobs/route');
      const request = new Request('http://localhost:3000/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ company: '', title: '' }),
      });
      const response = await POST(request);

      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toContain('required');
    });

    it('should create job successfully', async () => {
      const { auth } = await import('@/lib/auth');
      vi.mocked(auth.api.getSession).mockResolvedValue(mockSession);

      mockDb.returning.mockResolvedValue([mockJob]);

      const { POST } = await import('@/app/api/jobs/route');
      const request = new Request('http://localhost:3000/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: 'job-123',
          company: 'Test Company',
          title: 'Software Engineer',
          location: 'Remote',
          status: 'APPLIED',
          priority: 'High',
        }),
      });
      const response = await POST(request);

      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.job).toBeDefined();
      expect(data.job.company).toBe('Test Company');
    });
  });
});
