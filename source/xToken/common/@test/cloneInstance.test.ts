/* Copyright ® 2026 by 柏大衛. All rights reserved. */

import { describe, expect, it } from 'vitest';

import { TextXToken } from '../../token/textXToken';
import { cloneInstance } from '../cloneInstance';

describe('cloneInstance()', () => {
   it('makes a copy that keeps the class of the source', () => {
      const source = new TextXToken('foo');
      const result = cloneInstance(source);

      expect(result).not.toBe(source);
      expect(result).toBeInstanceOf(TextXToken);
      expect(result).toStrictEqual(source);
   });

   it('makes a plain object copy of a plain object', () => {
      const source = { a: 1, b: 'two' };
      const result = cloneInstance(source);

      expect(result).not.toBe(source);
      expect(result).toStrictEqual({ a: 1, b: 'two' });
   });

   it('copies an object with no prototype', () => {
      const source = Object.assign(Object.create(null) as { a: number }, { a: 1 });
      const result = cloneInstance(source);

      expect(Object.getPrototypeOf(result)).toBeNull();
      expect(result.a).toBe(1);
   });

   it('replaces the copied properties with any changes given', () => {
      const result = cloneInstance(new TextXToken('foo'), { text: 'bar' });

      expect(result).toStrictEqual(new TextXToken('bar'));
   });

   it('makes a shallow copy', () => {
      const source = { inner: { a: 1 } };
      const result = cloneInstance(source);

      expect(result.inner).toBe(source.inner);
   });
});
