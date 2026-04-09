import {AbstractComponent} from '../framework/view/abstract-component.js';

function createLoadingViewTemplate() {
    return (
        `<section class="loading-view" aria-busy="true" aria-live="polite">
            <span class="sr-only">Загрузка задач</span>
            <div class="loading-view__inner">
                <div class="loading-view__spinner" aria-hidden="true"></div>
                <p class="loading-view__text">Загрузка задач…</p>
            </div>
        </section>`
    );
}

export default class LoadingViewComponent extends AbstractComponent {
    get template() {
        return createLoadingViewTemplate();
    }
}
