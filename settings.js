(function () {
  const $ = (sel) => document.querySelector(sel);
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

  async function readUidFromCookie() {
    try {
      if (typeof chrome === 'undefined' || !chrome.cookies) return '';
      const c = await chrome.cookies.get({ url: 'https://www.bilibili.com/', name: 'DedeUserID' });
      return c && /^\d+$/.test(c.value) ? c.value : '';
    } catch (e) {
      return '';
    }
  }

  async function refresh() {
    let stored = {};
    if (hasChrome) {
      try { stored = await chrome.storage.local.get(['uid', 'favUrl']); } catch (e) { /* ignore */ }
    }
    let uid = stored.uid || '';
    if (!uid) {
      uid = await readUidFromCookie();
      if (uid && hasChrome) chrome.storage.local.set({ uid });
    }
    const effective = stored.favUrl || defaultFavUrl(uid);

    $('#favInput').value = stored.favUrl || '';
    $('#uidLine').textContent = uid
      ? `已识别登录账号 UID：${uid}；当前入口：${effective}`
      : '未读到登录 Cookie。请直接在上方粘贴收藏夹链接。';
  }

  $('#saveBtn').addEventListener('click', async () => {
    const parsed = parseFavInput($('#favInput').value);
    const msg = $('#msg');
    if (!parsed) {
      msg.textContent = '无法识别，请粘贴 space.bilibili.com/<UID>/favlist 形式的链接。';
      return;
    }
    if (hasChrome) await chrome.storage.local.set({ uid: parsed.uid, favUrl: parsed.favUrl });
    msg.textContent = `已保存：${parsed.favUrl}`;
  });

  $('#clearBtn').addEventListener('click', async () => {
    if (hasChrome) await chrome.storage.local.remove(['favUrl']);
    $('#msg').textContent = '已清除自定义地址，将按登录账号自动识别。';
    refresh();
  });

  refresh();
})();
