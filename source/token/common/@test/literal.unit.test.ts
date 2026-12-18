/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { TextPToken } from 'pToken';
import { makeSTokenMaker, MockSTokenSource } from 'pToken-test';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import literal, { LiteralPToken } from '../literal';
import literalValue, { LiteralValuePToken } from '../literalValue';

type LiteralValueCallback = (value: LiteralValuePToken) => void;

describe('literal (unit)', () => {
   let literalPToken: LiteralPToken;

   beforeEach(() => {
      const expectedSToken = makeSTokenMaker();
      literalPToken = {
         type: 'foo',
         openQuote: expectedSToken('"'),
         value: [new TextPToken({ text: expectedSToken('xxx') })],
         closeQuote: expectedSToken('"'),
      };
   });

   describe('parse()', () => {
      let mockSource: MockSTokenSource;
      let litCallback: Mock;
      let valueParseSpy: Mock;
      let textPToken: TextPToken;

      beforeEach(() => {
         litCallback = vi.fn();
         textPToken = new TextPToken({ text: toSToken('test') });
         valueParseSpy = vi.spyOn(literalValue, 'parse').mockImplementation(() => undefined);
         valueParseSpy.mockImplementation((_1: any, _2: any, callback: LiteralValueCallback) =>
            callback([textPToken]),
         );
      });

      it('does a basic parse', () => {
         const container = {};
         mockSource = new MockSTokenSource([
            MockSTokenSource.PEEK('"'),
            '"',
            // literalValue parsed here
            '"',
         ]);

         literal.parse(
            mockSource,
            {
               pToken: container,
            },
            litCallback,
         );
         mockSource.respondInAsyncTime();

         const expectedSToken = makeSTokenMaker();
         expect(litCallback.mock.calls).toEqual([[container]]);
         expect(container).toEqual({
            openQuote: expectedSToken('"'),
            value: [textPToken],
            closeQuote: expectedSToken('"'),
         });
      });

      it('acepts single quotes', () => {
         const container = {};
         mockSource = new MockSTokenSource([
            MockSTokenSource.PEEK('"'),
            "'",
            // literalValue parsed here
            "'",
         ]);

         literal.parse(
            mockSource,
            {
               pToken: container,
            },
            litCallback,
         );
         mockSource.respondInAsyncTime();

         const expectedSToken = makeSTokenMaker();
         expect(litCallback.mock.calls).toEqual([[container]]);
         expect(container).toEqual({
            openQuote: expectedSToken("'"),
            value: [textPToken],
            closeQuote: expectedSToken("'"),
         });
      });

      it('returns an empty result if there is an EOF after the first quote', () => {
         const container = {};
         valueParseSpy.mockImplementation((_1: any, _2: any, callback: LiteralValueCallback) =>
            callback([]),
         );
         mockSource = new MockSTokenSource([MockSTokenSource.PEEK('"'), '"', undefined]);

         literal.parse(
            mockSource,
            {
               pToken: container,
            },
            litCallback,
         );
         mockSource.respondInAsyncTime();

         const expectedSToken = makeSTokenMaker();
         expect(litCallback.mock.calls).toEqual([[container]]);
         expect(container).toEqual({
            openQuote: expectedSToken('"'),
            value: [],
            closeQuote: undefined,
         });
      });

      it('returns a partial result if there is an EOF after first chunk of text', () => {
         const container = {};
         mockSource = new MockSTokenSource([MockSTokenSource.PEEK('"'), '"', undefined]);

         literal.parse(
            mockSource,
            {
               pToken: container,
            },
            litCallback,
         );
         mockSource.respondInAsyncTime();

         const expectedSToken = makeSTokenMaker();
         expect(litCallback.mock.calls).toEqual([[container]]);
         expect(container).toEqual({
            openQuote: expectedSToken('"'),
            value: [textPToken],
            closeQuote: undefined,
         });
      });

      it('provides an empty value if there is nothing between the quotes', () => {
         valueParseSpy.mockImplementation((_1: any, _2: any, callback: LiteralValueCallback) =>
            callback([]),
         );
         const container = {};
         mockSource = new MockSTokenSource([MockSTokenSource.PEEK('"'), '"', '"']);

         literal.parse(
            mockSource,
            {
               pToken: container,
            },
            litCallback,
         );
         mockSource.respondInAsyncTime();

         const expectedSToken = makeSTokenMaker();
         expect(container).toEqual({
            openQuote: expectedSToken('"'),
            value: [],
            closeQuote: expectedSToken('"'),
         });
      });
   });
});
