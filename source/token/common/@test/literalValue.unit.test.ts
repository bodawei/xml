/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { Range, EntityId } from '@tiramisu-xml/basic';
import { SToken } from '@tiramisu-xml/basic';
import { GeneralEntityReferencePToken, TextPToken } from 'pToken';
import { makeSTokenMaker, MockSTokenSource } from 'pToken-test';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import * as charRef from '../../../pToken/token/charRef';
import * as generalEntityReference from '../../../pToken/token/generalEntityReference';
import * as parameterEntityReference from '../../../pToken/token/parameterEntityReference';
import literalValue, { LiteralValuePToken } from '../literalValue';

describe('literalValue (unit)', () => {
   describe('parse()', () => {
      let mockSource: MockSTokenSource;
      let value: LiteralValuePToken;
      let callback: (result: LiteralValuePToken) => void;
      let expectedSToken: (value: string) => SToken;

      beforeEach(() => {
         expectedSToken = makeSTokenMaker();
         callback = (result: LiteralValuePToken) => (value = result);
      });

      it('does a basic parse', () => {
         mockSource = new MockSTokenSource(['blah', MockSTokenSource.PEEK('"')]);

         literalValue.parse(mockSource, ['"'], callback);
         mockSource.respondInAsyncTime();

         expect(value).toEqual([new TextPToken({ text: expectedSToken('blah') })]);
      });

      it('returns an empty array result if there is an EOF', () => {
         mockSource = new MockSTokenSource([undefined, undefined]);

         literalValue.parse(mockSource, ['"'], callback);
         mockSource.respondInAsyncTime();

         expect(value).toEqual([]);
      });

      it('returns a partial result if there is an EOF after first chunk of text', () => {
         mockSource = new MockSTokenSource(['some text', undefined]);

         literalValue.parse(mockSource, ['"'], callback);
         mockSource.respondInAsyncTime();

         expect(value).toEqual([new TextPToken({ text: expectedSToken('some text') })]);
      });

      it('returns an empty array result if there is no text before the close quote', () => {
         mockSource = new MockSTokenSource([undefined, MockSTokenSource.PEEK('"')]);

         literalValue.parse(mockSource, ['"'], callback);
         mockSource.respondInAsyncTime();

         expect(value).toEqual([]);
      });

      describe('entity references', () => {
         let generalParseSpy: Mock;
         let paramParseSpy: Mock;
         let charRefSpy: Mock;

         beforeEach(() => {
            generalParseSpy = vi
               .spyOn(generalEntityReference, 'parseGeneralEntityReference')
               .mockImplementation(() => undefined);
            paramParseSpy = vi
               .spyOn(parameterEntityReference, 'parseParameterEntityReference')
               .mockImplementation(() => undefined);
            charRefSpy = vi.spyOn(charRef, 'parseCharRef').mockImplementation(() => undefined);
         });

         it('calls out to parseParameterEntityReference() when encountering a % and asked to parse peRefs', () => {
            mockSource = new MockSTokenSource([undefined, MockSTokenSource.PEEK('%')]);

            literalValue.parse(mockSource, ['"', '%'], callback);
            mockSource.respondInAsyncTime();

            expect(paramParseSpy.mock.calls[0][0]).toEqual(mockSource);
            expect(typeof paramParseSpy.mock.calls[0][1]).toEqual('function');
         });

         it('calls out to parseGeneralEntityReference() when encountering a & and asked to parse geRefs', () => {
            mockSource = new MockSTokenSource([undefined, MockSTokenSource.PEEK('&'), '&']);

            literalValue.parse(mockSource, ['"', '&'], callback);
            mockSource.respondInAsyncTime();

            expect(generalParseSpy.mock.calls[0][0]).toEqual(mockSource);
            expect(generalParseSpy.mock.calls[0][1]).toEqual(
               new SToken('&', '&', new Range(new EntityId(), 0, 0, 0, 1, 0, 1)),
            );
            expect(typeof generalParseSpy.mock.calls[0][2]).toEqual('function');
         });

         it('calls out to charRef.parse() when encountering a &# and asked to parse charRefs', () => {
            mockSource = new MockSTokenSource([
               undefined,
               MockSTokenSource.PEEK('&'),
               ['&#', 'multi', ['&', '&#']],
            ]);

            literalValue.parse(mockSource, ['"', '&', '&#'], callback);
            mockSource.respondInAsyncTime();

            expect(charRefSpy.mock.calls[0][0]).toEqual(mockSource);
            expect(charRefSpy.mock.calls[0][1]).toEqual(
               new SToken('&#', '&#', new Range(new EntityId(), 0, 0, 0, 2, 0, 2)),
            );
            expect(typeof charRefSpy.mock.calls[0][2]).toEqual('function');
         });

         it('handles a combination of text, pe and ge refs', () => {
            generalParseSpy.mockImplementation(
               (_1: any, _2: any, callback: (entityRef: any) => void) => {
                  callback({});
               },
            );
            paramParseSpy.mockImplementation((_1: any, callback: (entityRef: any) => void) => {
               callback({});
            });
            mockSource = new MockSTokenSource([
               'one',
               MockSTokenSource.PEEK('&'),
               '&',
               'two',
               MockSTokenSource.PEEK('%'),
               'three',
               MockSTokenSource.PEEK('%'),
               'four',
               MockSTokenSource.PEEK('"'),
            ]);

            literalValue.parse(mockSource, ['"', '&', '%'], callback);
            mockSource.respondInAsyncTime();

            const makeSToken = makeSTokenMaker();
            const makeSToken2 = makeSTokenMaker(undefined, 4, 0, 4);
            expect(value).toEqual([
               new TextPToken({ text: makeSToken('one') }),
               {} as GeneralEntityReferencePToken,
               new TextPToken({ text: makeSToken2('two') }),
               {} as GeneralEntityReferencePToken,
               new TextPToken({ text: makeSToken2('three') }),
               {} as GeneralEntityReferencePToken,
               new TextPToken({ text: makeSToken2('four') }),
            ]);
         });
      });
   });
});
