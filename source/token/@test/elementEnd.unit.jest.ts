/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { makeSTokenMaker, MockSTokenSource } from 'pToken-test';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import { ElementEndPToken, parseElementEnd } from '../elementEnd';

describe('elementEnd', () => {
   let elementEndPToken: ElementEndPToken;

   beforeEach(() => {
      const makeSToken = makeSTokenMaker();
      elementEndPToken = new ElementEndPToken({
         open: makeSToken('</'),
         openSpace: undefined,
         name: makeSToken('elemName'),
         nameSpace: makeSToken(' '),
         close: makeSToken('>'),
      });
   });

   describe('parseElementEnd()', () => {
      let callback: Mock;

      beforeEach(() => {
         callback = vi.fn();
      });

      it('returns a common parsing', () => {
         const mockSource = new MockSTokenSource(
            [
               [undefined, 'space'],
               ['elemName', 'word', ['>']],
               [' ', 'space'],
               ['>', 'match', '>'],
            ],
            2,
            0,
            2,
         );

         parseElementEnd(mockSource, elementEndPToken.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toContainPTokenProps(elementEndPToken);
      });

      it('no values if at the end of input', () => {
         const mockSource = new MockSTokenSource(
            [undefined, undefined, undefined, undefined],
            1,
            0,
            1,
         );
         (elementEndPToken as any).name = undefined;
         (elementEndPToken as any).nameSpace = undefined;
         (elementEndPToken as any).close = undefined;

         parseElementEnd(mockSource, elementEndPToken.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toContainPTokenProps(elementEndPToken);
      });
   });
});
