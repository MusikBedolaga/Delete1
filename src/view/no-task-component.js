import { AbstractComponent } from '../framework/view/abstract-component.js';

function createNoTaskComponentTemplate() {
    return (
        `<li class="task-card task-card--empty">
            Перетащите карточку
        </li>`
    );
}

export default class NoTaskComponent extends AbstractComponent {
    get template() {
        return createNoTaskComponentTemplate();
    }
}
