import {describe, test, expect, jest, beforeEach, afterEach} from '@jest/globals';
import TasksApiService from '../../../src/tasks-api-service.js';

const END_POINT = 'https://test.example.com';

describe('TasksApiService', () => {
    let originalFetch;
    beforeEach(() => {
        originalFetch = global.fetch;
    });
    afterEach(() => {
        global.fetch = originalFetch;
    });

    function mockFetch(data, status = 200) {
        global.fetch = jest.fn(async () => ({
            ok: status < 400,
            status,
            statusText: status < 400 ? 'OK' : 'Error',
            json: async () => data,
        }));
    }

    test('tasks getter делает GET на /tasks', async () => {
        const fakeTasks = [{id: '1', title: 'T1', status: 'backlog'}];
        mockFetch(fakeTasks);
        const api = new TasksApiService(END_POINT);
        const result = await api.tasks;
        expect(global.fetch).toHaveBeenCalledWith(
            `${END_POINT}/tasks`,
            expect.objectContaining({method: 'GET'})
        );
        expect(result[0].id).toBe('1');
        expect(result[0].status).toBe('backlog');
    });

    test('addTask делает POST на /tasks', async () => {
        const task = {id: 'x', title: 'New', status: 'backlog'};
        mockFetch({...task, id: 'abc'});
        const api = new TasksApiService(END_POINT);
        await api.addTask(task);
        const [, calledOpts] = global.fetch.mock.calls[0];
        expect(calledOpts.method).toBe('POST');
        const body = JSON.parse(calledOpts.body);
        expect(body.title).toBe(task.title);
        expect(body.status).toBe(task.status);
    });

    test('replaceTasks делает PATCH на /tasks с массивом', async () => {
        const list = [{id: '1', title: 'A', status: 'backlog'}];
        mockFetch(list);
        const api = new TasksApiService(END_POINT);
        const result = await api.replaceTasks(list);
        const [calledUrl, calledOpts] = global.fetch.mock.calls[0];
        expect(calledUrl).toBe(`${END_POINT}/tasks`);
        expect(calledOpts.method).toBe('PATCH');
        expect(JSON.parse(calledOpts.body)).toEqual(
            list.map((t) => ({id: String(t.id), title: t.title, status: t.status}))
        );
        expect(result).toHaveLength(1);
    });
});
