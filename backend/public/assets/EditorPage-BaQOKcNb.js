import { B as createLucideIcon, d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, u as unref, f as createVNode, x as withDirectives, y as vModelText, t as toDisplayString, g as createCommentVNode, i as createTextVNode, Q as CodeXml, s as normalizeClass, F as Fragment, j as renderList, X as useRoute, m as useRouter, p as ref, A as computed } from "./index-C1NXA5Bx.js";
import { S as Send, g } from "./marked.esm-BxcQFRSq.js";
import axios from "./index-MTz3_qG3.js";
import { A as ArrowLeft } from "./arrow-left-7dPM1ptB.js";
import { S as Save } from "./save-VOT4QNTi.js";
import { L as List } from "./list-C5WKenpf.js";
import { W as WandSparkles } from "./wand-sparkles-CpVYGTRI.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Bold = createLucideIcon("bold", [
  [
    "path",
    { d: "M6 12h9a4 4 0 0 1 0 8H7a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1h7a4 4 0 0 1 0 8", key: "mg9rjx" }
  ]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Heading1 = createLucideIcon("heading-1", [
  ["path", { d: "M4 12h8", key: "17cfdx" }],
  ["path", { d: "M4 18V6", key: "1rz3zl" }],
  ["path", { d: "M12 18V6", key: "zqpxq5" }],
  ["path", { d: "m17 12 3-2v8", key: "1hhhft" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Italic = createLucideIcon("italic", [
  ["line", { x1: "19", x2: "10", y1: "4", y2: "4", key: "15jd3p" }],
  ["line", { x1: "14", x2: "5", y1: "20", y2: "20", key: "bu0au3" }],
  ["line", { x1: "15", x2: "9", y1: "4", y2: "20", key: "uljnxc" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Link2 = createLucideIcon("link-2", [
  ["path", { d: "M9 17H7A5 5 0 0 1 7 7h2", key: "8i5ue5" }],
  ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2", key: "1b9ql8" }],
  ["line", { x1: "8", x2: "16", y1: "12", y2: "12", key: "1jonct" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Quote = createLucideIcon("quote", [
  [
    "path",
    {
      d: "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",
      key: "rib7q0"
    }
  ],
  [
    "path",
    {
      d: "M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",
      key: "1ymkrd"
    }
  ]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ShieldAlert = createLucideIcon("shield-alert", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "M12 8v4", key: "1got3b" }],
  ["path", { d: "M12 16h.01", key: "1drbdi" }]
]);
const _hoisted_1 = { class: "flex flex-col h-full" };
const _hoisted_2 = { class: "flex items-center justify-between mb-3" };
const _hoisted_3 = { class: "flex items-center gap-3 flex-1" };
const _hoisted_4 = { class: "flex items-center gap-3" };
const _hoisted_5 = { class: "flex items-center gap-3 text-xs text-hint" };
const _hoisted_6 = {
  key: 0,
  class: "text-green-500 font-medium"
};
const _hoisted_7 = { class: "flex items-center gap-0.5 mb-2 px-2 py-1.5 rounded-xl bg-gray-50 dark:bg-gray-800/50 flex-shrink-0 border border-divider" };
const _hoisted_8 = ["disabled"];
const _hoisted_9 = ["disabled"];
const _hoisted_10 = { class: "flex items-center justify-between mb-2" };
const _hoisted_11 = {
  key: 0,
  class: "space-y-1 max-h-40 overflow-y-auto"
};
const _hoisted_12 = { class: "text-red-600 dark:text-red-400 font-semibold" };
const _hoisted_13 = { class: "text-hint ml-2" };
const _hoisted_14 = { class: "flex gap-3 flex-1 min-h-0" };
const _hoisted_15 = { class: "flex-1 flex flex-col min-h-0" };
const _hoisted_16 = { class: "flex-1 min-h-0 overflow-hidden rounded-2xl bg-white dark:bg-gray-900 shadow-[0_1px_3px_rgba(0,0,0,0.04)]" };
const _hoisted_17 = ["innerHTML"];
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "EditorPage",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const content = ref("");
    const title = ref("");
    const articleId = ref(null);
    const saved = ref(false);
    const editorRef = ref(null);
    const previewRef = ref(null);
    let syncing = false;
    function syncScroll(source) {
      if (syncing) return;
      syncing = true;
      const editor = editorRef.value;
      const preview = previewRef.value;
      if (!editor || !preview) {
        syncing = false;
        return;
      }
      const editorMax = editor.scrollHeight - editor.clientHeight;
      const previewMax = preview.scrollHeight - preview.clientHeight;
      if (source === "editor") {
        const pct = editorMax > 0 ? editor.scrollTop / editorMax : 0;
        preview.scrollTop = pct * previewMax;
      } else {
        const pct = previewMax > 0 ? preview.scrollTop / previewMax : 0;
        editor.scrollTop = pct * editorMax;
      }
      requestAnimationFrame(() => {
        syncing = false;
      });
    }
    let lastScrollTop = 0;
    let lastToggleAt = 0;
    const headerVisible = ref(true);
    let scrollTimer = null;
    function onEditorScroll() {
      const el = editorRef.value;
      if (!el) return;
      const st = el.scrollTop;
      const delta = st - lastScrollTop;
      lastScrollTop = st;
      const nearBottom = el.scrollHeight - el.clientHeight - st < 30;
      if (Math.abs(delta) < 8 || nearBottom) {
        if (scrollTimer) clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          headerVisible.value = true;
        }, 300);
        return;
      }
      const now = Date.now();
      if (now - lastToggleAt < 400) {
        if (delta < 0 && !headerVisible.value) {
          headerVisible.value = true;
          lastToggleAt = now;
        }
        if (scrollTimer) clearTimeout(scrollTimer);
        scrollTimer = setTimeout(() => {
          headerVisible.value = true;
        }, 300);
        return;
      }
      if (delta > 0 && st > 50 && headerVisible.value) {
        headerVisible.value = false;
        lastToggleAt = now;
      } else if (delta < 0 && !headerVisible.value) {
        headerVisible.value = true;
        lastToggleAt = now;
      }
      if (scrollTimer) clearTimeout(scrollTimer);
      scrollTimer = setTimeout(() => {
        headerVisible.value = true;
      }, 300);
    }
    const renderedHtml = computed(() => {
      try {
        return g(content.value || "# 开始写作\n\n在这里输入内容或粘贴 Markdown...");
      } catch {
        return content.value;
      }
    });
    const wordCount = computed(() => content.value.replace(/\s/g, "").length);
    const paraCount = computed(() => content.value.split("\n\n").filter((p) => p.trim()).length);
    const readTime = computed(() => Math.max(1, Math.round(wordCount.value / 300)));
    onMounted(async () => {
      if (route.params.id) {
        try {
          const res = await axios.get(`/api/articles/${route.params.id}`);
          title.value = res.data.data.title;
          content.value = res.data.data.content || "";
          articleId.value = res.data.data.id;
        } catch {
        }
      }
      const draft = localStorage.getItem("editor-draft");
      if (draft && !content.value) {
        try {
          const d = JSON.parse(draft);
          title.value = d.title || "";
          content.value = d.content || "";
        } catch {
        }
      }
      setInterval(() => {
        localStorage.setItem("editor-draft", JSON.stringify({ title: title.value, content: content.value }));
        saved.value = true;
        setTimeout(() => saved.value = false, 2e3);
      }, 3e4);
    });
    async function saveToServer() {
      try {
        if (articleId.value) {
          await axios.put(`/api/articles/${articleId.value}`, { title: title.value, content: content.value });
        } else {
          const res = await axios.post("/api/articles", { title: title.value || "未命名文章", content: content.value });
          articleId.value = res.data.data.id;
        }
        saved.value = true;
        setTimeout(() => saved.value = false, 2e3);
        localStorage.removeItem("editor-draft");
      } catch {
      }
    }
    function insertAtCursor(text) {
      content.value += text;
    }
    const checkingSensitive = ref(false);
    const sensitiveMatches = ref([]);
    const fixingSensitive = ref(false);
    const sensitiveMsg = ref("");
    async function checkSensitive() {
      if (!content.value.trim()) return;
      checkingSensitive.value = true;
      sensitiveMatches.value = [];
      sensitiveMsg.value = "";
      try {
        const res = await axios.post("/api/sensitive/check", { text: content.value });
        sensitiveMatches.value = res.data.data.words || [];
        sensitiveMsg.value = sensitiveMatches.value.length ? `检测到 ${sensitiveMatches.value.length} 处敏感词` : "未检测到敏感词";
      } catch (e) {
        sensitiveMsg.value = e?.response?.data?.message || "检查失败";
      }
      checkingSensitive.value = false;
    }
    async function autoFix() {
      if (!content.value.trim() || !sensitiveMatches.value.length) return;
      fixingSensitive.value = true;
      try {
        const res = await axios.post("/api/sensitive/auto-fix", { text: content.value });
        content.value = res.data.data.text;
        sensitiveMsg.value = res.data.data.message || "修复完成";
        sensitiveMatches.value = [];
      } catch (e) {
        sensitiveMsg.value = e?.response?.data?.message || "修复失败";
      }
      fixingSensitive.value = false;
    }
    function matchContext(match) {
      const start = Math.max(0, match.index - 12);
      const end = Math.min(content.value.length, match.index + match.length + 12);
      const before = content.value.slice(start, match.index);
      const word = content.value.slice(match.index, match.index + match.length);
      const after = content.value.slice(match.index + match.length, end);
      return `${before}«${word}»${after}`;
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", {
          class: normalizeClass(["transition-all duration-300 ease-out overflow-hidden", headerVisible.value ? "max-h-28 opacity-100 mb-2" : "max-h-0 opacity-0"])
        }, [
          createBaseVNode("div", _hoisted_2, [
            createBaseVNode("div", _hoisted_3, [
              createBaseVNode("button", {
                class: "text-hint hover:text-body transition-colors",
                onClick: _cache[0] || (_cache[0] = ($event) => unref(router).back())
              }, [
                createVNode(unref(ArrowLeft), { class: "h-5 w-5" })
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => title.value = $event),
                type: "text",
                placeholder: "文章标题...",
                class: "font-display text-2xl font-bold border-none outline-none bg-transparent flex-1 placeholder:text-gray-300 dark:placeholder:text-gray-600 text-title"
              }, null, 512), [
                [vModelText, title.value]
              ])
            ]),
            createBaseVNode("div", _hoisted_4, [
              createBaseVNode("div", _hoisted_5, [
                createBaseVNode("span", null, toDisplayString(wordCount.value) + " 字", 1),
                createBaseVNode("span", null, toDisplayString(paraCount.value) + " 段", 1),
                createBaseVNode("span", null, toDisplayString(readTime.value) + "min", 1),
                saved.value ? (openBlock(), createElementBlock("span", _hoisted_6, "已保存")) : createCommentVNode("", true)
              ]),
              createBaseVNode("button", {
                class: "btn btn-secondary",
                onClick: saveToServer
              }, [
                createVNode(unref(Save), { class: "h-4 w-4" }),
                _cache[14] || (_cache[14] = createTextVNode("保存 ", -1))
              ]),
              createBaseVNode("button", {
                class: "btn btn-primary",
                onClick: _cache[2] || (_cache[2] = ($event) => {
                  saveToServer();
                  articleId.value ? unref(router).push(`/articles/${articleId.value}`) : void 0;
                })
              }, [
                createVNode(unref(Send), { class: "h-4 w-4" }),
                _cache[15] || (_cache[15] = createTextVNode("发布 ", -1))
              ])
            ])
          ]),
          createBaseVNode("div", _hoisted_7, [
            createBaseVNode("button", {
              class: "btn-ghost rounded-lg p-1.5",
              title: "粗体",
              onClick: _cache[3] || (_cache[3] = ($event) => insertAtCursor("**粗体**"))
            }, [
              createVNode(unref(Bold), { class: "h-3.5 w-3.5" })
            ]),
            createBaseVNode("button", {
              class: "btn-ghost rounded-lg p-1.5",
              title: "斜体",
              onClick: _cache[4] || (_cache[4] = ($event) => insertAtCursor("*斜体*"))
            }, [
              createVNode(unref(Italic), { class: "h-3.5 w-3.5" })
            ]),
            _cache[16] || (_cache[16] = createBaseVNode("span", { class: "w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" }, null, -1)),
            createBaseVNode("button", {
              class: "btn-ghost rounded-lg p-1.5",
              title: "标题",
              onClick: _cache[5] || (_cache[5] = ($event) => insertAtCursor("\n## 标题\n"))
            }, [
              createVNode(unref(Heading1), { class: "h-3.5 w-3.5" })
            ]),
            _cache[17] || (_cache[17] = createBaseVNode("span", { class: "w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" }, null, -1)),
            createBaseVNode("button", {
              class: "btn-ghost rounded-lg p-1.5",
              title: "列表",
              onClick: _cache[6] || (_cache[6] = ($event) => insertAtCursor("\n- 列表项"))
            }, [
              createVNode(unref(List), { class: "h-3.5 w-3.5" })
            ]),
            createBaseVNode("button", {
              class: "btn-ghost rounded-lg p-1.5",
              title: "引用",
              onClick: _cache[7] || (_cache[7] = ($event) => insertAtCursor("\n> 引用文字\n"))
            }, [
              createVNode(unref(Quote), { class: "h-3.5 w-3.5" })
            ]),
            _cache[18] || (_cache[18] = createBaseVNode("span", { class: "w-px h-4 bg-gray-300 dark:bg-gray-600 mx-1" }, null, -1)),
            createBaseVNode("button", {
              class: "btn-ghost rounded-lg p-1.5",
              title: "代码块",
              onClick: _cache[8] || (_cache[8] = ($event) => insertAtCursor("\n```\n// code\n```\n"))
            }, [
              createVNode(unref(CodeXml), { class: "h-3.5 w-3.5" })
            ]),
            createBaseVNode("button", {
              class: "btn-ghost rounded-lg p-1.5",
              title: "链接",
              onClick: _cache[9] || (_cache[9] = ($event) => insertAtCursor("[链接文字](https://)"))
            }, [
              createVNode(unref(Link2), { class: "h-3.5 w-3.5" })
            ]),
            _cache[19] || (_cache[19] = createBaseVNode("span", { class: "flex-1" }, null, -1)),
            createBaseVNode("button", {
              class: normalizeClass(["rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors flex items-center gap-1", sensitiveMatches.value.length ? "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400" : "text-hint hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10"]),
              disabled: checkingSensitive.value,
              onClick: checkSensitive
            }, [
              createVNode(unref(ShieldAlert), { class: "h-3.5 w-3.5" }),
              createTextVNode(" " + toDisplayString(checkingSensitive.value ? "检查中..." : "敏感词"), 1)
            ], 10, _hoisted_8),
            sensitiveMatches.value.length ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "rounded-lg px-2.5 py-1.5 text-xs font-medium bg-primary-50 dark:bg-primary-900/20 text-primary-700 dark:text-primary-300 transition-colors flex items-center gap-1",
              disabled: fixingSensitive.value,
              onClick: autoFix
            }, [
              createVNode(unref(WandSparkles), { class: "h-3.5 w-3.5" }),
              createTextVNode(" " + toDisplayString(fixingSensitive.value ? "修复中..." : "AI 修复"), 1)
            ], 8, _hoisted_9)) : createCommentVNode("", true)
          ]),
          sensitiveMatches.value.length || sensitiveMsg.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: normalizeClass(["mb-2 rounded-lg border px-4 py-3 text-sm transition-all", sensitiveMatches.value.length ? "border-red-300 bg-red-50 dark:bg-red-900/10 dark:border-red-800" : "border-green-300 bg-green-50 dark:bg-green-900/10 dark:border-green-800"])
          }, [
            createBaseVNode("div", _hoisted_10, [
              createBaseVNode("span", {
                class: normalizeClass(["font-medium", sensitiveMatches.value.length ? "text-red-700 dark:text-red-400" : "text-green-700 dark:text-green-400"])
              }, toDisplayString(sensitiveMsg.value), 3),
              sensitiveMatches.value.length ? (openBlock(), createElementBlock("button", {
                key: 0,
                class: "text-xs text-hint hover:text-body",
                onClick: _cache[10] || (_cache[10] = ($event) => {
                  sensitiveMatches.value = [];
                  sensitiveMsg.value = "";
                })
              }, "✕ 关闭")) : createCommentVNode("", true)
            ]),
            sensitiveMatches.value.length ? (openBlock(), createElementBlock("div", _hoisted_11, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(sensitiveMatches.value, (m, i) => {
                return openBlock(), createElementBlock("div", {
                  key: i,
                  class: "text-xs font-mono bg-white dark:bg-gray-800 rounded px-2 py-1 border border-gray-200 dark:border-gray-700"
                }, [
                  createBaseVNode("span", _hoisted_12, toDisplayString(m.word), 1),
                  createBaseVNode("span", _hoisted_13, toDisplayString(matchContext(m)), 1)
                ]);
              }), 128))
            ])) : createCommentVNode("", true)
          ], 2)) : createCommentVNode("", true)
        ], 2),
        createBaseVNode("div", _hoisted_14, [
          createBaseVNode("div", _hoisted_15, [
            withDirectives(createBaseVNode("textarea", {
              ref_key: "editorRef",
              ref: editorRef,
              "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => content.value = $event),
              class: "flex-1 w-full rounded-2xl bg-white dark:bg-gray-900 p-6 font-mono text-sm leading-relaxed resize-none focus:ring-2 focus:ring-primary-500/20 outline-none transition-all",
              placeholder: "开始写作...",
              onScroll: _cache[12] || (_cache[12] = ($event) => {
                syncScroll("editor");
                onEditorScroll();
              })
            }, null, 544), [
              [vModelText, content.value]
            ])
          ]),
          createBaseVNode("div", _hoisted_16, [
            createBaseVNode("div", {
              ref_key: "previewRef",
              ref: previewRef,
              class: "h-full overflow-y-auto hide-scrollbar p-8",
              onScroll: _cache[13] || (_cache[13] = ($event) => syncScroll("preview"))
            }, [
              createBaseVNode("div", {
                class: "prose-preview",
                innerHTML: renderedHtml.value
              }, null, 8, _hoisted_17)
            ], 544)
          ])
        ])
      ]);
    };
  }
});
export {
  _sfc_main as default
};
