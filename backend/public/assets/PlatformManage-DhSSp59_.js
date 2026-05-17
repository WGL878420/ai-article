import { d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, t as toDisplayString, F as Fragment, j as renderList, p as ref, A as computed, m as useRouter, n as normalizeStyle, f as createVNode, a4 as _sfc_main$1, i as createTextVNode, V as withModifiers, u as unref, g as createCommentVNode, s as normalizeClass, a5 as ChevronRight } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "text-sm text-hint mt-0.5" };
const _hoisted_3 = {
  key: 0,
  class: "space-y-2"
};
const _hoisted_4 = {
  key: 1,
  class: "rounded-xl border border-divider overflow-hidden"
};
const _hoisted_5 = { class: "w-full" };
const _hoisted_6 = { class: "divide-y divide-divider" };
const _hoisted_7 = ["onClick"];
const _hoisted_8 = { class: "px-5 py-3" };
const _hoisted_9 = { class: "py-3" };
const _hoisted_10 = { class: "text-sm font-medium text-title" };
const _hoisted_11 = { class: "text-xs text-hint" };
const _hoisted_12 = { class: "px-5 py-3 hidden sm:table-cell" };
const _hoisted_13 = {
  key: 0,
  class: "text-sm text-body font-medium"
};
const _hoisted_14 = {
  key: 1,
  class: "text-xs text-hint"
};
const _hoisted_15 = { class: "px-5 py-3 hidden md:table-cell" };
const _hoisted_16 = { class: "flex items-center gap-1.5" };
const _hoisted_17 = {
  key: 0,
  class: "text-xs text-hint"
};
const _hoisted_18 = {
  key: 1,
  class: "text-[10px] text-hint"
};
const _hoisted_19 = { class: "px-5 py-3 text-right" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "PlatformManage",
  setup(__props) {
    const router = useRouter();
    const platforms = ref([]);
    const accounts = ref([]);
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
    onMounted(async () => {
      try {
        const res = await axios.get("/api/platforms");
        if (res.data.data?.length) {
          platforms.value = res.data.data;
        } else {
          platforms.value = Object.entries(platformMeta).map(([k, v], i) => ({
            id: i + 1,
            name: v.name,
            type: k,
            auth_status: "unauthorized",
            auth_info: null,
            status: "enabled",
            last_auth_at: null,
            createdAt: (/* @__PURE__ */ new Date()).toISOString(),
            updatedAt: (/* @__PURE__ */ new Date()).toISOString()
          }));
        }
        await loadAccounts();
      } catch {
        platforms.value = Object.entries(platformMeta).map(([k, v], i) => ({
          id: i + 1,
          name: v.name,
          type: k,
          auth_status: "unauthorized",
          auth_info: null,
          status: "enabled",
          last_auth_at: null,
          createdAt: (/* @__PURE__ */ new Date()).toISOString(),
          updatedAt: (/* @__PURE__ */ new Date()).toISOString()
        }));
      }
      if (isElectron) await syncAuthStatus();
      loading.value = false;
    });
    async function loadAccounts() {
      try {
        const res = await axios.get("/api/accounts");
        accounts.value = res.data.data || [];
      } catch {
        accounts.value = [];
      }
    }
    async function syncAuthStatus() {
      if (!isElectron) return;
      try {
        const all = await window.aiarticle.getAllAuthStatus();
        for (const s of all) {
          const acc = accounts.value.find((a) => a.id === s.accountId);
          if (acc && acc.auth_status !== s.status) {
            await axios.put(`/api/accounts/${s.accountId}`, { auth_status: s.status, account_name: s.accountName || acc.account_name });
          }
        }
        await loadAccounts();
      } catch {
      }
    }
    function getPlatformAccounts(p) {
      const pid = p.id;
      const ptype = p.type;
      return accounts.value.filter((a) => a.platform_id === pid || a.platform?.type === ptype);
    }
    function getMeta(type) {
      return platformMeta[type] || { name: type, url: "", logo: "", color: "#6B7280" };
    }
    const authCount = computed(() => accounts.value.filter((a) => a.auth_status === "authenticated").length);
    function openPlatform(p) {
      router.push(`/platforms/${p.id}`);
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", null, [
          _cache[1] || (_cache[1] = createBaseVNode("h1", { class: "text-lg font-semibold text-title" }, "平台管理", -1)),
          createBaseVNode("p", _hoisted_2, toDisplayString(accounts.value.length) + " 个账号 · " + toDisplayString(authCount.value) + " 个已登录", 1)
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, [
          (openBlock(), createElementBlock(Fragment, null, renderList(5, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "skeleton h-14 rounded-lg"
            });
          }), 64))
        ])) : (openBlock(), createElementBlock("div", _hoisted_4, [
          createBaseVNode("table", _hoisted_5, [
            _cache[2] || (_cache[2] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "border-b border-divider bg-canvas/50 text-left" }, [
                createBaseVNode("th", { class: "px-5 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide w-10" }),
                createBaseVNode("th", { class: "px-0 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide" }, "平台"),
                createBaseVNode("th", { class: "px-5 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide hidden sm:table-cell w-32" }, "账号数"),
                createBaseVNode("th", { class: "px-5 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide hidden md:table-cell w-40" }, "状态"),
                createBaseVNode("th", { class: "px-5 py-2.5 text-[11px] font-medium text-hint/60 tracking-wide w-10" })
              ])
            ], -1)),
            createBaseVNode("tbody", _hoisted_6, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(platforms.value, (p) => {
                return openBlock(), createElementBlock("tr", {
                  key: p.id,
                  class: "group hover:bg-gray-50/50 dark:hover:bg-gray-800/30 transition-colors cursor-pointer",
                  onClick: ($event) => openPlatform(p)
                }, [
                  createBaseVNode("td", _hoisted_8, [
                    createBaseVNode("div", {
                      class: "flex h-8 w-8 items-center justify-center rounded-lg overflow-hidden flex-shrink-0",
                      style: normalizeStyle({ background: `linear-gradient(135deg, ${getMeta(p.type).color}22, ${getMeta(p.type).color}11)` })
                    }, [
                      createVNode(_sfc_main$1, {
                        src: getMeta(p.type).logo,
                        name: p.type,
                        size: "sm"
                      }, null, 8, ["src", "name"])
                    ], 4)
                  ]),
                  createBaseVNode("td", _hoisted_9, [
                    createBaseVNode("p", _hoisted_10, toDisplayString(p.name), 1),
                    createBaseVNode("p", _hoisted_11, [
                      createTextVNode(toDisplayString(getMeta(p.type).name) + " ", 1),
                      p.type === "weixin" ? (openBlock(), createElementBlock("span", {
                        key: 0,
                        class: "ml-1.5 inline-flex items-center gap-0.5 text-[10px] text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30 rounded-full px-1.5 py-0.5 cursor-pointer hover:underline",
                        onClick: _cache[0] || (_cache[0] = withModifiers(($event) => unref(router).push("/wechat-accounts"), ["stop"]))
                      }, "API 发布")) : createCommentVNode("", true)
                    ])
                  ]),
                  createBaseVNode("td", _hoisted_12, [
                    getPlatformAccounts(p).length ? (openBlock(), createElementBlock("span", _hoisted_13, toDisplayString(getPlatformAccounts(p).length), 1)) : (openBlock(), createElementBlock("span", _hoisted_14, "—"))
                  ]),
                  createBaseVNode("td", _hoisted_15, [
                    createBaseVNode("div", _hoisted_16, [
                      (openBlock(true), createElementBlock(Fragment, null, renderList(getPlatformAccounts(p).slice(0, 5), (acc) => {
                        return openBlock(), createElementBlock("span", {
                          key: acc.id,
                          class: normalizeClass(["h-2 w-2 rounded-full", acc.auth_status === "authenticated" ? "bg-emerald-500" : acc.auth_status === "expired" ? "bg-red-400" : "bg-gray-300 dark:bg-gray-600"])
                        }, null, 2);
                      }), 128)),
                      getPlatformAccounts(p).length === 0 ? (openBlock(), createElementBlock("span", _hoisted_17, "未添加")) : getPlatformAccounts(p).length > 5 ? (openBlock(), createElementBlock("span", _hoisted_18, "+" + toDisplayString(getPlatformAccounts(p).length - 5), 1)) : createCommentVNode("", true)
                    ])
                  ]),
                  createBaseVNode("td", _hoisted_19, [
                    createVNode(unref(ChevronRight), { class: "h-4 w-4 text-hint/20 group-hover:text-hint/50 transition-colors inline-block" })
                  ])
                ], 8, _hoisted_7);
              }), 128))
            ])
          ])
        ]))
      ]);
    };
  }
});
export {
  _sfc_main as default
};
