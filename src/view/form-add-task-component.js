import { AbstractComponent } from '../framework/view/abstract-component.js';

function createFormAddTaskComponentTemplate() {
    return (
        `<section class="task-form add-task" aria-label="Новая задача">
            <h2 class="task-form__title">Новая задача</h2>
            <form class="task-form__body add-task" action="#">
                <label class="sr-only" for="add-task">Название задачи</label>
                <div class="task-form__row">
                    <input class="task-form__input" type="text" id="add-task" name="add-task" placeholder="Название задачи...">
                    <button class="task-form__button" type="submit">+ Добавить</button>
                </div>
            </form>
        </section>`
    );
}

export default class FormAddTaskComponent extends AbstractComponent {
    #handleClick = null;
    #clickHandler = (evt) => {
        evt.preventDefault();
        this.#handleClick();
    }

    constructor({ onClick }) {
        super();
        this.#handleClick = onClick;
        this.element.addEventListener('submit', this.#clickHandler);
    }
    get template() {
        return createFormAddTaskComponentTemplate();
    }
}