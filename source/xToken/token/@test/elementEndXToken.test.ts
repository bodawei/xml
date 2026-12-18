/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ElementEndPToken } from 'token';
import { describe, expect, it } from 'vitest';

import { ELEMENT_END_XTOKEN, ElementEndXToken } from '../elementEndXToken';

describe('elementEnd', () => {
   let elementEndPToken: ElementEndPToken;

   beforeEach(() => {
      elementEndPToken = new ElementEndPToken({
         close: toSToken('>'),
         name: toSToken('elemName'),
         nameSpace: toSToken(' '),
         open: toSToken('</'),
         openSpace: undefined,
      });
   });

   it('constructs with just a string', () => {
      const token = new ElementEndXToken('MyElement');

      expect(token).toEqual({
         name: 'MyElement',
         type: ELEMENT_END_XTOKEN,
      });
   });

   it('returns a token with an empty string if no name was found', () => {
      const token = new ElementEndXToken(elementEndPToken);

      expect(token).toEqual({
         name: 'elemName',
         pToken: elementEndPToken,
         type: ELEMENT_END_XTOKEN,
      });
   });

   it('returns a token constructed with just a string name', () => {
      const token = new ElementEndXToken('foo');

      expect(token).toEqual({
         name: 'foo',
         type: ELEMENT_END_XTOKEN,
      });
   });
});
