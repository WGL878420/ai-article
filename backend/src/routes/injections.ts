import Router from 'koa-router'
import { CodeInjection } from '../models/CodeInjection'

const DEFAULTS = [
  {
    name: '文章目录 (TOC)',
    description: '从文章标题自动生成可点击的目录导航',
    injection_type: 'content',
    code: `<nav class="article-toc" style="background:#f8fafc;border-radius:12px;padding:20px;margin:20px 0;border-left:4px solid {{params.color}}">
<h3 style="margin:0 0 12px;font-size:16px;color:#1e293b">📑 文章目录</h3>
<div id="toc-container" style="font-size:14px;line-height:2"></div>
</nav>
<script>
(function(){
  const container = document.getElementById('toc-container');
  if(!container) return;
  const headings = document.querySelectorAll('article h1, article h2, article h3');
  const list = document.createElement('ul');
  list.style.listStyle = 'none';
  list.style.padding = '0';
  headings.forEach((h,i) => {
    const li = document.createElement('li');
    li.style.paddingLeft = (h.tagName === 'H1' ? 0 : h.tagName === 'H2' ? 12 : 24) + 'px';
    const a = document.createElement('a');
    a.href = '#' + (h.id || 'heading-' + i);
    a.textContent = h.textContent;
    a.style.color = '{{params.color}}';
    a.style.textDecoration = 'none';
    h.id = h.id || 'heading-' + i;
    li.appendChild(a);
    list.appendChild(li);
  });
  container.appendChild(list);
})();
<\/script>`,
    placement: 'replace_marker',
    marker: 'toc',
    params_schema: JSON.stringify([{ name: 'color', type: 'string', default: '#3B82F6', description: '主题色' }]),
    output_key: 'toc_html',
    category: '排版增强',
    language: 'html',
    sort_order: 1,
  },
  {
    name: '底部 CTA 按钮',
    description: '文章末尾的行动号召按钮，引导读者关注/点赞/转发',
    injection_type: 'content',
    code: `<div style="text-align:center;margin:40px 0 20px;padding:24px;background:linear-gradient(135deg,{{params.color}}15,{{params.color}}05);border-radius:12px;border:1px solid {{params.color}}30">
<p style="font-size:15px;color:#475569;margin:0 0 16px">{{params.message}}</p>
<a href="{{params.link}}" style="display:inline-block;background:{{params.color}};color:#fff;padding:10px 28px;border-radius:999px;text-decoration:none;font-size:14px;font-weight:600">{{params.button_text}}</a>
</div>`,
    placement: 'after',
    params_schema: JSON.stringify([
      { name: 'message', type: 'string', default: '如果这篇文章对你有帮助，欢迎分享给更多人', description: '引导文案' },
      { name: 'button_text', type: 'string', default: '关注获取更多', description: '按钮文字' },
      { name: 'link', type: 'string', default: '#', description: '按钮链接' },
      { name: 'color', type: 'string', default: '#3B82F6', description: '主题色' },
    ]),
    output_key: 'cta_html',
    category: '互动组件',
    language: 'html',
    sort_order: 2,
  },
  {
    name: '阅读进度条',
    description: '页面顶部显示阅读进度条',
    injection_type: 'page_script',
    code: `(function(){
  const bar = document.createElement('div');
  bar.style.cssText = 'position:fixed;top:0;left:0;height:3px;background:{{params.color}};z-index:9999;transition:width 0.1s;border-radius:0 2px 2px 0';
  document.body.appendChild(bar);
  window.addEventListener('scroll',function(){
    const scrollTop = document.documentElement.scrollTop || document.body.scrollTop;
    const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    bar.style.width = scrollHeight > 0 ? (scrollTop / scrollHeight * 100) + '%' : '0%';
  });
})();`,
    params_schema: JSON.stringify([{ name: 'color', type: 'string', default: '#3B82F6', description: '进度条颜色' }]),
    category: '样式美化',
    language: 'javascript',
    sort_order: 3,
  },
  {
    name: '代码块样式增强',
    description: '美化文章中的代码块，添加语言标签和复制按钮',
    injection_type: 'page_style',
    code: `/* 代码块美化 */
pre { position:relative; border-radius:10px; overflow:hidden; }
pre::before { content:attr(data-lang); position:absolute; top:8px; right:12px; font-size:11px; color:{{params.color}}; opacity:0.7; font-family:monospace; }
pre code { display:block; padding:20px; overflow-x:auto; font-size:13px; line-height:1.6; }`,
    params_schema: JSON.stringify([{ name: 'color', type: 'string', default: '#94a3b8', description: '标签颜色' }]),
    category: '样式美化',
    language: 'css',
    sort_order: 4,
  },
  {
    name: '文章信息卡片',
    description: '在文章顶部生成作者、日期、阅读时间等信息卡片',
    injection_type: 'content',
    code: `<div style="display:flex;align-items:center;gap:14px;padding:16px 0;margin-bottom:24px;border-bottom:1px solid #e2e8f0;flex-wrap:wrap">
<div style="width:44px;height:44px;border-radius:50%;background:{{params.color}};display:flex;align-items:center;justify-content:center;color:#fff;font-size:18px;font-weight:700;flex-shrink:0">{{params.avatar_text}}</div>
<div style="flex:1;min-width:0">
  <div style="font-size:14px;font-weight:600;color:#1e293b">{{params.author}}</div>
  <div style="font-size:12px;color:#94a3b8;margin-top:2px">{{params.date}} · 阅读约 {{params.read_time}} 分钟</div>
</div>
</div>`,
    placement: 'before',
    params_schema: JSON.stringify([
      { name: 'author', type: 'string', default: '作者', description: '作者名' },
      { name: 'date', type: 'string', default: '2024-01-01', description: '发布日期' },
      { name: 'read_time', type: 'string', default: '5', description: '阅读时间(分钟)' },
      { name: 'avatar_text', type: 'string', default: 'A', description: '头像文字' },
      { name: 'color', type: 'string', default: '#3B82F6', description: '头像背景色' },
    ]),
    category: '排版增强',
    language: 'html',
    sort_order: 5,
  },
  {
    name: 'SEO 关键词注入',
    description: '在 AI 系统提示中要求文章包含特定关键词',
    injection_type: 'prompt',
    code: `请在文章正文中自然融入以下关键词（每个至少出现一次，不要生硬堆砌）：{{params.keywords}}

关键词使用原则：首次出现时可用加粗或链接形式强调，后续自然提及即可。不要在文章开头刻意罗列所有关键词。`,
    params_schema: JSON.stringify([{ name: 'keywords', type: 'string', default: 'AI, 人工智能, 大模型', description: '逗号分隔的关键词列表' }]),
    category: '工具脚本',
    language: 'text',
    sort_order: 6,
  },
  {
    name: '分享按钮组',
    description: '文章底部社交分享按钮',
    injection_type: 'content',
    code: `<div style="display:flex;gap:10px;justify-content:center;margin:32px 0;flex-wrap:wrap">
<button onclick="window.open('https://twitter.com/intent/tweet?text={{params.title}}&url='+encodeURIComponent(location.href))" style="background:#1DA1F2;color:#fff;border:none;padding:8px 18px;border-radius:999px;font-size:13px;cursor:pointer">🐦 Twitter</button>
<button onclick="navigator.clipboard.writeText(location.href);this.textContent='✓ 已复制'" style="background:#475569;color:#fff;border:none;padding:8px 18px;border-radius:999px;font-size:13px;cursor:pointer">📋 复制链接</button>
</div>`,
    placement: 'after',
    params_schema: JSON.stringify([{ name: 'title', type: 'string', default: '', description: '分享标题(默认用页面标题)' }]),
    category: '互动组件',
    language: 'html',
    sort_order: 7,
  },
  {
    name: '微信公众号样式适配',
    description: '适配微信公众号排版的 CSS 样式',
    injection_type: 'page_style',
    code: `/* 微信公众号排版适配 */
.article-content { max-width:677px; margin:0 auto; font-size:16px; line-height:1.75; color:#3f3f3f; }
.article-content p { margin:0 0 16px; }
.article-content h2 { font-size:20px; margin:32px 0 16px; padding-left:12px; border-left:3px solid {{params.color}}; }
.article-content h3 { font-size:18px; margin:24px 0 12px; }
.article-content img { max-width:100%; border-radius:8px; margin:16px auto; display:block; }
.article-content blockquote { border-left:3px solid {{params.color}}; background:{{params.color}}08; padding:12px 16px; margin:16px 0; color:#64748b; font-size:15px; }
.article-content code { background:{{params.color}}10; color:{{params.color}}; padding:2px 6px; border-radius:4px; font-size:14px; }
.article-content pre { background:#1e293b; color:#e2e8f0; padding:20px; border-radius:10px; overflow-x:auto; }
.article-content pre code { background:none; color:inherit; padding:0; }`,
    params_schema: JSON.stringify([{ name: 'color', type: 'string', default: '#3B82F6', description: '主题色' }]),
    category: '样式美化',
    language: 'css',
    sort_order: 8,
  },

  // ─── 基础工具类 ──────────────────────────────────────────
  {
    name: '获取/设置 Cookie',
    description: '读取、写入、删除浏览器 Cookie 的工具函数',
    injection_type: 'page_script',
    code: `/* Cookie 工具 */
window._cookie = {
  get(name) {
    const match = document.cookie.match(new RegExp('(^| )' + name + '=([^;]+)'))
    return match ? decodeURIComponent(match[2]) : null
  },
  set(name, value, days = 7) {
    const d = new Date(); d.setTime(d.getTime() + days*864e5)
    document.cookie = name + '=' + encodeURIComponent(value) + ';expires=' + d.toUTCString() + ';path=/'
  },
  remove(name) { this.set(name, '', -1) },
  all() {
    return document.cookie.split('; ').reduce((acc, c) => {
      const [k,v] = c.split('='); if(k) acc[decodeURIComponent(k)] = decodeURIComponent(v); return acc
    }, {})
  }
}
console.log('[注入] Cookie 工具已就绪，使用 window._cookie.get/set/remove/all(name)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 9,
  },
  {
    name: '获取/设置 localStorage',
    description: '读写 localStorage，支持 JSON 自动序列化',
    injection_type: 'page_script',
    code: `/* localStorage 工具 */
window._storage = {
  get(key, fallback = null) {
    try { const v = localStorage.getItem('{{params.prefix}}_' + key); return v ? JSON.parse(v) : fallback }
    catch { return localStorage.getItem('{{params.prefix}}_' + key) || fallback }
  },
  set(key, value) {
    localStorage.setItem('{{params.prefix}}_' + key, typeof value === 'string' ? value : JSON.stringify(value))
  },
  remove(key) { localStorage.removeItem('{{params.prefix}}_' + key) },
  clear() {
    Object.keys(localStorage).filter(k => k.startsWith('{{params.prefix}}_')).forEach(k => localStorage.removeItem(k))
  },
  keys() { return Object.keys(localStorage).filter(k => k.startsWith('{{params.prefix}}_')).map(k => k.replace('{{params.prefix}}_','')) }
}
console.log('[注入] localStorage 工具已就绪，使用 window._storage.get/set/remove(key, val)')`,
    params_schema: JSON.stringify([{ name: 'prefix', type: 'string', default: 'app', description: '键名前缀，避免冲突' }]),
    category: '基础工具',
    language: 'javascript',
    sort_order: 10,
  },
  {
    name: '获取/设置 sessionStorage',
    description: '读写 sessionStorage，浏览器关闭后自动清除',
    injection_type: 'page_script',
    code: `/* sessionStorage 工具 */
window._session = {
  get(key, fallback = null) {
    try { const v = sessionStorage.getItem(key); return v ? JSON.parse(v) : fallback }
    catch { return sessionStorage.getItem(key) || fallback }
  },
  set(key, value) {
    sessionStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value))
  },
  remove(key) { sessionStorage.removeItem(key) },
  clear() { sessionStorage.clear() }
}
console.log('[注入] sessionStorage 工具已就绪，使用 window._session.get/set/remove(key, val)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 11,
  },
  {
    name: 'Base64 编码/解码',
    description: '字符串与 Base64 互相转换，支持 UTF-8',
    injection_type: 'page_script',
    code: `/* Base64 工具 */
window._base64 = {
  encode(str) { return btoa(unescape(encodeURIComponent(str))) },
  decode(b64) { return decodeURIComponent(escape(atob(b64))) },
  encodeBytes(uint8arr) { return btoa(String.fromCharCode(...uint8arr)) },
  decodeBytes(b64) { return new Uint8Array(atob(b64).split('').map(c => c.charCodeAt(0))) }
}
console.log('[注入] Base64 工具已就绪，使用 window._base64.encode/decode(str)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 12,
  },
  {
    name: 'URL 参数解析',
    description: '解析当前页面 URL 参数，获取查询字符串的值',
    injection_type: 'page_script',
    code: `/* URL 参数工具 */
window._urlParams = {
  get(name) { return new URLSearchParams(location.search).get(name) },
  getAll(name) { return new URLSearchParams(location.search).getAll(name) },
  all() { return Object.fromEntries(new URLSearchParams(location.search)) },
  has(name) { return new URLSearchParams(location.search).has(name) },
  build(params) { return '?' + new URLSearchParams(params).toString() },
  update(params) {
    const u = new URL(location.href); for(const [k,v] of Object.entries(params)) u.searchParams.set(k, String(v))
    history.replaceState(null, '', u)
  }
}
console.log('[注入] URL 参数工具已就绪，使用 window._urlParams.get/all/has(name)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 13,
  },
  {
    name: 'MD5 哈希',
    description: '在浏览器中计算字符串的 MD5 值',
    injection_type: 'page_script',
    code: `/* MD5 工具 (纯 JS 实现) */
window._md5 = (function(){
  function md5cycle(x,k){var a=x[0],b=x[1],c=x[2],d=x[3];a=ff(a,b,c,d,k[0],7,-680876936);d=ff(d,a,b,c,k[1],12,-389564586);c=ff(c,d,a,b,k[2],17,606105819);b=ff(b,c,d,a,k[3],22,-1044525330);a=ff(a,b,c,d,k[4],7,-176418897);d=ff(d,a,b,c,k[5],12,1200080426);c=ff(c,d,a,b,k[6],17,-1473231341);b=ff(b,c,d,a,k[7],22,-45705983);a=ff(a,b,c,d,k[8],7,1770035416);d=ff(d,a,b,c,k[9],12,-1958414417);c=ff(c,d,a,b,k[10],17,-42063);b=ff(b,c,d,a,k[11],22,-1990404162);a=ff(a,b,c,d,k[12],7,1804603682);d=ff(d,a,b,c,k[13],12,-40341101);c=ff(c,d,a,b,k[14],17,-1502002290);b=ff(b,c,d,a,k[15],22,1236535329);a=gg(a,b,c,d,k[1],5,-165796510);d=gg(d,a,b,c,k[6],9,-1069501632);c=gg(c,d,a,b,k[11],14,643717713);b=gg(b,c,d,a,k[0],20,-373897302);a=gg(a,b,c,d,k[5],5,-701558691);d=gg(d,a,b,c,k[10],9,38016083);c=gg(c,d,a,b,k[15],14,-660478335);b=gg(b,c,d,a,k[4],20,-405537848);a=gg(a,b,c,d,k[9],5,568446438);d=gg(d,a,b,c,k[14],9,-1019803690);c=gg(c,d,a,b,k[3],14,-187363961);b=gg(b,c,d,a,k[8],20,1163531501);a=gg(a,b,c,d,k[13],5,-1444681467);d=gg(d,a,b,c,k[2],9,-51403784);c=gg(c,d,a,b,k[7],14,1735328473);b=gg(b,c,d,a,k[12],20,-1926607734);a=hh(a,b,c,d,k[5],4,-378558);d=hh(d,a,b,c,k[8],11,-2022574463);c=hh(c,d,a,b,k[11],16,1839030562);b=hh(b,c,d,a,k[14],23,-35309556);a=hh(a,b,c,d,k[1],4,-1530992060);d=hh(d,a,b,c,k[4],11,1272893353);c=hh(c,d,a,b,k[7],16,-155497632);b=hh(b,c,d,a,k[10],23,-1094730640);a=hh(a,b,c,d,k[13],4,681279174);d=hh(d,a,b,c,k[0],11,-358537222);c=hh(c,d,a,b,k[3],16,-722521979);b=hh(b,c,d,a,k[6],23,76029189);a=hh(a,b,c,d,k[9],4,-640364487);d=hh(d,a,b,c,k[12],11,-421815835);c=hh(c,d,a,b,k[15],16,530742520);b=hh(b,c,d,a,k[2],23,-995338651);a=ii(a,b,c,d,k[0],6,-198630844);d=ii(d,a,b,c,k[7],10,1126891415);c=ii(c,d,a,b,k[14],15,-1416354905);b=ii(b,c,d,a,k[5],21,-57434055);a=ii(a,b,c,d,k[12],6,1700485571);d=ii(d,a,b,c,k[3],10,-1894986606);c=ii(c,d,a,b,k[10],15,-1051523);b=ii(b,c,d,a,k[1],21,-2054922799);a=ii(a,b,c,d,k[8],6,1873313359);d=ii(d,a,b,c,k[15],10,-30611744);c=ii(c,d,a,b,k[6],15,-1560198380);b=ii(b,c,d,a,k[13],21,1309151649);a=ii(a,b,c,d,k[4],6,-145523070);d=ii(d,a,b,c,k[11],10,-1120210379);c=ii(c,d,a,b,k[2],15,718787259);b=ii(b,c,d,a,k[9],21,-343485551);x[0]=add32(a,x[0]);x[1]=add32(b,x[1]);x[2]=add32(c,x[2]);x[3]=add32(d,x[3])}
  function cmn(q,a,b,x,s,t){a=add32(add32(a,q),add32(x,t));return add32((a<<s)|(a>>>(32-s)),b)}
  function ff(a,b,c,d,x,s,t){return cmn((b&c)|((~b)&d),a,b,x,s,t)}
  function gg(a,b,c,d,x,s,t){return cmn((b&d)|(c&(~d)),a,b,x,s,t)}
  function hh(a,b,c,d,x,s,t){return cmn(b^c^d,a,b,x,s,t)}
  function ii(a,b,c,d,x,s,t){return cmn(c^(b|(~d)),a,b,x,s,t)}
  function md5Blk(s){var md5blks=[];for(var i=0;i<64;i+=4){md5blks[i>>2]=s.charCodeAt(i)+(s.charCodeAt(i+1)<<8)+(s.charCodeAt(i+2)<<16)+(s.charCodeAt(i+3)<<24)}return md5blks}
  function md5blkArray(a){var md5blks=[];for(var i=0;i<16;i++)md5blks[i]=a[i];return md5blks}
  function md51(s){var n=s.length,state=[1732584193,-271733879,-1732584194,271733878];for(var i=64;i<=n;i+=64){md5cycle(state,md5Blk(s.substring(i-64,i)))}s=s.substring(i-64);var tail=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];for(var i=0;i<s.length;i++)tail[i>>2]|=s.charCodeAt(i)<<((i%4)<<3);tail[i>>2]|=0x80<<((i%4)<<3);if(i>55){md5cycle(state,tail);for(var i=0;i<16;i++)tail[i]=0}tail[14]=n*8;md5cycle(state,tail);return state}
  function hex(a){var hexChars='0123456789abcdef';var s='';for(var i=0;i<a.length;i++){s+=hexChars.charAt((a[i]>>4)&0x0f)+hexChars.charAt(a[i]&0x0f)}return s}
  function add32(a,b){return(a+b)&0xFFFFFFFF}
  return function(s){return hex(md51(s))}
})();
console.log('[注入] MD5 工具已就绪，使用 window._md5(str)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 14,
  },
  {
    name: 'SHA-256 哈希',
    description: '使用浏览器原生 crypto API 计算 SHA-256',
    injection_type: 'page_script',
    code: `/* SHA-256 工具 (基于 Web Crypto API) */
window._sha256 = {
  async hash(str) {
    const buf = new TextEncoder().encode(str)
    const hash = await crypto.subtle.digest('SHA-256', buf)
    return Array.from(new Uint8Array(hash)).map(b => b.toString(16).padStart(2,'0')).join('')
  },
  async hashHex(str) { return this.hash(str) },
  async verify(str, expectedHash) { return (await this.hash(str)) === expectedHash }
}
console.log('[注入] SHA-256 工具已就绪，使用 await window._sha256.hash/verify(str)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 15,
  },
  {
    name: '剪贴板读写',
    description: '读取和写入系统剪贴板',
    injection_type: 'page_script',
    code: `/* 剪贴板工具 */
window._clipboard = {
  async copy(text) {
    try { await navigator.clipboard.writeText(text); return true }
    catch {
      const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'
      document.body.appendChild(ta); ta.select(); const ok = document.execCommand('copy'); document.body.removeChild(ta); return ok
    }
  },
  async read() {
    try { return await navigator.clipboard.readText() }
    catch { return '' }
  }
}
console.log('[注入] 剪贴板工具已就绪，使用 await window._clipboard.copy/read()')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 16,
  },
  {
    name: '定时器/倒计时',
    description: '精确倒计时和间隔定时器，页面隐藏时自动暂停',
    injection_type: 'page_script',
    code: `/* 倒计时工具 */
window._timer = {
  countdown(seconds, onTick, onComplete) {
    let remaining = seconds
    const tick = () => {
      if (remaining < 0) { if(onComplete) onComplete(); return }
      if(onTick) onTick(remaining)
      remaining--
      if (remaining >= 0) setTimeout(tick, 1000)
    }
    tick()
  },
  interval(fn, ms) {
    const id = setInterval(fn, ms)
    document.addEventListener('visibilitychange', () => {
      if(document.hidden) clearInterval(id)
    })
    return id
  },
  format(seconds) {
    const h = Math.floor(seconds/3600), m = Math.floor((seconds%3600)/60), s = seconds%60
    return [h,m,s].map(v=>String(v).padStart(2,'0')).join(':')
  }
}
console.log('[注入] 定时器工具已就绪，使用 window._timer.countdown/format(seconds, callback)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 17,
  },
  {
    name: '防抖 & 节流',
    description: 'debounce 和 throttle 工具函数',
    injection_type: 'page_script',
    code: `/* 防抖 & 节流 */
window._debounce = function(fn, delay = 300) { let t; return function(...args) { clearTimeout(t); t = setTimeout(() => fn.apply(this, args), delay) } }
window._throttle = function(fn, delay = 300) { let last = 0; return function(...args) { const now = Date.now(); if(now - last >= delay) { last = now; fn.apply(this, args) } } }
console.log('[注入] 防抖/节流已就绪: window._debounce(fn, ms) / window._throttle(fn, ms)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 18,
  },
  {
    name: '深拷贝 & 对象工具',
    description: '深拷贝、深度合并、对象 Omit/Pick',
    injection_type: 'page_script',
    code: `/* 对象工具 */
window._object = {
  clone(obj) { return JSON.parse(JSON.stringify(obj)) },
  cloneDeep(obj) {
    if (obj === null || typeof obj !== 'object') return obj
    if (Array.isArray(obj)) return obj.map(v => this.cloneDeep(v))
    return Object.fromEntries(Object.entries(obj).map(([k,v]) => [k, this.cloneDeep(v)]))
  },
  merge(target, ...sources) {
    for (const src of sources) {
      for (const [k,v] of Object.entries(src)) {
        if (v && typeof v === 'object' && !Array.isArray(v) && target[k] && typeof target[k] === 'object') {
          this.merge(target[k], v)
        } else { target[k] = this.cloneDeep(v) }
      }
    }
    return target
  },
  pick(obj, keys) { return keys.reduce((acc, k) => { if(k in obj) acc[k] = obj[k]; return acc }, {}) },
  omit(obj, keys) { const s = new Set(keys); return Object.fromEntries(Object.entries(obj).filter(([k]) => !s.has(k))) },
  get(obj, path, fallback) { return path.split('.').reduce((acc, k) => acc?.[k], obj) ?? fallback },
  isEmpty(val) { return val === null || val === undefined || (typeof val === 'object' && Object.keys(val).length === 0) || (typeof val === 'string' && !val.trim()) }
}
console.log('[注入] 对象工具已就绪: window._object.clone/merge/pick/omit/get(obj,...)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 19,
  },
  {
    name: '日期格式化',
    description: '将 Date 或时间戳格式化为中文日期字符串',
    injection_type: 'page_script',
    code: `/* 日期工具 */
window._date = {
  format(date, fmt = 'YYYY-MM-DD HH:mm:ss') {
    const d = date instanceof Date ? date : new Date(date)
    const pad = (n) => String(n).padStart(2, '0')
    return fmt
      .replace('YYYY', d.getFullYear())
      .replace('MM', pad(d.getMonth() + 1))
      .replace('DD', pad(d.getDate()))
      .replace('HH', pad(d.getHours()))
      .replace('mm', pad(d.getMinutes()))
      .replace('ss', pad(d.getSeconds()))
  },
  relative(date) {
    const d = date instanceof Date ? date : new Date(date)
    const now = Date.now(), diff = now - d.getTime()
    const seconds = Math.floor(diff / 1000), minutes = Math.floor(seconds / 60), hours = Math.floor(minutes / 60), days = Math.floor(hours / 24)
    if (seconds < 60) return '刚刚'
    if (minutes < 60) return minutes + '分钟前'
    if (hours < 24) return hours + '小时前'
    if (days < 30) return days + '天前'
    if (days < 365) return Math.floor(days/30) + '个月前'
    return Math.floor(days/365) + '年前'
  },
  now() { return this.format(new Date(), 'YYYY-MM-DD HH:mm:ss') },
  today() { return this.format(new Date(), 'YYYY-MM-DD') }
}
console.log('[注入] 日期工具已就绪: window._date.format/relative/now()')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 20,
  },
  {
    name: '设备 & 浏览器检测',
    description: '检测操作系统、浏览器类型、是否移动端',
    injection_type: 'page_script',
    code: `/* 设备检测 */
window._device = (function(){
  const ua = navigator.userAgent.toLowerCase()
  return {
    ua,
    isMobile: /mobile|android|iphone|ipad|phone/i.test(ua),
    isIOS: /iphone|ipad|ipod/i.test(ua),
    isAndroid: /android/i.test(ua),
    isWechat: /micromessenger/i.test(ua),
    isMiniProgram: /miniprogram/i.test(ua),
    browser: (function(){
      if(/edg/i.test(ua)) return 'Edge'
      if(/chrome/i.test(ua) && !/edg/i.test(ua)) return 'Chrome'
      if(/safari/i.test(ua) && !/chrome/i.test(ua)) return 'Safari'
      if(/firefox/i.test(ua)) return 'Firefox'
      return 'Unknown'
    })(),
    os: (function(){
      if(/windows/i.test(ua)) return 'Windows'
      if(/mac os/i.test(ua)) return 'macOS'
      if(/linux/i.test(ua)) return 'Linux'
      if(/android/i.test(ua)) return 'Android'
      if(/ios|iphone|ipad/i.test(ua)) return 'iOS'
      return 'Unknown'
    })(),
    screen: { width: screen.width, height: screen.height, dpr: window.devicePixelRatio || 1 }
  }
})();
console.log('[注入] 设备检测已就绪: window._device.isMobile/isWechat/os/browser')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 21,
  },
  {
    name: 'Fetch 请求封装',
    description: '对 fetch 的轻量封装，支持超时、自动 JSON 解析',
    injection_type: 'page_script',
    code: `/* HTTP 请求工具 */
window._http = {
  async request(url, options = {}) {
    const controller = new AbortController()
    const timeout = options.timeout || 10000
    const timer = setTimeout(() => controller.abort(), timeout)
    try {
      const res = await fetch(url, { ...options, signal: controller.signal })
      const text = await res.text()
      try { return { ok: res.ok, status: res.status, data: JSON.parse(text), headers: res.headers } }
      catch { return { ok: res.ok, status: res.status, data: text, headers: res.headers } }
    } finally { clearTimeout(timer) }
  },
  get(url, params) {
    const qs = params ? '?' + new URLSearchParams(params).toString() : ''
    return this.request(url + qs, { method: 'GET' })
  },
  post(url, body) {
    return this.request(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    })
  },
  async upload(url, file, onProgress) {
    const form = new FormData(); form.append('file', file)
    return this.request(url, { method: 'POST', body: form })
  }
}
console.log('[注入] HTTP 工具已就绪: window._http.get/post/upload(url, data)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 22,
  },
  {
    name: '事件总线 (Pub/Sub)',
    description: '发布/订阅模式，跨组件或跨注入模块通信',
    injection_type: 'page_script',
    code: `/* 事件总线 */
window._bus = {
  _events: {},
  on(event, fn) { (this._events[event] = this._events[event] || []).push(fn); return () => this.off(event, fn) },
  off(event, fn) { if(!this._events[event]) return; this._events[event] = this._events[event].filter(f => f !== fn) },
  emit(event, ...args) { (this._events[event] || []).forEach(fn => fn(...args)) },
  once(event, fn) { const wrapper = (...args) => { fn(...args); this.off(event, wrapper) }; this.on(event, wrapper) }
}
console.log('[注入] 事件总线已就绪: window._bus.on/emit/once(event, fn)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 23,
  },
  {
    name: '数字 & 文件大小格式化',
    description: '千分位、百分比、文件大小（KB/MB/GB）',
    injection_type: 'page_script',
    code: `/* 数字格式化工具 */
window._format = {
  number(n, decimals = 0) { return Number(n).toLocaleString('zh-CN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) },
  currency(n, symbol = '¥') { return symbol + this.number(n, 2) },
  percent(n, decimals = 1) { return (n * 100).toFixed(decimals) + '%' },
  bytes(bytes) {
    if(bytes === 0) return '0 B'
    const units = ['B','KB','MB','GB','TB']
    const i = Math.floor(Math.log(bytes) / Math.log(1024))
    return (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0) + ' ' + units[i]
  },
  pad(n, len = 2) { return String(n).padStart(len, '0') },
  random(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min }
}
console.log('[注入] 格式化工具已就绪: window._format.number/currency/bytes(n)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 24,
  },
  {
    name: '颜色转换工具',
    description: 'Hex ↔ RGB ↔ HSL 互相转换',
    injection_type: 'page_script',
    code: `/* 颜色工具 */
window._color = {
  hexToRgb(hex) {
    const h = hex.replace('#','')
    return { r: parseInt(h.slice(0,2),16), g: parseInt(h.slice(2,4),16), b: parseInt(h.slice(4,6),16) }
  },
  rgbToHex(r, g, b) { return '#' + [r,g,b].map(c => c.toString(16).padStart(2,'0')).join('') },
  rgbToHsl(r, g, b) {
    r/=255; g/=255; b/=255
    const max = Math.max(r,g,b), min = Math.min(r,g,b)
    let h=0, s=0, l = (max+min)/2
    if(max!==min){ const d=max-min; s=l>0.5?d/(2-max-min):d/(max+min); switch(max){case r:h=((g-b)/d+(g<b?6:0))/6;break;case g:h=((b-r)/d+2)/6;break;case b:h=((r-g)/d+4)/6} }
    return { h:Math.round(h*360), s:Math.round(s*100), l:Math.round(l*100) }
  },
  hslToRgb(h, s, l) {
    h/=360; s/=100; l/=100
    const hue2rgb = (p,q,t) => { if(t<0)t+=1;if(t>1)t-=1;if(t<1/6)return p+(q-p)*6*t;if(t<1/2)return q;if(t<2/3)return p+(q-p)*(2/3-t)*6;return p }
    const q = l<0.5?l*(1+s):l+s-l*s, p=2*l-q
    return { r:Math.round(hue2rgb(p,q,h+1/3)*255), g:Math.round(hue2rgb(p,q,h)*255), b:Math.round(hue2rgb(p,q,h-1/3)*255) }
  },
  random() { return '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6,'0') },
  lighten(hex, amount = 20) { const {r,g,b}=this.hexToRgb(hex); return this.rgbToHex(Math.min(255,r+amount),Math.min(255,g+amount),Math.min(255,b+amount)) },
  darken(hex, amount = 20) { const {r,g,b}=this.hexToRgb(hex); return this.rgbToHex(Math.max(0,r-amount),Math.max(0,g-amount),Math.max(0,b-amount)) }
}
console.log('[注入] 颜色工具已就绪: window._color.hexToRgb/random/lighten/darken(hex)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 25,
  },
  {
    name: '字符串工具集',
    description: '截断、slug 化、驼峰/下划线互转、随机字符串',
    injection_type: 'page_script',
    code: `/* 字符串工具 */
window._str = {
  truncate(str, len, suffix = '...') { return str.length > len ? str.slice(0, len) + suffix : str },
  slug(str) { return str.toLowerCase().replace(/[^\\w\\u4e00-\\u9fa5]+/g, '-').replace(/^-|-$/g, '') },
  camelCase(str) { return str.replace(/[-_](.)/g, (_,c) => c.toUpperCase()) },
  snakeCase(str) { return str.replace(/[A-Z]/g, c => '_' + c.toLowerCase()).replace(/^-|^_/,'') },
  capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1) },
  random(len = 8) { return Math.random().toString(36).slice(2, 2 + len) },
  mask(str, start = 3, end = 4, char = '*') {
    if(str.length <= start + end) return str
    return str.slice(0,start) + char.repeat(str.length - start - end) + str.slice(-end)
  },
  stripHtml(str) { const div = document.createElement('div'); div.innerHTML = str; return div.textContent || '' }
}
console.log('[注入] 字符串工具已就绪: window._str.truncate/slug/camelCase/mask(str)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 26,
  },
  {
    name: '数组 & 集合工具',
    description: '去重、分组、洗牌、分块、排序',
    injection_type: 'page_script',
    code: `/* 数组工具 */
window._arr = {
  unique(arr, key) { return key ? arr.filter((v,i,a) => a.findIndex(t => t[key]===v[key]) === i) : [...new Set(arr)] },
  groupBy(arr, key) { return arr.reduce((acc, v) => { const k = typeof key === 'function' ? key(v) : v[key]; (acc[k] = acc[k] || []).push(v); return acc }, {}) },
  shuffle(arr) { const a = [...arr]; for(let i = a.length-1; i > 0; i--){ const j = Math.floor(Math.random()*(i+1)); [a[i],a[j]] = [a[j],a[i]] } return a },
  chunk(arr, size) { return Array.from({ length: Math.ceil(arr.length/size) }, (_,i) => arr.slice(i*size, i*size+size)) },
  sortBy(arr, key, asc = true) { return [...arr].sort((a,b) => (a[key] > b[key] ? 1 : -1) * (asc ? 1 : -1)) },
  range(start, end, step = 1) { return Array.from({ length: Math.floor((end-start)/step)+1 }, (_,i) => start + i*step) },
  sum(arr, key) { return arr.reduce((s,v) => s + (key ? (v[key]||0) : (Number(v)||0)), 0) },
  average(arr, key) { return arr.length ? this.sum(arr, key) / arr.length : 0 }
}
console.log('[注入] 数组工具已就绪: window._arr.unique/groupBy/shuffle/chunk(arr)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 27,
  },
  {
    name: 'DOM 操作工具',
    description: '元素滚动、可见性检测、相对位置获取',
    injection_type: 'page_script',
    code: `/* DOM 工具 */
window._dom = {
  qs(selector, parent = document) { return parent.querySelector(selector) },
  qsa(selector, parent = document) { return [...parent.querySelectorAll(selector)] },
  scrollTo(el, offset = 0) {
    const top = typeof el === 'string' ? this.qs(el)?.getBoundingClientRect().top + window.scrollY : el.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + offset, behavior: 'smooth' })
  },
  isVisible(el) {
    const rect = el.getBoundingClientRect()
    return rect.top < window.innerHeight && rect.bottom > 0 && rect.left < window.innerWidth && rect.right > 0
  },
  isInViewport(el, threshold = 0) {
    const rect = el.getBoundingClientRect()
    return rect.top <= window.innerHeight * (1 + threshold) && rect.bottom >= -window.innerHeight * threshold
  },
  offset(el) {
    const rect = el.getBoundingClientRect()
    return { top: rect.top + window.scrollY, left: rect.left + window.scrollX, width: rect.width, height: rect.height }
  },
  onReady(fn) { document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn) : fn() },
  create(tag, attrs = {}, ...children) {
    const el = document.createElement(tag)
    for(const [k,v] of Object.entries(attrs)) { if(k === 'style' && typeof v === 'object') Object.assign(el.style, v); else if(k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v) }
    children.forEach(c => el.append(typeof c === 'string' ? document.createTextNode(c) : c))
    return el
  }
}
console.log('[注入] DOM 工具已就绪: window._dom.qs/scrollTo/isVisible/create(sel)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 28,
  },
  {
    name: '文件下载触发',
    description: '触发浏览器下载，支持 Blob、URL、Base64',
    injection_type: 'page_script',
    code: `/* 文件下载工具 */
window._download = {
  blob(data, filename, type = 'application/octet-stream') {
    const blob = data instanceof Blob ? data : new Blob([data], { type })
    const url = URL.createObjectURL(blob)
    this.url(url, filename)
    URL.revokeObjectURL(url)
  },
  url(url, filename) {
    const a = document.createElement('a'); a.href = url; a.download = filename
    document.body.appendChild(a); a.click(); document.body.removeChild(a)
  },
  text(content, filename) { this.blob(content, filename, 'text/plain') },
  json(obj, filename) { this.blob(JSON.stringify(obj, null, 2), filename, 'application/json') },
  csv(headers, rows, filename) {
    const csv = [headers.join(','), ...rows.map(r => headers.map(h => JSON.stringify(r[h]??'')).join(','))].join('\\n')
    this.blob('\\uFEFF' + csv, filename, 'text/csv;charset=utf-8')
  },
  base64(b64, filename, mime = 'image/png') {
    const bytes = atob(b64); const arr = new Uint8Array(bytes.length)
    for(let i=0;i<bytes.length;i++) arr[i]=bytes.charCodeAt(i)
    this.blob(arr, filename, mime)
  }
}
console.log('[注入] 下载工具已就绪: window._download.blob/json/csv/base64(data, filename)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 29,
  },
  {
    name: '常见正则验证',
    description: '邮箱、手机号、身份证、URL 等常用正则校验',
    injection_type: 'page_script',
    code: `/* 正则验证工具 */
window._validate = {
  isEmail(str) { return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(str) },
  isPhone(str) { return /^1[3-9]\\d{9}$/.test(str) },
  isIdCard(str) { return /^[1-9]\\d{5}(18|19|20)\\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\\d|3[01])\\d{3}[\\dXx]$/.test(str) },
  isUrl(str) { try { new URL(str); return true } catch { return false } },
  isIP(str) { return /^(\\d{1,3}\\.){3}\\d{1,3}$/.test(str) },
  isChinese(str) { return /^[\\u4e00-\\u9fa5]+$/.test(str) },
  isNumber(str) { return !isNaN(Number(str)) && str.trim() !== '' },
  isAlphanumeric(str) { return /^[a-zA-Z0-9]+$/.test(str) },
  hasSpecialChar(str) { return /[!@#$%^&*()_+\\-=\\[\\]{};':"\\\\|,.<>\\/?]+/.test(str) },
  passwordStrength(str) {
    let score = 0; if(str.length>=8) score++; if(/[a-z]/.test(str)&&/[A-Z]/.test(str)) score++; if(/\\d/.test(str)) score++; if(/[^a-zA-Z\\d]/.test(str)) score++
    return ['弱','一般','中','强','极强'][score] || '弱'
  }
}
console.log('[注入] 验证工具已就绪: window._validate.isEmail/isPhone/isUrl(str)')`,
    params_schema: null,
    category: '基础工具',
    language: 'javascript',
    sort_order: 30,
  },
]

async function seedDefaults() {
  for (const d of DEFAULTS) {
    const existing = await CodeInjection.findOne({ where: { name: d.name } })
    if (!existing) {
      await CodeInjection.create(d as any)
      console.log(`[Injections] Seeded: ${d.name}`)
    }
  }
}

export const injectionRoutes = new Router({ prefix: '/injections' })

// Get active page scripts and styles (for article display pages)
injectionRoutes.get('/active', async (ctx) => {
  const platform = ctx.query.platform as string | undefined
  const where: any = { is_active: true }
  if (platform) where.platform = platform

  const injections = await CodeInjection.findAll({ where, order: [['sort_order', 'ASC']] })

  const pageScripts = injections
    .filter(i => i.injection_type === 'page_script' || (i.injection_type === 'platform' && (!platform || i.platform === platform)))
    .map(i => i.code)
  const pageStyles = injections
    .filter(i => i.injection_type === 'page_style')
    .map(i => i.code)

  ctx.body = { code: 200, data: { pageScripts, pageStyles } }
})

// List all
injectionRoutes.get('/', async (ctx) => {
  await seedDefaults()
  const injections = await CodeInjection.findAll({ order: [['injection_type', 'ASC'], ['sort_order', 'ASC']] })
  ctx.body = { code: 200, data: injections }
})

// Get one
injectionRoutes.get('/:id', async (ctx) => {
  const inj = await CodeInjection.findByPk(ctx.params.id)
  if (!inj) { ctx.status = 404; ctx.body = { code: 404, message: '注入不存在' }; return }
  ctx.body = { code: 200, data: inj }
})

// Create
injectionRoutes.post('/', async (ctx) => {
  const body = ctx.request.body as any
  if (!body.name || !body.injection_type || !body.code) {
    ctx.status = 400; ctx.body = { code: 400, message: '缺少名称、类型或代码' }; return
  }
  const inj = await CodeInjection.create(body)
  ctx.body = { code: 200, data: inj }
})

// Update
injectionRoutes.put('/:id', async (ctx) => {
  const inj = await CodeInjection.findByPk(ctx.params.id)
  if (!inj) { ctx.status = 404; ctx.body = { code: 404, message: '注入不存在' }; return }
  await inj.update(ctx.request.body as any)
  ctx.body = { code: 200, data: inj }
})

// Toggle active
injectionRoutes.put('/:id/toggle', async (ctx) => {
  const inj = await CodeInjection.findByPk(ctx.params.id)
  if (!inj) { ctx.status = 404; ctx.body = { code: 404, message: '注入不存在' }; return }
  await inj.update({ is_active: !inj.is_active })
  ctx.body = { code: 200, data: inj }
})

// Delete
injectionRoutes.delete('/:id', async (ctx) => {
  const inj = await CodeInjection.findByPk(ctx.params.id)
  if (!inj) { ctx.status = 404; ctx.body = { code: 404, message: '注入不存在' }; return }
  await inj.destroy()
  ctx.body = { code: 200, message: '删除成功' }
})

// Process content through active injections
// Returns: { content (processed), scripts: string[], styles: string[] }
injectionRoutes.post('/process', async (ctx) => {
  const { content, platform } = ctx.request.body as any || {}

  const all = await CodeInjection.findAll({
    where: { is_active: true },
    order: [['sort_order', 'ASC']],
  })

  let processedContent = content || ''
  const scripts: string[] = []
  const styles: string[] = []
  const prompts: string[] = []

  for (const inj of all) {
    if (inj.injection_type === 'content') {
      if (inj.placement === 'replace_marker' && inj.marker) {
        processedContent = processedContent.replaceAll(
          `{{injection:${inj.marker}}}`,
          inj.code
        )
      } else if (inj.placement === 'before') {
        processedContent = inj.code + '\n' + processedContent
      } else if (inj.placement === 'after') {
        processedContent = processedContent + '\n' + inj.code
      }
    } else if (inj.injection_type === 'page_script') {
      scripts.push(inj.code)
    } else if (inj.injection_type === 'page_style') {
      styles.push(inj.code)
    } else if (inj.injection_type === 'prompt') {
      prompts.push(inj.code)
    } else if (inj.injection_type === 'platform') {
      if (!platform || inj.platform === platform) {
        // Platform scripts are returned for the client/publisher to use
        scripts.push(`/* platform:${inj.platform || 'all'} */\n${inj.code}`)
      }
    }
  }

  ctx.body = { code: 200, data: { content: processedContent, scripts, styles, prompts } }
})
