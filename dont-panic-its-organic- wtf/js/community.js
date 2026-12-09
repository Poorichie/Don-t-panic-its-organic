/* Community feed, posts, likes, and comments. */
function feed() {
    return `
        <div class="center" style="color:var(--tan2);font-size:22px;cursor:pointer" onclick="scrollTo({top:0,behavior:'smooth'})">
            ⌃⌃<br>Go back to top</div>
        <div class="post" style="background:#faf5ea">
            <textarea id="np" class="in" style="height:70px;padding:10px" placeholder="Share something with the community..."></textarea>
            <button class="btn sm" onclick="addPost()">
                Post</button>
        </div>
    ` + S.posts.map(p => `
        <div class="post">
            <h4>
                ${esc(p.a)}</h4>
            ${p.e ? `<div class="ph" style="height:200px;background:#ddd">${p.e}</div>` : ''}
            <p class="small">
                ${esc(p.txt)}</p>
            <div class="act">
                <button onclick="like(${p.id})" style="${p.l ? 'color:red' : ''}">
                    ${p.l ? '♥' : '♡'}</button>
                <button onclick="cmt(${p.id})">
                    💬 ${p.c.length || ''}</button>
                <button onclick="navigator.clipboard&&navigator.clipboard.writeText(${esc(JSON.stringify(JSON.stringify(p.txt)))});toast('Copied to share')">
                    ↗</button>
            </div>
            ${p.c.map(c => `<div class="small" style="padding:4px 0;border-top:1px solid #eee"><b>You:</b> ${esc(c)}</div>`).join('')}${p.open ? `<input class="in" style="height:36px" id="c${p.id}" placeholder="Write a comment, press Enter" onkeydown="if(event.key=='Enter')addC(${p.id})">` : ''}</div>
    `).join('');
}

function addPost() {
    const t = val('np').trim();
    if (!t)
        return toast('Write something first');
    S.posts.unshift({
        id: Date.now(),
        a: displayName(S.me),
        txt: t,
        l: false,
        c: []
    });
    save();
    render();
}

function like(id) {
    const p = S.posts.find(p => p.id == id);
    p.l = !p.l;
    save();
    render();
}

function cmt(id) {
    const p = S.posts.find(p => p.id == id);
    p.open = !p.open;
    render();
}

function addC(id) {
    const t = val('c' + id).trim();
    if (!t)
        return;
    const p = S.posts.find(p => p.id == id);
    p.c.push(t);
    save();
    render();
}
