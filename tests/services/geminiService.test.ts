import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('Gemini Service', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('parseJobDescription', () => {
    it('returns null for empty text', async () => {
      const { parseJobDescription } = await import('@/services/geminiService');
      const result = await parseJobDescription('');
      expect(result).toBeNull();
    });

    it('returns null when API fails', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const { parseJobDescription } = await import('@/services/geminiService');
      const result = await parseJobDescription('Job description text');

      expect(result).toBeNull();
    });

    it('returns null when API returns error', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ success: false, error: 'API error' }),
      });

      const { parseJobDescription } = await import('@/services/geminiService');
      const result = await parseJobDescription('Job description text');

      expect(result).toBeNull();
    });

    it('parses valid AI response', async () => {
      const mockData = {
        company: 'Test Company',
        title: 'Software Engineer',
        location: 'Remote',
        salary: '$120k',
        techStack: ['React', 'TypeScript'],
      };

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true, data: mockData }),
      });

      const { parseJobDescription } = await import('@/services/geminiService');
      const result = await parseJobDescription('Job description text');

      expect(result).toEqual(mockData);
    });

    it('handles missing data in response', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ success: true }),
      });

      const { parseJobDescription } = await import('@/services/geminiService');
      const result = await parseJobDescription('Job description text');

      expect(result).toBeNull();
    });
  });

  describe('generateInterviewPrep', () => {
    it('returns interview prep content', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ 
          success: true, 
          data: 'Interview preparation content here...' 
        }),
      });

      const { generateInterviewPrep } = await import('@/services/geminiService');
      const result = await generateInterviewPrep(
        'Software Engineer',
        'Test Company',
        'Job description',
        ['React']
      );

      expect(result).toContain('Interview preparation');
    });

    it('returns error message when API fails', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const { generateInterviewPrep } = await import('@/services/geminiService');
      const result = await generateInterviewPrep(
        'Software Engineer',
        'Test Company',
        'Job description'
      );

      expect(result).toContain('Unable to generate');
    });
  });

  describe('generateFollowUpQuestions', () => {
    it('returns follow-up questions', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ 
          success: true, 
          data: 'Follow-up questions here...' 
        }),
      });

      const { generateFollowUpQuestions } = await import('@/services/geminiService');
      const result = await generateFollowUpQuestions(
        'Software Engineer',
        'Test Company',
        'Job description'
      );

      expect(result).toBeDefined();
    });

    it('returns error message when API fails', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Network error'));

      const { generateFollowUpQuestions } = await import('@/services/geminiService');
      const result = await generateFollowUpQuestions(
        'Software Engineer',
        'Test Company',
        'Job description'
      );

      expect(result).toContain('Unable to generate');
    });
  });
});
