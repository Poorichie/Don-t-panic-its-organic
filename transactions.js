/* Transaction history page. */
function history() { return `<h1 style="font-weight:400;font-size:30px">All Transactions</h1>${pills(S.txf, ['ALL', 'BUYING', 'SELLING'], 'setTx')}<div class="box" style="padding:6px 14px">${txList(ptx())}</div>`; }
