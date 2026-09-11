import { test } from 'node:test';
import assert from 'node:assert/strict';
import { easternToday, validateInquiry } from '../dist/js/validation.js';
const types = ['Wedding', 'Corporate / Office Event'];
const valid = {
  name: 'Test Guest',
  email: 'guest@example.com',
  phone: '(716) 555-0100',
  event_type: 'Wedding',
  event_date: '2030-05-05',
  message: 'Testing a catered event for 50 guests.',
};
test('a complete inquiry validates', () =>
  assert.deepEqual(validateInquiry(valid, types, '2030-01-01'), {}));
test('Eastern date is consistent across UTC date boundaries', () => {
  assert.equal(easternToday(new Date('2030-01-02T02:00:00Z')), '2030-01-01');
  assert.equal(easternToday(new Date('2030-07-02T02:00:00Z')), '2030-07-01');
});
for (const [field, value] of [
  ['name', 'A'],
  ['name', 'A'.repeat(121)],
  ['email', 'x\r\n@example.com'],
  ['phone', '123'],
  ['phone', '1'.repeat(16)],
  ['event_type', 'Forged'],
  ['event_date', '2029-12-31'],
  ['event_date', '2030-02-30'],
  ['event_date', 'bad'],
  ['message', 'short'],
  ['message', 'x'.repeat(2001)],
  ['message', 'www.a www.b www.c www.d www.e'],
])
  test(`reject ${field}: ${value.slice(0, 24)}`, () =>
    assert.ok(validateInquiry({ ...valid, [field]: value }, types, '2030-01-01')[field]));
