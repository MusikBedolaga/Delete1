import {createElement} from '../framework/render.js';

function createTrashClearComponentTemplate() {
  return (
    `<button class="trash-clear" type="button">
      <span class="trash-clear__icon" aria-hidden="true">×</span>
      Очистить
    </button>`
  );
}

export default class TrashClearComponent {
  getTemplate() {
    return createTrashClearComponentTemplate();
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
