import { describe, test, expect, beforeEach } from '@jest/globals';
import {render, createElement, RenderPosition} from '../../../src/framework/render.js';
import { AbstractComponent } from '../../../src/framework/view/abstract-component.js';

class ConcreteComponent extends AbstractComponent {
  constructor(html = '<div class="test-component">Hello</div>') {
    super();
    this._html = html;
  }
  get template() {
    return this._html;
  }
}

describe('RenderPosition', () => {
  test('содержит BEFOREBEGIN', () => expect(RenderPosition.BEFOREBEGIN).toBe('beforebegin'));
  test('содержит AFTERBEGIN', () => expect(RenderPosition.AFTERBEGIN).toBe('afterbegin'));
  test('содержит BEFOREEND', () => expect(RenderPosition.BEFOREEND).toBe('beforeend'));
  test('содержит AFTEREND', () => expect(RenderPosition.AFTEREND).toBe('afterend'));
});

describe('createElement', () => {
  test('создаёт DOM-элемент из HTML-строки', () => {
    const el = createElement('<p class="msg">Text</p>');
    expect(el.tagName).toBe('P');
    expect(el.className).toBe('msg');
  });

  test('возвращает firstElementChild', () => {
    const el = createElement('<span>Hi</span>');
    expect(el.tagName).toBe('SPAN');
  });
});

describe('render', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  test('добавляет компонент в контейнер (по умолчанию — BEFOREEND)', () => {
    const comp = new ConcreteComponent();
    render(comp, container);
    expect(container.children).toHaveLength(1);
    expect(container.querySelector('.test-component')).not.toBeNull();
  });

  test('бросает ошибку при передаче не-AbstractComponent', () => {
    expect(() => render({ element: document.createElement('div') }, container)).toThrow();
  });

  test('бросает ошибку при null-контейнере', () => {
    expect(() => render(new ConcreteComponent(), null)).toThrow();
  });

  test('AFTERBEGIN вставляет перед первым дочерним элементом', () => {
    const existing = document.createElement('span');
    container.appendChild(existing);
    const comp = new ConcreteComponent('<div class="first">First</div>');
    render(comp, container, RenderPosition.AFTERBEGIN);
    expect(container.firstElementChild.className).toBe('first');
  });
});
