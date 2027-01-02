export type BankPayrollErrorCode =
  | 'BANK_PAYROLL_INVALID_AMOUNT'
  | 'BANK_PAYROLL_INVALID_DATE_FORMAT'
  | 'BANK_PAYROLL_EMPTY_TRANSACTIONS'
  | 'BANK_PAYROLL_INVALID_ACCOUNT'
  | 'BANK_PAYROLL_INVALID_ACCOUNT_TYPE'
  | 'BANK_PAYROLL_INVALID_CURRENCY'
	| 'BANK_PAYROLL_FUNCTION_INVALID'
	| 'BANK_PAYROLL_INVALID_IDENTIFICATION'
	| 'BANK_PAYROLL_INVALID_ACCOUNT_CODE'
	| 'BANK_PAYROLL_INVALID_PARAMETER'
export class BankPayrollError extends Error {
	readonly code: BankPayrollErrorCode
  public readonly field?: string;
  public readonly transactionIndex?: number;

	constructor(code: BankPayrollErrorCode, message: string, field?: string, transactionIndex?: number) {
		super(message)
		this.name = 'BankPayrollError'
		this.code = code
		this.field = field
		this.transactionIndex = transactionIndex
	}
}
