import {describe, test, expect, beforeEach, jest} from '@jest/globals';
import TasksModel from '../../../src/model/tasks-model.js';
import {UpdateType} from '../../../src/const.js';

function makeApiService(overrides = {}) {
    return {
        get tasks() {
            return Promise.resolve(overrides.tasks !== undefined ? overrides.tasks : []);
        },
        addTask:
            overrides.addTask ??
            jest.fn(async (task) => ({...task, id: 'server-id'})),
        replaceTasks:
            overrides.replaceTasks ??
            jest.fn(async (list) => list.map((t) => ({...t}))),
    };
}

const SAMPLE = [
    {id: '1', title: 'A', status: 'backlog'},
    {id: '2', title: 'B', status: 'in-progress'},
    {id: '3', title: 'C', status: 'done'},
    {id: '4', title: 'D', status: 'trash'},
];

describe('TasksModel.init', () => {
    test('подставляет задачи с API', async () => {
        const model = new TasksModel({
            tasksApiService: makeApiService({tasks: SAMPLE}),
        });
        await model.init();
        expect(model.tasks).toHaveLength(4);
        expect(model.tasks[0].title).toBe('A');
    });

    test('при ошибке API список пустой', async () => {
        const api = {
            get tasks() {
                return Promise.reject(new Error('net'));
            },
            addTask: jest.fn(),
            replaceTasks: jest.fn(),
        };
        const model = new TasksModel({tasksApiService: api});
        await model.init();
        expect(model.tasks).toEqual([]);
    });

    test('уведомляет INIT', async () => {
        const model = new TasksModel({
            tasksApiService: makeApiService({tasks: SAMPLE}),
        });
        const observer = jest.fn();
        model.addObserver(observer);
        await model.init();
        expect(observer).toHaveBeenCalledWith(UpdateType.INIT, undefined);
    });
});

describe('TasksModel.getTasksByStatus', () => {
    let model;
    beforeEach(async () => {
        model = new TasksModel({
            tasksApiService: makeApiService({tasks: SAMPLE.map((t) => ({...t}))}),
        });
        await model.init();
    });

    test('фильтр по статусу', () => {
        expect(model.getTasksByStatus('backlog')).toHaveLength(1);
        expect(model.getTasksByStatus('trash')).toHaveLength(1);
    });
});

describe('TasksModel.addTask', () => {
    test('добавляет задачу и вызывает replaceTasks', async () => {
        const replaceTasks = jest.fn(async (list) => list);
        const model = new TasksModel({
            tasksApiService: makeApiService({tasks: [], replaceTasks}),
        });
        await model.init();
        await model.addTask('Новая');
        expect(model.tasks.some((t) => t.title === 'Новая')).toBe(true);
        expect(replaceTasks).toHaveBeenCalled();
    });

    test('уведомляет MINOR', async () => {
        const model = new TasksModel({
            tasksApiService: makeApiService({tasks: []}),
        });
        await model.init();
        const observer = jest.fn();
        model.addObserver(observer);
        await model.addTask('X');
        expect(observer).toHaveBeenCalledWith(
            UpdateType.MINOR,
            expect.objectContaining({title: 'X'})
        );
    });

    test('ошибка addTask пробрасывается', async () => {
        const model = new TasksModel({
            tasksApiService: makeApiService({
                tasks: [],
                addTask: jest.fn(async () => {
                    throw new Error('fail');
                }),
            }),
        });
        await model.init();
        await expect(model.addTask('E')).rejects.toThrow('fail');
    });
});

describe('TasksModel.updateTaskStatus', () => {
    test('меняет статус и вызывает replaceTasks', async () => {
        const replaceTasks = jest.fn(async (list) => list);
        const model = new TasksModel({
            tasksApiService: makeApiService({
                tasks: [{id: '1', title: 'A', status: 'backlog'}],
                replaceTasks,
            }),
        });
        await model.init();
        await model.updateTaskStatus('1', 'done');
        expect(model.tasks.find((t) => t.id === '1').status).toBe('done');
        expect(replaceTasks).toHaveBeenCalled();
    });

    test('уведомляет MINOR', async () => {
        const model = new TasksModel({
            tasksApiService: makeApiService({
                tasks: [{id: '1', title: 'A', status: 'backlog'}],
            }),
        });
        await model.init();
        const observer = jest.fn();
        model.addObserver(observer);
        await model.updateTaskStatus('1', 'in-progress');
        expect(observer).toHaveBeenCalledWith(
            UpdateType.MINOR,
            expect.objectContaining({taskId: '1'})
        );
    });
});

describe('TasksModel.clearTrash', () => {
    test('удаляет trash и вызывает replaceTasks', async () => {
        const replaceTasks = jest.fn(async (list) => list);
        const model = new TasksModel({
            tasksApiService: makeApiService({
                tasks: SAMPLE.map((t) => ({...t})),
                replaceTasks,
            }),
        });
        await model.init();
        await model.clearTrash();
        expect(model.tasks.every((t) => t.status !== 'trash')).toBe(true);
        expect(replaceTasks).toHaveBeenCalled();
    });
});
