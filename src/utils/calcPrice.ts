export function calcPrice(
  monthPrice: number,
  yearPrice: number,
  isMonth: boolean,
  addPlus = false,
): string {
  const priceString = isMonth ? `$${monthPrice}/mon` : `$${yearPrice}/yr`;
  return addPlus ? `+${priceString}` : priceString;
}
