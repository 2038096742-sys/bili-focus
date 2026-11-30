// 安装后直接把专注页打开，避免第一次看到推荐流
chrome.runtime.onInstalled.addListener((details) => {
  if (details.reason === 'install') {
    chrome.tabs.create({ url: chrome.runtime.getURL('focus.html') });
  }
});

// 点击工具栏图标 = 回到专注页
chrome.action.onClicked.addListener(() => {
  chrome.tabs.create({ url: chrome.runtime.getURL('focus.html') });
});
