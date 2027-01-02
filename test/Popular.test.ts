import { expect } from 'chai'
import { describe, it } from 'mocha'
import { generatePayrollPopular } from '../src'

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

describe('generatePayrollPopular', () => {
  it('generates the Popular header and detail row', () => {
    const result = generatePayrollPopular(
      {
        Rnc: '131234567',
        Name: 'EMPRESA SRL',
        Sequence: '0000001',
        ServiceType: 'payroll',
        dateTransaction: '29/12/2027',
        Email: 'pagos@example.com',
      },
      [
        {
          bank: 'popular',
          account: '123456789012',
          accountType: 'ahorro',
          amount: 1250.50,
          identificationType: 'cedula',
          identification: '00100000001',
          nameRecipient: 'Juan Perez',
          NumReference: 'NOMINA01',
          description: 'Pago diciembre',
        },
      ],
    )

    let Header =  'H' + text('131234567', 15) +
    text('EMPRESA SRL', 35) +
    text('0000001', 7) +
    '01' + '20271229'

    let Deatail = 'N' + text('131234567', 15) +
    text('0000001', 7) +  '0000001'

    expect(result).to.contain(Header, "HEADER")
    //expect(result).to.contain(Deatail, "DETAIL");
    expect(result).to.contain(
      text('123456789012', 20) +
      '2' +
      '214' +
      '10101070' +
      '8' +
      '000000125050',
    )
  })

  it('rejects an empty transaction list', () => {
    expectBankError(
      () => generatePayrollPopular(
        {
          Rnc: '131234567',
          Name: 'EMPRESA SRL',
          Sequence: '0000001',
        },
        [],
      ),
      {
        code: 'BANK_PAYROLL_EMPTY_TRANSACTIONS',
        field: 'transactions',
      },
    )
  })

  it('rejects invalid account and amount values', () => {
    expectBankError(
      () => generatePayrollPopular(
        {
          Rnc: '131234567',
          Name: 'EMPRESA SRL',
          Sequence: '0000001',
        },
        [
          {
            bank: 'popular',
            account: ' ',
            amount: 100,
          },
        ],
      ),
      {
        code: 'BANK_PAYROLL_INVALID_ACCOUNT',
        field: 'account',
        transactionIndex: 0,
      },
    )

    expectBankError(
      () => generatePayrollPopular(
        {
          Rnc: '131234567',
          Name: 'EMPRESA SRL',
          Sequence: '0000001',
        },
        [
          {
            bank: 'popular',
            account: '123456789012',
            amount: 0,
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
})
