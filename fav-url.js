/* 收藏夹地址解析：专注页与设置页共用 */

/**
 * 接受三种输入：
 *   1. 纯 UID，如 123456
 *   2. https://space.bilibili.com/123456/favlist
 *   3. https://space.bilibili.com/123456/favlist?fid=789&spm_id_from=...
 * 返回 { uid, favUrl } 或 null
 */
function parseFavInput(input) {
  const raw = String(input || '').trim();
  if (!raw) return null;

  if (/^\d+$/.test(raw)) {
    return { uid: raw, favUrl: `https://space.bilibili.com/${raw}/favlist` };
  }

  let url;
  try {
    url = new URL(raw);
  } catch (e) {
    return null;
  }

  if (url.hostname !== 'space.bilibili.com') return null;

  const m = url.pathname.match(/^\/(\d+)\/favlist\/?$/);
  if (!m) return null;

  const uid = m[1];
  const fid = url.searchParams.get('fid');
  const favUrl =
    `https://space.bilibili.com/${uid}/favlist` +
    (fid && /^\d+$/.test(fid) ? `?fid=${fid}` : '');

  return { uid, favUrl };
}

function defaultFavUrl(uid) {
  return uid ? `https://space.bilibili.com/${uid}/favlist` : '';
}
