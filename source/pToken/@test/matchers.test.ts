/* Copyright ® 2016-2026 by 柏大衛. All rights reserved. */

import { EntityId, Range } from '@tiramisu-xml/basic';
import { SToken, toSToken } from '@tiramisu-xml/basic';
import { describe, expect, it, vi, type MatcherState } from 'vitest';

import { toContainPTokenProps, toEqualRangeless } from './helper/matchers';

const NO_STATE: Pick<MatcherState, 'equals'> = { equals: () => true };

// How a rangeless SToken prints in a failure message.
const ACTUAL = new SToken('actual', 'actual', []);
const EXPECTED = new SToken('expected', 'expected', []);

function json(value: unknown) {
   return JSON.stringify(value, undefined, 2);
}

function settle(result: { pass: boolean; message: () => string }) {
   return { message: result.message(), pass: result.pass };
}

describe('pToken custom matchers', () => {
   describe('toContainPTokenProps()', () => {
      describe('raw matcher', () => {
         it('is a matcher function', () => {
            expect(typeof toContainPTokenProps === 'function').toEqual(true);
         });

         it('throws an exception if the callback spy is undefined', () => {
            expect(() => toContainPTokenProps.call(NO_STATE, undefined, {})).toThrow(
               'Did not get a spy as expected.',
            );
         });

         it('throws an exception if the callback spy was not called just once with one agument', () => {
            const spy = vi.fn();
            spy(1);
            spy(2);

            expect(() => toContainPTokenProps.call(NO_STATE, spy, {})).toThrow(
               'toContainPTokenProps() wanted one call with one argument. Got 2 calls with 1 arguments.',
            );
         });

         it('throws an exception if the callback spy was not called with one value', () => {
            const spy = vi.fn();
            spy(1, 2);

            expect(() => toContainPTokenProps.call(NO_STATE, spy, {})).toThrow(
               'toContainPTokenProps() wanted one call with one argument. Got 1 calls with 2 arguments.',
            );
         });

         it('throws an exception if the callback spy is called with no values', () => {
            const spy = vi.fn();

            expect(() => toContainPTokenProps.call(NO_STATE, spy, {})).toThrow(
               'toContainPTokenProps() wanted one call with one argument. Got 0 calls with 0 arguments.',
            );
         });

         it('returns a message indicating failure, when the values all match', () => {
            const spy = vi.fn();
            spy({
               one: 'one',
            });

            const result = toContainPTokenProps.call(
               {
                  equals() {
                     return true;
                  },
               },
               spy,
               {
                  one: 'one',
               },
            );

            expect(settle(result)).toEqual({
               message: 'Expected properties not to be found in callback, but they were.',
               pass: true,
            });
         });

         it('returns a message indicating failure, when the actual is a literal value', () => {
            const result = toContainPTokenProps.call(
               {
                  equals() {
                     return true;
                  },
               },

               {
                  one: 'one',
               },
               {
                  one: 'one',
               },
            );

            expect(settle(result)).toEqual({
               message: 'Expected properties not to be found in callback, but they were.',
               pass: true,
            });
         });

         it('returns a message indicating failure, when a property is not found in the actual results', () => {
            const spy = vi.fn();
            spy({
               one: 'one',
            });

            const result = toContainPTokenProps.call(
               {
                  equals() {
                     return true;
                  },
               },
               spy,
               {
                  two: 'two',
               },
            );

            expect(settle(result)).toEqual({
               message: 'Did not find the property "two" in callback value.\n',
               pass: false,
            });
         });

         it('returns a message indicating failure, when property value does not match', () => {
            const spy = vi.fn();
            spy({
               one: 'one',
            });

            const result = toContainPTokenProps.call(
               {
                  equals() {
                     return false;
                  },
               },
               spy,
               {
                  one: 'five',
               },
            );

            expect(settle(result)).toEqual({
               message: 'one\'s value did not match.\n   Actual:   "one"\n   Expected: "five"\n',
               pass: false,
            });
         });

         it('returns a message indicating failure, when multiple things do not work', () => {
            const spy = vi.fn();
            spy({
               one: 'one',
            });

            const result = toContainPTokenProps.call(
               {
                  equals() {
                     return false;
                  },
               },
               spy,
               {
                  one: 'five',
                  two: 'two',
               },
            );

            expect(settle(result)).toEqual({
               message:
                  'one\'s value did not match.\n   Actual:   "one"\n   Expected: "five"\n' +
                  'Did not find the property "two" in callback value.\n',
               pass: false,
            });
         });
      });
   });

   describe('toEqualRangeless()', () => {
      describe('raw matcher', () => {
         it('is a matcher function', () => {
            expect(typeof toEqualRangeless === 'function').toEqual(true);
         });

         it('throws an exception if the callback spy is undefined', () => {
            expect(() => toEqualRangeless.call(NO_STATE, undefined, {})).toThrow(
               'Did not get a spy as expected.',
            );
         });

         it('throws an exception if the spy is called more than once', () => {
            const spy = vi.fn();
            spy({
               one: 'hi',
            });
            spy({
               one: 'hi',
            });

            expect(() => toEqualRangeless.call(NO_STATE, spy, {})).toThrow(
               'toEqualRangeless() wanted one call with one argument. ' +
                  'Got 2 calls with 1 arguments.',
            );
         });

         it('throws an exception if the spy is called with no arguments', () => {
            const spy = vi.fn();

            expect(() => toEqualRangeless.call(NO_STATE, spy, {})).toThrow(
               'toEqualRangeless() wanted one call with one argument. ' +
                  'Got 0 calls with 0 arguments.',
            );
         });

         it('returns a "not" message on success', () => {
            const spy = vi.fn();
            spy({
               one: new SToken('one', 'one', new Range(new EntityId(), 1, 0, 1, 3, 0, 3)),
            });

            const result = toEqualRangeless.call(
               {
                  equals() {
                     return true;
                  },
               },
               spy,
               {
                  one: toSToken('one'),
               },
            );

            expect(settle(result)).toEqual({
               message: 'Expected properties not to be found in callback, but they were.',
               pass: true,
            });
         });

         it('allows the expected value to just be a string', () => {
            const spy = vi.fn();
            spy({
               one: new SToken('actual', 'actual', new Range(new EntityId(), 1, 0, 1, 3, 0, 3)),
            });

            const result = toEqualRangeless.call(
               {
                  equals() {
                     return true;
                  },
               },
               spy,
               {
                  one: 'actual',
               },
            );

            expect(settle(result)).toEqual({
               message: 'Expected properties not to be found in callback, but they were.',
               pass: true,
            });
         });

         it('handles objects with child objects as properties', () => {
            const spy = vi.fn();
            spy({
               one: {
                  child: toSToken('one'),
                  childTwo: true,
               },
            });

            const result = toEqualRangeless.call(
               {
                  equals() {
                     return true;
                  },
               },
               spy,
               {
                  one: {
                     child: toSToken('one'),
                     childTwo: true,
                  },
               },
            );

            expect(settle(result)).toEqual({
               message: 'Expected properties not to be found in callback, but they were.',
               pass: true,
            });
         });

         it('considers undefined values to match', () => {
            const spy = vi.fn();
            spy(undefined);

            const result = toEqualRangeless.call(
               {
                  equals() {
                     return true;
                  },
               },
               spy,
               undefined,
            );

            expect(settle(result)).toEqual({
               message: 'Expected properties not to be found in callback, but they were.',
               pass: true,
            });
         });

         it('returns a message indicating failure, when actual does not have an expected property', () => {
            const spy = vi.fn();
            spy({
               one: new SToken('actual', 'actual', new Range(new EntityId(), 1, 0, 1, 3, 0, 3)),
            });

            const result = toEqualRangeless.call(
               {
                  equals() {
                     return true;
                  },
               },
               spy,
               {
                  one: toSToken('actual'),
                  two: toSToken('two'),
               },
            );

            expect(settle(result)).toEqual({
               message: '"two" was not found in callback value.\n',
               pass: false,
            });
         });

         it('returns a message indicating failure, when actual and expected do not match', () => {
            const spy = vi.fn();
            spy({
               one: new SToken('actual', 'actual', new Range(new EntityId(), 1, 0, 1, 3, 0, 3)),
            });

            const result = toEqualRangeless.call(
               {
                  equals() {
                     return false;
                  },
               },
               spy,
               {
                  one: new SToken(
                     'expected',
                     'expected',
                     new Range(new EntityId(), 5, 0, 5, 3, 0, 3),
                  ),
               },
            );

            expect(settle(result)).toEqual({
               message:
                  '"one"\'s value did not match.\n' +
                  `   ACTUAL:   ${json(ACTUAL)}\n` +
                  `   EXPECTED: ${json(EXPECTED)}\n`,
               pass: false,
            });
         });

         it('replaces undefined values with a marker', () => {
            const spy = vi.fn();
            spy({
               one: new SToken('actual', 'actual', new Range(new EntityId(), 1, 0, 1, 3, 0, 3)),
            });

            const result = toEqualRangeless.call(
               {
                  equals() {
                     return false;
                  },
               },
               spy,
               {
                  one: undefined,
               },
            );

            expect(settle(result)).toEqual({
               message:
                  '"one"\'s value did not match.\n' +
                  `   ACTUAL:   ${json(ACTUAL)}\n` +
                  '   EXPECTED: "•undefined•"\n',
               pass: false,
            });
         });

         it('processes arrays as properties', () => {
            const spy = vi.fn();
            spy({
               one: [
                  new SToken('actual', 'actual', new Range(new EntityId(), 1, 0, 1, 3, 0, 3)),
                  5,
                  undefined,
               ],
            });

            const result = toEqualRangeless.call(
               {
                  equals() {
                     return false;
                  },
               },
               spy,
               {
                  one: [
                     new SToken(
                        'expected',
                        'expected',
                        new Range(new EntityId(), 5, 0, 9, 3, 0, 3),
                     ),
                     5,
                     undefined,
                  ],
               },
            );

            expect(settle(result)).toEqual({
               message:
                  '"one"\'s value did not match.\n' +
                  `   ACTUAL:   ${json([ACTUAL, 5, '•undefined•'])}\n` +
                  `   EXPECTED: ${json([EXPECTED, 5, '•undefined•'])}\n`,
               pass: false,
            });
         });

         it('processes arrays as the top level argument', () => {
            const spy = vi.fn();
            spy([
               new SToken('actual', 'actual', new Range(new EntityId(), 1, 0, 1, 3, 0, 3)),
               5,
               undefined,
            ]);

            const result = toEqualRangeless.call(
               {
                  equals(a: unknown, b: unknown) {
                     return a === b;
                  },
               },
               spy,
               [
                  new SToken('expected', 'expected', new Range(new EntityId(), 5, 0, 9, 3, 0, 3)),
                  5,
                  undefined,
               ],
            );

            expect(settle(result)).toEqual({
               message:
                  '"0"\'s value did not match.\n' +
                  `   ACTUAL:   ${json(ACTUAL)}\n` +
                  `   EXPECTED: ${json(EXPECTED)}\n`,
               pass: false,
            });
         });
      });
   });
});
