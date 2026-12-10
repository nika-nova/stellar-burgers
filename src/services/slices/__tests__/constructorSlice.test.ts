import reducer, {
  addIngredient,
  removeIngredient,
  moveIngredient,
  setOrderRequest,
  setOrderModalData,
  initialState,
} from '../constructorSlice';
import { createOrderThunk } from '../orderSlice';

import type { TConstructorIngredient, TIngredient, TOrder } from '@utils/types';

const mockBun: TIngredient = {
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

const mockSauce: TIngredient = {
  _id: '2',
  name: 'Соус традиционный галактический',
  type: 'sauce',
  proteins: 10,
  fat: 5,
  carbohydrates: 20,
  calories: 100,
  price: 15,
  image: 'url',
  image_mobile: 'url',
  image_large: 'url',
};

const mockMain: TIngredient = {
  _id: '3',
  name: 'Биокотлета из марсианской Магнолии',
  type: 'main',
  proteins: 10,
  fat: 5,
  carbohydrates: 20,
  calories: 100,
  price: 424,
  image: 'url',
  image_mobile: 'url',
  image_large: 'url',
};

const makeConstructorIngredient = (
  ingredient: TIngredient,
  id: string
): TConstructorIngredient => ({ ...ingredient, id });

const constructorSauce = makeConstructorIngredient(mockSauce, 'sauce-1');
const constructorMain = makeConstructorIngredient(mockMain, 'main-1');

const bunInConstructor = makeConstructorIngredient(mockBun, 'bun-1');

const filledState = {
  ...initialState,
  bun: bunInConstructor,
  ingredients: [constructorSauce],
  orderRequest: true,
};

const mockOrder = { number: 1424 } as TOrder;

const THUNK_ARG = { bun: null, ingredients: [] };

describe('Тесты редьюсера burgerConstructor', () => {
  test('возвращает исходное состояние при несуществующем экшене', () => {
    const state = reducer(undefined, { type: 'UNKNOWN' });
    expect(state).toEqual(initialState);
  });

  describe('Экшен addIngredient', () => {
    test('добавляет булку', () => {
      const action = addIngredient(mockBun);
      const state = reducer(initialState, action);

      expect(state).toEqual({
        ...initialState,
        bun: action.payload,
      });
    });

    test('обновляет булку', () => {
      const otherBun: TIngredient = {
        ...mockBun,
        _id: '9',
        name: 'Флюоресцентная булка R2-D3',
      };

      let state = reducer(initialState, addIngredient(mockBun));
      const action = addIngredient(otherBun);
      state = reducer(state, action);

      expect(state).toEqual({
        ...initialState,
        bun: action.payload,
      });
    });

    test('добавляет начинку в конец ingredients', () => {
      const sauceAction = addIngredient(mockSauce);
      const mainAction = addIngredient(mockMain);

      let state = reducer(initialState, sauceAction);
      state = reducer(state, mainAction);

      expect(state).toEqual({
        ...initialState,
        ingredients: [sauceAction.payload, mainAction.payload],
      });
    });
  });

  describe('Экшен removeIngredient', () => {
    test('удаляет ингредиент по id', () => {
      const startState = {
        ...initialState,
        ingredients: [constructorSauce, constructorMain],
      };

      const newState = reducer(startState, removeIngredient(constructorSauce.id));

      expect(newState).toEqual({
        ...initialState,
        ingredients: [constructorMain],
      });
    });
  });

  describe('Экшен moveIngredient', () => {
    const startState = {
      ...initialState,
      ingredients: [constructorSauce, constructorMain],
    };

    test('переставляет ингредиенты местами', () => {
      const newState = reducer(startState, moveIngredient({ from: 0, to: 1 }));

      expect(newState).toEqual({
        ...startState,
        ingredients: [constructorMain, constructorSauce],
      });
    });

    test('оставляет состояние без изменений при некорректном from', () => {
      const newState = reducer(startState, moveIngredient({ from: 5, to: 0 }));

      expect(newState).toEqual(startState);
    });
  });

  describe('Экшены setOrderRequest и setOrderModalData', () => {
    test('включает и выключает флаг запроса заказа', () => {
      let state = reducer(initialState, setOrderRequest(true));
      expect(state).toEqual({ ...initialState, orderRequest: true });

      state = reducer(state, setOrderRequest(false));
      expect(state).toEqual(initialState);
    });

    test('записывает и очищает данные заказа в модальном окне', () => {
      let state = reducer(initialState, setOrderModalData(mockOrder));
      expect(state).toEqual({ ...initialState, orderModalData: mockOrder });

      state = reducer(state, setOrderModalData(null));
      expect(state).toEqual(initialState);
    });
  });

  describe('Экшены createOrderThunk', () => {
    test('pending: включает orderRequest', () => {
      const state = reducer(
        initialState,
        createOrderThunk.pending('request-1', THUNK_ARG)
      );

      expect(state).toEqual({ ...initialState, orderRequest: true });
    });

    test('fulfilled: записывает заказ, очищает конструктор', () => {
      const state = reducer(
        filledState,
        createOrderThunk.fulfilled(mockOrder, 'request-1', THUNK_ARG)
      );

      expect(state).toEqual({
        ...initialState,
        orderModalData: mockOrder,
      });
    });

    test('rejected: выключает orderRequest, конструктор не трогается', () => {
      const state = reducer(
        filledState,
        createOrderThunk.rejected(new Error('Ошибка сети'), 'request-1', THUNK_ARG)
      );

      expect(state).toEqual({
        ...filledState,
        orderRequest: false,
      });
    });
  });
});
