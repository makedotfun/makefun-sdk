export function outcomeNameOf(label, entryName, text = (s) => s) {
    return entryName == null || entryName === '' || entryName === label ? text(label) : `${text(label)} (${text(entryName)})`;
}
export function winnerNameOf(r, text) {
    return outcomeNameOf(r.winner_label, r.winner_entry_name, text);
}
//# sourceMappingURL=market.js.map