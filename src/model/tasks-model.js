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

    updateTaskStatus(taskId, newStatus) {
        const task = this.#boardtasks.find(task => task.id == taskId);
        if (task) {
            task.status = newStatus;
            this._notifyObservers();
        }
    }
}