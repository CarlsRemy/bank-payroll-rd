import { ACH_BANKS, AchBankId } from '@/constants/bank.constants'
import { BankPayrollError, BankPayrollErrorCode} from "@/errors/bankpayroll-error";
import { formatDate, formatText, formatNumber, formatAmountToCents, validateAndFormatTransactionDate , getCurrentDate, getCurrentTime} from "./bank";

export type PopularPaymentType = 'payroll' | 'supplier' | 'automaticPayments' | 'loanPayments' | 'cardPayment' | 'bankTransfer';
export type PopularCurrencyCode = 'DOP' | 'USD' | 'EUR'; 
export type PopularAccountType = 'corriente' | 'ahorro' | 'tarjeta credito' | 'tarjeta debito' | 'prestamo' | 'cheque' | 'cuenta contable'; 
export type IdentificationType = 'rnc' | 'cedula' | 'pasaporte' | 'otros';
export type OperationCode = 'cr. corriente' | 'bd. corriente' | 'cr. ahorro' | 'bd. ahorro' | 'cr. prestamo' | 'Prenotifi corr' | 
'Prenotifi aho' | 'cr. cuenta contable' | 'bd. cuenta contable' | 'tarjeta debito' | 'tarjeta credito' | 'cheque';

export interface BankCheckDigitEntry {
  name: string;
  checkDigit: string;
}

export const BANK_CHECK_DIGITS = {
  popular: { name: 'Banco Popular', checkDigit: '8' },
  banreservas: { name: 'Banco de Reservas', checkDigit: '6' },
  progreso: { name: 'Banco del Progreso', checkDigit: '5' },
  bhd: { name: 'Banco BHD León', checkDigit: '8' },
  ademi: { name: 'Banco de Desarrollo ADEMI', checkDigit: '6' },
  santaCruz: { name: 'Banco Santa Cruz', checkDigit: '4' },
  citibank: { name: 'Citibank', checkDigit: '1' },
  scotiabank: { name: 'Scotiabank', checkDigit: '0' },
  apap: { name: 'Asociación Popular', checkDigit: '9' },
  lopezDeHaro: { name: 'Lopez de Haro', checkDigit: '9' },
  bancamerica: { name: 'Bancamerica', checkDigit: '4' },
  bdi: { name: 'BDI', checkDigit: '8' },
  promerica: { name: 'Promerica', checkDigit: '2' },
  caribe: { name: 'Banco Caribe', checkDigit: '1' },
  vimenca: { name: 'Banco Vimenca', checkDigit: '2' },
  acap: { name: 'Asociación Cibao', checkDigit: '7' },
  banesco: { name: 'Banesco Banco Múltiple', checkDigit: '0' },
  laNacional: { name: 'Asoc. La Nacional', checkDigit: '2' },
  lafise: { name: 'Banco Múltiple Lafise', checkDigit: '3' },
  bellbank: { name: 'Banco Bellbank', checkDigit: '5' },
  empire: { name: 'Banco Empire', checkDigit: '3' },
  atlantico: { name: 'Banco Atlántico', checkDigit: '5' },
  federal: { name: 'Banco de Ahorro y Crédito Federal', checkDigit: '5' },
} as const satisfies Record<string, BankCheckDigitEntry>;

export type BankCheckDigitKey = keyof typeof BANK_CHECK_DIGITS;

export type CheckDigitValue = (typeof BANK_CHECK_DIGITS)[BankCheckDigitKey]['checkDigit'];
const CURRENCY_CODE_MAP: Record<PopularCurrencyCode, '214' | '840' | '978'> = {
  DOP: '214',
  USD: '840',
  EUR: '978'
};

const INDENTIFICATION_TYPE_MAP: Record<IdentificationType, 'RN' | 'CE' | 'PS' | 'OT' | "  "> = {
	rnc: 'RN',
	cedula: 'CE',
	pasaporte: 'PS',
	otros: 'OT'
};

const PAYMENT_TYPE_MAP: Record<PopularPaymentType, '01' | '02' | '03' | '04' | '05' | '06'> = {
  payroll: '01',
  supplier: '02',
	automaticPayments: '03',
	loanPayments: '04',
	cardPayment: '05',
	bankTransfer: '06'
};

