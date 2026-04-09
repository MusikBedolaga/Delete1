import { test, expect } from '@playwright/test';

const SEL = {
  addTaskInput: '#add-task',
  addTaskButton: '.add-task button, .add-task [type="submit"], .add-task [type="button"]',
  taskBoard: '.taskboard',
  taskItem: '[data-task-id]',
  backlogGroup: '.taskboard__group--backlog, article[class*="backlog"]',
  processingGroup: '.taskboard__group--processing, article[class*="processing"]',
  doneGroup: '.taskboard__group--done, article[class*="done"]',
  basketGroup: '.taskboard__group--basket, article[class*="basket"]',
  backlogList: '#backlog',
  processingList: '#processing',
  doneList: '#done',
  basketList: '#basket',
};

test.describe('Загрузка приложения', () => {

  test('страница загружается без ошибок JS в консоли', async ({ page }) => {
    const errors = [];
    page.on('console', (msg) => { if (msg.type() === 'error') errors.push(msg.text()); });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    expect(errors).toHaveLength(0);
  });

  test('отображается доска с 4 колонками (backlog, processing, done, basket)', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    for (const sel of [
      SEL.backlogGroup,
      SEL.processingGroup,
      SEL.doneGroup,
      SEL.basketGroup,
    ]) {
      await expect(page.locator(sel).first()).toBeVisible({ timeout: 5000 });
    }
  });
});

test.describe('Добавление задачи', () => {

  test('можно добавить задачу через поле ввода', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const taskTitle = `Test Task ${Date.now()}`;
    const before = await page.locator(SEL.taskItem).count();
    await page.fill(SEL.addTaskInput, taskTitle);
    await page.click(SEL.addTaskButton);
    await page.waitForLoadState('networkidle');
    await expect(page.locator(SEL.taskItem)).toHaveCount(before + 1, { timeout: 5000 });
  });

  test('новая задача появляется в колонке Бэклог', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const taskTitle = `Backlog Task ${Date.now()}`;
    await page.fill(SEL.addTaskInput, taskTitle);
    await page.click(SEL.addTaskButton);
    await page.waitForLoadState('networkidle');
    const backlogArea = page.locator(`${SEL.backlogGroup}, ${SEL.backlogList}`).first();
    await expect(backlogArea).toContainText(taskTitle, { timeout: 5000 });
  });

  test('после добавления поле ввода очищается', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.fill(SEL.addTaskInput, 'Clear me');
    await page.click(SEL.addTaskButton);
    await page.waitForLoadState('networkidle');
    await expect(page.locator(SEL.addTaskInput)).toHaveValue('', { timeout: 3000 });
  });

  test('нельзя добавить задачу с пустым заголовком', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const before = await page.locator(SEL.taskItem).count();
    await page.fill(SEL.addTaskInput, '');
    await page.click(SEL.addTaskButton);
    await page.waitForTimeout(1000);
    await expect(page.locator(SEL.taskItem)).toHaveCount(before);
  });

  test('нельзя добавить задачу из одних пробелов', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const before = await page.locator(SEL.taskItem).count();
    await page.fill(SEL.addTaskInput, '   ');
    await page.click(SEL.addTaskButton);
    await page.waitForTimeout(1000);
    await expect(page.locator(SEL.taskItem)).toHaveCount(before);
  });
});

test.describe('Очистка корзины', () => {

  test('кнопка очистить удаляет все задачи из корзины', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');


    const resetBtn = page.locator(
      '.taskboard__group--basket button, article[class*="basket"] button, #basket ~ button, [class*="reset"], [class*="clear"]'
    ).first();


    const btnVisible = await resetBtn.isVisible().catch(() => false);
    if (!btnVisible) {
      test.skip();
      return;
    }

    const basketItemsBefore = await page.locator('#basket [data-task-id]').count();

    if (basketItemsBefore === 0) {
      test.skip();
      return;
    }


    await resetBtn.click();
    await page.waitForLoadState('networkidle');

  
    await expect(
      page.locator('#basket [data-task-id]')
    ).toHaveCount(0, { timeout: 5000 });
  });

  test('кнопка очистить присутствует в колонке Корзина', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');


    const basketGroup = page.locator(`${SEL.basketGroup}`).first();
    await expect(basketGroup).toBeVisible({ timeout: 5000 });

    const resetBtn = page.locator(
      '.taskboard__group--basket button, article[class*="basket"] button, [class*="reset"], [class*="clear"]'
    ).first();

    await expect(resetBtn).toBeVisible({ timeout: 5000 });
  });
});

test.describe('Drag & Drop', () => {

  test('задачи помечены атрибутом draggable="true"', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    const items = page.locator(SEL.taskItem);
    const count = await items.count();
    if (count === 0) { test.skip(); return; }
    const draggable = await items.first().getAttribute('draggable');
    expect(draggable).toBe('true');
  });
});

test.describe('Качество кода', () => {

  test('в консоли браузера нет вызовов console.log', async ({ page }) => {
    const logs = [];
    page.on('console', (msg) => { if (msg.type() === 'log') logs.push(msg.text()); });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.fill(SEL.addTaskInput, 'Console test').catch(() => {});
    await page.click(SEL.addTaskButton).catch(() => {});
    await page.waitForTimeout(1500);
    expect(logs).toHaveLength(0);
  });
});
