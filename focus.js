/* 专注页逻辑：自动识别账号 UID，拼出收藏夹地址；搜索直达 */
(function () {
  const $ = (sel, root = document) => root.querySelector(sel);
  const BV_RE = /^BV[0-9A-Za-z]{10}$/;
  const AV_RE = /^av\d+$/i;
  const hasChrome = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;

  function targetUrl(raw) {
    if (BV_RE.test(raw)) return `https://www.bilibili.com/video/${raw}/`;
    if (AV_RE.test(raw)) return `https://www.bilibili.com/video/${raw}/`;
    if (/^https?:\/\/(www|space|search|t)\.bilibili\.com\//i.test(raw)) return raw;
    return `https://search.bilibili.com/all?keyword=${encodeURIComponent(raw)}`;
  }

  async function readUidFromCookie() {
    try {
      if (typeof chrome === 'undefined' || !chrome.cookies) return '';
      const c = await chrome.cookies.get({ url: 'https://www.bilibili.com/', name: 'DedeUserID' });
      return c && /^\d+$/.test(c.value) ? c.value : '';
    } catch (e) {
      return '';
    }
  }

  function render(state) {
    const card = $('#favCard');
    const setup = $('#setup');
    if (state.favUrl) {
      card.href = state.favUrl;
      card.hidden = false;
      setup.hidden = true;
    } else {
      card.hidden = true;
      setup.hidden = false;
      $('#favInput').value = state.uid ? defaultFavUrl(state.uid) : '';
    }
  }

  async function boot() {
    let stored = {};
    if (hasChrome) {
      try {
        stored = await chrome.storage.local.get(['uid', 'favUrl']);
      } catch (e) { /* ignore */ }
    }

    let uid = stored.uid || '';
    if (!uid) {
      uid = await readUidFromCookie();
      if (uid && hasChrome) chrome.storage.local.set({ uid });
    }

    render({ uid, favUrl: stored.favUrl || defaultFavUrl(uid) });
  }

  function bind() {
    const form = $('#searchForm');
    const input = $('#q');

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const raw = input.value.trim();
      if (!raw) return;
      location.assign(targetUrl(raw));
    });

    // 按 / 聚焦搜索框，Esc 清空
    window.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== input) {
        e.preventDefault();
        input.focus();
      } else if (e.key === 'Escape' && document.activeElement === input) {
        input.value = '';
      }
    });

    $('#saveFav').addEventListener('click', async () => {
      const msg = $('#setupMsg');
      const parsed = parseFavInput($('#favInput').value);
      if (!parsed) {
        msg.textContent = '没能识别这个地址，请粘贴形如 space.bilibili.com/123456/favlist?fid=789 的链接。';
        return;
      }
      if (hasChrome) {
        await chrome.storage.local.set({ uid: parsed.uid, favUrl: parsed.favUrl });
      }
      msg.textContent = '已保存。';
      render(parsed);
    });
  }

  bind();
  boot();
})();
