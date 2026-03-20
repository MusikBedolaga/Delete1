import { AbstractComponent } from '../framework/view/abstract-component.js';

function createHeaderComponentTemplate() {
    return (
        `<header class="page__header">
            <h1 class="page__title">Список задач</h1>
        </header>`
    );
}

export default class HeaderComponent extends AbstractComponent {
    get template() {
        return createHeaderComponentTemplate();
    }
}