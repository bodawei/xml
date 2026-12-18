/* Copyright ® 2016-2026 by 柏大衛. All rights reserved. */

import { SToken } from '@tiramisu-xml/basic';
import { type MatcherState } from 'vitest';

/**********************************************************************\
  Custom matchers for checking the PTokens a parser hands to its
  callback. Registered by ./vitestSetup.ts; exported for their own
  specs.
\**********************************************************************/

type Props = Record<string, unknown>;

type EqualsState = Pick<MatcherState, 'equals'>;

const UNDEFINED_MARKER = '•undefined•';

const NOT_MESSAGE = 'Expected properties not to be found in callback, but they were.';

function isProps(value: unknown): value is Props {
   return typeof value === 'object' && value !== null;
}

function getCalls(value: unknown): Array<Array<unknown>> | undefined {
   if (typeof value !== 'function' || !('mock' in value) || !isProps(value.mock)) {
      return undefined;
   }

   const { calls } = value.mock;

   return Array.isArray(calls) ? (calls as Array<Array<unknown>>) : undefined;
}

/**********************************************************************\
  getTheOneArg() returns the only argument of the only call to a mock,
  or the value itself when it is not a mock.
\**********************************************************************/

function getTheOneArg(value: unknown, matcherName: string): unknown {
   const calls = getCalls(value);

   if (!calls) {
      return value;
   }

   if (calls.length !== 1 || calls[0].length !== 1) {
      const argCount = calls.length > 0 ? calls[0].length : 0;

      throw new Error(
         `${matcherName}() wanted one call with one argument. ` +
            `Got ${String(calls.length)} calls with ${String(argCount)} arguments.`,
      );
   }

   return calls[0][0];
}

/**********************************************************************\
  makeRangeless() copies a value, replacing every SToken with one that
  has no ranges, so values can be compared by text alone.
\**********************************************************************/

function makeRangeless(item: unknown): unknown {
   if (item instanceof SToken) {
      return new SToken(item.str, item.originalStr, []);
   }

   if (Array.isArray(item)) {
      return item.map((element: unknown) => makeRangeless(element));
   }

   if (!isProps(item)) {
      return item;
   }

   const result: Props = {};

   for (const [name, value] of Object.entries(item)) {
      result[name] = makeRangeless(value);
   }

   return result;
}

// JSON.stringify() drops undefined values, so mark them before printing.
function fixUndef(value: unknown): unknown {
   if (Array.isArray(value)) {
      return value.map((entry: unknown) => fixUndef(entry));
   }

   if (isProps(value)) {
      const newObj: Props = {};

      for (const [key, val] of Object.entries(value)) {
         newObj[key] = fixUndef(val);
      }

      return newObj;
   }

   return value === undefined ? UNDEFINED_MARKER : value;
}

function asProps(value: unknown): Props {
   return isProps(value) ? value : {};
}

function toEqualRangeless(this: EqualsState, callbackSpy: unknown, expectedProps?: unknown) {
   if (!callbackSpy) {
      throw new Error('Did not get a spy as expected.');
   }

   const actual = asProps(makeRangeless(getTheOneArg(callbackSpy, 'toEqualRangeless')));
   const expected = asProps(makeRangeless(expectedProps));
   let message = '';

   for (const propName of Object.keys(expected)) {
      if (!Object.hasOwn(actual, propName)) {
         message += `"${propName}" was not found in callback value.\n`;
         continue;
      }

      let exp = expected[propName];
      const act = actual[propName];

      if (act instanceof SToken && typeof exp === 'string') {
         exp = new SToken(exp, exp, []);
      }

      if (!this.equals(act, exp)) {
         message +=
            `"${propName}"'s value did not match.\n` +
            `   ACTUAL:   ${JSON.stringify(fixUndef(act), undefined, 2)}\n` +
            `   EXPECTED: ${JSON.stringify(fixUndef(exp), undefined, 2)}\n`;
      }
   }

   return {
      message: () => message || NOT_MESSAGE,
      pass: message === '',
   };
}

function toContainPTokenProps(this: EqualsState, callbackSpy: unknown, expectedProps: object) {
   if (!callbackSpy) {
      throw new Error('Did not get a spy as expected.');
   }

   const actualProps = asProps(getTheOneArg(callbackSpy, 'toContainPTokenProps'));
   let message = '';

   for (const [propName, expectedValue] of Object.entries(expectedProps)) {
      if (!Object.hasOwn(actualProps, propName)) {
         message += `Did not find the property "${propName}" in callback value.\n`;
      } else if (!this.equals(actualProps[propName], expectedValue)) {
         message +=
            `${propName}'s value did not match.\n` +
            `   Actual:   ${JSON.stringify(actualProps[propName])}\n` +
            `   Expected: ${JSON.stringify(expectedValue)}\n`;
      }
   }

   return {
      message: () => message || NOT_MESSAGE,
      pass: message === '',
   };
}

declare module 'vitest' {
   interface Matchers<R extends void | Promise<void> = void | Promise<void>, T = unknown> {
      toContainPTokenProps(expected: object): R;
      toEqualRangeless(expected?: unknown): R;
   }
}

export { toContainPTokenProps, toEqualRangeless };
