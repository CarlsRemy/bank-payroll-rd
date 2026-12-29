export function formatAmountToCents(amount: number, maxLength: number = 12): string {
  if (!Number.isFinite(amount) || amount < 0) {
    throw new Error(`Monto inválido: ${amount}`);
  }

  // Multiplica por 100 y redondea evitando imprecisiones de punto flotante
  const cents = Math.round((amount + Number.EPSILON) * 100);
  return String(cents).padStart(maxLength, "0");
}

export function fortmatText(text:string, maxLength: number = 12) {

	if (text == null || text == undefined) {
		text = ""
	}

	let value = text.trim()
	return value.slice(0, maxLength).padEnd(maxLength, " ")
}

export function fotmatDate(date: Date) {

  const value = new Intl.DateTimeFormat('es-DO', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  }).format(date);

	return value;
}