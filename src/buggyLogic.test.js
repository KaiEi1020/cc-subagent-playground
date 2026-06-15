import { describe, expect, it } from 'vitest';
import { getStatusLabel, getUserCity, getVisibleTodos } from './main.jsx';

describe('seeded bugs', () => {
  it('BUG-001: only returns the requested number of todos', () => {
    const items = ['a', 'b', 'c'];
    expect(getVisibleTodos(items, 2)).toEqual(['a', 'b']);
  });

  it('BUG-002: falls back when profile is missing', () => {
    expect(getUserCity({ name: 'Lin', profile: null })).toBe('未知');
  });

  it('BUG-003: maps done state to the correct label', () => {
    expect(getStatusLabel(true)).toBe('已完成');
    expect(getStatusLabel(false)).toBe('待处理');
  });
});
