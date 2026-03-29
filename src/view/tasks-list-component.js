import { AbstractComponent } from '../framework/view/abstract-component.js';

function createTasksListComponentTemplate(columnType, title) {
    const columnClass = `board-column--${columnType}`;
    
    return (
        `<div class="board__column board-column ${columnClass}">
            <h3 class="board-column__title board-column__title--${columnType}">${title}</h3>
            <ul class="task-list">
            </ul>
        </div>`
    );
}

export default class TasksListComponent extends AbstractComponent {
    constructor(columnType, title, onTaskDrop) {
        super();
        this.columnType = columnType;
        this.title = title;
        this.#setDropHandler(onTaskDrop);
    }

    get template() {
        return createTasksListComponentTemplate(this.columnType, this.title);
    }

    #setDropHandler(onTaskDrop) {
        const container = this.element;

        container.addEventListener('dragover', (event) => {
            event.preventDefault();
        });

        container.addEventListener('drop', (event) => {
            event.preventDefault();
            const taskId = event.dataTransfer.getData('text/plain');
            onTaskDrop(taskId, this.columnType);
        });
    }
}