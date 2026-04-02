import { tasks } from '../mock/task.js';
import { generateID } from '../utils.js';

export default class TasksModel {
    #boardtasks = tasks;
    #observers = [];

    get tasks() {
        return this.#boardtasks;
    }

    getTasksByStatus(status) {
        return this.#boardtasks.filter((task) => task.status === status);
    }

    addObserver(observer) {
        this.#observers.push(observer);
    }

    removeObserver(observer) {
        this.#observers = this.#observers.filter((currentObserver) => currentObserver !== observer);
    }

    addTask(title) {
        const newTask = {
            id: generateID(),
            title,
            status: 'backlog'
        };

        this.#boardtasks.push(newTask);
        this._notifyObservers();
        return newTask;
    }

    clearTrash() {
        this.#boardtasks = this.#boardtasks.filter((task) => task.status !== 'trash');
        this._notifyObservers();
    }

    _notifyObservers() {
        this.#observers.forEach((observer) => observer());
    }

    updateTaskStatus(taskId, newStatus, targetIndex = null) {
        const currentTaskIndex = this.#boardtasks.findIndex((task) => task.id == taskId);

        if (currentTaskIndex === -1) {
            return;
        }

        const [task] = this.#boardtasks.splice(currentTaskIndex, 1);
        task.status = newStatus;

        if (targetIndex === null) {
            this.#boardtasks.push(task);
            this._notifyObservers();
            return;
        }

        const tasksWithTargetStatus = this.#boardtasks
            .map((currentTask, index) => ({ currentTask, index }))
            .filter(({ currentTask }) => currentTask.status === newStatus);

        const normalizedTargetIndex = Math.max(
            0,
            Math.min(targetIndex, tasksWithTargetStatus.length)
        );

        if (tasksWithTargetStatus.length === 0) {
            this.#boardtasks.push(task);
            this._notifyObservers();
            return;
        }

        const lastTaskWithTargetStatus = tasksWithTargetStatus[tasksWithTargetStatus.length - 1];
        const insertAt = normalizedTargetIndex === tasksWithTargetStatus.length
            ? lastTaskWithTargetStatus.index + 1
            : tasksWithTargetStatus[normalizedTargetIndex].index;

        this.#boardtasks.splice(insertAt, 0, task);
        this._notifyObservers();
    }
}