import { expect, test, type Page } from '@playwright/test';

import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HAR_INGREDIENTS = path.join(__dirname, 'hars/ingredients.har');
const HAR_USER = path.join(__dirname, 'hars/user.har');
const HAR_ORDER = path.join(__dirname, 'hars/order.har');

const BUN = 'Краторная булка N-200i';
const BUN_ID = '6acd6b8163765e371c0bd9eb';
const SAUCE = 'Соус традиционный галактический';
const SAUCE_ID = '6acd6b8163765ed1960bd9f3';
const MAIN = 'Биокотлета из марсианской Магнолии';
const MAIN_ID = '6acd6b8163765e96530bd9f0';
const ORDER_NUMBER = 1424;

const card = (page: Page, name: string) =>
  page.getByRole('listitem').filter({ hasText: name }).first();

const addButton = (page: Page, name: string) =>
  card(page, name).getByRole('button', { name: 'Добавить' });

const burgerConstructor = (page: Page) =>
  page
    .locator('section')
    .filter({ has: page.getByRole('button', { name: 'Оформить заказ' }) });

const modal = (page: Page) => page.getByTestId('modal');
const modalCross = (page: Page) => page.getByTestId('modal-close');
const modalOverlay = (page: Page) => page.getByTestId('modal-overlay');

const openConstructor = async (page: Page): Promise<void> => {
  await page.routeFromHAR(HAR_INGREDIENTS, { url: '**/api/ingredients' });
  await page.routeFromHAR(HAR_USER, { url: '**/api/auth/user' });
  await page.routeFromHAR(HAR_ORDER, { url: '**/api/orders' });

  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Соберите бургер' })).toBeVisible();
  await expect(card(page, BUN)).toBeVisible();
};

const authorizeUser = async (page: Page): Promise<void> => {
  await page.context().addCookies([
    {
      name: 'accessToken',
      value: 'Bearer test-access-token',
      domain: 'localhost',
      path: '/',
    },
  ]);
  await page.addInitScript(() => {
    localStorage.setItem('refreshToken', 'test-refresh-token');
  });
};

test.describe('Конструктор бургера', () => {
  test('загружает ингредиенты из HAR', async ({ page }) => {
    await openConstructor(page);

    await expect(card(page, BUN)).toBeVisible();
    await expect(card(page, SAUCE)).toBeVisible();
    await expect(card(page, MAIN)).toBeVisible();
  });

  test('добавляет булку в конструктор', async ({ page }) => {
    await openConstructor(page);

    await addButton(page, BUN).click();

    await expect(
      burgerConstructor(page).getByText('Выберите булки')
    ).toHaveCount(0);
    await expect(
      burgerConstructor(page).getByText(`${BUN} (верх)`).first()
    ).toBeVisible();
    await expect(
      burgerConstructor(page).getByText(`${BUN} (низ)`).first()
    ).toBeVisible();
  });

  test('добавляет булку, соус и начинку в конструктор', async ({ page }) => {
    await openConstructor(page);

    await addButton(page, BUN).click();
    await addButton(page, SAUCE).click();
    await addButton(page, MAIN).click();

    await expect(
      burgerConstructor(page).getByText('Выберите начинку')
    ).toHaveCount(0);
    await expect(burgerConstructor(page).getByText(SAUCE)).toBeVisible();
    await expect(burgerConstructor(page).getByText(MAIN)).toBeVisible();
  });
});

test.describe('Модальное окно ингредиента', () => {
  test('открывается и показывает данные кликнутого ингредиента', async ({
    page,
  }) => {
    await openConstructor(page);

    await card(page, MAIN).getByRole('link').click();

    await expect(modal(page)).toBeVisible();
    await expect(modal(page).getByText('Детали ингредиента')).toBeVisible();
    await expect(modal(page).getByText(MAIN)).toBeVisible();
    await expect(modal(page).getByText('Калории, ккал')).toBeVisible();
  });

  test('закрывается по клику на крестик', async ({ page }) => {
    await openConstructor(page);
    await card(page, MAIN).getByRole('link').click();
    await expect(modal(page)).toBeVisible();

    await modalCross(page).click();

    await expect(modal(page)).not.toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test('закрывается по клику на оверлей', async ({ page }) => {
    await openConstructor(page);
    await card(page, MAIN).getByRole('link').click();
    await expect(modal(page)).toBeVisible();

    await modalOverlay(page).click({ position: { x: 10, y: 10 } });

    await expect(modal(page)).not.toBeVisible();
  });
});

test.describe('Оформление заказа', () => {
  test('создаёт заказ, проверяет модальное окно, очищает конструктор и закрывает окно заказа', async ({
    page,
  }) => {
    await authorizeUser(page);

    let orderRequestBody: { ingredients: string[] } | undefined;
    let authorizationHeader: string | undefined;

    page.on('request', (request) => {
      if (request.url().endsWith('/api/orders') && request.method() === 'POST') {
        orderRequestBody = request.postDataJSON() as { ingredients: string[] };
        authorizationHeader = request.headers().authorization;
      }
    });

    await openConstructor(page);
    await expect(page.getByText('Test User')).toBeVisible();

    await addButton(page, BUN).click();
    await addButton(page, SAUCE).click();
    await addButton(page, MAIN).click();
    await expect(modal(page)).not.toBeVisible();

    await page.getByRole('button', { name: 'Оформить заказ' }).click();

    await expect(modal(page)).toBeVisible();
    await expect(modal(page).getByText(String(ORDER_NUMBER))).toBeVisible();

    expect(orderRequestBody?.ingredients).toEqual([
      BUN_ID,
      BUN_ID,
      SAUCE_ID,
      MAIN_ID,
    ]);
    expect(authorizationHeader).toBe('Bearer test-access-token');

    await expect(
      burgerConstructor(page).getByText('Выберите булки')
    ).toHaveCount(2);
    await expect(
      burgerConstructor(page).getByText('Выберите начинку').first()
    ).toBeVisible();

    await modalCross(page).click();
    await expect(modal(page)).not.toBeVisible();
  });
});
