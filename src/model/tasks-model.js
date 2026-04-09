import { tasks } from '../mock/task.js';
import { generateID } from '../utils.js';
import Observable from '../framework/observable.js';
import { UpdateType } from '../const.js';

export default class TasksModel extends Observable {
    #tasksApiService = null;
    #boardtasks = tasks;

    constructor({tasksApiService}) {
        super();
        this.#tasksApiService = tasksApiService;
    }

    async init() {
        try {
            const tasks = await this.#tasksApiService.tasks;
            this.#boardtasks = tasks;
        } catch(err) {
            this.#boardtasks = [];
        }

        this._notify(UpdateType.INIT);
    }

    get tasks() {
        return this.#boardtasks;
    }

    getTasksByStatus(status) {
        return this.#boardtasks.filter((task) => task.status === status);
    }

    async addTask(title) {
        const newTask = {
            id: generateID(),
            title,
            status: 'backlog'
        };

        try {
            const createdTask = await this.#tasksApiService.addTask(newTask);
            const merged = {...createdTask, status: newTask.status};
            this.#boardtasks.push(merged);

            try {
                this.#boardtasks = await this.#tasksApiService.replaceTasks(this.#boardtasks);
            } catch (syncErr) {
                console.error(
                    'Задача создана, но не удалось перезаписать список со строковыми статусами:',
                    syncErr
                );
            }

            const result =
                this.#boardtasks.find((t) => t.id === String(merged.id)) ?? merged;
            this._notify(UpdateType.MINOR, result);
            return result;
        } catch (err) {
            console.error('Ошибка при добавлении задачи на сервер:', err);
            throw err;
        }
    }

    async clearTrash() {
        const remaining = this.#boardtasks.filter((task) => task.status !== 'trash');
        if (remaining.length === this.#boardtasks.length) {
            return;
        }

        const backup = this.#boardtasks.map((t) => ({...t}));

        try {
            this.#boardtasks = await this.#tasksApiService.replaceTasks(remaining);
            this._notify(UpdateType.MAJOR);
        } catch (err) {
            this.#boardtasks = backup.map((t) => ({...t}));
            this._notify(UpdateType.MAJOR);
            console.error('Ошибка при очистке корзины на сервере:', err);
        }
    }

    async updateTaskStatus(taskId, newStatus, targetIndex = null) {
        const currentTaskIndex = this.#boardtasks.findIndex(
            (task) => String(task.id) === String(taskId)
        );

        if (currentTaskIndex === -1) {
            return;
        }

        const backup = this.#boardtasks.map((t) => ({...t}));

        const [task] = this.#boardtasks.splice(currentTaskIndex, 1);
        task.status = newStatus;

        try {
            if (targetIndex === null) {
                this.#boardtasks.push(task);
            } else {
                const tasksWithTargetStatus = this.#boardtasks
                    .map((currentTask, index) => ({currentTask, index}))
                    .filter(({currentTask}) => currentTask.status === newStatus);

                const normalizedTargetIndex = Math.max(
                    0,
                    Math.min(targetIndex, tasksWithTargetStatus.length)
                );

                if (tasksWithTargetStatus.length === 0) {
                    this.#boardtasks.push(task);
                } else {
                    const lastTaskWithTargetStatus =
                        tasksWithTargetStatus[tasksWithTargetStatus.length - 1];
                    const insertAt = normalizedTargetIndex === tasksWithTargetStatus.length
                        ? lastTaskWithTargetStatus.index + 1
                        : tasksWithTargetStatus[normalizedTargetIndex].index;

                    this.#boardtasks.splice(insertAt, 0, task);
                }
            }

            this.#boardtasks = await this.#tasksApiService.replaceTasks(this.#boardtasks);

            this._notify(UpdateType.MINOR, {taskId, newStatus});
        } catch (err) {
            this.#boardtasks = backup.map((t) => ({...t}));
            this._notify(UpdateType.MINOR, {taskId, newStatus});
            console.error('Ошибка при обновлении задачи на сервере:', err);
        }
    }
}