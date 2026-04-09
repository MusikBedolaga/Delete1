import { describe, test, expect } from '@jest/globals';
import { AbstractComponent } from '../../../src/framework/view/abstract-component.js';

class ValidComponent extends AbstractComponent {
  get template() {
    return '<section class="valid">Content</section>';
  }
}

class NoTemplateComponent extends AbstractComponent {}

describe('AbstractComponent', () => {

  test('нельзя создать экземпляр AbstractComponent напрямую', () => {
    expect(() => new AbstractComponent()).toThrow(/AbstractComponent/);
  });

  test('дочерний класс с template создаётся без ошибок', () => {
    expect(() => new ValidComponent()).not.toThrow();
  });

  test('.element возвращает DOM-узел', () => {
    const comp = new ValidComponent();
    expect(comp.element).toBeInstanceOf(HTMLElement);
  });

  test('.element возвращает один и тот же узел при повторных обращениях', () => {
    const comp = new ValidComponent();
    expect(comp.element).toBe(comp.element);
  });

  test('template без реализации бросает ошибку', () => {
    const comp = new NoTemplateComponent();
    expect(() => comp.element).toThrow('Abstract method not implemented');
  });

  test('removeElement сбрасывает кэшированный элемент', () => {
    const comp = new ValidComponent();
    const el1 = comp.element;
    comp.removeElement();
    const el2 = comp.element;
    expect(el1).not.toBe(el2);
  });
});
