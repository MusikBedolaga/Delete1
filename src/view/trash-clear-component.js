import { AbstractComponent } from '../framework/view/abstract-component.js';

function createTrashClearComponentTemplate(isDisabled) {
    return (
        `<button class="trash-clear" type="button" ${isDisabled ? 'disabled' : ''}>
            <span class="trash-clear__icon" aria-hidden="true">×</span>
            Очистить
        </button>`
    );
}

export default class TrashClearComponent extends AbstractComponent {
    #handleClick = null;
    #clickHandler = (evt) => {
        evt.preventDefault();
        this.#handleClick();
    }

    constructor({onClick, isDisabled = false}) {
        super();
        this.#handleClick = onClick;
        this.isDisabled = isDisabled;
        this.element.addEventListener('click', this.#clickHandler);
    }

    get template() {
        return createTrashClearComponentTemplate(this.isDisabled);
    }
}
