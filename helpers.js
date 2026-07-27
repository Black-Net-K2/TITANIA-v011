export function scoreClass(n){ return n>=65?'g':n>=45?'w':'r'; }
export function scoreLabel(n){ return n>=80?'Excelente':n>=65?'Bueno':n>=45?'Moderado':n>=30?'Deficiente':'Crítico'; }
export function barColor(n)  { return n>=65?'var(--grn)':n>=45?'var(--amb)':'var(--red)'; }
export function posColor(n)  { return n>=65?'var(--grn)':n>=45?'var(--amb)':'var(--red)'; }