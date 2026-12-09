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

    if (!S.me) return;

    const t = val('np').trim();

    if (!t) {
        return toast('Write something first');
    }

    S.posts = store.get('posts') || [];

    S.posts.unshift({
        id: Date.now(),
        a: displayName(S.me),
        authorEmail: S.me.email,
        txt: t,
        l: false,
        c: []
    });

    store.set('posts', S.posts);

    // Record administrator activity

    adminLog('Created a community post');

    render();

}


function like(id) {
    if (!S.me) return;

    S.posts = store.get('posts') || [];

    const p = S.posts.find(p => p.id == id);

    if (!p) return;

    p.l = !p.l;

    store.set('posts', S.posts);

    adminLog(
        p.l
            ? 'Liked a community post'
            : 'Unliked a community post'
    );

    render();

}
function cmt(id) {
    const p = S.posts.find(p => p.id == id);
    if (!p) return;
    p.open = !p.open;
    render();
}

function addC(id) {
    if (!S.me) return;

    const t = val('c' + id).trim();

    if (!t) return;

    S.posts = store.get('posts') || [];

    const p = S.posts.find(p => p.id == id);

    if (!p) return;

    p.c.push(t);

    store.set('posts', S.posts);

    adminLog('Commented on a community post');

    render();

}