import { describe, test, expect, jest } from '@jest/globals';
import Observable from '../../../src/framework/observable.js';

class TestObservable extends Observable {
  doNotify(event, payload) {
    this._notify(event, payload);
  }
}

describe('Observable', () => {

  test('addObserver — добавляет наблюдателя', () => {
    const obs = new TestObservable();
    const fn = jest.fn();
    obs.addObserver(fn);
    obs.doNotify('TEST', 'data');
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('_notify вызывает всех наблюдателей с нужными аргументами', () => {
    const obs = new TestObservable();
    const fn1 = jest.fn();
    const fn2 = jest.fn();
    obs.addObserver(fn1);
    obs.addObserver(fn2);
    obs.doNotify('EVENT', { key: 'value' });
    expect(fn1).toHaveBeenCalledWith('EVENT', { key: 'value' });
    expect(fn2).toHaveBeenCalledWith('EVENT', { key: 'value' });
  });

  test('removeObserver — удалённый наблюдатель не вызывается', () => {
    const obs = new TestObservable();
    const fn = jest.fn();
    obs.addObserver(fn);
    obs.removeObserver(fn);
    obs.doNotify('EVENT', null);
    expect(fn).not.toHaveBeenCalled();
  });

  test('один и тот же наблюдатель добавляется только раз (Set)', () => {
    const obs = new TestObservable();
    const fn = jest.fn();
    obs.addObserver(fn);
    obs.addObserver(fn);
    obs.doNotify('EVENT', null);
    expect(fn).toHaveBeenCalledTimes(1);
  });

  test('_notify без наблюдателей не бросает ошибку', () => {
    const obs = new TestObservable();
    expect(() => obs.doNotify('EVENT', null)).not.toThrow();
  });

  test('можно добавить несколько разных наблюдателей', () => {
    const obs = new TestObservable();
    const results = [];
    obs.addObserver((e) => results.push(`A:${e}`));
    obs.addObserver((e) => results.push(`B:${e}`));
    obs.doNotify('X', null);
    expect(results).toEqual(['A:X', 'B:X']);
  });
});
