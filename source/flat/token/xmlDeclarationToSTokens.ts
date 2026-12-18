/* Copyright ® 2016-2021 by 柏大衛. All rights reserved. */

import { SToken } from '@tiramisu-xml/basic';
import { XmlDeclarationPToken } from 'pToken';

import { fieldedInstructionToSTokens } from '../common/fieldedInstructionToSTokens';

function xmlDeclarationToSTokens(pToken: XmlDeclarationPToken): Array<SToken> {
   return fieldedInstructionToSTokens(pToken);
}

export { xmlDeclarationToSTokens };
