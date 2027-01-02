import { BankPayrollError} from "@/errors/bankpayroll-error";
export type DateFormat = 'dd/mm/yyyy' | 'YYYYMMDD';

export function formatAmountToCents(amount: number, maxLength: number = 12): string {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new BankPayrollError('BANK_PAYROLL_INVALID_AMOUNT', `Monto inválido: ${amount}`);
  }

  // Multiplica por 100 y redondea evitando imprecisiones de punto flotante
  const cents = Math.round((amount + Number.EPSILON) * 100);
  return String(cents).padStart(maxLength, "0");
}

export function formatNumber(Amount: number | string, maxLength: number = 12): string {
  if (typeof Amount === 'number') {
    Amount = String(Amount);
  }
  return Amount.padStart(maxLength, "0");
}

export function formatText(text:string, maxLength: number = 12, padChar: string = " "): string {

	if (text == null || text == undefined) {
		text = ""
	}
	let value = text.trim().replace(/[,-]/g, "");
	return value.slice(0, maxLength).padEnd(maxLength, padChar)
}

export function formatDate(date: Date, format: DateFormat = 'dd/mm/yyyy'): string {

  const value = new Intl.DateTimeFormat('es-DO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  }).format(date);

  if (format === 'YYYYMMDD') {
    const parts = new Intl.DateTimeFormat('es-DO', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).formatToParts(date);

    const day = parts.find((p) => p.type === 'day')?.value ?? '';
    const month = parts.find((p) => p.type === 'month')?.value ?? '';
    const year = parts.find((p) => p.type === 'year')?.value ?? '';

    return `${year}${month}${day}`;
  }

	return value;
}


export function sanitizeBankText(text: string, toUpperCase = true): string {
  if (!text) return '';

  const cleaned = text
    .normalize('NFD') // Separa letras de sus tildes (ej. "ñ" -> "n" + "~")
    .replace(/[\u0300-\u036f]/g, '') // Elimina las marcas diacríticas (tildes, diéresis, virgulilla de la ñ)
    .replace(/[^a-zA-Z0-9 ]/g, ' ') // Reemplaza &, %, #, -, comas, etc. por espacio para no pegar palabras
    .replace(/\s+/g, ' ') // Convierte múltiples espacios en uno solo
    .trim();

  return toUpperCase ? cleaned.toUpperCase() : cleaned;
}

export function validateAndFormatTransactionDate(dateStr: string, format: DateFormat = 'dd/mm/yyyy'): string {
  const trimmed = dateStr?.trim();
  if (!trimmed) {
    throw new BankPayrollError('BANK_PAYROLL_INVALID_DATE_FORMAT', 'La fecha de transacción es obligatoria.', "dateTransaction");
  }

  let day: number;
  let month: number;
  let year: number;

  // Soporta 'DD/MM/YYYY' y 'YYYY-MM-DD'
  const dmyMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(trimmed);
  const ymdMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);

  if (dmyMatch) {
    day = Number(dmyMatch[1]);
    month = Number(dmyMatch[2]);
    year = Number(dmyMatch[3]);
  } else if (ymdMatch) {
    year = Number(ymdMatch[1]);
    month = Number(ymdMatch[2]);
    day = Number(ymdMatch[3]);
  } else {
    throw new BankPayrollError('BANK_PAYROLL_INVALID_DATE_FORMAT', `Formato de fecha inválido: "${dateStr}". Usa DD/MM/YYYY o YYYY-MM-DD.`, "dateTransaction");
  }
          
  const parsedDate = new Date(Date.UTC(year, month - 1, day));
  const isRealCalendarDate =
    parsedDate.getUTCFullYear() === year &&
    parsedDate.getUTCMonth() === month - 1 &&
    parsedDate.getUTCDate() === day;

  if (!isRealCalendarDate) {
    throw new BankPayrollError('BANK_PAYROLL_INVALID_DATE_FORMAT', `La fecha "${dateStr}" no es una fecha válida en el calendario.`, "dateTransaction");
  }

  const rdTodayParts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Santo_Domingo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());

  const todayYear = Number(rdTodayParts.find((p) => p.type === 'year')!.value);
  const todayMonth = Number(rdTodayParts.find((p) => p.type === 'month')!.value);
  const todayDay = Number(rdTodayParts.find((p) => p.type === 'day')!.value);

  const todayUTC = Date.UTC(todayYear, todayMonth - 1, todayDay);

  if (parsedDate.getTime() < todayUTC) {
    throw new BankPayrollError('BANK_PAYROLL_INVALID_DATE_FORMAT', `La fecha de transacción (${trimmed}) no puede ser menor a hoy.`, "dateTransaction");
  }

  const dd = String(day).padStart(2, '0');
  const mm = String(month).padStart(2, '0');

  if(format === 'dd/mm/yyyy'){
    return `${dd}/${mm}/${year}`;
  }

  return `${year}${mm}${dd}`;
}

export function getCurrentTime(withColon = false) {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');

  return withColon ? `${hours}:${minutes}` : `${hours}${minutes}`;
}

export function getCurrentDate(format: DateFormat = 'dd/mm/yyyy'): string {
  const now = new Date();
  const day = String(now.getDate()).padStart(2, '0');
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const year = String(now.getFullYear());

  if (format === 'dd/mm/yyyy') {
    return `${day}/${month}/${year}`;
  } else if (format === 'YYYYMMDD') {
    return `${year}${month}${day}`;
  } else {
    throw new BankPayrollError('BANK_PAYROLL_INVALID_DATE_FORMAT', `Formato de fecha inválido: "${format}". Usa 'dd/mm/yyyy' o 'YYYYMMDD'.`);
  }
}