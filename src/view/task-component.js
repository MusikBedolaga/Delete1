import { AbstractComponent } from '../framework/view/abstract-component.js';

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

export default class TaskComponent extends AbstractComponent {
    constructor({task}) {
        super();
        this.task = task;
    }

    get template() {
        return createTaskComponentTemplate(this.task);
    }
}