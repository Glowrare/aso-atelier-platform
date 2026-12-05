// Serialize cells only. Deliberately do not interpret values or check row widths.
export function csvRow(values) {
  return values.map((value) => {
    const cell = value == null ? '' : String(value);
    return cell === '' || /[",\r\n]|^\s|\s$/u.test(cell)
      ? `"${cell.replaceAll('"', '""')}"`
      : cell;
  }).join(',');
}

// Header and rows are already encoded strings; raw malformed rows stay intact.
export function csvDocument(header, rows = [], { lineEnding = '\n', bom = false } = {}) {
  return (bom ? '\uFEFF' : '') + [header, ...rows].join(lineEnding);
}
