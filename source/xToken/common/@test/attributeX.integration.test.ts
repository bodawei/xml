/* Copyright ® 2017-2021 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { TextPToken } from 'pToken';
import { AttributePToken } from 'token';

import { TextXToken } from '../../token/textXToken';
import { AttributeX } from '../attributeX';

describe('attributeX (integration)', () => {
   it('returns name value pairs', () => {
      const attributeP: AttributePToken = {
         closeQuote: toSToken('"'),
         equal: toSToken('='),
         name: toSToken('one'),
         openQuote: toSToken('"'),
         postEqualSpace: undefined,
         postNameSpace: undefined,
         trailingSpace: toSToken('  '),
         value: [new TextPToken({ text: toSToken('1') })],
      };

      const attrX = new AttributeX(attributeP);

      expect(attrX).toEqual({
         name: 'one',
         value: [new TextXToken(new TextPToken({ text: toSToken('1') }))],
      });
   });
});
