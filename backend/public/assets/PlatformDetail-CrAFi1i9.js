import { B as createLucideIcon, d as defineComponent, a6 as usePlatformFloatStore, v as watch, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, s as normalizeClass, a4 as _sfc_main$1, t as toDisplayString, F as Fragment, j as renderList, i as createTextVNode, g as createCommentVNode, X as useRoute, A as computed, p as ref, m as useRouter, q as resolveComponent, V as withModifiers, a0 as X, x as withDirectives, y as vModelText, R as withKeys, a7 as vShow, h as createBlock, z as nextTick } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { A as ArrowLeft } from "./arrow-left-7dPM1ptB.js";
import { P as Plus } from "./plus-CjbLQVnS.js";
import { R as RefreshCw } from "./refresh-cw-B3DTAeoI.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const LogOut = createLucideIcon("log-out", [
  ["path", { d: "m16 17 5-5-5-5", key: "1bji2h" }],
  ["path", { d: "M21 12H9", key: "dn1m92" }],
  ["path", { d: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", key: "1uf3rs" }]
]);
const _hoisted_1 = { class: "flex flex-col h-full" };
const _hoisted_2 = { class: "flex items-center h-11 bg-canvas border-b border-divider flex-shrink-0 overflow-x-auto hide-scrollbar" };
const _hoisted_3 = { class: "flex items-center h-full flex-1 min-w-0" };
const _hoisted_4 = { class: "truncate max-w-[120px]" };
const _hoisted_5 = { class: "text-[10px] text-hint" };
const _hoisted_6 = ["onClick"];
const _hoisted_7 = {
  key: 0,
  class: "h-3 w-3 border border-primary-300 border-t-primary-500 rounded-full animate-spin flex-shrink-0"
};
const _hoisted_8 = ["onClick"];
const _hoisted_9 = { class: "flex-1 min-h-0" };
const _hoisted_10 = {
  key: 0,
  class: "p-4 space-y-2"
};
const _hoisted_11 = {
  key: 1,
  class: "h-full overflow-y-auto hide-scrollbar"
};
const _hoisted_12 = {
  key: 0,
  class: "divide-y divide-divider"
};
const _hoisted_13 = ["onKeydown", "onBlur"];
const _hoisted_14 = ["onClick"];
const _hoisted_15 = { class: "text-xs text-hint mt-0.5" };
const _hoisted_16 = { class: "flex items-center gap-1" };
const _hoisted_17 = ["onClick"];
const _hoisted_18 = { class: "flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity" };
const _hoisted_19 = ["onClick"];
const _hoisted_20 = ["onClick"];
const _hoisted_21 = ["onClick"];
const _hoisted_22 = {
  key: 1,
  class: "flex flex-col items-center justify-center py-20"
};
const _hoisted_23 = {
  key: 0,
  class: "absolute inset-0 z-10 flex items-center justify-center bg-canvas/90 backdrop-blur-sm"
};
const _hoisted_24 = { class: "flex flex-col items-center gap-3" };
const _hoisted_25 = { class: "text-sm text-hint" };
const _hoisted_26 = ["src", "onLoad"];
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "PlatformDetail",
  setup(__props) {
    const route = useRoute();
    const floatStore = usePlatformFloatStore();
    const router = useRouter();
    const platformId = computed(() => Number(route.params.id));
    const accounts = ref([]);
    const tabs = ref([]);
    const activeTabId = ref(null);
    const loading = ref(true);
    const isElectron = !!window.aiarticle?.isElectron;
    const platformMeta = {
      weixin: { name: "微信公众号", url: "https://mp.weixin.qq.com/", logo: "https://res.wx.qq.com/a/wx_fed/assets/res/NTI4MWU5.ico", color: "#07C160" },
      zhihu: { name: "知乎", url: "https://www.zhihu.com/", logo: "https://static.zhihu.com/heifetz/favicon.ico", color: "#0066FF" },
      csdn: { name: "CSDN", url: "https://www.csdn.net/", logo: "https://g.csdnimg.cn/static/logo/favicon32.ico", color: "#FC5531" },
      juejin: { name: "掘金", url: "https://juejin.cn/", logo: "https://lf3-cdn-tos.bytescm.com/obj/static/xitu_juejin_web/favicon.ico", color: "#1E80FF" },
      segmentfault: { name: "SegmentFault", url: "https://segmentfault.com/", logo: "https://static.segmentfault.com/main_site_next/prod/favicon.ico", color: "#009A61" },
      weibo: { name: "微博", url: "https://weibo.com/", logo: "https://weibo.com/favicon.ico", color: "#E6162D" },
      toutiao: { name: "今日头条", url: "https://mp.toutiao.com/", logo: "https://lf3-static.bytednsdoc.com/obj/eden-cn/upspbovhj/ips/fe/favicon.ico", color: "#E4393C" },
      baijiahao: { name: "百家号", url: "https://baijiahao.baidu.com/", logo: "https://baijiahao.baidu.com/favicon.ico", color: "#DE3D2D" },
      bilibili: { name: "B站", url: "https://www.bilibili.com/", logo: "https://www.bilibili.com/favicon.ico", color: "#FB7299" },
      cnblogs: { name: "博客园", url: "https://www.cnblogs.com/", logo: "https://www.cnblogs.com/favicon.ico", color: "#379E4E" },
      wordpress: { name: "WordPress", url: "https://wordpress.com/", logo: "https://wordpress.com/favicon.ico", color: "#21759B" },
      jianshu: { name: "简书", url: "https://www.jianshu.com/", logo: "https://cdn2.jianshu.io/assets/web/favicon.ico", color: "#EA6F5A" },
      oschina: { name: "开源中国", url: "https://www.oschina.net/", logo: "https://www.oschina.net/favicon.ico", color: "#21B351" },
      tencentcloud: { name: "腾讯云社区", url: "https://cloud.tencent.com/developer", logo: "https://cloud.tencent.com/favicon.ico", color: "#0052D9" },
      aliyun: { name: "阿里云开发者", url: "https://developer.aliyun.com/", logo: "https://img.alicdn.com/tfs/TB1_ZXuNcfpK1RjSZFOXXa6nFXa-32-32.ico", color: "#FF6A00" },
      cto51: { name: "51CTO", url: "https://www.51cto.com/", logo: "https://www.51cto.com/favicon.ico", color: "#1271CC" },
      wangyi: { name: "网易号", url: "https://mp.163.com/", logo: "https://mp.163.com/favicon.ico", color: "#E60012" },
      sohu: { name: "搜狐号", url: "https://mp.sohu.com/", logo: "https://mp.sohu.com/favicon.ico", color: "#FFD100" },
      qiehao: { name: "企鹅号", url: "https://om.qq.com/", logo: "https://om.qq.com/favicon.ico", color: "#12B7F5" },
      dayu: { name: "大鱼号", url: "https://mp.dayu.com/", logo: "https://mp.dayu.com/favicon.ico", color: "#FF6B35" },
      yidian: { name: "一点资讯", url: "https://www.yidianzixun.com/", logo: "https://www.yidianzixun.com/favicon.ico", color: "#DE2519" },
      tmtpost: { name: "钛媒体", url: "https://www.tmtpost.com/", logo: "https://www.tmtpost.com/favicon.ico", color: "#2B2B2B" },
      huxiu: { name: "虎嗅", url: "https://www.huxiu.com/", logo: "https://www.huxiu.com/favicon.ico", color: "#E15B2D" },
      kr36: { name: "36氪", url: "https://36kr.com/", logo: "https://36kr.com/favicon.ico", color: "#2563EB" },
      woshipm: { name: "人人都是产品经理", url: "https://www.woshipm.com/", logo: "https://www.woshipm.com/favicon.ico", color: "#1890FF" },
      v2ex: { name: "V2EX", url: "https://www.v2ex.com/", logo: "https://www.v2ex.com/favicon.ico", color: "#778087" },
      xiaohongshu: { name: "小红书", url: "https://www.xiaohongshu.com/", logo: "https://fe-platform.xhscdn.com/platform/icon.png", color: "#FF2442" },
      douban: { name: "豆瓣", url: "https://www.douban.com/", logo: "https://www.douban.com/favicon.ico", color: "#00B51D" },
      xueqiu: { name: "雪球", url: "https://xueqiu.com/", logo: "https://xueqiu.com/favicon.ico", color: "#3777FF" },
      infoq: { name: "InfoQ", url: "https://www.infoq.cn/", logo: "https://www.infoq.cn/favicon.ico", color: "#2672EC" },
      nowcoder: { name: "牛客网", url: "https://www.nowcoder.com/", logo: "https://www.nowcoder.com/favicon.ico", color: "#2563EB" },
      github: { name: "GitHub", url: "https://github.com/", logo: "https://github.com/favicon.ico", color: "#181717" }
    };
    const platform = ref(null);
    const tabsStorageKey = computed(() => `platform-tabs-${platformId.value}`);
    function persistTabs() {
      const data = { activeTabId: activeTabId.value, tabs: tabs.value.map((t) => t.accountId) };
      localStorage.setItem(tabsStorageKey.value, JSON.stringify(data));
    }
    function restoreTabs() {
      if (!accounts.value.length) return;
      try {
        const raw = localStorage.getItem(tabsStorageKey.value);
        if (!raw) return;
        const data = JSON.parse(raw);
        const validIds = accounts.value.map((a) => a.id);
        const restoredIds = (data.tabs || []).filter((id) => validIds.includes(id));
        tabs.value = restoredIds.map((id) => ({ accountId: id, loading: false }));
        if (data.activeTabId && validIds.includes(data.activeTabId)) {
          activeTabId.value = data.activeTabId;
        }
        if (platform.value?.type) {
          for (const id of restoredIds) {
            const acc = accounts.value.find((a) => a.id === id);
            if (acc) {
              floatStore.addAccount(platformId.value, platform.value.type, {
                id: acc.id,
                platform_id: acc.platform_id,
                label: acc.label,
                account_name: acc.account_name,
                auth_status: acc.auth_status
              });
            }
          }
        }
      } catch {
      }
    }
    watch([tabs, activeTabId], () => persistTabs(), { deep: true });
    watch(() => route.query.tab, (newTab) => {
      const targetTab = Number(newTab);
      if (!targetTab) return;
      if (accounts.value.find((a) => a.id === targetTab)) {
        if (!tabs.value.find((t) => t.accountId === targetTab)) {
          tabs.value.push({ accountId: targetTab, loading: false });
        }
        activeTabId.value = targetTab;
      }
    });
    onMounted(async () => {
      try {
        const [accRes, platRes] = await Promise.all([
          axios.get("/api/accounts"),
          axios.get(`/api/platforms/${platformId.value}`).catch(() => null)
        ]);
        accounts.value = filterPlatformAccounts(accRes.data.data || []);
        if (platRes) platform.value = platRes.data.data;
        else if (accounts.value[0]?.platform) platform.value = accounts.value[0].platform;
      } catch {
        try {
          const res = await axios.get("/api/accounts");
          accounts.value = filterPlatformAccounts(res.data.data || []);
        } catch {
        }
      }
      if (isElectron) await syncAuthStatus();
      restoreTabs();
      loading.value = false;
      const targetTab = Number(route.query.tab);
      if (targetTab && accounts.value.find((a) => a.id === targetTab)) {
        if (!tabs.value.find((t) => t.accountId === targetTab)) {
          tabs.value.push({ accountId: targetTab, loading: false });
        }
        activeTabId.value = targetTab;
      }
    });
    async function syncAuthStatus() {
      try {
        const all = await window.aiarticle.getAllAuthStatus();
        for (const s of all) {
          const acc = accounts.value.find((a) => a.id === s.accountId);
          if (acc && acc.auth_status !== s.status) {
            await axios.put(`/api/accounts/${s.accountId}`, { auth_status: s.status, account_name: s.accountName || acc.account_name });
          }
        }
        const res = await axios.get("/api/accounts");
        accounts.value = filterPlatformAccounts(res.data.data || []);
      } catch {
      }
    }
    const meta = computed(() => {
      const p = platform.value;
      if (!p) return { name: "...", url: "", logo: "", type: "" };
      return platformMeta[p.type] || { name: p.name, url: "", logo: "", type: p.type };
    });
    function filterPlatformAccounts(list) {
      const pid = platformId.value;
      const ptype = platform.value?.type;
      return list.filter((a) => a.platform_id === pid || a.platform?.type === ptype);
    }
    function partition(id) {
      return `persist:acc_${id}`;
    }
    function openTab(acc) {
      if (!tabs.value.find((t) => t.accountId === acc.id)) {
        tabs.value.push({ accountId: acc.id, loading: true });
      }
      activeTabId.value = acc.id;
      if (platform.value?.type) {
        floatStore.addAccount(platformId.value, platform.value.type, {
          id: acc.id,
          platform_id: acc.platform_id,
          label: acc.label,
          account_name: acc.account_name,
          auth_status: acc.auth_status
        });
      }
    }
    function closeTab(accountId) {
      tabs.value = tabs.value.filter((t) => t.accountId !== accountId);
      if (activeTabId.value === accountId) {
        activeTabId.value = tabs.value.length > 0 ? tabs.value[tabs.value.length - 1].accountId : null;
      }
      persistTabs();
      floatStore.removeAccount(platformId.value, accountId);
    }
    function onWebviewLoad(accountId) {
      const tab = tabs.value.find((t) => t.accountId === accountId);
      if (tab) tab.loading = false;
      setTimeout(() => refreshAccountStatus(accountId), 3e3);
      setTimeout(() => refreshAccountStatus(accountId), 8e3);
      setTimeout(() => refreshAccountStatus(accountId), 15e3);
    }
    async function refreshAccountStatus(accountId) {
      if (!isElectron) return;
      const status = await window.aiarticle.checkAuth(accountId);
      const acc = accounts.value.find((a) => a.id === accountId);
      if (acc && acc.auth_status !== status.status) {
        await axios.put(`/api/accounts/${accountId}`, {
          auth_status: status.status,
          account_name: status.accountName || acc.account_name,
          last_auth_at: (/* @__PURE__ */ new Date()).toISOString()
        });
        await loadAccounts();
      }
    }
    async function loadAccounts() {
      try {
        const res = await axios.get("/api/accounts");
        accounts.value = filterPlatformAccounts(res.data.data || []);
      } catch {
      }
    }
    function goBack() {
      if (activeTabId.value && tabs.value.length > 1) {
        closeTab(activeTabId.value);
      } else {
        router.push("/platforms");
      }
    }
    async function addAccount() {
      try {
        await axios.post("/api/accounts", { platform_id: platformId.value, label: `${meta.value.name} ${accounts.value.length + 1}` });
        const res = await axios.get("/api/accounts");
        accounts.value = filterPlatformAccounts(res.data.data || []);
      } catch (e) {
        alert(`添加账号失败：${e?.response?.data?.message || e?.message || "未知错误"}`);
      }
    }
    async function removeAccount(accountId) {
      if (!confirm("确定删除？")) return;
      if (isElectron) await window.aiarticle.logout(accountId);
      await axios.delete(`/api/accounts/${accountId}`);
      closeTab(accountId);
      accounts.value = accounts.value.filter((a) => a.id !== accountId);
    }
    async function logoutAccount(accountId) {
      if (isElectron) await window.aiarticle.logout(accountId);
      await axios.put(`/api/accounts/${accountId}`, { auth_status: "unauthenticated" });
      const res = await axios.get("/api/accounts");
      accounts.value = filterPlatformAccounts(res.data.data || []);
    }
    const renamingId = ref(null);
    const renameVal = ref("");
    function startRename(acc) {
      renamingId.value = acc.id;
      renameVal.value = acc.label;
      nextTick(() => document.querySelector(".rename-input")?.select());
    }
    async function saveRename(id) {
      try {
        if (!renameVal.value.trim()) return;
        await axios.put(`/api/accounts/${id}`, { label: renameVal.value.trim() });
        const res = await axios.get("/api/accounts");
        accounts.value = filterPlatformAccounts(res.data.data || []);
        renamingId.value = null;
      } catch {
      }
    }
    return (_ctx, _cache) => {
      const _component_webview = resolveComponent("webview");
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("button", {
            class: "h-full flex items-center justify-center w-9 text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors flex-shrink-0",
            onClick: goBack
          }, [
            createVNode(unref(ArrowLeft), { class: "h-4 w-4" })
          ]),
          createBaseVNode("div", _hoisted_3, [
            createBaseVNode("button", {
              class: normalizeClass(["h-full flex items-center gap-1.5 px-4 text-sm font-medium border-r border-divider flex-shrink-0 min-w-[120px] transition-colors", !activeTabId.value ? "bg-white dark:bg-gray-900 text-title" : "text-hint hover:bg-gray-50 dark:hover:bg-gray-800/50"]),
              onClick: _cache[0] || (_cache[0] = ($event) => activeTabId.value = null)
            }, [
              createVNode(_sfc_main$1, {
                src: meta.value.logo,
                size: "sm"
              }, null, 8, ["src"]),
              createBaseVNode("span", _hoisted_4, toDisplayString(meta.value.name), 1),
              createBaseVNode("span", _hoisted_5, toDisplayString(accounts.value.length), 1)
            ], 2),
            (openBlock(true), createElementBlock(Fragment, null, renderList(tabs.value, (tab) => {
              return openBlock(), createElementBlock("div", {
                key: tab.accountId,
                class: normalizeClass(["h-full flex items-center gap-1.5 pl-4 pr-2 text-sm font-medium border-r border-divider cursor-pointer flex-shrink-0 min-w-[160px] max-w-[320px] transition-colors group justify-between", activeTabId.value === tab.accountId ? "bg-white dark:bg-gray-900 text-title border-b-2 border-b-primary-500" : "text-hint hover:bg-gray-50 dark:hover:bg-gray-800/50"]),
                onClick: ($event) => activeTabId.value = tab.accountId
              }, [
                createBaseVNode("span", {
                  class: normalizeClass(["h-1.5 w-1.5 rounded-full flex-shrink-0", accounts.value.find((a) => a.id === tab.accountId)?.auth_status === "authenticated" ? "bg-emerald-500" : "bg-gray-400"])
                }, null, 2),
                (openBlock(true), createElementBlock(Fragment, null, renderList(accounts.value.filter((a) => a.id === tab.accountId), (acc) => {
                  return openBlock(), createElementBlock("span", {
                    key: acc.id,
                    class: "truncate"
                  }, toDisplayString(acc.label), 1);
                }), 128)),
                tab.loading && activeTabId.value === tab.accountId ? (openBlock(), createElementBlock("span", _hoisted_7)) : createCommentVNode("", true),
                createBaseVNode("button", {
                  class: "h-4 w-4 flex items-center justify-center rounded text-hint/30 hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0",
                  onClick: withModifiers(($event) => closeTab(tab.accountId), ["stop"])
                }, [
                  createVNode(unref(X), { class: "h-3 w-3" })
                ], 8, _hoisted_8)
              ], 10, _hoisted_6);
            }), 128))
          ]),
          !activeTabId.value ? (openBlock(), createElementBlock("button", {
            key: 0,
            class: "h-8 my-auto flex items-center gap-1.5 rounded-lg bg-primary-600 px-3 text-xs font-medium text-white hover:bg-primary-500 transition-colors flex-shrink-0",
            onClick: addAccount
          }, [
            createVNode(unref(Plus), { class: "h-3.5 w-3.5" }),
            _cache[4] || (_cache[4] = createTextVNode(" 添加账号 ", -1))
          ])) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", _hoisted_9, [
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_10, [
            (openBlock(), createElementBlock(Fragment, null, renderList(3, (i) => {
              return createBaseVNode("div", {
                key: i,
                class: "skeleton h-14 rounded-lg"
              });
            }), 64))
          ])) : !activeTabId.value ? (openBlock(), createElementBlock("div", _hoisted_11, [
            accounts.value.length ? (openBlock(), createElementBlock("div", _hoisted_12, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(accounts.value, (acc) => {
                return openBlock(), createElementBlock("div", {
                  key: acc.id,
                  class: "flex items-center gap-4 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors group"
                }, [
                  createBaseVNode("span", {
                    class: normalizeClass(["h-2.5 w-2.5 rounded-full flex-shrink-0", acc.auth_status === "authenticated" ? "bg-emerald-500" : acc.auth_status === "expired" ? "bg-red-400" : "bg-gray-300 dark:bg-gray-600"])
                  }, null, 2),
                  createBaseVNode("div", {
                    class: "flex-1 min-w-0",
                    onClick: _cache[3] || (_cache[3] = withModifiers(() => {
                    }, ["stop"]))
                  }, [
                    renamingId.value === acc.id ? withDirectives((openBlock(), createElementBlock("input", {
                      key: 0,
                      "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => renameVal.value = $event),
                      class: "rename-input w-full text-sm font-medium bg-white dark:bg-gray-800 border border-divider rounded-md px-2 py-1 outline-none focus:border-primary-500",
                      onKeydown: [
                        withKeys(($event) => saveRename(acc.id), ["enter"]),
                        _cache[2] || (_cache[2] = withKeys(($event) => renamingId.value = null, ["escape"]))
                      ],
                      onBlur: ($event) => saveRename(acc.id)
                    }, null, 40, _hoisted_13)), [
                      [vModelText, renameVal.value]
                    ]) : (openBlock(), createElementBlock("p", {
                      key: 1,
                      class: "text-sm font-medium text-title hover:text-primary-600 cursor-pointer",
                      onClick: ($event) => startRename(acc)
                    }, toDisplayString(acc.label), 9, _hoisted_14)),
                    createBaseVNode("p", _hoisted_15, [
                      createTextVNode(toDisplayString(acc.auth_status === "authenticated" ? acc.account_name || "已登录" : acc.auth_status === "expired" ? "已过期" : "未登录") + " ", 1),
                      acc.last_auth_at ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                        createTextVNode(" · " + toDisplayString(new Date(acc.last_auth_at).toLocaleString("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })), 1)
                      ], 64)) : createCommentVNode("", true)
                    ])
                  ]),
                  createBaseVNode("div", _hoisted_16, [
                    createBaseVNode("button", {
                      class: normalizeClass(["inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors", acc.auth_status === "authenticated" ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-emerald-950/50" : "bg-primary-50 dark:bg-primary-950/30 text-primary-700 dark:text-primary-400 hover:bg-primary-100 dark:hover:bg-primary-950/50"]),
                      onClick: ($event) => openTab(acc)
                    }, toDisplayString(acc.auth_status === "authenticated" ? "进入" : "登录"), 11, _hoisted_17),
                    createBaseVNode("div", _hoisted_18, [
                      createBaseVNode("button", {
                        class: "h-7 w-7 flex items-center justify-center rounded-md text-hint hover:text-primary-500 hover:bg-primary-50 dark:hover:bg-primary-900/20",
                        title: "刷新状态",
                        onClick: withModifiers(($event) => {
                          refreshAccountStatus(acc.id);
                          loadAccounts();
                        }, ["stop"])
                      }, [
                        createVNode(unref(RefreshCw), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_19),
                      acc.auth_status === "authenticated" ? (openBlock(), createElementBlock("button", {
                        key: 0,
                        class: "h-7 w-7 flex items-center justify-center rounded-md text-hint hover:text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-900/20",
                        title: "登出",
                        onClick: withModifiers(($event) => logoutAccount(acc.id), ["stop"])
                      }, [
                        createVNode(unref(LogOut), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_20)) : createCommentVNode("", true),
                      createBaseVNode("button", {
                        class: "h-7 w-7 flex items-center justify-center rounded-md text-hint hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20",
                        title: "删除",
                        onClick: withModifiers(($event) => removeAccount(acc.id), ["stop"])
                      }, [
                        createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_21)
                    ])
                  ])
                ]);
              }), 128))
            ])) : (openBlock(), createElementBlock("div", _hoisted_22, [
              createBaseVNode("button", {
                class: "inline-flex items-center gap-1.5 rounded-lg bg-gray-900 dark:bg-white text-white dark:text-gray-900 px-4 py-2 text-sm font-medium hover:opacity-90",
                onClick: addAccount
              }, [
                createVNode(unref(Plus), { class: "h-4 w-4" }),
                _cache[5] || (_cache[5] = createTextVNode(" 添加账号", -1))
              ])
            ]))
          ])) : (openBlock(true), createElementBlock(Fragment, { key: 2 }, renderList(tabs.value, (tab) => {
            return withDirectives((openBlock(), createElementBlock("div", {
              key: tab.accountId,
              class: "h-full flex flex-col relative"
            }, [
              tab.loading ? (openBlock(), createElementBlock("div", _hoisted_23, [
                createBaseVNode("div", _hoisted_24, [
                  _cache[6] || (_cache[6] = createBaseVNode("div", { class: "h-8 w-8 border-2 border-primary-500/30 border-t-primary-500 rounded-full animate-spin" }, null, -1)),
                  createBaseVNode("p", _hoisted_25, " 正在加载 " + toDisplayString(accounts.value.find((a) => a.id === tab.accountId)?.label || "") + " 的 " + toDisplayString(meta.value.name) + "... ", 1)
                ])
              ])) : createCommentVNode("", true),
              isElectron ? (openBlock(), createBlock(_component_webview, {
                key: 1,
                src: meta.value.url,
                partition: partition(tab.accountId),
                class: "flex-1 w-full",
                allowpopups: "",
                onDidFinishLoad: ($event) => onWebviewLoad(tab.accountId)
              }, null, 8, ["src", "partition", "onDidFinishLoad"])) : (openBlock(), createElementBlock("iframe", {
                key: 2,
                src: meta.value.url,
                class: "flex-1 w-full border-0",
                sandbox: "allow-same-origin allow-scripts allow-forms allow-popups",
                onLoad: ($event) => onWebviewLoad(tab.accountId)
              }, null, 40, _hoisted_26))
            ])), [
              [vShow, activeTabId.value === tab.accountId]
            ]);
          }), 128))
        ])
      ]);
    };
  }
});
export {
  _sfc_main as default
};
