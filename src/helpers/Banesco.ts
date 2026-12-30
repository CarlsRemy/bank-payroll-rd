import { ACH_BANKS, SWIFT_BANKS, SwiftBankId, AchBankId } from '@/constants/bank.constants'
import { BankPayrollError} from "@/errors/bankpayroll-error";
import { formatAmountToCents, formatDate, formatText, sanitizeBankText, validateAndFormatTransactionDate} from "./bank";
export type IAccountType = 'S' | 'C' | 'L' | 'R';
export type ITransactionType = 'PN' | 'PP';

export type PaymentType = 'payroll' | 'supplier';

const PAYMENT_TYPE_MAP: Record<PaymentType, 'PN' | 'PP'> = {
  payroll: 'PN',
  supplier: 'PP',
};

export interface BatchHeader{
	description?: string;
	type: PaymentType;
	account: string;
	dateTransaction?: string;
}

export interface BaseTransaction {
	nameRecipient?: string;
	account: string;
	accountType: IAccountType;
	amount: number;
	identification: string;
	description?: string;
	emailRecipient?: string;
	phoneRecipient?: string;
}

export type Transaction = BaseTransaction &
  (
    | { bank: 'banesco'; isInstant?: never }
    | { bank: AchBankId; isInstant?: false }
    | { bank: SwiftBankId; isInstant: true }
  );

export function generatePayrollBanesco(header: BatchHeader, transaction: Transaction[]=[]): string {


  if (!Array.isArray(transaction) || transaction.length === 0){
	  throw new BankPayrollError('BANK_PAYROLL_EMPTY_TRANSACTIONS', "El listado de transacciones no puede estar vacío.", "transaction");
	}

	let DateNow = formatDate(new Date());

	if (header.dateTransaction) {
		DateNow = validateAndFormatTransactionDate(header.dateTransaction);
	}

	let Description = formatText(header.description || `NOMINA`, 30);
	let Type = PAYMENT_TYPE_MAP[header.type ?? 'payroll'];
	let Account = formatText(header.account, 12);
	let DateTransaction = formatText(DateNow, 10);
	let Currency ="DOP"; 
	let Amount = 0;
	let Count  = 0;

	let Details = "";

	transaction.forEach((A, i) => {

		let DestinationBank = "B"; // Banesco
	  let Name = sanitizeBankText(A.nameRecipient?.trim() ?? "");
	  let DestinationAccount = A.account.trim() ?? "";
	  let DestinationAccountType = A.accountType?.trim() ?? "";
	  let DestinationAccountCode = "";
	  let DestinationAmount = A.amount ?? 0;
	  let Identification = sanitizeBankText(A.identification?.trim() ?? "");
	  let TransactionDescription = A.description?.trim() ?? "";
	  let EmailRecipient = A.emailRecipient?.trim() ?? "";
	  let PhoneRecipient = A.phoneRecipient?.trim() ?? "";
	

		if(DestinationAccount == ""){
			throw new BankPayrollError('BANK_PAYROLL_INVALID_ACCOUNT', "La Cuenta de Banco no puede ser null", "account", i);
		}
		
		if(!['S', 'C', 'L', 'R'].includes(DestinationAccountType)){
			throw new BankPayrollError('BANK_PAYROLL_INVALID_ACCOUNT_TYPE', "El Tipo de cuenta solo Acepta: S = Ahorros; C = Corriente; L = Préstamo; R = Tarjeta de crédito", "accountType", i);
		}

		if(!Number.isFinite(DestinationAmount) || DestinationAmount <= 0){
	    throw new BankPayrollError('BANK_PAYROLL_INVALID_AMOUNT', "El Monto de la Transacion debe ser Moyor a 0.", "amount", i);
		}
		
    if(A.bank !="banesco"){
      if (A.isInstant == true) {
				DestinationBank = "L" // Pagos al instante (LBTR).
				DestinationAccountCode = SWIFT_BANKS[A.bank as SwiftBankId]?.code ?? ""
			} else {
				DestinationBank = "A" // ACH
        DestinationAccountCode = ACH_BANKS[A.bank as AchBankId]?.code ?? ""
			}
		}

		if(DestinationBank !="B"){

			if(DestinationAccountCode == ""){
				throw new BankPayrollError('BANK_PAYROLL_INVALID_ACCOUNT_CODE', "El Codigo del Banco destino no puede ser null", "bank", i);
			}

      if(Identification == ""){
				throw new BankPayrollError('BANK_PAYROLL_INVALID_IDENTIFICATION', "El No. de Identificacion debe ser Proporcionado.", "identification", i);
			}
		}

		DestinationAccountCode = formatText(DestinationAccountCode,12)
		Name = formatText(Name, 30)
		let DestinationAmount_ = formatAmountToCents(DestinationAmount, 12)
		DestinationAccount = formatText(DestinationAccount, 20)
		Identification = formatText(Identification, 15)
		TransactionDescription = formatText(TransactionDescription, 30)
		EmailRecipient = formatText(EmailRecipient, 50)
		PhoneRecipient = formatText(PhoneRecipient, 16)

		Details += `D${DestinationBank}${Name}${DestinationAccount}${DestinationAccountType}${DestinationAccountCode}`;
	  Details += `${DestinationAmount_}${Identification}${TransactionDescription}${EmailRecipient}${PhoneRecipient}\r\n`;
		Amount += DestinationAmount;
		Count++;

	});

	let Amount_ = formatAmountToCents(Amount, 12)
	let Count_  = String(Count).padStart(9, "0")

	let Headers = `C${Description}${Type}${Account}${DateTransaction}${Currency}${Amount_}${Count_}`;
	return `${Headers}\r\n${Details}`;
}