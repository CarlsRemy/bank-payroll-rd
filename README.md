# bank-payroll-rd

Libreria para generar archivos TXT de Etrada Pagos Electronicos (Nomina, Provedores, Pagos automaticos) para Bancos Dominicanos. Recibe los montos netos ya calculados. Puedes usar [payroll-rd](https://www.npmjs.com/package/payroll-rd) para el cálculo y pasar aquí los valores aprobados por tu sistema.

## Características

* **Sin dependencias de sistema de archivos:** Retorna el contenido listo en `string` para que puedas descargarlo en el navegador, enviarlo por HTTP o guardarlo en disco/S3.
* **Tipado estricto con TypeScript:** Autocompletado para bancos locales, tipos de cuenta, monedas (`DOP` / `USD`) y modalidades de transferencia (Interna, ACH y LBTR/SWIFT).
* **Validaciones integradas:** Verificación de formatos de cuenta, monedas soportadas por canal y cuadre de totales del lote.
* **Ecosistema RD:** Diseñada para integrarse de forma natural con [payroll-rd](https://www.npmjs.com/package/payroll-rd).
* **Formateo seguro de montos:** Convierte montos decimales a centavos con relleno de ceros (`padStart`) evitando errores de punto flotante (incluye el helper `formatAmountToCents`).


## Bancos soportados

| Banco | Estado | Versión | Canales soportados |
| :--- | :--- | :--- | :--- |
| **Banesco** | ✅ Disponible | `v1.0.0` | Interno (`B`), ACH (`A`), LBTR (`L`) |
| **Banco Popular** | 🚧 Próximamente | `v1.1.0` | En desarrollo (placeholder disponible) |
| **Banco BHD** | 📋 Planificado | `v1.2.0` | — |
| **Banreservas** | 📋 Planificado | `v1.3.0` | — |

## Instalación

```bash
npm install bank-payroll-rd
```

## Uso rápido (Banesco)

```ts
import { generatePayrollBanesco } from 'bank-payroll-rd';

const txtContent = generatePayrollBanesco({
 header: {
    companyAccount: '123456789012',
    currency: 'DOP',
    paymentDate: new Date('2026-12-30'),
    paymentType: 'payroll', // 'payroll' | 'suppliers'
    reference: 'NOMINA QUINCENA 2 DIC',
  },
  transactions: [
    {
      beneficiaryName: 'JUAN PEREZ',
      accountNumber: '9876543210',
      bankCode: 'banreservas', // Diccionario ACH_BANKS
      amountInCents: 2500000,  // RD\$ 25,000.00
      reference: 'PAGO NOMINA',
    },
    {
      beneficiaryName: 'MARIA RODRIGUEZ',
      accountNumber: '112233445566',
      bankCode: 'banesco',
      amountInCents: 3250050,  // RD\$ 32,500.50
      isInstant: true,         // Envío por LBTR si es interbancario
    },
  ],
});

console.log(txtContent);

```

### Guardar como archivo `.txt` en Node.js (opcional)

```ts
import { writeFileSync } from 'node:fs';

// Muchos portales bancarios en RD requieren codificación 'latin1' (ANSI) para tildes/eñes
writeFileSync('./lote-banesco.txt', txtContent, { encoding: 'latin1' });
```

## Licencia

MIT