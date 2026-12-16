import { describe, expect, it } from 'vitest';
import {
  formatDateTime,
  formatISODate,
  formatISODateUtc,
  formatMonthDay,
  getSiteYear,
  groupByYear
} from '../src/utils/format';

describe('site timezone formatting', () => {
  it('formats date and time in Asia/Shanghai', () => {
    const date = new Date('2026-12-11T20:49:00Z');

    expect(formatISODate(date)).toBe('2026-12-12');
    expect(formatMonthDay(date)).toBe('12/12');
    expect(formatDateTime(date)).toBe('2026-12-12 04:49');
    expect(getSiteYear(date)).toBe(2026);
  });

  it('keeps date-only values on their calendar date', () => {
    const dateOnly = new Date('2026-12-15T00:00:00.000Z');

    expect(formatISODate(dateOnly)).toBe('2026-12-15');
  });

  it('groups years by Asia/Shanghai at the year boundary', () => {
    const items = [
      { id: 'new-year-site', date: new Date('2025-12-31T16:30:00Z') },
      { id: 'previous-year', date: new Date('2025-12-31T15:30:00Z') }
    ];

    expect(groupByYear(items, (item) => item.date).map((group) => group.year)).toEqual([2026, 2025]);
  });

  it('keeps explicit UTC formatters on UTC', () => {
    const date = new Date('2026-12-11T20:49:00Z');

    expect(formatISODateUtc(date)).toBe('2026-12-11');
  });
});
