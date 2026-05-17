import { d as defineComponent, v as watch, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, Y as FolderOpen, t as toDisplayString, n as normalizeStyle, s as normalizeClass, i as createTextVNode, k as FileText, Z as ChartColumn, x as withDirectives, y as vModelText, U as vModelSelect, F as Fragment, j as renderList, g as createCommentVNode, m as useRouter, p as ref, z as nextTick, A as computed, $ as Clock } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { P as Plus } from "./plus-CjbLQVnS.js";
import { S as Search } from "./search-IaKtEsUF.js";
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-0.5 text-xs font-medium text-hint" };
const _hoisted_5 = { class: "flex items-center gap-2" };
const _hoisted_6 = { class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" };
const _hoisted_7 = { class: "card p-4" };
const _hoisted_8 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_9 = { class: "font-display text-2xl font-bold text-title" };
const _hoisted_10 = { class: "card p-4 bg-amber-50/50 dark:bg-amber-900/10 border-0" };
const _hoisted_11 = { class: "font-display text-2xl font-bold text-amber-900 dark:text-amber-200" };
const _hoisted_12 = { class: "card p-4 bg-emerald-50/50 dark:bg-emerald-900/10 border-0" };
const _hoisted_13 = { class: "font-display text-2xl font-bold text-emerald-900 dark:text-emerald-200" };
const _hoisted_14 = { class: "card p-4" };
const _hoisted_15 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_16 = { class: "font-display text-2xl font-bold text-title" };
const _hoisted_17 = { class: "flex items-center gap-3" };
const _hoisted_18 = { class: "relative flex-1 max-w-sm" };
const _hoisted_19 = {
  key: 0,
  class: "grid grid-cols-3 gap-4"
};
const _hoisted_20 = {
  key: 1,
  class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
};
const _hoisted_21 = ["onClick"];
const _hoisted_22 = { class: "flex items-start justify-between mb-3" };
const _hoisted_23 = { class: "font-semibold text-title line-clamp-2 flex-1 pr-2" };
const _hoisted_24 = { class: "flex items-center gap-1.5 flex-shrink-0" };
const _hoisted_25 = ["onClick"];
const _hoisted_26 = { class: "text-sm text-hint line-clamp-2 mb-4" };
const _hoisted_27 = { class: "flex items-center justify-between text-xs text-hint" };
const _hoisted_28 = { class: "flex items-center gap-3" };
const _hoisted_29 = { class: "inline-flex items-center gap-1" };
const _hoisted_30 = {
  key: 0,
  class: "inline-flex items-center gap-1"
};
const _hoisted_31 = {
  key: 0,
  class: "col-span-3 flex flex-col items-center py-20 text-center"
};
const _hoisted_32 = {
  key: 2,
  class: "card shadow-sm overflow-hidden"
};
const _hoisted_33 = {
  key: 0,
  class: "w-full"
};
const _hoisted_34 = ["onClick"];
const _hoisted_35 = { class: "px-5 py-3.5" };
const _hoisted_36 = { class: "font-medium text-title truncate max-w-sm" };
const _hoisted_37 = { class: "mt-0.5 text-xs text-hint truncate max-w-sm" };
const _hoisted_38 = { class: "px-5 py-3.5" };
const _hoisted_39 = { class: "px-5 py-3.5 text-body" };
const _hoisted_40 = { class: "px-5 py-3.5 text-body" };
const _hoisted_41 = { class: "px-5 py-3.5 text-hint text-xs" };
const _hoisted_42 = { class: "px-2 py-3.5 text-right" };
const _hoisted_43 = ["onClick"];
const _hoisted_44 = {
  key: 1,
  class: "flex flex-col items-center py-20 text-center"
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "ArticleList",
  setup(__props) {
    const router = useRouter();
    const articles = ref([]);
    const loading = ref(true);
    const searchQuery = ref("");
    const statusFilter = ref("");
    const viewMode = ref("grid");
    const viewModeTabRef = ref(null);
    const viewTabRefs = {};
    const viewPillLeft = ref(0);
    const viewPillWidth = ref(0);
    function setViewTabRef(mode, el) {
      if (el) viewTabRefs[mode] = el;
    }
    function updateViewPill() {
      nextTick(() => {
        const container = viewModeTabRef.value;
        const activeEl = viewTabRefs[viewMode.value];
        if (container && activeEl) {
          viewPillLeft.value = activeEl.offsetLeft;
          viewPillWidth.value = activeEl.offsetWidth;
        }
      });
    }
    watch(viewMode, updateViewPill);
    onMounted(async () => {
      updateViewPill();
      try {
        const res = await axios.get("/api/articles", { params: { pageSize: 200 } });
        const data = res.data.data;
        articles.value = data.list || data.rows || [];
      } catch {
      }
      loading.value = false;
    });
    const filteredArticles = computed(() => {
      let list = articles.value;
      if (searchQuery.value) list = list.filter((a) => a.title.includes(searchQuery.value));
      if (statusFilter.value) list = list.filter((a) => a.status === statusFilter.value);
      return list;
    });
    const stats = computed(() => ({
      total: filteredArticles.value.length,
      drafts: filteredArticles.value.filter((a) => a.status === "draft").length,
      published: filteredArticles.value.filter((a) => a.status === "published").length,
      totalTokens: filteredArticles.value.reduce((s, a) => s + a.total_tokens, 0)
    }));
    const statusLabels = {
      draft: "草稿",
      published: "已发布",
      failed: "失败"
    };
    const statusDots = {
      draft: "bg-amber-500",
      published: "bg-emerald-500",
      failed: "bg-red-500"
    };
    function formatDate(d) {
      try {
        return new Date(d).toLocaleDateString("zh-CN", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
      } catch {
        return d;
      }
    }
    function getWordCount(a) {
      return a.content?.replace(/\s/g, "").length || 0;
    }
    async function deleteArticle(a, event) {
      event.stopPropagation();
      if (!confirm(`确定要删除文章「${a.title}」吗？此操作不可撤销。`)) return;
      try {
        await axios.delete(`/api/articles/${a.id}`);
        articles.value = articles.value.filter((x) => x.id !== a.id);
      } catch (e) {
        alert("删除失败");
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(FolderOpen), { class: "h-6 w-6 text-primary-500" }),
            _cache[7] || (_cache[7] = createBaseVNode("h1", { class: "text-2xl font-bold text-title" }, "文章管理", -1)),
            createBaseVNode("span", _hoisted_4, toDisplayString(stats.value.total) + " 篇", 1)
          ]),
          createBaseVNode("div", _hoisted_5, [
            createBaseVNode("div", {
              ref_key: "viewModeTabRef",
              ref: viewModeTabRef,
              class: "tab-group"
            }, [
              createBaseVNode("div", {
                class: "tab-pill",
                style: normalizeStyle({ left: viewPillLeft.value + "px", width: viewPillWidth.value + "px" })
              }, null, 4),
              createBaseVNode("button", {
                ref: (el) => setViewTabRef("grid", el),
                class: normalizeClass(["tab-item", { active: viewMode.value === "grid" }]),
                onClick: _cache[0] || (_cache[0] = ($event) => viewMode.value = "grid")
              }, "卡片", 2),
              createBaseVNode("button", {
                ref: (el) => setViewTabRef("list", el),
                class: normalizeClass(["tab-item", { active: viewMode.value === "list" }]),
                onClick: _cache[1] || (_cache[1] = ($event) => viewMode.value = "list")
              }, "列表", 2)
            ], 512),
            createBaseVNode("button", {
              class: "rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 active:scale-[0.98] transition-all",
              onClick: _cache[2] || (_cache[2] = ($event) => unref(router).push("/write"))
            }, [
              createVNode(unref(Plus), { class: "inline h-4 w-4 mr-1" }),
              _cache[8] || (_cache[8] = createTextVNode("新建文章 ", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_6, [
          createBaseVNode("div", _hoisted_7, [
            createBaseVNode("div", _hoisted_8, [
              createVNode(unref(FileText), { class: "h-4 w-4 text-hint" }),
              _cache[9] || (_cache[9] = createBaseVNode("span", { class: "text-xs text-hint" }, "全部", -1))
            ]),
            createBaseVNode("p", _hoisted_9, toDisplayString(stats.value.total), 1)
          ]),
          createBaseVNode("div", _hoisted_10, [
            _cache[10] || (_cache[10] = createBaseVNode("div", { class: "flex items-center gap-2 mb-1" }, [
              createBaseVNode("span", { class: "h-2 w-2 rounded-full bg-amber-500 inline-block" }),
              createBaseVNode("span", { class: "text-xs text-amber-700 dark:text-amber-400" }, "草稿")
            ], -1)),
            createBaseVNode("p", _hoisted_11, toDisplayString(stats.value.drafts), 1)
          ]),
          createBaseVNode("div", _hoisted_12, [
            _cache[11] || (_cache[11] = createBaseVNode("div", { class: "flex items-center gap-2 mb-1" }, [
              createBaseVNode("span", { class: "h-2 w-2 rounded-full bg-emerald-500 inline-block" }),
              createBaseVNode("span", { class: "text-xs text-emerald-700 dark:text-emerald-400" }, "已发布")
            ], -1)),
            createBaseVNode("p", _hoisted_13, toDisplayString(stats.value.published), 1)
          ]),
          createBaseVNode("div", _hoisted_14, [
            createBaseVNode("div", _hoisted_15, [
              createVNode(unref(ChartColumn), { class: "h-4 w-4 text-hint" }),
              _cache[12] || (_cache[12] = createBaseVNode("span", { class: "text-xs text-hint" }, "总 Token", -1))
            ]),
            createBaseVNode("p", _hoisted_16, toDisplayString(stats.value.totalTokens.toLocaleString()), 1)
          ])
        ]),
        createBaseVNode("div", _hoisted_17, [
          createBaseVNode("div", _hoisted_18, [
            createVNode(unref(Search), { class: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" }),
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => searchQuery.value = $event),
              type: "text",
              placeholder: "搜索文章标题...",
              class: "input pl-9"
            }, null, 512), [
              [vModelText, searchQuery.value]
            ])
          ]),
          withDirectives(createBaseVNode("select", {
            "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => statusFilter.value = $event),
            class: "input"
          }, [..._cache[13] || (_cache[13] = [
            createBaseVNode("option", { value: "" }, "全部状态", -1),
            createBaseVNode("option", { value: "draft" }, "草稿", -1),
            createBaseVNode("option", { value: "published" }, "已发布", -1),
            createBaseVNode("option", { value: "failed" }, "失败", -1)
          ])], 512), [
            [vModelSelect, statusFilter.value]
          ])
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_19, [
          (openBlock(), createElementBlock(Fragment, null, renderList(6, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "h-40 animate-pulse rounded-xl bg-gray-100"
            });
          }), 64))
        ])) : viewMode.value === "grid" ? (openBlock(), createElementBlock("div", _hoisted_20, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(filteredArticles.value, (a) => {
            return openBlock(), createElementBlock("div", {
              key: a.id,
              class: "card card-hover p-5 cursor-pointer",
              onClick: ($event) => unref(router).push(`/articles/${a.id}`)
            }, [
              createBaseVNode("div", _hoisted_22, [
                createBaseVNode("h3", _hoisted_23, toDisplayString(a.title), 1),
                createBaseVNode("div", _hoisted_24, [
                  createBaseVNode("span", {
                    class: normalizeClass(["tag", a.status === "draft" ? "tag-amber" : a.status === "published" ? "tag-emerald" : a.status === "failed" ? "tag-red" : "tag-neutral"])
                  }, [
                    createBaseVNode("span", {
                      class: normalizeClass(["inline-block h-1.5 w-1.5 rounded-full mr-1", statusDots[a.status] || "bg-gray-500"])
                    }, null, 2),
                    createTextVNode(toDisplayString(statusLabels[a.status] || a.status), 1)
                  ], 2),
                  createBaseVNode("button", {
                    class: "rounded-md px-2 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors",
                    onClick: ($event) => deleteArticle(a, $event)
                  }, " 删除 ", 8, _hoisted_25)
                ])
              ]),
              createBaseVNode("p", _hoisted_26, toDisplayString(a.summary || a.content?.slice(0, 120)?.replace(/[#*`\[\]()>\!\-\n]/g, "") || "暂无内容预览..."), 1),
              createBaseVNode("div", _hoisted_27, [
                createBaseVNode("div", _hoisted_28, [
                  createBaseVNode("span", _hoisted_29, [
                    createVNode(unref(FileText), { class: "h-3 w-3" }),
                    createTextVNode(toDisplayString(getWordCount(a).toLocaleString()) + " 字", 1)
                  ]),
                  a.read_time ? (openBlock(), createElementBlock("span", _hoisted_30, [
                    createVNode(unref(Clock), { class: "h-3 w-3" }),
                    createTextVNode(toDisplayString(a.read_time) + "min", 1)
                  ])) : createCommentVNode("", true)
                ]),
                createBaseVNode("span", null, toDisplayString(formatDate(a.createdAt)), 1)
              ])
            ], 8, _hoisted_21);
          }), 128)),
          !filteredArticles.value.length ? (openBlock(), createElementBlock("div", _hoisted_31, [
            createVNode(unref(FolderOpen), { class: "mb-4 h-14 w-14 text-gray-200" }),
            _cache[14] || (_cache[14] = createBaseVNode("p", { class: "mb-1 text-base font-medium text-hint" }, "还没有文章", -1)),
            _cache[15] || (_cache[15] = createBaseVNode("p", { class: "mb-5 text-sm text-hint" }, "开始创作你的第一篇文章吧", -1)),
            createBaseVNode("button", {
              class: "rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-500",
              onClick: _cache[5] || (_cache[5] = ($event) => unref(router).push("/write"))
            }, "开始写作")
          ])) : createCommentVNode("", true)
        ])) : (openBlock(), createElementBlock("div", _hoisted_32, [
          filteredArticles.value.length ? (openBlock(), createElementBlock("table", _hoisted_33, [
            _cache[16] || (_cache[16] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "border-b border-divider bg-gray-50/50 text-left text-[11px] font-medium text-hint tracking-wider" }, [
                createBaseVNode("th", { class: "px-5 py-3" }, "标题"),
                createBaseVNode("th", { class: "px-5 py-3 w-20" }, "状态"),
                createBaseVNode("th", { class: "px-5 py-3 w-24" }, "字数"),
                createBaseVNode("th", { class: "px-5 py-3 w-20" }, "Token"),
                createBaseVNode("th", { class: "px-5 py-3 w-40" }, "创建时间"),
                createBaseVNode("th", { class: "px-5 py-3 w-12" })
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(filteredArticles.value, (a) => {
                return openBlock(), createElementBlock("tr", {
                  key: a.id,
                  class: "group border-b border-gray-50 text-sm hover:bg-canvas/50 cursor-pointer transition-colors",
                  onClick: ($event) => unref(router).push(`/articles/${a.id}`)
                }, [
                  createBaseVNode("td", _hoisted_35, [
                    createBaseVNode("p", _hoisted_36, toDisplayString(a.title), 1),
                    createBaseVNode("p", _hoisted_37, toDisplayString(a.summary || a.content?.slice(0, 80)?.replace(/[#*`>!\n]/g, "") || ""), 1)
                  ]),
                  createBaseVNode("td", _hoisted_38, [
                    createBaseVNode("span", {
                      class: normalizeClass(["tag", a.status === "draft" ? "tag-amber" : a.status === "published" ? "tag-emerald" : a.status === "failed" ? "tag-red" : "tag-neutral"])
                    }, [
                      createBaseVNode("span", {
                        class: normalizeClass(["h-1.5 w-1.5 rounded-full", statusDots[a.status] || ""])
                      }, null, 2),
                      createTextVNode(toDisplayString(statusLabels[a.status] || a.status), 1)
                    ], 2)
                  ]),
                  createBaseVNode("td", _hoisted_39, toDisplayString(getWordCount(a).toLocaleString()), 1),
                  createBaseVNode("td", _hoisted_40, toDisplayString(a.total_tokens), 1),
                  createBaseVNode("td", _hoisted_41, toDisplayString(formatDate(a.createdAt)), 1),
                  createBaseVNode("td", _hoisted_42, [
                    createBaseVNode("button", {
                      class: "rounded-md px-2 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors",
                      onClick: ($event) => deleteArticle(a, $event)
                    }, " 删除 ", 8, _hoisted_43)
                  ])
                ], 8, _hoisted_34);
              }), 128))
            ])
          ])) : (openBlock(), createElementBlock("div", _hoisted_44, [
            createVNode(unref(FolderOpen), { class: "mb-4 h-14 w-14 text-gray-200" }),
            _cache[17] || (_cache[17] = createBaseVNode("p", { class: "mb-1 text-base font-medium text-hint" }, "还没有文章", -1)),
            createBaseVNode("button", {
              class: "rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-500",
              onClick: _cache[6] || (_cache[6] = ($event) => unref(router).push("/write"))
            }, "开始写作")
          ]))
        ]))
      ]);
    };
  }
});
export {
  _sfc_main as default
};
