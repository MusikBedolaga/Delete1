import {describe, test, expect} from '@jest/globals';
import {generateID} from '../../../src/utils.js';

describe('generateID', () => {
    test('возвращает строку', () => {
        expect(typeof generateID()).toBe('string');
    });

    test('непустая строка', () => {
        expect(generateID().length).toBeGreaterThan(0);
    });

    test('уникальность за серию вызовов', () => {
        const ids = new Set(Array.from({length: 50}, () => generateID()));
        expect(ids.size).toBeGreaterThan(40);
    });
});
