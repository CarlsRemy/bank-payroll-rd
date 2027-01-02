import { expect } from 'chai'
import { describe, it } from 'mocha'
import { generatePayrollBanesco } from '../src'

function expectBankError(action: () => unknown, expected: Record<string, unknown>): void {
  try {
    action()
  } catch (error) {
    expect(error).to.include(expected)
    return
  }
  throw new Error('Expected the action to throw')
}

function text(value: string, length: number): string {
  return value.slice(0, length).padEnd(length, ' ')
}

describe('generatePayrollBanesco', () => {
  it('generates the header and one Banesco detail row', () => {
    const result = generatePayrollBanesco(
      {
        description: 'NOMINA',
        type: 'payroll',
        account: '123456789012',
        dateTransaction: '29/12/2027',
      },
      [
        {
          bank: 'banesco',
          nameRecipient: 'Juan Perez',
          account: '000123456789',
          accountType: 'S',
          amount: 1000,
          identification: '00100000001',
          description: 'Pago diciembre',
          emailRecipient: 'juan@example.com',
          phoneRecipient: '8095550101',
        },
      ],
    )
    
    const header =
      'C' +
      text('NOMINA', 30) +
      'PN' +
      text('123456789012', 12) +
      text('29/12/2027', 10) +
      'DOP' +
      '000000100000' +
      '000000001'
    const detail =
      'DB' +
      text('JUAN PEREZ', 30) +
      text('000123456789', 20) +
      'S' +
      text('', 12) +
      '000000100000' +
      text('00100000001', 15) +
      text('Pago diciembre', 30) +
      text('juan@example.com', 50) +
      text('8095550101', 16)

    expect(result).to.deep.equal(`${header}\r\n${detail}\r\n`)
  })

  it('rejects an empty transaction list', () => {
    expectBankError(
      () => generatePayrollBanesco({
        type: 'payroll',
        account: '123456789012',
      }),
      {
      code: 'BANK_PAYROLL_EMPTY_TRANSACTIONS',
      field: 'transaction',
      },
    )
  })

  it('rejects invalid account types and amounts', () => {
    expectBankError(
      () => generatePayrollBanesco(
        { type: 'payroll', account: '123456789012' },
        [
          {
            bank: 'banesco',
            account: '000123',
            accountType: 'X' as 'S',
            amount: 100,
            identification: '001',
          },
        ],
      ),
      {
        code: 'BANK_PAYROLL_INVALID_ACCOUNT_TYPE',
        field: 'accountType',
        transactionIndex: 0,
      },
    )

    expectBankError(
      () => generatePayrollBanesco(
        { type: 'supplier', account: '123456789012' },
        [
          {
            bank: 'banesco',
            account: '000123',
            accountType: 'S',
            amount: 0,
            identification: '001',
          },
        ],
      ),
      {
        code: 'BANK_PAYROLL_INVALID_AMOUNT',
        field: 'amount',
        transactionIndex: 0,
      },
    )
  })

  it('generates ACH and instant bank codes', () => {
    const ach = generatePayrollBanesco(
      { type: 'payroll', account: '123456789012' },
      [
        {
          bank: 'popular',
          account: '100001',
          accountType: 'C',
          amount: 25.5,
          identification: '001',
          isInstant: false,
        },
      ],
    )
    expect(ach).to.contain(text('101010708', 12))

    const instant = generatePayrollBanesco(
      { type: 'payroll', account: '123456789012' },
      [
        {
          bank: 'popular',
          account: '100001',
          accountType: 'C',
          amount: 25.5,
          identification: '001',
          isInstant: true,
        },
      ],
    )
    expect(instant).to.contain(text('BPDODOSXXXX', 12))
  })
})
