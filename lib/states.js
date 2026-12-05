export const STATE_NAMES = {
  CO: 'Colorado', UT: 'Utah', WY: 'Wyoming', MT: 'Montana', ID: 'Idaho', CA: 'California',
  OR: 'Oregon', WA: 'Washington', NM: 'New Mexico', VT: 'Vermont', ME: 'Maine',
};

export function stateName(code) {
  return STATE_NAMES[code] ?? code ?? '';
}
