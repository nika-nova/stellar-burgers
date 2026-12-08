import reducer, { fetchIngredients } from '../ingredientsSlice';

import type { TIngredient } from '@utils/types';

const mockIngredient: TIngredient = {
  _id: '1',
  name: 'Краторная булка N-200i',
  type: 'bun',
  proteins: 7,
  fat: 20,
  carbohydrates: 50,
  calories: 300,
  price: 1255,
  image: 'url',
  image_mobile: 'url',
  image_large: 'url',
};

const initialState = {
  ingredients: [],
  isLoading: false,
  error: null,
};

describe('Тесты редьюсера слайса ingredients', () => {
  test('возвращает исходное состояние при несуществующем экшене', () => {
    const state = reducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  test('fetchIngredients: состояние pending', () => {
    const action = fetchIngredients.pending('request-1');
    const state = reducer({ ...initialState, error: 'Ошибка' }, action);

    expect(state.isLoading).toBe(true);
    expect(state.error).toBe(null);
  });

  test('fetchIngredients: состояние fulfilled', () => {
    const action = fetchIngredients.fulfilled([mockIngredient], 'request-1');
    const state = reducer({ ...initialState, isLoading: true }, action);

    expect(state.ingredients).toEqual([mockIngredient]);
    expect(state.isLoading).toBe(false);
    expect(state.error).toBe(null);
  });

  test('fetchIngredients: состояние rejected', () => {
    const action = fetchIngredients.rejected(new Error('Ошибка'), 'request-1');
    const state = reducer({ ...initialState, isLoading: true }, action);

    expect(state.error).toBe('Ошибка загрузки');
    expect(state.isLoading).toBe(false);
  });
});
