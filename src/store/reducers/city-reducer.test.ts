import { describe, it, expect } from 'vitest';
import { cityReducer } from './city-reducer';
import { cityChangeAction } from '../actions/action';

describe('cityReducer', () => {
  it('should return initial state with activeCity Paris', () => {
    expect(cityReducer(undefined, { type: '' })).toEqual({ activeCity: 'Paris' });
  });

  it('should change activeCity on cityChangeAction', () => {
    const state = cityReducer(undefined, cityChangeAction('Amsterdam'));
    expect(state.activeCity).toBe('Amsterdam');
  });

  it('should overwrite previous city on repeated cityChangeAction', () => {
    const afterFirst = cityReducer(undefined, cityChangeAction('Cologne'));
    const afterSecond = cityReducer(afterFirst, cityChangeAction('Hamburg'));
    expect(afterSecond.activeCity).toBe('Hamburg');
  });
});
