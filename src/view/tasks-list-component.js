import {createElement} from '../framework/render.js';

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

export default class TasksListComponent {
    constructor(columnType, title) {
        this.columnType = columnType;
        this.title = title;
    }

    getTemplate() {
        return createTasksListComponentTemplate(this.columnType, this.title);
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