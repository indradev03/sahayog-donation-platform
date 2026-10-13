/**
 * Convert Arabic numerals to Nepali numerals
 * @param num - The number to convert (string or number)
 * @param shouldConvert - Whether to convert to Nepali numerals (default: false)
 * @returns The converted number string
 */
export function convertToNepaliNumerals(num: string | number, shouldConvert: boolean = false): string {
  if (!shouldConvert) return String(num);

  const nepaliNumerals: { [key: string]: string } = {
    '0': '०',
    '1': '१',
    '2': '२',
    '3': '३',
    '4': '४',
    '5': '५',
    '6': '६',
    '7': '७',
    '8': '८',
    '9': '९',
  };

  return String(num).replace(/[0-9]/g, (digit) => nepaliNumerals[digit] || digit);
}