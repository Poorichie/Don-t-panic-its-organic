/* Notifications. */
function notes() {
    const L = S.notes.filter(n => S.nf == 'All' || n.t == S.nf);
    return `
        <h1 style="font-weight:600;font-size:30px">
            Notifications</h1>
        <div class="tabs">
            ${['All', 'Social', 'Promos and news'].map(t => `<button class="${S.nf == t ? 'on' : ''}" onclick="S.nf='${t}';render()">${t}</button>`).join('')}</div>
    ` + (L.map(n => `
        <div class="nr">
            <button style="background:none;border:0;font-size:24px" onclick="S.notes=S.notes.filter(x=>x.id!=${n.id});store.set('notes',S.notes);render()" title="Delete">
                🗑</button>
            <b>${esc(n.a)}</b><span class="m">${esc(n.m)}</span><b>${n.time}</b>
        </div>
    `).join('') || `<p class="center" style="padding:40px">You’re all caught up 🌿</p>`) + (S.notes.length ? `<p><button class="link" onclick="S.notes=[];store.set('notes',S.notes);render()">Clear all</button></p>` : '');
}
