import {createElement} from '../framework/render.js';

function createTasksListComponentTemplate(columnType, title) {
    const columnClass = `board-column--${columnType}`;
    const titleClass = `board-column__title--${columnType}`;
    
    return (
        `<div class="board__column board-column ${columnClass}">
            <h3 class="board-column__title ${titleClass}">${title}</h3>
            <ul class="task-list">
            </ul>
            ${columnType === 'trash' ? 
                `<button class="trash-clear" type="button">
                    <span class="trash-clear__icon" aria-hidden="true">×</span>
                    Очистить
                </button>` : 
                ''}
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