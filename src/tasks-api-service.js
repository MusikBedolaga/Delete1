import ApiService from './framework/view/api-service.js';
import {Status} from './const.js';

const ALLOWED_STATUSES = new Set(Object.values(Status));

const Method = {
    GET: `GET`,
    PUT: `PUT`,
    POST: `POST`,
    PATCH: `PATCH`,
    DELETE: `DELETE`,
};

export default class TasksApiService extends ApiService {
    get tasks() {
        return this._load({ url: 'tasks' })
            .then(ApiService.parseResponse)
            .then(tasks => tasks.map(this.adaptToClient));
    }

    adaptToServer(task) {
        let {status} = task;
        if (typeof status !== 'string' || !ALLOWED_STATUSES.has(status)) {
            status = Status.BACKLOG;
        }
        return {
            id: String(task.id),
            title: task.title ?? '',
            status,
        };
    }

    adaptToClient(task) {
        const id = String(task.id);
        let {status} = task;
        if (typeof status !== 'string' || !ALLOWED_STATUSES.has(status)) {
            status = Status.BACKLOG;
        }
        return {
            ...task,
            id,
            status,
        };
    }

    async addTask(task) {
        const response = await this._load({
            url: 'tasks',
            method: Method.POST,
            body: JSON.stringify(this.adaptToServer(task)),
            headers: new Headers({ 'Content-type': 'application/json' }),
        });

        const data = await ApiService.parseResponse(response);
        return this.adaptToClient({...task, ...data, status: task.status});
    }

    /**
     * Полная замена списка задач на сервере (Mokky: PATCH /tasks с массивом).
     * Используется при очистке корзины — в теле только задачи без status trash.
     */
    async replaceTasks(tasks) {
        const response = await this._load({
            url: 'tasks',
            method: Method.PATCH,
            body: JSON.stringify(tasks.map((t) => this.adaptToServer(t))),
            headers: new Headers({'Content-type': 'application/json'}),
        });

        const data = await ApiService.parseResponse(response);
        const list = Array.isArray(data) ? data : [data];
        return list.map((t) => this.adaptToClient(t));
    }
}