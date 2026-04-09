import {describe, test, expect, jest, beforeEach, afterEach} from '@jest/globals';
import TasksModel from '../../../src/model/tasks-model.js';
import TasksApiService from '../../../src/tasks-api-service.js';
import {UpdateType} from '../../../src/const.js';

const END_POINT = 'https://integration-test.example.com';

const SERVER_TASKS = [
    {id: '1', title: 'Task A', status: 'backlog'},
    {id: '2', title: 'Task B', status: 'in-progress'},
    {id: '3', title: 'Task C', status: 'done'},
    {id: '4', title: 'Task D', status: 'trash'},
];

function makeResponse(data, status = 200) {
    return {
        ok: status < 400,
        status,
        statusText: status < 400 ? 'OK' : 'Error',
        json: async () => data,
        text: async () => (typeof data === 'string' ? data : JSON.stringify(data)),
    };
}

function createFetchMock(handlers) {
    return jest.fn(async (url, opts = {}) => {
        const method = (opts.method ?? 'GET').toUpperCase();
        for (const {method: m, urlContains, handler} of handlers) {
            if (m === method && url.includes(urlContains)) {
                return handler(url, opts);
            }
        }
        throw new Error(`Unexpected fetch: ${method} ${url}`);
    });
}

let originalFetch;
beforeEach(() => {
    originalFetch = global.fetch;
});
afterEach(() => {
    global.fetch = originalFetch;
});

describe('Integration: Model init via ApiService', () => {
    test('init загружает задачи', async () => {
        global.fetch = createFetchMock([
            {
                method: 'GET',
                urlContains: '/tasks',
                handler: async () => makeResponse(SERVER_TASKS.map((t) => ({...t}))),
            },
        ]);
        const model = new TasksModel({
            tasksApiService: new TasksApiService(END_POINT),
        });
        await model.init();
        expect(model.tasks).toHaveLength(4);
        expect(model.tasks[0].title).toBe('Task A');
    });

    test('после init — UpdateType.INIT', async () => {
        global.fetch = createFetchMock([
            {
                method: 'GET',
                urlContains: '/tasks',
                handler: async () => makeResponse(SERVER_TASKS.map((t) => ({...t}))),
            },
        ]);
        const model = new TasksModel({
            tasksApiService: new TasksApiService(END_POINT),
        });
        const observer = jest.fn();
        model.addObserver(observer);
        await model.init();
        expect(observer).toHaveBeenCalledWith(UpdateType.INIT, undefined);
    });

    test('getTasksByStatus после init', async () => {
        global.fetch = createFetchMock([
            {
                method: 'GET',
                urlContains: '/tasks',
                handler: async () => makeResponse(SERVER_TASKS.map((t) => ({...t}))),
            },
        ]);
        const model = new TasksModel({
            tasksApiService: new TasksApiService(END_POINT),
        });
        await model.init();
        expect(model.getTasksByStatus('backlog')).toHaveLength(1);
        expect(model.getTasksByStatus('trash')).toHaveLength(1);
    });
});

describe('Integration: addTask', () => {
    test('POST и PATCH replaceTasks', async () => {
        global.fetch = createFetchMock([
            {method: 'GET', urlContains: '/tasks', handler: async () => makeResponse([])},
            {
                method: 'POST',
                urlContains: '/tasks',
                handler: async (url, opts) =>
                    makeResponse({...JSON.parse(opts.body), id: 'srv-new'}),
            },
            {
                method: 'PATCH',
                urlContains: '/tasks',
                handler: async (url, opts) => makeResponse(JSON.parse(opts.body)),
            },
        ]);
        const model = new TasksModel({
            tasksApiService: new TasksApiService(END_POINT),
        });
        await model.init();
        await model.addTask('Новая');
        expect(model.tasks.some((t) => t.title === 'Новая')).toBe(true);
    });

    test('уведомление MINOR', async () => {
        global.fetch = createFetchMock([
            {method: 'GET', urlContains: '/tasks', handler: async () => makeResponse([])},
            {
                method: 'POST',
                urlContains: '/tasks',
                handler: async (url, opts) =>
                    makeResponse({...JSON.parse(opts.body), id: 'x'}),
            },
            {
                method: 'PATCH',
                urlContains: '/tasks',
                handler: async (url, opts) => makeResponse(JSON.parse(opts.body)),
            },
        ]);
        const model = new TasksModel({
            tasksApiService: new TasksApiService(END_POINT),
        });
        await model.init();
        const observer = jest.fn();
        model.addObserver(observer);
        await model.addTask('T');
        expect(observer).toHaveBeenCalledWith(
            UpdateType.MINOR,
            expect.objectContaining({title: 'T'})
        );
    });
});

describe('Integration: updateTaskStatus', () => {
    test('PATCH со списком задач', async () => {
        global.fetch = createFetchMock([
            {
                method: 'GET',
                urlContains: '/tasks',
                handler: async () => makeResponse(SERVER_TASKS.map((t) => ({...t}))),
            },
            {
                method: 'PATCH',
                urlContains: '/tasks',
                handler: async (url, opts) => makeResponse(JSON.parse(opts.body)),
            },
        ]);
        const model = new TasksModel({
            tasksApiService: new TasksApiService(END_POINT),
        });
        await model.init();
        await model.updateTaskStatus('1', 'done');
        expect(model.tasks.find((t) => t.id === '1').status).toBe('done');
    });
});

describe('Integration: clearTrash', () => {
    test('PATCH без задач в trash', async () => {
        global.fetch = createFetchMock([
            {
                method: 'GET',
                urlContains: '/tasks',
                handler: async () => makeResponse(SERVER_TASKS.map((t) => ({...t}))),
            },
            {
                method: 'PATCH',
                urlContains: '/tasks',
                handler: async (url, opts) => makeResponse(JSON.parse(opts.body)),
            },
        ]);
        const model = new TasksModel({
            tasksApiService: new TasksApiService(END_POINT),
        });
        await model.init();
        await model.clearTrash();
        expect(model.tasks.every((t) => t.status !== 'trash')).toBe(true);
    });
});
