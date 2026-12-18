/* Copyright ® 2016-2020 by 柏大衛. All rights reserved. */

import { strOrBlank } from '@tiramisu-xml/basic';
import { ParameterEntityDeclarationPToken } from 'pToken';

import { ExntityValueX, makeEntityValueX, cloneEntityValueX } from '../common/entityValueX';
import { ExternalIdX } from '../common/externalIdX';

const PARAMETER_ENTITY_DECLARATION_XTOKEN = 'PARAMETER_ENTITY_DECLARATION_XTOKEN';

class ParameterEntityDeclarationXToken {
   public readonly type: typeof PARAMETER_ENTITY_DECLARATION_XTOKEN =
      PARAMETER_ENTITY_DECLARATION_XTOKEN;

   public readonly name: string;

   public readonly externalId: ExternalIdX | undefined;

   public readonly value: ExntityValueX;

   public pToken?: ParameterEntityDeclarationPToken;

   constructor(pToken: ParameterEntityDeclarationPToken);
   constructor(
      name: string,
      value?: ExntityValueX,
      externalId?: ExternalIdX,
      notationDataName?: string,
   );
   constructor(
      nameOrPToken: string | ParameterEntityDeclarationPToken,
      value: ExntityValueX = [],
      externalId?: ExternalIdX,
   ) {
      if (typeof nameOrPToken === 'string') {
         this.name = nameOrPToken;
         this.value = cloneEntityValueX(value);
         this.externalId = externalId;
      } else {
         this.name = strOrBlank(nameOrPToken.name);
         this.value = makeEntityValueX(nameOrPToken.value);
         this.externalId = nameOrPToken.externalId && new ExternalIdX(nameOrPToken.externalId);
         this.pToken = nameOrPToken;
      }
   }
}

export { PARAMETER_ENTITY_DECLARATION_XTOKEN, ParameterEntityDeclarationXToken };
