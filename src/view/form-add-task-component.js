import {createElement} from '../framework/render.js';

function createFormAddTaskComponentTemplate() {
    return (
        `<section class="task-form" aria-label="Новая задача">
            <h2 class="task-form__title">Новая задача</h2>
            <form class="task-form__body" action="#">
                <label class="sr-only" for="task-title">Название задачи</label>
                <div class="task-form__row">
                    <input class="task-form__input" type="text" id="task-title" name="task-title" placeholder="Название задачи...">
                    <button class="task-form__button" type="submit">+ Добавить</button>
                </div>
            </form>
        </section>`
    );
}

export default class FormAddTaskComponent {
    getTemplate() {
        return createFormAddTaskComponentTemplate();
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