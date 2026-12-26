// .xlsx без библиотек: zip без сжатия.
const CRC = Array.from({ length: 256 }, (_, n) => {
  for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
  return n >>> 0;
});
const crc32 = (b) => {
  let c = 0xffffffff;
  for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const le = (n, size) => Array.from({ length: size }, (_, i) => (n >>> (8 * i)) & 255);

function zip(files) {
  const enc = new TextEncoder(), parts = [], dir = [];
  let offset = 0;
  for (const [name, text] of files) {
    const n = enc.encode(name), d = enc.encode(text);
    const meta = [...le(20, 2), ...le(0, 2), ...le(0, 2), ...le(0, 2), ...le(33, 2),
      ...le(crc32(d), 4), ...le(d.length, 4), ...le(d.length, 4), ...le(n.length, 2), ...le(0, 2)];
    const head = new Uint8Array([...le(0x04034b50, 4), ...meta]);
    parts.push(head, n, d);
    dir.push(new Uint8Array([...le(0x02014b50, 4), ...le(20, 2), ...meta, ...le(0, 2), ...le(0, 2),
      ...le(0, 2), ...le(0, 4), ...le(offset, 4)]), n);
    offset += head.length + n.length + d.length;
  }
  const size = dir.reduce((s, p) => s + p.length, 0);
  const end = new Uint8Array([...le(0x06054b50, 4), ...le(0, 4), ...le(files.length, 2),
    ...le(files.length, 2), ...le(size, 4), ...le(offset, 4), ...le(0, 2)]);
  return new Blob([...parts, ...dir, end], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = "http://schemas.openxmlformats.org";
const serial = (d) => d.getTime() / 86400000 + 25569; // даты создавай через Date.UTC

const cell = (v) =>
  v instanceof Date ? `<c s="1"><v>${serial(v)}</v></c>`
  : typeof v === "number" ? `<c><v>${v}</v></c>`
  : `<c t="inlineStr"><is><t>${esc(v)}</t></is></c>`;

/** sheets: [{ name, rows: [[...]] }]. Первая строка: заголовки. */
export function makeXlsx(sheets) {
  const type = "application/vnd.openxmlformats-officedocument.spreadsheetml";
  const rel = `${NS}/officeDocument/2006/relationships`;
  const rels = (list) => `${XML}<Relationships xmlns="${NS}/package/2006/relationships">${list
    .map(([t, target], i) => `<Relationship Id="rId${i + 1}" Type="${rel}/${t}" Target="${target}"/>`).join("")}</Relationships>`;
  return zip([
    ["[Content_Types].xml", `${XML}<Types xmlns="${NS}/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${type}.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${type}.styles+xml"/>${sheets
      .map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${type}.worksheet+xml"/>`).join("")}</Types>`],
    ["_rels/.rels", rels([["officeDocument", "xl/workbook.xml"]])],
    ["xl/workbook.xml", `${XML}<workbook xmlns="${NS}/spreadsheetml/2006/main" xmlns:r="${rel}"><sheets>${sheets
      .map((s, i) => `<sheet name="${esc(s.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets></workbook>`],
    ["xl/_rels/workbook.xml.rels", rels([...sheets.map((_, i) => ["worksheet", `worksheets/sheet${i + 1}.xml`]), ["styles", "styles.xml"]])],
    ["xl/styles.xml", `${XML}<styleSheet xmlns="${NS}/spreadsheetml/2006/main"><fonts count="1"><font/></fonts><fills count="1"><fill><patternFill patternType="none"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf/><xf numFmtId="14" applyNumberFormat="1"/></cellXfs></styleSheet>`],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, `${XML}<worksheet xmlns="${NS}/spreadsheetml/2006/main"><sheetData>${s.rows
      .map((r) => `<row>${r.map(cell).join("")}</row>`).join("")}</sheetData></worksheet>`]),
  ]);
}
