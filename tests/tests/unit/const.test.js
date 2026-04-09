import { describe, test, expect } from '@jest/globals';
import { Status, StatusLabel, UserAction, UpdateType } from '../../../src/const.js';

describe('Status', () => {
  test('содержит BACKLOG', () => expect(Status.BACKLOG).toBe('backlog'));
  test('содержит PROCESSING', () => expect(Status.PROCESSING).toBe('in-progress'));
  test('содержит DONE', () => expect(Status.DONE).toBe('done'));
  test('содержит TRASH', () => expect(Status.TRASH).toBe('trash'));
  test('содержит ровно 4 статуса', () => expect(Object.keys(Status)).toHaveLength(4));
});

describe('StatusLabel', () => {
  test('каждому статусу соответствует текстовый ярлык', () => {
    Object.values(Status).forEach((s) => {
      expect(typeof StatusLabel[s]).toBe('string');
      expect(StatusLabel[s].length).toBeGreaterThan(0);
    });
  });
});

describe('UserAction', () => {
  test('содержит UPDATE_TASK', () => expect(UserAction.UPDATE_TASK).toBeDefined());
  test('содержит ADD_TASK', () => expect(UserAction.ADD_TASK).toBeDefined());
  test('содержит DELETE_TASK', () => expect(UserAction.DELETE_TASK).toBeDefined());
});

describe('UpdateType', () => {
  test('содержит PATCH', () => expect(UpdateType.PATCH).toBeDefined());
  test('содержит MINOR', () => expect(UpdateType.MINOR).toBeDefined());
  test('содержит MAJOR', () => expect(UpdateType.MAJOR).toBeDefined());
  test('содержит INIT', () => expect(UpdateType.INIT).toBeDefined());
});
