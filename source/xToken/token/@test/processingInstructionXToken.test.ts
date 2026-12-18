/* Copyright ® 2017-2026 by 柏大衛. All rights reserved. */

import { toSToken } from '@tiramisu-xml/basic';
import { ProcessingInstructionPToken } from 'pToken';
import { describe, expect, it } from 'vitest';

import {
   ProcessingInstructionXToken,
   PROCESSING_INSTRUCTION_XTOKEN,
} from '../processingInstructionXToken';

describe('ProcessingInstructionXToken() (unit)', () => {
   it('accepts a PToken as input', () => {
      const piPToken = new ProcessingInstructionPToken({
         close: toSToken('?>'),
         instruction: toSToken('blah'),
         open: toSToken('open'),
         openSpace: toSToken(' '),
         target: toSToken('TheTarget'),
      });

      const result = new ProcessingInstructionXToken(piPToken);

      expect(result).toEqual({
         instruction: 'blah',
         pToken: piPToken,
         target: 'TheTarget',
         type: PROCESSING_INSTRUCTION_XTOKEN,
      });
   });

   it('defaults target and instruction to empty strings if those are not in the PToken', () => {
      const piPToken = new ProcessingInstructionPToken({
         close: toSToken('?>'),
         open: toSToken('open'),
         openSpace: toSToken(' '),
      });

      const result = new ProcessingInstructionXToken(piPToken);

      expect(result).toEqual({
         instruction: '',
         pToken: piPToken,
         target: '',
         type: PROCESSING_INSTRUCTION_XTOKEN,
      });
   });

   it('produces an xToken with the provided raw values', () => {
      const piXToken = new ProcessingInstructionXToken('TheTarget2', 'blah2');

      expect(piXToken).toEqual({
         instruction: 'blah2',
         target: 'TheTarget2',
         type: PROCESSING_INSTRUCTION_XTOKEN,
      });
   });

   it('produces an xToken with a blank instruction if none provided as a direct parameter', () => {
      const piXToken = new ProcessingInstructionXToken('TheTarget2');

      expect(piXToken).toEqual({
         instruction: '',
         target: 'TheTarget2',
         type: PROCESSING_INSTRUCTION_XTOKEN,
      });
   });
});
