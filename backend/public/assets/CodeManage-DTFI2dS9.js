import { B as createLucideIcon, d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, Q as CodeXml, t as toDisplayString, i as createTextVNode, w as withCtx, ae as GitBranch, s as normalizeClass, x as withDirectives, y as vModelText, a0 as X, g as createCommentVNode, F as Fragment, j as renderList, h as createBlock, V as withModifiers, U as vModelSelect, S as Teleport, p as ref, A as computed, q as resolveComponent } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { L as List } from "./list-C5WKenpf.js";
import { P as Plus } from "./plus-CjbLQVnS.js";
import { S as Search } from "./search-IaKtEsUF.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Grid3x3 = createLucideIcon("grid-3x3", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
  ["path", { d: "M3 9h18", key: "1pudct" }],
  ["path", { d: "M3 15h18", key: "5xshup" }],
  ["path", { d: "M9 3v18", key: "fh3hqa" }],
  ["path", { d: "M15 3v18", key: "14nvp0" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Upload = createLucideIcon("upload", [
  ["path", { d: "M12 3v12", key: "1x0j5s" }],
  ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
  ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
]);
const _hoisted_1 = { class: "w-full space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "text-sm text-hint" };
const _hoisted_5 = { class: "flex items-center gap-2" };
const _hoisted_6 = { class: "flex rounded-lg border border-divider overflow-hidden" };
const _hoisted_7 = { class: "space-y-3" };
const _hoisted_8 = { class: "relative" };
const _hoisted_9 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_10 = ["onClick"];
const _hoisted_11 = {
  key: 0,
  class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
};
const _hoisted_12 = ["onClick"];
const _hoisted_13 = { class: "flex items-start justify-between mb-2" };
const _hoisted_14 = { class: "flex items-center gap-1.5 min-w-0" };
const _hoisted_15 = { class: "text-sm font-semibold text-title truncate" };
const _hoisted_16 = { class: "text-[10px] rounded bg-gray-100 dark:bg-gray-800 px-1 py-0.5 text-hint flex-shrink-0" };
const _hoisted_17 = ["onClick"];
const _hoisted_18 = {
  key: 0,
  class: "text-xs text-hint line-clamp-1 mb-2"
};
const _hoisted_19 = { class: "rounded bg-gray-900 dark:bg-gray-950 p-2 text-xs text-green-400 font-mono overflow-hidden line-clamp-3" };
const _hoisted_20 = { class: "flex items-center gap-2 mt-2 text-[10px] text-hint" };
const _hoisted_21 = {
  key: 0,
  class: "uppercase"
};
const _hoisted_22 = {
  key: 1,
  class: "font-mono"
};
const _hoisted_23 = {
  key: 2,
  class: "ml-auto rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5"
};
const _hoisted_24 = {
  key: 0,
  class: "col-span-full flex flex-col items-center py-16 text-hint"
};
const _hoisted_25 = { class: "text-sm" };
const _hoisted_26 = {
  key: 1,
  class: "space-y-2"
};
const _hoisted_27 = { class: "text-lg flex-shrink-0" };
const _hoisted_28 = { class: "flex-1 min-w-0" };
const _hoisted_29 = { class: "flex items-center gap-2" };
const _hoisted_30 = { class: "text-sm font-medium text-title truncate" };
const _hoisted_31 = { class: "text-[10px] rounded bg-gray-100 dark:bg-gray-800 px-1 py-0.5 text-hint flex-shrink-0" };
const _hoisted_32 = {
  key: 0,
  class: "text-[10px] rounded bg-gray-100 dark:bg-gray-800 px-1 py-0.5 text-hint"
};
const _hoisted_33 = {
  key: 0,
  class: "text-xs text-hint truncate"
};
const _hoisted_34 = { class: "flex items-center gap-1 flex-shrink-0" };
const _hoisted_35 = ["onClick"];
const _hoisted_36 = ["onClick"];
const _hoisted_37 = ["onClick"];
const _hoisted_38 = ["onClick"];
const _hoisted_39 = ["onClick"];
const _hoisted_40 = {
  key: 2,
  class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3"
};
const _hoisted_41 = { class: "w-full max-w-2xl card card-raised p-6 max-h-[85vh] overflow-y-auto" };
const _hoisted_42 = { class: "mb-4 text-lg font-semibold" };
const _hoisted_43 = { class: "grid grid-cols-2 gap-3" };
const _hoisted_44 = { class: "col-span-2" };
const _hoisted_45 = { class: "col-span-2" };
const _hoisted_46 = ["value"];
const _hoisted_47 = { key: 0 };
const _hoisted_48 = { key: 1 };
const _hoisted_49 = { class: "mt-3" };
const _hoisted_50 = { class: "mt-3" };
const _hoisted_51 = { class: "mt-4 flex justify-end gap-2" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "CodeManage",
  setup(__props) {
    const injections = ref([]);
    const loading = ref(true);
    const searchQuery = ref("");
    const activeCategory = ref("全部");
    const viewMode = ref("grid");
    const showForm = ref(false);
    const editing = ref(null);
    const defaultCategories = ["全部", "互动组件", "数据展示", "样式美化", "追踪分析", "排版增强", "第三方嵌入", "基础工具", "工具脚本", "其他"];
    const form = ref({
      name: "",
      description: "",
      injection_type: "content",
      code: "",
      language: "",
      platform: null,
      placement: null,
      marker: null,
      params_schema: null,
      output_key: null,
      category: null,
      is_active: true,
      sort_order: 0
    });
    const typeLabels = {
      content: "内容注入",
      page_script: "页面脚本",
      page_style: "页面样式",
      prompt: "提示词",
      platform: "平台脚本"
    };
    const typeIcons = {
      content: "📄",
      page_script: "⚡",
      page_style: "🎨",
      prompt: "💬",
      platform: "📤"
    };
    const typeColors = {
      content: "border-l-blue-400",
      page_script: "border-l-amber-400",
      page_style: "border-l-pink-400",
      prompt: "border-l-purple-400",
      platform: "border-l-green-400"
    };
    const allCategories = computed(() => {
      const cats = new Set(injections.value.map((i) => i.category).filter(Boolean));
      return ["全部", ...defaultCategories.filter((c) => c !== "全部" && cats.has(c)), ...[...cats].filter((c) => !defaultCategories.includes(c))];
    });
    const filteredInjections = computed(() => {
      let list = injections.value;
      if (activeCategory.value !== "全部") {
        list = list.filter((i) => i.category === activeCategory.value);
      }
      if (searchQuery.value) {
        const q = searchQuery.value.toLowerCase();
        list = list.filter((i) => i.name.toLowerCase().includes(q) || (i.description || "").toLowerCase().includes(q) || i.code.toLowerCase().includes(q));
      }
      return list;
    });
    onMounted(async () => {
      await fetchInjections();
      loading.value = false;
    });
    async function fetchInjections() {
      try {
        const res = await axios.get("/api/injections");
        injections.value = res.data.data || [];
      } catch {
      }
    }
    function exportModule(inj) {
      const data = {
        name: inj.name,
        description: inj.description,
        injection_type: inj.injection_type,
        code: inj.code,
        language: inj.language,
        placement: inj.placement,
        marker: inj.marker,
        params_schema: inj.params_schema,
        output_key: inj.output_key,
        category: inj.category
      };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${inj.name.replace(/[^a-zA-Z\u4e00-\u9fa5]/g, "_")}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
    async function importModule() {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        try {
          const text = await file.text();
          const data = JSON.parse(text);
          await axios.post("/api/injections", {
            name: data.name || "导入模块",
            description: data.description,
            injection_type: data.injection_type || "content",
            code: data.code,
            language: data.language,
            placement: data.placement,
            marker: data.marker,
            params_schema: typeof data.params_schema === "string" ? data.params_schema : JSON.stringify(data.params_schema),
            output_key: data.output_key,
            category: data.category
          });
          await fetchInjections();
        } catch (e) {
          alert("导入失败: " + (e.message || "格式错误"));
        }
      };
      input.click();
    }
    function openNew() {
      editing.value = null;
      form.value = { name: "", description: "", injection_type: "content", code: "", language: "", platform: null, placement: null, marker: null, params_schema: null, output_key: null, category: null, is_active: true, sort_order: 0 };
      showForm.value = true;
    }
    function openEdit(inj) {
      editing.value = inj;
      form.value = {
        name: inj.name,
        description: inj.description || "",
        injection_type: inj.injection_type,
        code: inj.code,
        language: inj.language || "",
        platform: inj.platform,
        placement: inj.placement,
        marker: inj.marker,
        params_schema: inj.params_schema,
        output_key: inj.output_key,
        category: inj.category,
        is_active: inj.is_active,
        sort_order: inj.sort_order
      };
      showForm.value = true;
    }
    async function save() {
      try {
        const payload = { ...form.value, platform: form.value.platform || null, placement: form.value.injection_type === "content" ? form.value.placement : null, marker: form.value.injection_type === "content" && form.value.placement === "replace_marker" ? form.value.marker : null };
        if (editing.value?.id) await axios.put(`/api/injections/${editing.value.id}`, payload);
        else await axios.post("/api/injections", payload);
        showForm.value = false;
        await fetchInjections();
      } catch (e) {
        alert(`保存失败：${e?.response?.data?.message || e?.message || "未知错误"}`);
        showForm.value = false;
      }
    }
    async function toggleActive(inj) {
      try {
        await axios.put(`/api/injections/${inj.id}/toggle`);
        await fetchInjections();
      } catch (e) {
        alert(`操作失败：${e?.response?.data?.message || "未知错误"}`);
      }
    }
    async function remove(inj) {
      if (!confirm("确定删除此代码片段？")) return;
      try {
        await axios.delete(`/api/injections/${inj.id}`);
        injections.value = injections.value.filter((x) => x.id !== inj.id);
      } catch (e) {
        alert(`删除失败：${e?.response?.data?.message || "未知错误"}`);
      }
    }
    function copyCode(code) {
      navigator.clipboard.writeText(code).then(() => alert("已复制到剪贴板"));
    }
    return (_ctx, _cache) => {
      const _component_router_link = resolveComponent("router-link");
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(CodeXml), { class: "h-6 w-6 text-primary-500" }),
            _cache[18] || (_cache[18] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "代码管理", -1)),
            createBaseVNode("span", _hoisted_4, "(" + toDisplayString(injections.value.length) + " 个片段)", 1)
          ]),
          createBaseVNode("div", _hoisted_5, [
            createBaseVNode("button", {
              class: "rounded-lg border border-divider px-2.5 py-1.5 text-xs text-hint hover:text-body hover:border-gray-400 transition-colors",
              onClick: importModule
            }, [
              createVNode(unref(Upload), { class: "h-3.5 w-3.5 inline mr-1" }),
              _cache[19] || (_cache[19] = createTextVNode("导入", -1))
            ]),
            createVNode(_component_router_link, {
              to: "/pipelines",
              class: "rounded-lg border border-divider px-2.5 py-1.5 text-xs text-hint hover:text-body hover:border-gray-400 transition-colors"
            }, {
              default: withCtx(() => [
                createVNode(unref(GitBranch), { class: "h-3.5 w-3.5 inline mr-1" }),
                _cache[20] || (_cache[20] = createTextVNode("流水线", -1))
              ]),
              _: 1
            }),
            createBaseVNode("div", _hoisted_6, [
              createBaseVNode("button", {
                class: normalizeClass(["px-2.5 py-1.5 text-xs transition-colors", viewMode.value === "grid" ? "bg-primary-50 dark:bg-primary-900/30 text-primary-600" : "text-hint hover:text-body"]),
                onClick: _cache[0] || (_cache[0] = ($event) => viewMode.value = "grid")
              }, [
                createVNode(unref(Grid3x3), { class: "h-3.5 w-3.5" })
              ], 2),
              createBaseVNode("button", {
                class: normalizeClass(["px-2.5 py-1.5 text-xs transition-colors", viewMode.value === "list" ? "bg-primary-50 dark:bg-primary-900/30 text-primary-600" : "text-hint hover:text-body"]),
                onClick: _cache[1] || (_cache[1] = ($event) => viewMode.value = "list")
              }, [
                createVNode(unref(List), { class: "h-3.5 w-3.5" })
              ], 2)
            ]),
            createBaseVNode("button", {
              class: "btn btn-primary",
              onClick: openNew
            }, [
              createVNode(unref(Plus), { class: "h-4 w-4" }),
              _cache[21] || (_cache[21] = createTextVNode(" 添加代码", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_7, [
          createBaseVNode("div", _hoisted_8, [
            createVNode(unref(Search), { class: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" }),
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => searchQuery.value = $event),
              class: "w-full h-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 pl-10 pr-10 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all",
              placeholder: "搜索代码片段..."
            }, null, 512), [
              [vModelText, searchQuery.value]
            ]),
            searchQuery.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "absolute right-3 top-1/2 -translate-y-1/2 text-hint hover:text-body",
              onClick: _cache[3] || (_cache[3] = ($event) => searchQuery.value = "")
            }, [
              createVNode(unref(X), { class: "h-4 w-4" })
            ])) : createCommentVNode("", true)
          ]),
          createBaseVNode("div", _hoisted_9, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(allCategories.value, (cat) => {
              return openBlock(), createElementBlock("button", {
                key: cat,
                class: normalizeClass(["rounded-full px-3 py-1 text-xs font-medium transition-colors", activeCategory.value === cat ? "bg-primary-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-hint hover:text-body"]),
                onClick: ($event) => activeCategory.value = cat
              }, toDisplayString(cat), 11, _hoisted_10);
            }), 128))
          ])
        ]),
        viewMode.value === "grid" && !loading.value ? (openBlock(), createElementBlock("div", _hoisted_11, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(filteredInjections.value, (inj) => {
            return openBlock(), createElementBlock("div", {
              key: inj.id,
              class: normalizeClass(["card p-4 border-l-4 transition-all cursor-pointer hover:shadow-md", [typeColors[inj.injection_type] || "border-l-gray-300", inj.is_active ? "" : "opacity-50"]]),
              onClick: ($event) => openEdit(inj)
            }, [
              createBaseVNode("div", _hoisted_13, [
                createBaseVNode("div", _hoisted_14, [
                  createBaseVNode("span", null, toDisplayString(typeIcons[inj.injection_type]), 1),
                  createBaseVNode("span", _hoisted_15, toDisplayString(inj.name), 1),
                  createBaseVNode("span", _hoisted_16, toDisplayString(typeLabels[inj.injection_type]), 1)
                ]),
                createBaseVNode("button", {
                  class: normalizeClass(["relative inline-flex h-4 w-7 items-center rounded-full transition-colors flex-shrink-0", inj.is_active ? "bg-primary-500" : "bg-gray-300 dark:bg-gray-600"]),
                  onClick: withModifiers(($event) => toggleActive(inj), ["stop"])
                }, [
                  createBaseVNode("span", {
                    class: normalizeClass(["inline-block h-3 w-3 rounded-full bg-white transition-transform shadow-sm", inj.is_active ? "translate-x-[14px]" : "translate-x-[2px]"])
                  }, null, 2)
                ], 10, _hoisted_17)
              ]),
              inj.description ? (openBlock(), createElementBlock("p", _hoisted_18, toDisplayString(inj.description), 1)) : createCommentVNode("", true),
              createBaseVNode("pre", _hoisted_19, toDisplayString(inj.code), 1),
              createBaseVNode("div", _hoisted_20, [
                inj.language ? (openBlock(), createElementBlock("span", _hoisted_21, toDisplayString(inj.language), 1)) : createCommentVNode("", true),
                inj.marker ? (openBlock(), createElementBlock("span", _hoisted_22, "标记: " + toDisplayString(inj.marker), 1)) : createCommentVNode("", true),
                inj.category ? (openBlock(), createElementBlock("span", _hoisted_23, toDisplayString(inj.category), 1)) : createCommentVNode("", true)
              ])
            ], 10, _hoisted_12);
          }), 128)),
          !filteredInjections.value.length ? (openBlock(), createElementBlock("div", _hoisted_24, [
            createVNode(unref(CodeXml), { class: "mb-3 h-10 w-10 text-gray-300" }),
            createBaseVNode("p", _hoisted_25, toDisplayString(searchQuery.value ? "没有匹配的代码片段" : "暂无代码片段"), 1),
            createBaseVNode("button", {
              class: "mt-2 text-sm text-primary-600 hover:text-primary-500",
              onClick: _cache[4] || (_cache[4] = ($event) => {
                searchQuery.value = "";
                activeCategory.value = "全部";
              })
            }, "清除筛选")
          ])) : createCommentVNode("", true)
        ])) : createCommentVNode("", true),
        viewMode.value === "list" && !loading.value ? (openBlock(), createElementBlock("div", _hoisted_26, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(filteredInjections.value, (inj) => {
            return openBlock(), createElementBlock("div", {
              key: inj.id,
              class: normalizeClass(["card p-3 flex items-center gap-3 transition-all hover:shadow-sm", inj.is_active ? "" : "opacity-50"])
            }, [
              createBaseVNode("span", _hoisted_27, toDisplayString(typeIcons[inj.injection_type]), 1),
              createBaseVNode("div", _hoisted_28, [
                createBaseVNode("div", _hoisted_29, [
                  createBaseVNode("span", _hoisted_30, toDisplayString(inj.name), 1),
                  createBaseVNode("span", _hoisted_31, toDisplayString(typeLabels[inj.injection_type]), 1),
                  inj.category ? (openBlock(), createElementBlock("span", _hoisted_32, toDisplayString(inj.category), 1)) : createCommentVNode("", true)
                ]),
                inj.description ? (openBlock(), createElementBlock("p", _hoisted_33, toDisplayString(inj.description), 1)) : createCommentVNode("", true)
              ]),
              createBaseVNode("div", _hoisted_34, [
                createBaseVNode("button", {
                  class: "rounded p-1 text-xs text-hint hover:text-body",
                  onClick: withModifiers(($event) => copyCode(inj.code), ["stop"])
                }, "复制", 8, _hoisted_35),
                createBaseVNode("button", {
                  class: normalizeClass(["relative inline-flex h-4 w-7 items-center rounded-full transition-colors", inj.is_active ? "bg-primary-500" : "bg-gray-300 dark:bg-gray-600"]),
                  onClick: withModifiers(($event) => toggleActive(inj), ["stop"])
                }, [
                  createBaseVNode("span", {
                    class: normalizeClass(["inline-block h-3 w-3 rounded-full bg-white transition-transform shadow-sm", inj.is_active ? "translate-x-[14px]" : "translate-x-[2px]"])
                  }, null, 2)
                ], 10, _hoisted_36),
                createBaseVNode("button", {
                  class: "rounded p-1 text-xs text-hint hover:text-body",
                  onClick: withModifiers(($event) => exportModule(inj), ["stop"]),
                  title: "导出"
                }, "导出", 8, _hoisted_37),
                createBaseVNode("button", {
                  class: "rounded p-1 text-xs text-hint hover:text-body",
                  onClick: withModifiers(($event) => openEdit(inj), ["stop"])
                }, "编辑", 8, _hoisted_38),
                createBaseVNode("button", {
                  class: "rounded p-1 text-xs text-red-400 hover:text-red-600",
                  onClick: withModifiers(($event) => remove(inj), ["stop"])
                }, [
                  createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                ], 8, _hoisted_39)
              ])
            ], 2);
          }), 128))
        ])) : createCommentVNode("", true),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_40, [
          (openBlock(), createElementBlock(Fragment, null, renderList(6, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "skeleton h-32 rounded-xl"
            });
          }), 64))
        ])) : createCommentVNode("", true),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/30",
            onClick: _cache[17] || (_cache[17] = withModifiers(($event) => showForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_41, [
              createBaseVNode("h3", _hoisted_42, toDisplayString(editing.value?.id ? "编辑代码片段" : "添加代码片段"), 1),
              createBaseVNode("div", _hoisted_43, [
                createBaseVNode("div", _hoisted_44, [
                  _cache[22] || (_cache[22] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => form.value.name = $event),
                    class: "input w-full",
                    placeholder: "例如：文章底部CTA"
                  }, null, 512), [
                    [vModelText, form.value.name]
                  ])
                ]),
                createBaseVNode("div", _hoisted_45, [
                  _cache[23] || (_cache[23] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "描述", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => form.value.description = $event),
                    class: "input w-full"
                  }, null, 512), [
                    [vModelText, form.value.description]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[25] || (_cache[25] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "分类", -1)),
                  withDirectives(createBaseVNode("select", {
                    "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.value.category = $event),
                    class: "input w-full"
                  }, [
                    _cache[24] || (_cache[24] = createBaseVNode("option", { value: null }, "未分类", -1)),
                    (openBlock(true), createElementBlock(Fragment, null, renderList(defaultCategories.filter((c) => c !== "全部"), (c) => {
                      return openBlock(), createElementBlock("option", {
                        key: c,
                        value: c
                      }, toDisplayString(c), 9, _hoisted_46);
                    }), 128))
                  ], 512), [
                    [vModelSelect, form.value.category]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[27] || (_cache[27] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "类型", -1)),
                  withDirectives(createBaseVNode("select", {
                    "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => form.value.injection_type = $event),
                    class: "input w-full"
                  }, [..._cache[26] || (_cache[26] = [
                    createBaseVNode("option", { value: "content" }, "📄 内容注入 (HTML/JS)", -1),
                    createBaseVNode("option", { value: "page_script" }, "⚡ 页面脚本", -1),
                    createBaseVNode("option", { value: "page_style" }, "🎨 页面样式", -1),
                    createBaseVNode("option", { value: "prompt" }, "💬 提示词", -1),
                    createBaseVNode("option", { value: "platform" }, "📤 平台脚本", -1)
                  ])], 512), [
                    [vModelSelect, form.value.injection_type]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[28] || (_cache[28] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "语言", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => form.value.language = $event),
                    class: "input w-full",
                    placeholder: "javascript / css / html"
                  }, null, 512), [
                    [vModelText, form.value.language]
                  ])
                ]),
                form.value.injection_type === "content" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                  createBaseVNode("div", null, [
                    _cache[30] || (_cache[30] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "插入位置", -1)),
                    withDirectives(createBaseVNode("select", {
                      "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => form.value.placement = $event),
                      class: "input w-full"
                    }, [..._cache[29] || (_cache[29] = [
                      createBaseVNode("option", { value: null }, "不指定", -1),
                      createBaseVNode("option", { value: "before" }, "文章前", -1),
                      createBaseVNode("option", { value: "after" }, "文章后", -1),
                      createBaseVNode("option", { value: "replace_marker" }, "替换标记", -1)
                    ])], 512), [
                      [vModelSelect, form.value.placement]
                    ])
                  ]),
                  form.value.placement === "replace_marker" ? (openBlock(), createElementBlock("div", _hoisted_47, [
                    _cache[31] || (_cache[31] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "标记名称", -1)),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => form.value.marker = $event),
                      class: "input w-full",
                      placeholder: "cta-button"
                    }, null, 512), [
                      [vModelText, form.value.marker]
                    ])
                  ])) : createCommentVNode("", true)
                ], 64)) : createCommentVNode("", true),
                form.value.injection_type === "platform" ? (openBlock(), createElementBlock("div", _hoisted_48, [
                  _cache[32] || (_cache[32] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "目标平台", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => form.value.platform = $event),
                    class: "input w-full",
                    placeholder: "weixin / zhihu ..."
                  }, null, 512), [
                    [vModelText, form.value.platform]
                  ])
                ])) : createCommentVNode("", true),
                createBaseVNode("div", null, [
                  _cache[33] || (_cache[33] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "输出键 (output_key)", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => form.value.output_key = $event),
                    class: "input w-full",
                    placeholder: "例如: toc_html, metadata"
                  }, null, 512), [
                    [vModelText, form.value.output_key]
                  ]),
                  _cache[34] || (_cache[34] = createBaseVNode("p", { class: "text-[10px] text-hint mt-0.5" }, [
                    createTextVNode("流水线中其他步骤可通过 "),
                    createBaseVNode("code", { class: "bg-gray-100 dark:bg-gray-800 px-1 rounded" }, "{{step.xxx}}"),
                    createTextVNode(" 引用此模块的输出")
                  ], -1))
                ])
              ]),
              createBaseVNode("div", _hoisted_49, [
                _cache[35] || (_cache[35] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "参数定义 (params_schema)", -1)),
                withDirectives(createBaseVNode("textarea", {
                  "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => form.value.params_schema = $event),
                  class: "w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-xs font-mono focus:border-primary-500 outline-none",
                  rows: "4",
                  placeholder: '[{"name":"title","type":"string","default":"","description":"标题"}]'
                }, null, 512), [
                  [vModelText, form.value.params_schema]
                ]),
                _cache[36] || (_cache[36] = createBaseVNode("p", { class: "text-[10px] text-hint mt-0.5" }, [
                  createTextVNode("JSON 格式定义参数。代码中用 "),
                  createBaseVNode("code", { class: "bg-gray-100 dark:bg-gray-800 px-1 rounded" }, "{{params.title}}"),
                  createTextVNode(" 引用。也支持 "),
                  createBaseVNode("code", { class: "bg-gray-100 dark:bg-gray-800 px-1 rounded" }, "{{article.title}}"),
                  createTextVNode(" 引用文章上下文")
                ], -1))
              ]),
              createBaseVNode("div", _hoisted_50, [
                _cache[37] || (_cache[37] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "代码", -1)),
                withDirectives(createBaseVNode("textarea", {
                  "onUpdate:modelValue": _cache[15] || (_cache[15] = ($event) => form.value.code = $event),
                  class: "w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm font-mono focus:border-primary-500 outline-none",
                  rows: "8",
                  placeholder: "粘贴你的代码..."
                }, null, 512), [
                  [vModelText, form.value.code]
                ])
              ]),
              createBaseVNode("div", _hoisted_51, [
                createBaseVNode("button", {
                  class: "btn btn-secondary",
                  onClick: _cache[16] || (_cache[16] = ($event) => showForm.value = false)
                }, "取消"),
                createBaseVNode("button", {
                  class: "rounded-lg bg-primary-600 px-4 py-2 text-sm text-white hover:bg-primary-500",
                  onClick: save
                }, "保存")
              ])
            ])
          ])) : createCommentVNode("", true)
        ]))
      ]);
    };
  }
});
export {
  _sfc_main as default
};
