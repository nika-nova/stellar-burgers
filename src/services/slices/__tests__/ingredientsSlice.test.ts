import reducer, { fetchIngredients, initialState } from '../ingredientsSlice';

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

describe('Тесты редьюсера слайса ingredients', () => {
  test('возвращает исходное состояние при несуществующем экшене', () => {
    const state = reducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  test('fetchIngredients: состояние pending', () => {
    const action = fetchIngredients.pending('request-1');
    const state = reducer({ ...initialState, error: 'Ошибка' }, action);

    expect(state).toEqual({
      ...initialState,
      isLoading: true,
      error: null,
    });
  });

  test('fetchIngredients: состояние fulfilled', () => {
    const action = fetchIngredients.fulfilled([mockIngredient], 'request-1');
    const state = reducer({ ...initialState, isLoading: true }, action);

    expect(state).toEqual({
      ...initialState,
      ingredients: [mockIngredient],
      isLoading: false,
      error: null,
    });
  });

  test('fetchIngredients: состояние rejected', () => {
    const action = fetchIngredients.rejected(new Error('Ошибка'), 'request-1');
    const state = reducer({ ...initialState, isLoading: true }, action);

    expect(state).toEqual({
      ...initialState,
      isLoading: false,
      error: 'Ошибка загрузки',
    });
  });
});
