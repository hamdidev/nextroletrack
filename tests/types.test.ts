import { describe, it, expect } from 'vitest';
import { JobStatus, JobPriority } from '@/types';

describe('Type Enums', () => {
  describe('JobStatus', () => {
    it('has correct status values', () => {
      expect(JobStatus.WISHLIST).toBe('WISHLIST');
      expect(JobStatus.APPLIED).toBe('APPLIED');
      expect(JobStatus.INTERVIEW).toBe('INTERVIEW');
      expect(JobStatus.OFFER).toBe('OFFER');
      expect(JobStatus.REJECTED).toBe('REJECTED');
    });

    it('has all expected statuses', () => {
      const statuses = Object.values(JobStatus);
      expect(statuses).toHaveLength(5);
      expect(statuses).toContain('WISHLIST');
      expect(statuses).toContain('APPLIED');
      expect(statuses).toContain('INTERVIEW');
      expect(statuses).toContain('OFFER');
      expect(statuses).toContain('REJECTED');
    });
  });

  describe('JobPriority', () => {
    it('has correct priority values', () => {
      expect(JobPriority.HIGH).toBe('High');
      expect(JobPriority.MEDIUM).toBe('Medium');
      expect(JobPriority.LOW).toBe('Low');
    });

    it('has all expected priorities', () => {
      const priorities = Object.values(JobPriority);
      expect(priorities).toHaveLength(3);
      expect(priorities).toContain('High');
      expect(priorities).toContain('Medium');
      expect(priorities).toContain('Low');
    });
  });
});
