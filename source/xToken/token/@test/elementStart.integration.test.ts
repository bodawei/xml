/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { STokenSource, toSToken } from '@tiramisu-xml/basic';
import {
   ELEMENT_START_PTOKEN,
   ElementEmptyPToken,
   ElementStartPToken,
   parseElementStart,
} from 'token';
import { describe, expect, it } from 'vitest';

import { ElementStartXToken } from '../elementStartXToken';
import { TextXToken } from '../textXToken';

describe('ElementStartXToken (integration)', () => {
   function parse(text: string): Promise<ElementStartPToken | ElementEmptyPToken | undefined> {
      const source = new STokenSource();
      source.addText(text);
      source.endText();

      return new Promise((resolve) => {
         parseElementStart(source, toSToken('<'), resolve);
      });
   }

   it('generates a full token with attributes', async () => {
      const pToken = await parse(' aName attr1="value1" attr2="value two">');

      let token: ElementStartXToken | undefined = undefined;
      if (pToken?.type === ELEMENT_START_PTOKEN) {
         token = new ElementStartXToken(pToken);
         delete token.attributes[0].value[0].pToken;
         delete token.attributes[1].value[0].pToken;
         delete token.pToken;
      }

      expect(token).toEqual(
         new ElementStartXToken('aName', [
            {
               name: 'attr1',
               value: [new TextXToken('value1')],
            },
            {
               name: 'attr2',
               value: [new TextXToken('value two')],
            },
         ]),
      );
   });
});
