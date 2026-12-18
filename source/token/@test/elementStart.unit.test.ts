/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { makeSTokenMaker, MockSTokenSource } from 'pToken-test';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import attribute from '../common/attribute';
import { ElementEmptyPToken, ElementStartPToken, parseElementStart } from '../elementStart';

describe('elementStart (unit)', () => {
   let elementStartPToken: ElementStartPToken;
   let elementEmptyPToken: ElementEmptyPToken;
   let elementStartPTokenWithLeading: ElementStartPToken;

   beforeEach(() => {
      const makeSToken = makeSTokenMaker();
      elementStartPTokenWithLeading = new ElementStartPToken({
         open: makeSToken('<'),
         openSpace: makeSToken(' '),
         name: makeSToken('elemName'),
         nameSpace: makeSToken(' '),
         close: makeSToken('>'),
      });
      const makeSToken2 = makeSTokenMaker();
      elementStartPToken = new ElementStartPToken({
         open: makeSToken2('<'),
         openSpace: undefined,
         name: makeSToken2('elemName'),
         nameSpace: makeSToken2(' '),
         close: makeSToken2('>'),
      });

      elementEmptyPToken = new ElementEmptyPToken({
         open: toSToken('<'),
         openSpace: undefined,
         name: toSToken('elemName'),
         nameSpace: toSToken(' '),
         attributes: [],
         close: toSToken('>'),
      });
   });

   describe('parse()', () => {
      let callback: Mock;
      let attrParse: Mock;
      let attrArray: Array<any>;

      beforeEach(() => {
         callback = vi.fn();
         attrArray = [];
         attrParse = vi
            .spyOn(attribute, 'parse')
            .mockImplementation((_1: any, _2: any, deliverPToken: any) => {
               deliverPToken(attrArray);
            });
      });

      it('calls attribute.parse()', () => {
         const mockSource = new MockSTokenSource(
            [
               [undefined, 'space'],
               ['elemName', 'word', ['>', '/>']],
               [' ', 'space'],
               ['>', 'match', '>'],
            ],
            1,
            0,
            1,
         );

         parseElementStart(mockSource, elementStartPToken.open, callback);
         mockSource.respondInAsyncTime();

         const args = attrParse.mock.calls[0];
         expect(args[0]).toEqual(mockSource);
         expect(args[1]).toEqual({
            terminators: ['/', '>', '/>'],
            geRef: true,
         });
         expect(typeof args[2]).toEqual('function');
      });

      it('returns an empty element if appropriate', () => {
         const mockSource = new MockSTokenSource(
            [
               [undefined, 'space'],
               ['elemName', 'word', ['>', '/>']],
               [' ', 'space'],
               [undefined, 'match', '>'],
               ['/>', 'match', '/>'],
            ],
            1,
            0,
            1,
         );
         const makeSToken = makeSTokenMaker(undefined, 10, 0, 10);
         (elementEmptyPToken as any).close = makeSToken('/>');

         parseElementStart(mockSource, elementStartPToken.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toEqualRangeless(elementEmptyPToken);
      });

      it('returns simple values', () => {
         const mockSource = new MockSTokenSource([' ', 'elemName', ' ', '>'], 1, 0, 1);

         parseElementStart(mockSource, elementStartPTokenWithLeading.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toContainPTokenProps(elementStartPTokenWithLeading);
      });

      it('no values if at the end of input', () => {
         const mockSource = new MockSTokenSource(
            [undefined, undefined, undefined, undefined, undefined],
            1,
            0,
            1,
         );
         (elementStartPToken as any).openSpace = undefined;
         (elementStartPToken as any).name = undefined;
         (elementStartPToken as any).nameSpace = undefined;
         (elementStartPToken as any).close = undefined;
         parseElementStart(mockSource, elementStartPToken.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toContainPTokenProps(elementStartPToken);
      });
   });
});
