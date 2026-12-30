import assert from 'node:assert/strict';
import test from 'node:test';
import Meal from '../models/Meal.js';
import { createMeal, updateMeal } from '../controllers/mealController.js';

const baseMeal = {
  chef: '507f1f77bcf86cd799439011',
  name: 'Dal meal',
  cuisine: 'South Indian',
  category: 'Lunch Thalis',
  dietType: 'veg',
  price: 100,
};

const responseRecorder = () => {
  const res = { statusCode: 200 };
  res.status = (code) => { res.statusCode = code; return res; };
  res.json = (body) => { res.body = body; return res; };
  return res;
};

test('schema accepts no discount or a positive discount below the price', async () => {
  for (const discountedPrice of [undefined, null, 0.5, 75]) {
    const meal = new Meal({ ...baseMeal, discountedPrice });
    await meal.validate();
    assert.equal(meal.effectivePrice, discountedPrice ?? 100);
  }
  for (const discountedPrice of [0, -1, 100, 101]) {
    await assert.rejects(new Meal({ ...baseMeal, discountedPrice }).validate());
  }
});

test('creation normalizes blank discounts and rejects invalid values', async (t) => {
  let created;
  t.mock.method(Meal, 'create', async (data) => { created = data; return data; });
  for (const discountedPrice of ['', '  ', null, undefined, '75']) {
    const res = responseRecorder();
    await createMeal({ user: { _id: baseMeal.chef }, body: { ...baseMeal, discountedPrice } }, res, (error) => { throw error; });
    assert.equal(res.statusCode, 201);
    assert.equal(created.discountedPrice, discountedPrice === '75' ? 75 : null);
  }
  for (const discountedPrice of [0, -1, 'invalid', false]) {
    created = undefined;
    const res = responseRecorder();
    await createMeal({ user: { _id: baseMeal.chef }, body: { ...baseMeal, discountedPrice } }, res, (error) => { throw error; });
    assert.equal(res.statusCode, 400);
    assert.equal(created, undefined);
  }
});

test('updates can clear a discount and validate against the resulting price', async (t) => {
  t.mock.method(Meal, 'findById', async () => ({ ...baseMeal, isActive: true, discountedPrice: 75 }));
  let update;
  t.mock.method(Meal, 'findByIdAndUpdate', async (_id, data) => { update = data; return data; });
  const run = async (body) => {
    update = undefined;
    const res = responseRecorder();
    await updateMeal({ params: { id: 'meal' }, user: { _id: baseMeal.chef }, body }, res, (error) => { throw error; });
    return res;
  };
  assert.equal((await run({ discountedPrice: '' })).statusCode, 200);
  assert.equal(update.discountedPrice, null);
  assert.equal((await run({ discountedPrice: 80 })).statusCode, 200);
  assert.equal(update.discountedPrice, 80);
  assert.equal((await run({ discountedPrice: 100 })).statusCode, 400);
  assert.equal(update, undefined);
  assert.equal((await run({ price: 70 })).statusCode, 400);
  assert.equal(update, undefined);
  assert.equal((await run({ price: 70, discountedPrice: null })).statusCode, 200);
  assert.equal(update.discountedPrice, null);
});
