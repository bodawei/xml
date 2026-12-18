/* Copyright ® 2016-2026 by 柏大衛. All rights reserved. */

import { strOrBlank } from '@tiramisu-xml/basic';
import { ProcessingInstructionPToken } from 'pToken';

const PROCESSING_INSTRUCTION_XTOKEN = 'PROCESSING_INSTRUCTION_XTOKEN';

class ProcessingInstructionXToken {
   public readonly type: typeof PROCESSING_INSTRUCTION_XTOKEN = PROCESSING_INSTRUCTION_XTOKEN;

   public readonly target: string;

   public readonly instruction: string;

   public pToken?: ProcessingInstructionPToken;

   constructor(pToken: ProcessingInstructionPToken);
   constructor(target: string, instruction?: string);
   constructor(targetOrPToken: string | ProcessingInstructionPToken, instruction?: string) {
      if (typeof targetOrPToken === 'string') {
         this.target = targetOrPToken;
         this.instruction = instruction ?? '';
      } else {
         this.target = strOrBlank(targetOrPToken.target);
         this.instruction = strOrBlank(targetOrPToken.instruction);
         this.pToken = targetOrPToken;
      }
   }
}

export { PROCESSING_INSTRUCTION_XTOKEN, ProcessingInstructionXToken };
