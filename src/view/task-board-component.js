import { AbstractComponent } from '../framework/view/abstract-component.js';

function createTaskBoardComponentTemplate() {
    return (
        `<section class="taskboard board" aria-label="Доска задач">
        </section>`
    );
}

export default class TaskBoardComponent extends AbstractComponent {
    get template() {
        return createTaskBoardComponentTemplate();
    }
}