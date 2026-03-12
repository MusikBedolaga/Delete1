import {createElement} from '../framework/render.js';

function createTaskComponentTemplate(task) {
    const {title, status} = task;

    return (
        `<li class="task-card task task--${status}">
          <div class="task__body">
            <p class="task__view">${title}</p>
          </div>
        </li>`
    );
}

export default class TaskComponent {
    constructor({task}) {
        this.task = task;
    }

    getTemplate() {
        return createTaskComponentTemplate(this.task);
    }

    getElement() {
        if (!this.element) {
            this.element = createElement(this.getTemplate());
        }
        return this.element;
    }

    removeElement() {
        this.element = null;
    }
}