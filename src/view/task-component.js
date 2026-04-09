import { AbstractComponent } from '../framework/view/abstract-component.js';

function createTaskComponentTemplate(task) {
    const {title, status} = task;

    return (
        `<li class="task-card task task--${status}" data-task-id="${task.id}">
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
        this.#afterCreateElement();
    }

    get template() {
        return createTaskComponentTemplate(this.task);
    }

    #afterCreateElement() {
        this.#makeTaskDraggable();
    }

    #makeTaskDraggable() {
        this.element.setAttribute('draggable', true);

        this.element.addEventListener('dragstart', (event) => {
            event.dataTransfer.setData('text/plain', String(this.task.id));
        });
    }
} 