/**
 * Información sobre un banco (Transacción Nacional ACH)
 */
export interface BankInfo {
  name: string;
  code: string;
}
/**
 * Información sobre el código SWIFT de un banco ( Pago al Instante LBTR )
 */
export interface BankSwiftInfo {
  name: string;
  code: string; // Código BIC / SWIFT (8 u 11 caracteres)
}

export const ACH_BANKS = {
  banesco: { name: 'Banesco', code: '111023280' },
  popular: { name: 'Banco Popular', code: '101010708' },
  bhd: { name: 'Banco BHD', code: '101012308' },
  banreservas: { name: 'Banreservas', code: '101010106' },
  santaCruz: { name: 'Banco Santa Cruz', code: '101013404' },
  citibank: { name: 'Citibank', code: '101010601' },
  scotiabank: { name: 'Scotiabank', code: '101010300' },
  apap: { name: 'APAP', code: '479409009' },
  bdi: { name: 'Banco BDI', code: '101013608' },
  lopezDeHaro: { name: 'Banco López de Haro', code: '101013909' },
  promerica: { name: 'Banco Promerica', code: '444059002' },
  vimenca: { name: 'Banco Vimenca', code: '101013802' },
  caribe: { name: 'Banco Caribe', code: '101013501' },
  cibao: { name: 'Asociación Cibao', code: '489912007' },
  ademi: { name: 'Banco Ademi', code: '101013006' },
  laNacional: { name: 'Asociación La Nacional', code: '102310342' },
  atlantico: { name: 'Banco Atlántico', code: '111010125' },
  activo: { name: 'Banco Activo', code: '253113210' },
  empire: { name: 'Banco Empire', code: '101727143' },
  union: { name: 'Banco Unión', code: '302324235' },
  lafise: { name: 'Banco LAFISE', code: '111212143' },
  banfondesa: { name: 'Banfondesa', code: '434911008' },
	asoduarte: { name: 'Asociación Duarte', code: '423986002' },
	qik: { name: 'Qik Banco Digital', code: '132498412' },
	agricola: { name: 'Banco Agricola de la RD', code: '401007660' },
	motorCredito: { name: 'Motor Crédito', code: '214221219' },
} as const satisfies Record<string, BankInfo>;

export const SWIFT_BANKS = {
  // Bancos Múltiples y Comerciales
  banreservas: { name: 'Banreservas', code: 'BRRDDOSDXXXX' },
  popular: { name: 'Banco Popular', code: 'BPDODOSXXXX' },
  bhd: { name: 'Banco BHD', code: 'BCBHDOSDXXXX' },
  scotiabank: { name: 'Scotiabank', code: 'NOSCDOSDXXXX' },
  santaCruz: { name: 'Banco Santa Cruz', code: 'SCRZDOSDXXXX' },
  promerica: { name: 'Banco Promerica', code: 'PRHRDOSDXXXX' },
  bdi: { name: 'Banco BDI', code: 'BBDIDOSDXXXX' },
  lopezDeHaro: { name: 'Banco López de Haro', code: 'BLDHDOSDXXXX' },
  activo: { name: 'Banco Activo', code: 'PVDLDOSDXXXX' },
  ademi: { name: 'Banco Ademi', code: 'AHCMDOSDXXXX' },
  bellbank: { name: 'Bellbank', code: 'BELNDOSDXXXX' },
  caribe: { name: 'Banco Caribe', code: 'STGODOSDXXXX' },
  lafise: { name: 'Banco LAFISE', code: 'BCCEDOSDXXXX' },
  vimenca: { name: 'Banco Vimenca', code: 'VIMEDOSDXXXX' },
  citibank: { name: 'Citibank', code: 'CITIDOSDXXXX' },
	qik: { name: 'Qik Banco Digital', code: 'QDDMDOSDXXXX' },
	leasingConfisa: { name: 'LEASING CONFISA, BANCO DE AHORROS Y CREDITO ', code: 'CCLCDOSMXXXX' },

  // Asociaciones de Ahorros y Préstamos
  apap: { name: 'APAP', code: 'APOPDOSXXXX' },
  cibao: { name: 'Asociación Cibao', code: 'ACIBDOSXXXX' },
  laNacional: { name: 'Asociación La Nacional', code: 'ANAYDOSDXXXX' },
  asobonao: { name: 'Asociación Bonao', code: 'ABHRDOS2XXXX' },
  asoduarte: { name: 'Asociación Duarte', code: 'ADUADOS1XXXX' },
  laVegaReal: { name: 'Asociación La Vega Real', code: 'ALVRDOS2XXXX' },
  asomaguana: { name: 'Asociación Maguana', code: 'AMAPDOS1XXXX' },
  asomocana: { name: 'Asociación Mocana', code: 'AMARDOS2XXXX' },
  peravia: { name: 'Asociación Peravia', code: 'APARDOS1XXXX' },
  asoromana: { name: 'Asociación Romana', code: 'ARAODOS1XXXX' },

  // Bancos de Ahorro y Crédito, Estatales y Corporaciones
  agricola: { name: 'Banco Agrícola', code: 'BAGRDOS1XXXX' },
  bandex: { name: 'BANDEX', code: 'BNVPDOS1XXXX' },
  bancoCentral: { name: 'Banco Central (BCRD)', code: 'BCRDDOSPXXXX' },
  atlantico: { name: 'Banco Atlántico', code: 'BAACDOSDXXXX' },
  bacc: { name: 'Banco BACC', code: 'AHRCDOS1XXXX' },
  fihogar: { name: 'Banco Fihogar', code: 'AHCG0DOS3XXX' },
  atlas: { name: 'Banco Atlas', code: 'AHCADOS1XXXX' },
  bancotui: { name: 'Bancotui', code: 'ACAPDOS1XXXX' },
  cofaci: { name: 'Banco Cofaci', code: 'AHCCDOS1XXXX' },
  confisa: { name: 'Banco Confisa', code: 'AHCODOS1XXXX' },
  empire: { name: 'Banco Empire', code: 'AHREDOS1XXXX' },
  banfondesa: { name: 'Banfondesa', code: 'ACFEDOS1XXXX' },
  gruficorp: { name: 'Banco Gruficorp', code: 'BACGDOS1XXXX' },
  jmmb: { name: 'JMMB Bank', code: 'AHRIDOS1XXXX' },
  union: { name: 'Banco Unión', code: 'UNONDOSDXXXX' },
  bonanza: { name: 'Banco Bonanza', code: 'BADODOS1XXXX' },
  motorCredito: { name: 'Motor Crédito', code: 'MCARDOSDXXXX' },
  adopem: { name: 'Banco Adopem', code: 'AHCDDOS2XXXX' },
  nordestana: { name: 'Corporación Nordestana', code: 'CCNPDOS1XXXX' },
  optima: { name: 'Óptima Corporación de Crédito', code: 'OPCCDOS1XXXX' },
  reido: { name: 'Corporación de Crédito Reido', code: 'COEDDOS1XXXX' },
	oficorp: { name: 'CORPORACION DE CREDITO OFICORP, S.A', code: 'CODODOS1XXXX' },
	monumental: { name: 'Corporación de Crédito Monumental', code: 'CRDLDOS1XXXX' },

} as const satisfies Record<string, BankInfo>;

export type AchBankId = keyof typeof ACH_BANKS;
export type SwiftBankId = keyof typeof SWIFT_BANKS;