// بيتولّد من batal-site/js/data.js
export const num = n => n.toLocaleString('en-US');
export const norm = t => t.toLowerCase().replace(/[\u064b-\u0652\u0640]/g, '').replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/[-_\s]+/g, ' ').trim();
export const monthly = (price, down, months, yearly) => { const left = price - down; return { left, month: Math.ceil(left * (1 + yearly * months / 12) / months), total: down + Math.ceil(left * (1 + yearly * months / 12) / months) * months }; };