const ACCOUNT_TYPE_MAP: Record<PopularAccountType, '1' | '2' | '3' | '4' | '5' | '6' | '7'> = {
	corriente: '1',
	ahorro: '2',
	'tarjeta credito': '3',
	'tarjeta debito': '7',
	prestamo: '4',
	cheque: '5',
	'cuenta contable': '6'
};

const OPERATION_CODE_MAP: Record<OperationCode, '22' | '27' | '32' | '37' | '52' | '28' | '38' | '42' | '47' | '57' | '17' | '12'> = {
	'cr. corriente': '22',
	'bd. corriente': '27',
	'cr. ahorro': '32',
	'bd. ahorro': '37',
	'cr. prestamo': '52',
	'Prenotifi corr': '28',
	'Prenotifi aho': '38',
	'cr. cuenta contable': '42',
	'bd. cuenta contable': '47',
	'tarjeta debito': '57',
	'tarjeta credito': '17',
	'cheque': '12',
};

export interface PopularBatchHeader{
	Rnc: string;
	Name: string;
	Sequence?: string;
	ServiceType?: PopularPaymentType;
	dateTransaction?: string;
	Email?: string;
	AffiliationNumber?: string;
}

export interface PopularBaseTransaction {
	nameRecipient?: string;
	account: string;
	accountType?: PopularAccountType;
	amount: number;
	identification?: string;
	identificationType?: IdentificationType;
	description?: string;
	emailRecipient?: string;
	phoneRecipient?: string;
	NumReference?: string;
	operationType?: OperationCode;
	currency?: PopularCurrencyCode;
}
export type PopularTransaction = PopularBaseTransaction &
  (
    | { bank: AchBankId;}
  );


function getDestinationCheckDigit(bank: AchBankId): CheckDigitValue | string {
  if (bank in BANK_CHECK_DIGITS) {
    return BANK_CHECK_DIGITS[bank as BankCheckDigitKey].checkDigit;
  }

  const bankCode = ACH_BANKS[bank]?.code;
  return bankCode && bankCode.length > 0 ? bankCode.slice(-1) : ' ';
}


