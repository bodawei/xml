/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { ConformanceVersion } from '@tiramisu-xml/basic';
import { makeSTokenMaker, MockSTokenSource } from 'pToken-test';
import { beforeEach, describe, expect, it, vi, type Mock } from 'vitest';

import declaration, { DeclarationPToken } from '../baseDeclaration';

describe('baseDeclaration (unit)', () => {
   let declarationPToken: DeclarationPToken;
   let confVer: ConformanceVersion;

   beforeEach(() => {
      confVer = new ConformanceVersion();
      const makeSToken = makeSTokenMaker();
      declarationPToken = {
         type: declaration.PTYPE,
         open: makeSToken('<!'),
         postOpenSpace: makeSToken(' '),
         declType: makeSToken('DOCTYPE'),
         postDeclTypeSpace: makeSToken(' '),
      } as any;
   });

   describe('parse()', () => {
      let mockSource: MockSTokenSource;
      let callback: Mock;

      beforeEach(() => {
         callback = vi.fn();
      });

      it('does an ordinary full parsing', () => {
         mockSource = new MockSTokenSource(
            [
               [' ', 'space'],
               ['DOCTYPE', 'word', ['>']],
               [' ', 'space'],
            ],
            2,
            0,
            2,
         );

         declaration.parse(mockSource, declarationPToken.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toContainPTokenProps(declarationPToken);
      });

      it('copes with EOF', () => {
         mockSource = new MockSTokenSource([undefined, undefined, undefined]);
         declarationPToken.postOpenSpace = undefined;
         declarationPToken.declType = undefined;
         declarationPToken.postDeclTypeSpace = undefined;

         declaration.parse(mockSource, declarationPToken.open, callback);
         mockSource.respondInAsyncTime();

         expect(callback).toContainPTokenProps(declarationPToken);
      });
   });
});
