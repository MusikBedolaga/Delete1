import {AbstractComponent} from '../framework/view/abstract-component.js';

function getDropTargetIndex(taskListElement, draggedTaskId, clientY) {
    const taskElements = [
        ...taskListElement.querySelectorAll('.task-card'),
    ].filter((taskElement) => taskElement.dataset.taskId !== String(draggedTaskId));

    const targetIndex = taskElements.findIndex((taskElement) => {
        const {top, height} = taskElement.getBoundingClientRect();

        return clientY < top + height / 2;
    });

    return targetIndex === -1 ? taskElements.length : targetIndex;
}

function createTasksListComponentTemplate(columnType, title, listId, groupClass) {
    const columnClass = `board-column--${columnType}`;

    return (
        `<article class="taskboard__group taskboard__group--${groupClass} board__column board-column ${columnClass}">
            <h3 class="board-column__title board-column__title--${columnType}">${title}</h3>
            <ul class="task-list" id="${listId}">
            </ul>
        </article>`
    );
}

export default class TasksListComponent extends AbstractComponent {
    constructor(columnType, title, listId, groupClass, onTaskDrop) {
        super();
        this.columnType = columnType;
        this.title = title;
        this.listId = listId;
        this.groupClass = groupClass;
        this.#setDropHandler(onTaskDrop);
    }

    get template() {
        return createTasksListComponentTemplate(
            this.columnType,
            this.title,
            this.listId,
            this.groupClass
        );
    }

    #setDropHandler(onTaskDrop) {
        const container = this.element;
        const taskListElement = container.querySelector('.task-list');

        container.addEventListener('dragover', (event) => {
            event.preventDefault();
        });

        container.addEventListener('drop', (event) => {
            event.preventDefault();
            const taskId = event.dataTransfer.getData('text/plain');
            const targetIndex = getDropTargetIndex(taskListElement, taskId, event.clientY);

            onTaskDrop(taskId, this.columnType, targetIndex);
        });
    }
}