export function generatePayrollPopular(batchHeader: PopularBatchHeader, transactions: PopularTransaction[] ): string {
	let DateNow_ = formatDate(new Date(), 'YYYYMMDD');

	let Rnc = batchHeader.Rnc ||"";
	let companyName = batchHeader.Name || '';
	let Sequence = batchHeader.Sequence || '';
	let ServiceType = PAYMENT_TYPE_MAP[batchHeader.ServiceType ?? "payroll"] || '01';
	let Count =0;
	let Amount = 0;
	let CountDB = 0;
	let AmountDB = 0;
	let CountCR = 0;
	let AmountCR = 0;
	let AffiliationNumber = batchHeader.AffiliationNumber || '';
	let DateNow = getCurrentDate("YYYYMMDD");
	let TimeNow = getCurrentTime();
	let Email = batchHeader.Email || '';


	if (!Rnc || !companyName || !Sequence) {
		throw new BankPayrollError("BANK_PAYROLL_INVALID_PARAMETER", 	
		'generatePayrollPopular requiere que los campos Rnc, Name y Sequence estén presentes en el BatchHeader.');
	}

	if (batchHeader.dateTransaction) {
		DateNow_ = validateAndFormatTransactionDate(batchHeader.dateTransaction, "YYYYMMDD");
	}

	let dateTransaction = DateNow_

	if(ServiceType =="03" && AffiliationNumber.length ==0){
		throw new BankPayrollError("BANK_PAYROLL_INVALID_PARAMETER", 	
		'generatePayrollPopular requiere que los campos AffiliationNumber estén presentes en el BatchHeader.');
	}

	if(ServiceType != "03"){
		AffiliationNumber = formatText(AffiliationNumber, 15, "0");
	}
 
	if (!Array.isArray(transactions) || transactions.length === 0) {
		throw new BankPayrollError("BANK_PAYROLL_EMPTY_TRANSACTIONS", "El listado de transacciones no puede estar vacío.", "transactions");
	}

	Rnc = formatText(Rnc, 15);
	companyName = formatText(companyName, 35);
	Sequence = formatNumber(Sequence, 7);
	AffiliationNumber = formatText(AffiliationNumber, 15);
	Email = formatText(Email, 40, " ");
	let Estatus = " ";
	let Filler = " ".repeat(136);
	let Details = "";

	transactions.forEach((transaction, index) => {
		Count++;

		if (!transaction.account?.trim()) {
			throw new BankPayrollError("BANK_PAYROLL_INVALID_ACCOUNT", "La cuenta destino no puede estar vacía.", "account", index);
		}

		if (!Number.isFinite(transaction.amount) || transaction.amount <= 0) {
			throw new BankPayrollError("BANK_PAYROLL_INVALID_AMOUNT", "El monto de la transacción debe ser mayor a 0.", "amount", index);
		}
		
		let Bank = transaction.bank || "popular";
		let Acount = formatText(transaction.account, 20);
		let TypeAccount = ACCOUNT_TYPE_MAP[transaction.accountType || 'corriente'] || '1';
		let Currency = CURRENCY_CODE_MAP[transaction.currency || 'DOP'] || '214';
		let DestinationAmount = transaction.amount || 0;
		let DestinationAccountCode = ACH_BANKS[transaction.bank as AchBankId]?.code ?? "10101070"

		let AccountCode = formatText(DestinationAccountCode, 8, " ");
		let CheckDigit = getDestinationCheckDigit(Bank as AchBankId);

		let OperationCode = OPERATION_CODE_MAP[transaction.operationType || 'cr. ahorro'] || '32';
		let Amount_ = formatAmountToCents(DestinationAmount, 12);
		let Typeindentification = INDENTIFICATION_TYPE_MAP[transaction.identificationType || 'cedula'] || 'CE';
		let Identification = formatText(transaction.identification?.trim() ?? "", 15);
		let Name = formatText(transaction.nameRecipient?.trim() ?? "", 35);
		let NumRef = formatText(transaction.NumReference?.trim() ?? "", 12, " ");
		let Description = formatText(transaction.description?.trim() ?? "", 40);
		let DueDate = "   " // Placeholder for DueDate, not used in this version
		
		if(Identification.trim().length == 0){
			Typeindentification = "  "
		}

		/* Valores Nulo, Inutilizados en esta versión */
		let contact =" " 
		let EMail_Benef = formatText( transaction.emailRecipient || "", 40, " ");
		let Phone_Benef = formatText( transaction.phoneRecipient || "", 12, " ");
		let Filter = "00"
		let numAut = formatText( "", 15, " ");
		let ReturnCode = "   "
		let RazorCode  = "   "
		let RazorCode2 = "   "
		let ProcessCode = " "
		let Status = "  "
		let Filler2 = " ".repeat(52);

		if(EMail_Benef.trim().length > 0){
			contact = "1"
		}

		Details = Details + `N${Rnc}${Sequence}` + formatNumber(Count, 7)
		Details = Details + `${Acount}${TypeAccount}${Currency}${AccountCode}${CheckDigit}`
		Details = Details + `${Amount_}${Typeindentification}${Identification}${Name}${NumRef}${Description}${DueDate}`
		Details = Details + `${contact}${EMail_Benef}${Phone_Benef}${Filter}${numAut}${ReturnCode}${RazorCode}${RazorCode2}${ProcessCode}${Status}${Filler2}\r\n`;
		
		Amount += DestinationAmount;
	});

	if (ServiceType =="03"){
		CountDB = Count
		AmountDB = Amount
	}else{
		CountCR = Count
		AmountCR = Amount
	}

	let CountDB_ = formatAmountToCents(CountDB, 11);
	let AmountDB_ = formatAmountToCents(AmountDB, 13);
	let CountCR_ = formatAmountToCents(CountCR, 11);
	let AmountCR_ = formatAmountToCents(AmountCR, 13);

	let Headers = `H${Rnc}${companyName}${Sequence}${ServiceType}${dateTransaction}${CountDB_}${AmountDB_}${CountCR_}${AmountCR_}${AffiliationNumber}${DateNow}${TimeNow}${Email}${Estatus}${Filler} `;
	return `${Headers}\r\n${Details}`;
}
