import { AbstractComponent } from '../framework/view/abstract-component.js';

function createTrashClearComponentTemplate() {
    return (
        `<button class="trash-clear" type="button">
            <span class="trash-clear__icon" aria-hidden="true">×</span>
            Очистить
        </button>`
    );
}

export default class TrashClearComponent extends AbstractComponent {
    get template() {
        return createTrashClearComponentTemplate();
    }
}
