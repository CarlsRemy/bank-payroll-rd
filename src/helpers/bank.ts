import { BankPayrollError} from "@/errors/bankpayroll-error";

export function formatAmountToCents(amount: number, maxLength: number = 12): string {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new BankPayrollError('BANK_PAYROLL_INVALID_AMOUNT', `Monto inválido: ${amount}`);
  }

  // Multiplica por 100 y redondea evitando imprecisiones de punto flotante
  const cents = Math.round((amount + Number.EPSILON) * 100);
  return String(cents).padStart(maxLength, "0");
}

export function formatText(text:string, maxLength: number = 12) {

	if (text == null || text == undefined) {
		text = ""
	}
	let value = text.trim().replace(/[,-]/g, "");
	return value.slice(0, maxLength).padEnd(maxLength, " ")
}

export function formatDate(date: Date) {

  const value = new Intl.DateTimeFormat('es-DO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  }).format(date);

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

export function validateAndFormatTransactionDate(dateStr: string): string {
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
  return `${dd}/${mm}/${year}`;
}
