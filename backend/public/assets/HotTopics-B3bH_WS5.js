import { d as defineComponent, v as watch, o as onMounted, a as onUnmounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, l as Flame, t as toDisplayString, s as normalizeClass, n as normalizeStyle, F as Fragment, j as renderList, x as withDirectives, y as vModelText, g as createCommentVNode, p as ref, z as nextTick, A as computed, m as useRouter } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
const _hoisted_1 = { class: "flex items-center justify-between py-2.5 mb-2.5" };
const _hoisted_2 = { class: "flex items-center gap-2" };
const _hoisted_3 = { class: "flex items-center gap-1.5 text-xs text-hint" };
const _hoisted_4 = { class: "hidden sm:inline" };
const _hoisted_5 = { class: "flex items-center justify-between" };
const _hoisted_6 = { class: "flex items-center gap-3" };
const _hoisted_7 = ["onClick"];
const _hoisted_8 = ["onClick"];
const _hoisted_9 = { class: "flex items-center gap-2 flex-shrink-0" };
const _hoisted_10 = { class: "text-[10px] text-hint/50 hidden sm:inline" };
const _hoisted_11 = {
  key: 0,
  class: "space-y-3"
};
const _hoisted_12 = {
  key: 1,
  class: "space-y-2"
};
const _hoisted_13 = { class: "min-w-0 flex-1" };
const _hoisted_14 = { class: "truncate text-sm font-medium text-title" };
const _hoisted_15 = { class: "mt-1 flex items-center gap-2" };
const _hoisted_16 = { class: "text-xs text-hint" };
const _hoisted_17 = ["onClick"];
const _hoisted_18 = {
  key: 0,
  class: "flex flex-col items-center py-16 text-hint"
};
const _hoisted_19 = { class: "text-center text-xs text-hint mt-4" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "HotTopics",
  setup(__props) {
    const router = useRouter();
    const sources = ["全部", "微博", "百度", "头条", "B站", "掘金", "CSDN", "抖音", "贴吧", "豆瓣", "电竞", "知乎"];
    const activeSource = ref("全部");
    const categories = ["全部", "科技", "娱乐", "体育", "财经", "游戏", "教育", "社会", "生活"];
    const activeCategory = ref("全部");
    const filterMode = ref("source");
    const searchQuery = ref("");
    const autoRefresh = ref(true);
    const countdown = ref(1800);
    const items = ref([]);
    const loading = ref(true);
    let timer = null;
    const scrolled = ref(false);
    function onPageScroll(e) {
      const target = e.target;
      scrolled.value = target.scrollTop > 40;
    }
    const tabGroupRef = ref(null);
    const tabRefs = {};
    const pillLeft = ref(0);
    const pillWidth = ref(0);
    function setTabRef(key, el) {
      if (el) tabRefs[key] = el;
    }
    function updatePill() {
      nextTick(() => {
        const key = filterMode.value === "source" ? activeSource.value : activeCategory.value;
        const activeEl = tabRefs[key];
        const container = tabGroupRef.value;
        if (container && activeEl) {
          pillLeft.value = activeEl.offsetLeft;
          pillWidth.value = activeEl.offsetWidth;
        }
      });
    }
    watch([activeSource, activeCategory, filterMode], () => {
      setTimeout(updatePill, 50);
    });
    watch(scrolled, () => {
      setTimeout(updatePill, 50);
    });
    watch(filterMode, () => {
      if (filterMode.value === "category") {
        activeCategory.value = "全部";
      } else {
        activeSource.value = "全部";
      }
      nextTick(() => {
        setTimeout(updatePill, 100);
      });
      fetchHotData();
    });
    onMounted(() => {
      updatePill();
    });
    const categoryKeywords = {
      科技: ["AI", "人工智能", "大模型", "芯片", "5G", "量子", "自动驾驶", "机器人", "Apple", "华为", "小米", "OpenAI", "GPT", "编程", "代码", "开源", "服务器", "云计算", "数据库", "前端", "后端"],
      娱乐: ["综艺", "明星", "演唱会", "八卦", "电影", "电视剧", "网剧", "票房", "偶像", "选秀", "演员", "歌手", "绯闻", "网红", "脱口秀"],
      体育: ["NBA", "足球", "世界杯", "奥运会", "CBA", "中超", "英超", "西甲", "欧冠", "女排", "乒乓", "游泳", "田径", "马拉松", "F1", "网球", "羽毛球"],
      财经: ["股市", "A股", "基金", "比特币", "房价", "利率", "央行", "美联储", "GDP", "通胀", "加息", "降息", "理财", "投资", "IPO", "上市", "市值", "财报"],
      游戏: ["LOL", "王者荣耀", "原神", "吃鸡", "DOTA2", "CS2", "APEX", "Switch", "PS5", "Steam", "手游", "端游", "电竞", "LPL", "KPL", "S赛", "TI", "崩坏"],
      教育: ["高考", "考研", "留学", "大学", "专业", "就业", "公务员", "考试", "录取", "分数线", "学区房", "鸡娃", "双减"],
      社会: ["警方", "通报", "事故", "地震", "火灾", "台风", "政策", "法院", "判刑", "维权", "消费者", "食品安全", "医疗", "环保"],
      生活: ["美食", "旅游", "穿搭", "美妆", "健身", "减肥", "宠物", "家居", "装修", "育儿", "结婚", "相亲", "养老", "医保", "社保", "睡眠", "心理"]
    };
    const sourceMap = {
      "全部": "all",
      "微博": "weibo",
      "知乎": "zhihu",
      "百度": "baidu",
      "头条": "toutiao",
      "B站": "bilibili",
      "掘金": "juejin",
      "CSDN": "csdn",
      "抖音": "douyin",
      "贴吧": "tieba",
      "豆瓣": "douban",
      "电竞": "esports"
    };
    const filteredItems = computed(() => {
      let list = items.value;
      if (searchQuery.value) list = list.filter((i) => i.title.includes(searchQuery.value));
      if (activeCategory.value !== "全部") {
        const keywords = categoryKeywords[activeCategory.value] || [];
        list = list.filter((i) => keywords.some((kw) => i.title.includes(kw)));
      }
      return list.slice(0, 30);
    });
    const sourceColors = {
      weibo: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
      zhihu: "bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400",
      baidu: "bg-orange-50 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400",
      toutiao: "bg-rose-50 text-rose-700 dark:bg-rose-900/20 dark:text-rose-400",
      bilibili: "bg-pink-50 text-pink-700 dark:bg-pink-900/20 dark:text-pink-400",
      juejin: "bg-sky-50 text-sky-700 dark:bg-sky-900/20 dark:text-sky-400",
      csdn: "bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400",
      douyin: "bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-900/20 dark:text-fuchsia-400",
      tieba: "bg-lime-50 text-lime-700 dark:bg-lime-900/20 dark:text-lime-400",
      douban: "bg-green-50 text-green-700 dark:bg-green-900/20 dark:text-green-400",
      esports: "bg-purple-50 text-purple-700 dark:bg-purple-900/20 dark:text-purple-400"
    };
    const sourceLabels = {
      weibo: "微博",
      zhihu: "知乎",
      baidu: "百度",
      toutiao: "头条",
      bilibili: "B站",
      juejin: "掘金",
      csdn: "CSDN",
      douyin: "抖音",
      tieba: "贴吧",
      douban: "豆瓣",
      esports: "电竞"
    };
    async function fetchHotData() {
      loading.value = true;
      try {
        const source = filterMode.value === "category" ? "all" : sourceMap[activeSource.value] || "all";
        const res = await axios.get(`/api/hot?source=${source}`);
        const data = res.data.data;
        if (data.items) {
          items.value = data.items;
        } else if (data.all) {
          const merged = [];
          for (const key of Object.keys(data.all)) merged.push(...data.all[key]);
          items.value = merged.sort((a, b) => (b.热度 || 0) - (a.热度 || 0));
        }
      } catch {
      }
      loading.value = false;
    }
    function startWriting(item) {
      router.push({ path: "/write", query: { topic: item.title, source: item.source } });
    }
    function toggleAutoRefresh() {
      autoRefresh.value = !autoRefresh.value;
      if (autoRefresh.value) countdown.value = 1800;
    }
    function formatTime(seconds) {
      const m = Math.floor(seconds / 60);
      const s = seconds % 60;
      return `${m}:${String(s).padStart(2, "0")}`;
    }
    function formatHeat(h) {
      if (!h || isNaN(h)) return "—";
      if (h >= 1e4) return (h / 1e4).toFixed(1) + "万";
      return String(h);
    }
    onMounted(() => {
      fetchHotData();
      const el = document.querySelector(".h-full.overflow-y-auto");
      if (el) el.addEventListener("scroll", onPageScroll);
      timer = setInterval(() => {
        if (autoRefresh.value) {
          countdown.value--;
          if (countdown.value <= 0) {
            fetchHotData();
            countdown.value = 1800;
          }
        }
      }, 1e3);
    });
    onUnmounted(() => {
      if (timer) clearInterval(timer);
      const el = document.querySelector(".h-full.overflow-y-auto");
      if (el) el.removeEventListener("scroll", onPageScroll);
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", null, [
        createBaseVNode("div", _hoisted_1, [
          createBaseVNode("div", _hoisted_2, [
            createVNode(unref(Flame), { class: "h-5 w-5 text-amber-500 flex-shrink-0" }),
            _cache[2] || (_cache[2] = createBaseVNode("h1", { class: "font-display text-xl font-bold text-title" }, "热点广场", -1))
          ]),
          createBaseVNode("div", _hoisted_3, [
            createBaseVNode("span", _hoisted_4, toDisplayString(autoRefresh.value ? `下次刷新: ${formatTime(countdown.value)}` : "已暂停"), 1),
            createBaseVNode("button", {
              class: normalizeClass(["rounded-md px-2.5 py-1 transition-all duration-300", autoRefresh.value ? "bg-primary-50 text-primary-600" : "bg-gray-100 dark:bg-gray-800 text-body"]),
              onClick: toggleAutoRefresh
            }, toDisplayString(autoRefresh.value ? "暂停" : "继续"), 3),
            createBaseVNode("button", {
              class: "rounded-md bg-gray-100 dark:bg-gray-800 text-body hover:bg-gray-200 px-2.5 py-1 transition-all duration-300",
              onClick: fetchHotData
            }, "刷新")
          ])
        ]),
        createBaseVNode("div", {
          class: normalizeClass(["hidden lg:block sticky z-20 -mx-4 lg:-mx-6 px-4 lg:px-6 transition-colors duration-300 ease-out border-b -top-4 lg:-top-6 py-3", scrolled.value ? "bg-card border-divider" : "bg-transparent border-transparent"])
        }, [
          createBaseVNode("div", _hoisted_5, [
            createBaseVNode("div", _hoisted_6, [
              filterMode.value === "source" ? (openBlock(), createElementBlock("div", {
                key: 0,
                ref_key: "tabGroupRef",
                ref: tabGroupRef,
                class: "tab-group"
              }, [
                createBaseVNode("div", {
                  class: "tab-pill",
                  style: normalizeStyle({ left: pillLeft.value + "px", width: pillWidth.value + "px" })
                }, null, 4),
                (openBlock(), createElementBlock(Fragment, null, renderList(sources, (s) => {
                  return createBaseVNode("button", {
                    key: s,
                    ref_for: true,
                    ref: (el) => setTabRef(s, el),
                    class: normalizeClass(["tab-item", { active: activeSource.value === s }]),
                    onClick: ($event) => {
                      activeSource.value = s;
                      fetchHotData();
                    }
                  }, toDisplayString(s), 11, _hoisted_7);
                }), 64))
              ], 512)) : (openBlock(), createElementBlock("div", {
                key: 1,
                ref_key: "tabGroupRef",
                ref: tabGroupRef,
                class: "tab-group"
              }, [
                createBaseVNode("div", {
                  class: "tab-pill",
                  style: normalizeStyle({ left: pillLeft.value + "px", width: pillWidth.value + "px" })
                }, null, 4),
                (openBlock(), createElementBlock(Fragment, null, renderList(categories, (c) => {
                  return createBaseVNode("button", {
                    key: c,
                    ref_for: true,
                    ref: (el) => setTabRef(c, el),
                    class: normalizeClass(["tab-item", { active: activeCategory.value === c }]),
                    onClick: ($event) => activeCategory.value = c
                  }, toDisplayString(c), 11, _hoisted_8);
                }), 64))
              ], 512))
            ]),
            createBaseVNode("div", _hoisted_9, [
              createBaseVNode("span", _hoisted_10, toDisplayString(filterMode.value === "source" ? "平台" : "分类"), 1),
              createBaseVNode("button", {
                class: normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors", filterMode.value === "category" ? "bg-primary-500" : "bg-gray-300 dark:bg-gray-600"]),
                onClick: _cache[0] || (_cache[0] = ($event) => filterMode.value = filterMode.value === "source" ? "category" : "source")
              }, [
                createBaseVNode("span", {
                  class: normalizeClass(["inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm", filterMode.value === "category" ? "translate-x-[18px]" : "translate-x-[3px]"])
                }, null, 2)
              ], 2),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => searchQuery.value = $event),
                type: "text",
                placeholder: "搜索...",
                class: "w-28 px-2 py-1.5 text-xs rounded-lg border border-gray-300 outline-none"
              }, null, 512), [
                [vModelText, searchQuery.value]
              ])
            ])
          ])
        ], 2),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_11, [
          (openBlock(), createElementBlock(Fragment, null, renderList(5, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "skeleton h-16"
            });
          }), 64))
        ])) : (openBlock(), createElementBlock("div", _hoisted_12, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(filteredItems.value, (item, idx) => {
            return openBlock(), createElementBlock("div", {
              key: item.id,
              class: "flex items-center gap-4 card p-4 card-hover"
            }, [
              createBaseVNode("span", {
                class: normalizeClass(["flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg font-bold", idx < 3 ? "font-display text-lg text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20" : "text-sm text-hint bg-gray-50 dark:bg-gray-800"])
              }, toDisplayString(idx + 1), 3),
              createBaseVNode("div", _hoisted_13, [
                createBaseVNode("p", _hoisted_14, toDisplayString(item.title), 1),
                createBaseVNode("div", _hoisted_15, [
                  createBaseVNode("span", {
                    class: normalizeClass(["inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium", sourceColors[item.source] || "bg-gray-100 dark:bg-gray-800 text-body"])
                  }, toDisplayString(sourceLabels[item.source] || item.source), 3),
                  createBaseVNode("span", _hoisted_16, toDisplayString(formatHeat(item.热度)) + " 热度", 1)
                ])
              ]),
              createBaseVNode("button", {
                class: "flex-shrink-0 rounded-lg bg-primary-50 px-4 py-2 text-sm font-medium text-primary-600 transition-colors hover:bg-primary-100",
                onClick: ($event) => startWriting(item)
              }, "开始写作", 8, _hoisted_17)
            ]);
          }), 128)),
          !filteredItems.value.length ? (openBlock(), createElementBlock("div", _hoisted_18, [
            createVNode(unref(Flame), { class: "mb-3 h-10 w-10 text-gray-300" }),
            _cache[3] || (_cache[3] = createBaseVNode("p", { class: "text-sm" }, "暂无热搜数据", -1))
          ])) : createCommentVNode("", true)
        ])),
        createBaseVNode("div", _hoisted_19, "已加载 " + toDisplayString(filteredItems.value.length) + " 条热点", 1)
      ]);
    };
  }
});
export {
  _sfc_main as default
};
