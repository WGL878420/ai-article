import { d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, Q as CodeXml, t as toDisplayString, i as createTextVNode, F as Fragment, j as renderList, g as createCommentVNode, h as createBlock, V as withModifiers, x as withDirectives, y as vModelText, U as vModelSelect, S as Teleport, p as ref, s as normalizeClass } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { P as Plus } from "./plus-CjbLQVnS.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
const _hoisted_1 = { class: "w-full space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "text-sm text-hint" };
const _hoisted_5 = { class: "flex flex-wrap gap-2" };
const _hoisted_6 = {
  key: 0,
  class: "space-y-3"
};
const _hoisted_7 = {
  key: 1,
  class: "space-y-3"
};
const _hoisted_8 = { class: "flex items-start justify-between mb-2" };
const _hoisted_9 = { class: "flex-1 min-w-0" };
const _hoisted_10 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_11 = { class: "text-sm font-semibold text-title truncate" };
const _hoisted_12 = {
  key: 0,
  class: "text-[10px] rounded bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 text-hint"
};
const _hoisted_13 = {
  key: 0,
  class: "text-xs text-hint line-clamp-1 mb-1"
};
const _hoisted_14 = { class: "flex items-center gap-2 text-[10px] text-hint" };
const _hoisted_15 = {
  key: 0,
  class: "bg-gray-100 dark:bg-gray-800 rounded px-1 py-px"
};
const _hoisted_16 = {
  key: 1,
  class: "font-mono bg-gray-100 dark:bg-gray-800 rounded px-1 py-px"
};
const _hoisted_17 = {
  key: 2,
  class: "uppercase bg-gray-100 dark:bg-gray-800 rounded px-1 py-px"
};
const _hoisted_18 = { class: "flex items-center gap-1.5 flex-shrink-0" };
const _hoisted_19 = ["onClick"];
const _hoisted_20 = ["onClick"];
const _hoisted_21 = ["onClick"];
const _hoisted_22 = { class: "mt-2 rounded-lg bg-gray-900 dark:bg-gray-950 p-3 text-xs text-green-400 font-mono overflow-x-auto max-h-32 overflow-y-auto" };
const _hoisted_23 = {
  key: 0,
  class: "flex flex-col items-center py-16 text-hint"
};
const _hoisted_24 = { class: "w-full max-w-2xl card card-raised p-6 max-h-[85vh] overflow-y-auto" };
const _hoisted_25 = { class: "mb-4 text-lg font-semibold" };
const _hoisted_26 = { class: "grid grid-cols-2 gap-3" };
const _hoisted_27 = { class: "col-span-2" };
const _hoisted_28 = { class: "col-span-2" };
const _hoisted_29 = { key: 0 };
const _hoisted_30 = { key: 1 };
const _hoisted_31 = { class: "mt-3" };
const _hoisted_32 = { class: "block text-sm text-body mb-1" };
const _hoisted_33 = { class: "text-xs text-hint ml-2" };
const _hoisted_34 = ["placeholder"];
const _hoisted_35 = { class: "mt-4 flex justify-end gap-2" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "InjectionsManage",
  setup(__props) {
    const injections = ref([]);
    const loading = ref(true);
    const showForm = ref(false);
    const editing = ref(null);
    const form = ref({
      name: "",
      description: "",
      injection_type: "content",
      code: "",
      language: "",
      platform: null,
      placement: null,
      marker: null,
      is_active: true,
      sort_order: 0
    });
    const injectionTypeLabels = {
      content: "文章内容注入 (HTML/JS)",
      page_script: "页面脚本 (script)",
      page_style: "页面样式 (style)",
      prompt: "Prompt 提示词",
      platform: "平台发布脚本"
    };
    const injectionTypeIcons = {
      content: "📄",
      page_script: "⚡",
      page_style: "🎨",
      prompt: "💬",
      platform: "📤"
    };
    const placementLabels = {
      replace_marker: "替换标记 {{injection:xxx}}",
      before: "文章前插入",
      after: "文章后插入"
    };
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
    function openNew() {
      editing.value = null;
      form.value = { name: "", description: "", injection_type: "content", code: "", language: "", platform: null, placement: null, marker: null, is_active: true, sort_order: 0 };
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
        is_active: inj.is_active,
        sort_order: inj.sort_order
      };
      showForm.value = true;
    }
    async function save() {
      try {
        const payload = {
          ...form.value,
          platform: form.value.platform || null,
          placement: form.value.injection_type === "content" ? form.value.placement : null,
          marker: form.value.injection_type === "content" && form.value.placement === "replace_marker" ? form.value.marker : null
        };
        if (editing.value?.id) {
          await axios.put(`/api/injections/${editing.value.id}`, payload);
        } else {
          await axios.post("/api/injections", payload);
        }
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
      if (!confirm("确定删除此代码注入？")) return;
      try {
        await axios.delete(`/api/injections/${inj.id}`);
        injections.value = injections.value.filter((x) => x.id !== inj.id);
      } catch (e) {
        alert(`删除失败：${e?.response?.data?.message || "未知错误"}`);
      }
    }
    function getTypeLabel(type) {
      return injectionTypeLabels[type] || type;
    }
    function getTypeIcon(type) {
      return injectionTypeIcons[type] || "📦";
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(CodeXml), { class: "h-6 w-6 text-primary-500" }),
            _cache[10] || (_cache[10] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "代码注入", -1)),
            createBaseVNode("span", _hoisted_4, "(" + toDisplayString(injections.value.length) + " 个)", 1)
          ]),
          createBaseVNode("button", {
            class: "btn btn-primary",
            onClick: openNew
          }, [
            createVNode(unref(Plus), { class: "h-4 w-4" }),
            _cache[11] || (_cache[11] = createTextVNode(" 新增注入 ", -1))
          ])
        ]),
        _cache[25] || (_cache[25] = createBaseVNode("p", { class: "text-sm text-hint -mt-4" }, "随心所欲注入 JS/CSS/HTML 到文章内容、页面或发布流程中。五种注入类型覆盖所有场景。", -1)),
        createBaseVNode("div", _hoisted_5, [
          (openBlock(), createElementBlock(Fragment, null, renderList(injectionTypeLabels, (label, type) => {
            return createBaseVNode("span", {
              key: type,
              class: normalizeClass(["inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border", type === "content" ? "border-blue-200 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300" : type === "page_script" ? "border-amber-200 bg-amber-50 dark:bg-amber-900/20 text-amber-700 dark:text-amber-300" : type === "page_style" ? "border-pink-200 bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-300" : type === "prompt" ? "border-purple-200 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-300" : "border-green-200 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300"])
            }, toDisplayString(getTypeIcon(type)) + " " + toDisplayString(label), 3);
          }), 64))
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_6, [
          (openBlock(), createElementBlock(Fragment, null, renderList(4, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "skeleton h-24 rounded-xl"
            });
          }), 64))
        ])) : (openBlock(), createElementBlock("div", _hoisted_7, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(injections.value, (inj) => {
            return openBlock(), createElementBlock("div", {
              key: inj.id,
              class: normalizeClass(["card p-4 transition-all", inj.is_active ? "border-primary-200/50 dark:border-primary-800/50" : "opacity-50"])
            }, [
              createBaseVNode("div", _hoisted_8, [
                createBaseVNode("div", _hoisted_9, [
                  createBaseVNode("div", _hoisted_10, [
                    createBaseVNode("span", null, toDisplayString(getTypeIcon(inj.injection_type)), 1),
                    createBaseVNode("h3", _hoisted_11, toDisplayString(inj.name), 1),
                    inj.platform ? (openBlock(), createElementBlock("span", _hoisted_12, toDisplayString(inj.platform), 1)) : createCommentVNode("", true),
                    createBaseVNode("span", {
                      class: normalizeClass(["text-[10px] rounded px-1.5 py-0.5", inj.injection_type === "content" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400" : inj.injection_type === "page_script" ? "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400" : inj.injection_type === "page_style" ? "bg-pink-100 text-pink-700 dark:bg-pink-900/40 dark:text-pink-400" : inj.injection_type === "prompt" ? "bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-400" : "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400"])
                    }, toDisplayString(getTypeLabel(inj.injection_type)), 3)
                  ]),
                  inj.description ? (openBlock(), createElementBlock("p", _hoisted_13, toDisplayString(inj.description), 1)) : createCommentVNode("", true),
                  createBaseVNode("div", _hoisted_14, [
                    inj.placement ? (openBlock(), createElementBlock("span", _hoisted_15, toDisplayString(placementLabels[inj.placement] || inj.placement), 1)) : createCommentVNode("", true),
                    inj.marker ? (openBlock(), createElementBlock("span", _hoisted_16, "标记: " + toDisplayString(inj.marker), 1)) : createCommentVNode("", true),
                    inj.language ? (openBlock(), createElementBlock("span", _hoisted_17, toDisplayString(inj.language), 1)) : createCommentVNode("", true)
                  ])
                ]),
                createBaseVNode("div", _hoisted_18, [
                  createBaseVNode("button", {
                    class: normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors", inj.is_active ? "bg-primary-500" : "bg-gray-300 dark:bg-gray-600"]),
                    onClick: withModifiers(($event) => toggleActive(inj), ["stop"])
                  }, [
                    createBaseVNode("span", {
                      class: normalizeClass(["inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm", inj.is_active ? "translate-x-[18px]" : "translate-x-[3px]"])
                    }, null, 2)
                  ], 10, _hoisted_19),
                  createBaseVNode("button", {
                    class: "rounded p-1 text-xs text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors",
                    onClick: withModifiers(($event) => openEdit(inj), ["stop"])
                  }, "编辑", 8, _hoisted_20),
                  createBaseVNode("button", {
                    class: "rounded p-1 text-xs text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors",
                    onClick: withModifiers(($event) => remove(inj), ["stop"])
                  }, [
                    createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                  ], 8, _hoisted_21)
                ])
              ]),
              createBaseVNode("pre", _hoisted_22, toDisplayString(inj.code.substring(0, 300)) + toDisplayString(inj.code.length > 300 ? "..." : ""), 1)
            ], 2);
          }), 128)),
          !loading.value && !injections.value.length ? (openBlock(), createElementBlock("div", _hoisted_23, [
            createVNode(unref(CodeXml), { class: "mb-3 h-10 w-10 text-gray-300" }),
            _cache[12] || (_cache[12] = createBaseVNode("p", { class: "text-sm" }, '暂无代码注入，点击"新增注入"开始', -1)),
            _cache[13] || (_cache[13] = createBaseVNode("p", { class: "text-xs mt-1" }, "支持 JS、CSS、HTML、提示词四种类型", -1))
          ])) : createCommentVNode("", true)
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/30",
            onClick: _cache[9] || (_cache[9] = withModifiers(($event) => showForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_24, [
              createBaseVNode("h3", _hoisted_25, toDisplayString(editing.value?.id ? "编辑代码注入" : "新增代码注入"), 1),
              createBaseVNode("div", _hoisted_26, [
                createBaseVNode("div", _hoisted_27, [
                  _cache[14] || (_cache[14] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.value.name = $event),
                    class: "input w-full",
                    placeholder: "例如：文章底部CTA按钮、微信着陆页样式..."
                  }, null, 512), [
                    [vModelText, form.value.name]
                  ])
                ]),
                createBaseVNode("div", _hoisted_28, [
                  _cache[15] || (_cache[15] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "描述", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.description = $event),
                    class: "input w-full",
                    placeholder: "这段代码用来做什么？"
                  }, null, 512), [
                    [vModelText, form.value.description]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[17] || (_cache[17] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "注入类型", -1)),
                  withDirectives(createBaseVNode("select", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.injection_type = $event),
                    class: "input w-full"
                  }, [..._cache[16] || (_cache[16] = [
                    createBaseVNode("option", { value: "content" }, "📄 文章内容注入 (HTML/JS)", -1),
                    createBaseVNode("option", { value: "page_script" }, "⚡ 页面脚本 (script)", -1),
                    createBaseVNode("option", { value: "page_style" }, "🎨 页面样式 (style)", -1),
                    createBaseVNode("option", { value: "prompt" }, "💬 Prompt 提示词", -1),
                    createBaseVNode("option", { value: "platform" }, "📤 平台发布脚本", -1)
                  ])], 512), [
                    [vModelSelect, form.value.injection_type]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[18] || (_cache[18] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "语言", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => form.value.language = $event),
                    class: "input w-full",
                    placeholder: "javascript / css / html"
                  }, null, 512), [
                    [vModelText, form.value.language]
                  ])
                ]),
                form.value.injection_type === "content" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                  createBaseVNode("div", null, [
                    _cache[20] || (_cache[20] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "插入位置", -1)),
                    withDirectives(createBaseVNode("select", {
                      "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => form.value.placement = $event),
                      class: "input w-full"
                    }, [..._cache[19] || (_cache[19] = [
                      createBaseVNode("option", { value: null }, "不指定 (手动调用 API)", -1),
                      createBaseVNode("option", { value: "before" }, "文章前", -1),
                      createBaseVNode("option", { value: "after" }, "文章后", -1),
                      createBaseVNode("option", { value: "replace_marker" }, "替换标记 {{injection:xxx}}", -1)
                    ])], 512), [
                      [vModelSelect, form.value.placement]
                    ])
                  ]),
                  form.value.placement === "replace_marker" ? (openBlock(), createElementBlock("div", _hoisted_29, [
                    _cache[21] || (_cache[21] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "标记名称", -1)),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => form.value.marker = $event),
                      class: "input w-full",
                      placeholder: "例如: cta-button, widget-demo"
                    }, null, 512), [
                      [vModelText, form.value.marker]
                    ]),
                    _cache[22] || (_cache[22] = createBaseVNode("p", { class: "text-[10px] text-hint mt-0.5" }, [
                      createTextVNode("在文章中使用 "),
                      createBaseVNode("code", { class: "bg-gray-100 dark:bg-gray-800 px-1 rounded" }, "{{injection:你的标记名}}"),
                      createTextVNode(" 即可替换为此代码")
                    ], -1))
                  ])) : createCommentVNode("", true)
                ], 64)) : createCommentVNode("", true),
                form.value.injection_type === "platform" ? (openBlock(), createElementBlock("div", _hoisted_30, [
                  _cache[23] || (_cache[23] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "目标平台", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => form.value.platform = $event),
                    class: "input w-full",
                    placeholder: "weixin / zhihu / juejin / ... (留空=所有平台)"
                  }, null, 512), [
                    [vModelText, form.value.platform]
                  ])
                ])) : createCommentVNode("", true)
              ]),
              createBaseVNode("div", _hoisted_31, [
                createBaseVNode("label", _hoisted_32, [
                  _cache[24] || (_cache[24] = createTextVNode(" 代码内容 ", -1)),
                  createBaseVNode("span", _hoisted_33, toDisplayString(form.value.injection_type === "content" ? "支持 HTML + JS" : form.value.injection_type === "page_script" ? "纯 JavaScript" : form.value.injection_type === "page_style" ? "纯 CSS" : form.value.injection_type === "prompt" ? "写入 AI 系统提示词" : "发布时执行的脚本"), 1)
                ]),
                withDirectives(createBaseVNode("textarea", {
                  "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => form.value.code = $event),
                  class: "w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm font-mono focus:border-primary-500 outline-none",
                  rows: "10",
                  placeholder: form.value.injection_type === "content" ? "<div class='cta'><button onclick='...'>立即行动</button></div>" : form.value.injection_type === "page_script" ? "console.log('page loaded');" : form.value.injection_type === "page_style" ? ".article { max-width: 800px; }" : form.value.injection_type === "prompt" ? "请在文章中加入以下内容：..." : "// 微信公众号发布时的预处理脚本"
                }, null, 8, _hoisted_34), [
                  [vModelText, form.value.code]
                ])
              ]),
              createBaseVNode("div", _hoisted_35, [
                createBaseVNode("button", {
                  class: "btn btn-secondary",
                  onClick: _cache[8] || (_cache[8] = ($event) => showForm.value = false)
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
