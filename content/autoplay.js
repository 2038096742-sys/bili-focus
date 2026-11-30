// 关闭「自动连播」：B 站把该开关存在 localStorage，document_start 时改写即可生效
try {
  if (localStorage.getItem('recommend_auto_play') !== 'close') {
    localStorage.setItem('recommend_auto_play', 'close');
  }
} catch (e) {
  /* localStorage 不可用时静默跳过 */
}
