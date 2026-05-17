import { d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, ae as GitBranch, t as toDisplayString, i as createTextVNode, z as nextTick, g as createCommentVNode, F as Fragment, j as renderList, h as createBlock, V as withModifiers, a0 as X, x as withDirectives, y as vModelText, S as Teleport, p as ref, s as normalizeClass, A as computed } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { P as Plus } from "./plus-CjbLQVnS.js";
import { S as Save } from "./save-VOT4QNTi.js";
import { P as Play } from "./play-CDo_IIt8.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
const _hoisted_1 = { class: "w-full space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "text-sm text-hint" };
const _hoisted_5 = {
  key: 0,
  class: "rounded-xl border border-dashed border-gray-300 dark:border-gray-600 p-5 bg-canvas/30"
};
const _hoisted_6 = { class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" };
const _hoisted_7 = {
  key: 1,
  class: "space-y-3"
};
const _hoisted_8 = {
  key: 2,
  class: "space-y-3"
};
const _hoisted_9 = { class: "flex items-start justify-between mb-3" };
const _hoisted_10 = { class: "flex items-center gap-2" };
const _hoisted_11 = { class: "text-sm font-semibold text-title" };
const _hoisted_12 = ["onClick"];
const _hoisted_13 = {
  key: 0,
  class: "text-xs text-hint mt-0.5"
};
const _hoisted_14 = { class: "flex items-center gap-1" };
const _hoisted_15 = ["onClick", "disabled"];
const _hoisted_16 = ["onClick"];
const _hoisted_17 = ["onClick"];
const _hoisted_18 = { class: "flex items-center gap-1.5 flex-wrap" };
const _hoisted_19 = {
  key: 0,
  class: "text-primary-400 font-bold mx-0.5"
};
const _hoisted_20 = { class: "inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-gray-800 px-2.5 py-1 text-xs" };
const _hoisted_21 = { class: "text-[10px] font-bold text-primary-500" };
const _hoisted_22 = { class: "w-full max-w-3xl card card-raised p-0 max-h-[90vh] overflow-hidden flex flex-col" };
const _hoisted_23 = { class: "flex items-center justify-between px-6 py-4 border-b border-divider" };
const _hoisted_24 = { class: "text-lg font-semibold" };
const _hoisted_25 = { class: "flex-1 overflow-y-auto px-6 py-4 space-y-4" };
const _hoisted_26 = { class: "grid grid-cols-2 gap-3" };
const _hoisted_27 = { class: "flex items-center justify-between mb-3" };
const _hoisted_28 = { class: "text-sm font-medium text-body" };
const _hoisted_29 = { class: "text-xs text-hint font-normal" };
const _hoisted_30 = {
  key: 0,
  class: "rounded-xl border-2 border-dashed border-gray-200 dark:border-gray-700 p-8 text-center"
};
const _hoisted_31 = { class: "flex items-center justify-center gap-2" };
const _hoisted_32 = ["onClick"];
const _hoisted_33 = {
  key: 1,
  class: "space-y-0"
};
const _hoisted_34 = {
  key: 0,
  class: "flex justify-center py-1"
};
const _hoisted_35 = { class: "rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 overflow-hidden" };
const _hoisted_36 = { class: "flex items-center gap-3 px-4 py-3 bg-gray-50 dark:bg-gray-800/50" };
const _hoisted_37 = { class: "flex items-center justify-center w-7 h-7 rounded-full bg-primary-600 text-white text-xs font-bold shadow-sm" };
const _hoisted_38 = { class: "flex-1" };
const _hoisted_39 = ["value", "onChange"];
const _hoisted_40 = ["value"];
const _hoisted_41 = { class: "flex items-center gap-0.5" };
const _hoisted_42 = ["onClick", "disabled"];
const _hoisted_43 = ["onClick", "disabled"];
const _hoisted_44 = ["onClick"];
const _hoisted_45 = {
  key: 0,
  class: "px-4 py-3 border-t border-gray-100 dark:border-gray-800"
};
const _hoisted_46 = { class: "grid grid-cols-2 gap-2" };
const _hoisted_47 = { class: "text-[11px] text-hint" };
const _hoisted_48 = {
  key: 0,
  class: "opacity-50"
};
const _hoisted_49 = ["onUpdate:modelValue", "placeholder"];
const _hoisted_50 = {
  key: 1,
  class: "px-4 py-2 border-t border-gray-100 dark:border-gray-800 bg-amber-50/50 dark:bg-amber-900/10 text-[10px] text-amber-700 dark:text-amber-400"
};
const _hoisted_51 = { class: "font-mono bg-amber-100 dark:bg-amber-800/50 px-1 rounded" };
const _hoisted_52 = { class: "font-mono bg-amber-100 dark:bg-amber-800/50 px-1 rounded" };
const _hoisted_53 = {
  key: 0,
  class: "rounded-xl bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 p-3 text-xs text-blue-800 dark:text-blue-300 space-y-1"
};
const _hoisted_54 = { key: 0 };
const _hoisted_55 = { class: "flex justify-end gap-2 px-6 py-4 border-t border-divider bg-gray-50/50 dark:bg-gray-900/50" };
const _hoisted_56 = ["disabled"];
const _hoisted_57 = { class: "w-full max-w-2xl card card-raised p-0 max-h-[85vh] overflow-hidden flex flex-col" };
const _hoisted_58 = { class: "flex items-center justify-between px-6 py-4 border-b border-divider" };
const _hoisted_59 = { class: "flex-1 overflow-y-auto px-6 py-4 space-y-3" };
const _hoisted_60 = {
  key: 0,
  class: "flex flex-col items-center py-12 text-hint"
};
const _hoisted_61 = { class: "flex items-center gap-2 px-4 py-2.5 bg-gray-50 dark:bg-gray-800/50 border-b border-gray-100 dark:border-gray-700" };
const _hoisted_62 = { class: "flex items-center justify-center w-5 h-5 rounded-full bg-primary-100 dark:bg-primary-900/40 text-primary-600 text-[10px] font-bold" };
const _hoisted_63 = { class: "text-sm font-medium text-body" };
const _hoisted_64 = { class: "p-4 text-xs font-mono text-green-400 bg-gray-900 dark:bg-gray-950 overflow-auto max-h-40" };
const _hoisted_65 = { class: "rounded-xl border-2 border-green-300 dark:border-green-700 bg-green-50 dark:bg-green-900/20 overflow-hidden" };
const _hoisted_66 = { class: "p-4 text-xs font-mono text-green-400 bg-gray-900 dark:bg-gray-950 overflow-auto max-h-48" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "PipelineBuilder",
  setup(__props) {
    const modules = ref([]);
    const pipelines = ref([]);
    const loading = ref(true);
    const showForm = ref(false);
    const editing = ref(null);
    const pipelineName = ref("");
    const pipelineDesc = ref("");
    const steps = ref([]);
    const executing = ref(false);
    const execResult = ref(null);
    const showExecResult = ref(false);
    const typeIcons = {
      content: "📄",
      page_script: "⚡",
      page_style: "🎨",
      prompt: "💬",
      platform: "📤"
    };
    const moduleMap = computed(() => {
      const map = /* @__PURE__ */ new Map();
      for (const m of modules.value) map.set(m.id, m);
      return map;
    });
    onMounted(async () => {
      try {
        const [modRes, pipeRes] = await Promise.all([
          axios.get("/api/injections"),
          axios.get("/api/pipelines")
        ]);
        modules.value = (modRes.data.data || []).filter((m) => m.is_active);
        pipelines.value = pipeRes.data.data || [];
      } catch {
      }
      loading.value = false;
    });
    function openNew() {
      editing.value = null;
      pipelineName.value = "";
      pipelineDesc.value = "";
      steps.value = [];
      showForm.value = true;
    }
    function openEdit(p) {
      editing.value = p;
      pipelineName.value = p.name;
      pipelineDesc.value = p.description || "";
      try {
        steps.value = JSON.parse(p.steps);
      } catch {
        steps.value = [];
      }
      showForm.value = true;
    }
    function addStep() {
      const firstModule = modules.value[0];
      if (!firstModule) return;
      steps.value.push({ module_id: firstModule.id, params: {} });
    }
    function removeStep(index) {
      steps.value.splice(index, 1);
    }
    function moveStepUp(index) {
      if (index === 0) return;
      const item = steps.value[index];
      steps.value.splice(index, 1);
      steps.value.splice(index - 1, 0, item);
    }
    function moveStepDown(index) {
      if (index === steps.value.length - 1) return;
      const item = steps.value[index];
      steps.value.splice(index, 1);
      steps.value.splice(index + 1, 0, item);
    }
    function updateStepModule(index, moduleId) {
      steps.value[index].module_id = moduleId;
      steps.value[index].params = {};
    }
    function getStepModule(index) {
      return moduleMap.value.get(steps.value[index]?.module_id);
    }
    function getStepParams(index) {
      const mod = getStepModule(index);
      if (!mod?.params_schema) return [];
      try {
        return JSON.parse(mod.params_schema);
      } catch {
        return [];
      }
    }
    async function savePipeline() {
      if (!pipelineName.value) return;
      try {
        const payload = { name: pipelineName.value, description: pipelineDesc.value, steps: steps.value };
        if (editing.value?.id) {
          await axios.put(`/api/pipelines/${editing.value.id}`, payload);
        } else {
          await axios.post("/api/pipelines", payload);
        }
        showForm.value = false;
        const res = await axios.get("/api/pipelines");
        pipelines.value = res.data.data || [];
      } catch (e) {
        alert(`保存失败：${e?.response?.data?.message || e?.message || "未知错误"}`);
      }
    }
    async function executePipe(p) {
      executing.value = true;
      execResult.value = null;
      showExecResult.value = true;
      try {
        const res = await axios.post(`/api/pipelines/${p.id}/execute`, { article: {} });
        execResult.value = res.data.data;
      } catch (e) {
        execResult.value = { error: e?.response?.data?.message || e?.message || "执行失败" };
      }
      executing.value = false;
    }
    async function removePipe(p) {
      if (!confirm("确定删除此流水线？")) return;
      try {
        await axios.delete(`/api/pipelines/${p.id}`);
        pipelines.value = pipelines.value.filter((x) => x.id !== p.id);
      } catch (e) {
        alert(`删除失败：${e?.response?.data?.message || "未知错误"}`);
      }
    }
    async function togglePipe(p) {
      try {
        await axios.put(`/api/pipelines/${p.id}/toggle`);
        const res = await axios.get("/api/pipelines");
        pipelines.value = res.data.data || [];
      } catch (e) {
        alert(`操作失败：${e?.response?.data?.message || "未知错误"}`);
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(GitBranch), { class: "h-6 w-6 text-primary-500" }),
            _cache[10] || (_cache[10] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "流水线编排", -1)),
            createBaseVNode("span", _hoisted_4, "(" + toDisplayString(pipelines.value.length) + " 条)", 1)
          ]),
          createBaseVNode("button", {
            class: "btn btn-primary",
            onClick: openNew
          }, [
            createVNode(unref(Plus), { class: "h-4 w-4" }),
            _cache[11] || (_cache[11] = createTextVNode(" 新建流水线", -1))
          ])
        ]),
        _cache[38] || (_cache[38] = createBaseVNode("p", { class: "text-sm text-hint -mt-4" }, "将代码模块像搭积木一样串联，上一步的输出自动成为下一步的输入。", -1)),
        modules.value.length && !pipelines.value.length && !loading.value ? (openBlock(), createElementBlock("div", _hoisted_5, [
          _cache[15] || (_cache[15] = createBaseVNode("p", { class: "text-sm font-medium text-body mb-3" }, "快速开始 — 一键创建常见流水线", -1)),
          createBaseVNode("div", _hoisted_6, [
            createBaseVNode("button", {
              class: "text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-sm transition-all bg-white dark:bg-gray-900",
              onClick: _cache[0] || (_cache[0] = ($event) => {
                openNew();
                nextTick(() => {
                  pipelineName.value = "文章排版流水线";
                  pipelineDesc.value = "自动生成目录 + 信息卡片 + CTA按钮";
                  const toc = modules.value.find((m) => m.name.includes("目录"));
                  const info = modules.value.find((m) => m.name.includes("信息卡片"));
                  const cta = modules.value.find((m) => m.name.includes("CTA"));
                  steps.value = [];
                  if (toc) steps.value.push({ module_id: toc.id, params: { color: "#3B82F6" } });
                  if (info) steps.value.push({ module_id: info.id, params: { author: "作者", date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), read_time: "8", avatar_text: "A", color: "#3B82F6" } });
                  if (cta) steps.value.push({ module_id: cta.id, params: { message: "觉得有用？分享给朋友吧", button_text: "关注我", link: "#", color: "#3B82F6" } });
                });
              })
            }, [..._cache[12] || (_cache[12] = [
              createBaseVNode("div", { class: "text-sm font-medium text-title" }, "📄 文章排版流水线", -1),
              createBaseVNode("div", { class: "text-xs text-hint mt-1" }, "目录 → 信息卡 → CTA 按钮", -1)
            ])]),
            createBaseVNode("button", {
              class: "text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-sm transition-all bg-white dark:bg-gray-900",
              onClick: _cache[1] || (_cache[1] = ($event) => {
                openNew();
                nextTick(() => {
                  pipelineName.value = "页面增强流水线";
                  pipelineDesc.value = "阅读进度 + 代码高亮 + 分享按钮";
                  const progress = modules.value.find((m) => m.name.includes("进度条"));
                  const code = modules.value.find((m) => m.name.includes("代码块"));
                  const share = modules.value.find((m) => m.name.includes("分享"));
                  steps.value = [];
                  if (progress) steps.value.push({ module_id: progress.id, params: { color: "#8B5CF6" } });
                  if (code) steps.value.push({ module_id: code.id, params: { color: "#8B5CF6" } });
                  if (share) steps.value.push({ module_id: share.id, params: { title: "" } });
                });
              })
            }, [..._cache[13] || (_cache[13] = [
              createBaseVNode("div", { class: "text-sm font-medium text-title" }, "✨ 页面增强流水线", -1),
              createBaseVNode("div", { class: "text-xs text-hint mt-1" }, "进度条 → 代码高亮 → 分享按钮", -1)
            ])]),
            createBaseVNode("button", {
              class: "text-left p-3 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-primary-300 dark:hover:border-primary-700 hover:shadow-sm transition-all bg-white dark:bg-gray-900",
              onClick: _cache[2] || (_cache[2] = ($event) => {
                openNew();
                nextTick(() => {
                  pipelineName.value = "SEO 优化流水线";
                  pipelineDesc.value = "关键词注入 + 文章信息卡";
                  const seo = modules.value.find((m) => m.name.includes("SEO") || m.name.includes("关键词"));
                  const info = modules.value.find((m) => m.name.includes("信息卡片"));
                  steps.value = [];
                  if (seo) steps.value.push({ module_id: seo.id, params: { keywords: "AI, 人工智能" } });
                  if (info) steps.value.push({ module_id: info.id, params: { author: "作者", date: (/* @__PURE__ */ new Date()).toISOString().slice(0, 10), read_time: "6", avatar_text: "A", color: "#10B981" } });
                });
              })
            }, [..._cache[14] || (_cache[14] = [
              createBaseVNode("div", { class: "text-sm font-medium text-title" }, "🔍 SEO 优化流水线", -1),
              createBaseVNode("div", { class: "text-xs text-hint mt-1" }, "关键词注入 → 信息卡片", -1)
            ])])
          ])
        ])) : createCommentVNode("", true),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_7, [
          (openBlock(), createElementBlock(Fragment, null, renderList(3, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "skeleton h-24 rounded-xl"
            });
          }), 64))
        ])) : pipelines.value.length ? (openBlock(), createElementBlock("div", _hoisted_8, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(pipelines.value, (p) => {
            return openBlock(), createElementBlock("div", {
              key: p.id,
              class: normalizeClass(["card p-4 transition-all", p.is_active ? "" : "opacity-50"])
            }, [
              createBaseVNode("div", _hoisted_9, [
                createBaseVNode("div", null, [
                  createBaseVNode("div", _hoisted_10, [
                    createBaseVNode("h3", _hoisted_11, toDisplayString(p.name), 1),
                    createBaseVNode("span", {
                      class: normalizeClass(["relative inline-flex h-4 w-7 items-center rounded-full transition-colors flex-shrink-0", p.is_active ? "bg-green-500" : "bg-gray-300 dark:bg-gray-600"]),
                      onClick: withModifiers(($event) => togglePipe(p), ["stop"])
                    }, [
                      createBaseVNode("span", {
                        class: normalizeClass(["inline-block h-3 w-3 rounded-full bg-white transition-transform shadow-sm", p.is_active ? "translate-x-[14px]" : "translate-x-[2px]"])
                      }, null, 2)
                    ], 10, _hoisted_12)
                  ]),
                  p.description ? (openBlock(), createElementBlock("p", _hoisted_13, toDisplayString(p.description), 1)) : createCommentVNode("", true)
                ]),
                createBaseVNode("div", _hoisted_14, [
                  createBaseVNode("button", {
                    class: "rounded px-2 py-1 text-xs text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 font-medium",
                    onClick: withModifiers(($event) => executePipe(p), ["stop"]),
                    disabled: executing.value
                  }, [
                    createVNode(unref(Play), { class: "h-3.5 w-3.5 inline" }),
                    _cache[16] || (_cache[16] = createTextVNode(" 运行 ", -1))
                  ], 8, _hoisted_15),
                  createBaseVNode("button", {
                    class: "rounded px-2 py-1 text-xs text-hint hover:text-body",
                    onClick: withModifiers(($event) => openEdit(p), ["stop"])
                  }, "编辑", 8, _hoisted_16),
                  createBaseVNode("button", {
                    class: "rounded p-1 text-xs text-red-400 hover:text-red-600",
                    onClick: withModifiers(($event) => removePipe(p), ["stop"])
                  }, [
                    createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                  ], 8, _hoisted_17)
                ])
              ]),
              createBaseVNode("div", _hoisted_18, [
                (openBlock(true), createElementBlock(Fragment, null, renderList((() => {
                  try {
                    return JSON.parse(p.steps);
                  } catch {
                    return [];
                  }
                })(), (step, i) => {
                  return openBlock(), createElementBlock(Fragment, { key: i }, [
                    i > 0 ? (openBlock(), createElementBlock("span", _hoisted_19, "→")) : createCommentVNode("", true),
                    createBaseVNode("span", _hoisted_20, [
                      createBaseVNode("span", _hoisted_21, toDisplayString(i + 1), 1),
                      createTextVNode(" " + toDisplayString(typeIcons[moduleMap.value.get(step.module_id)?.injection_type || "content"]) + " " + toDisplayString(moduleMap.value.get(step.module_id)?.name || "未知"), 1)
                    ])
                  ], 64);
                }), 128))
              ])
            ], 2);
          }), 128))
        ])) : createCommentVNode("", true),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/30",
            onClick: _cache[7] || (_cache[7] = withModifiers(($event) => showForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_22, [
              createBaseVNode("div", _hoisted_23, [
                createBaseVNode("div", null, [
                  createBaseVNode("h3", _hoisted_24, toDisplayString(editing.value?.id ? "编辑流水线" : "新建流水线"), 1),
                  _cache[17] || (_cache[17] = createBaseVNode("p", { class: "text-xs text-hint mt-0.5" }, "像搭积木一样，把代码模块串联起来", -1))
                ]),
                createBaseVNode("button", {
                  class: "rounded-full p-1.5 text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800",
                  onClick: _cache[3] || (_cache[3] = ($event) => showForm.value = false)
                }, [
                  createVNode(unref(X), { class: "h-4 w-4" })
                ])
              ]),
              createBaseVNode("div", _hoisted_25, [
                createBaseVNode("div", _hoisted_26, [
                  createBaseVNode("div", null, [
                    _cache[18] || (_cache[18] = createBaseVNode("label", { class: "block text-xs font-medium text-body mb-1" }, "流水线名称", -1)),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => pipelineName.value = $event),
                      class: "input w-full text-sm",
                      placeholder: "例如：文章发布前自动排版"
                    }, null, 512), [
                      [vModelText, pipelineName.value]
                    ])
                  ]),
                  createBaseVNode("div", null, [
                    _cache[19] || (_cache[19] = createBaseVNode("label", { class: "block text-xs font-medium text-body mb-1" }, "描述（可选）", -1)),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => pipelineDesc.value = $event),
                      class: "input w-full text-sm",
                      placeholder: "简短描述这条流水线的用途"
                    }, null, 512), [
                      [vModelText, pipelineDesc.value]
                    ])
                  ])
                ]),
                createBaseVNode("div", null, [
                  createBaseVNode("div", _hoisted_27, [
                    createBaseVNode("span", _hoisted_28, [
                      _cache[20] || (_cache[20] = createTextVNode("处理步骤 ", -1)),
                      createBaseVNode("span", _hoisted_29, "(" + toDisplayString(steps.value.length) + " 步)", 1)
                    ]),
                    createBaseVNode("button", {
                      class: "inline-flex items-center gap-1 rounded-lg bg-primary-50 dark:bg-primary-900/20 px-3 py-1.5 text-xs font-medium text-primary-600 hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors",
                      onClick: addStep
                    }, [
                      createVNode(unref(Plus), { class: "h-3.5 w-3.5" }),
                      _cache[21] || (_cache[21] = createTextVNode(" 添加步骤", -1))
                    ])
                  ]),
                  !steps.value.length ? (openBlock(), createElementBlock("div", _hoisted_30, [
                    createVNode(unref(GitBranch), { class: "mx-auto h-8 w-8 text-gray-300 mb-3" }),
                    _cache[22] || (_cache[22] = createBaseVNode("p", { class: "text-sm text-hint mb-1" }, "还没有添加步骤", -1)),
                    _cache[23] || (_cache[23] = createBaseVNode("p", { class: "text-xs text-hint mb-4" }, '点击上方"添加步骤"开始搭建，或从下方快速模板开始', -1)),
                    createBaseVNode("div", _hoisted_31, [
                      (openBlock(true), createElementBlock(Fragment, null, renderList(modules.value.slice(0, 4), (m) => {
                        return openBlock(), createElementBlock("button", {
                          key: m.id,
                          class: "rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-1.5 text-xs text-hint hover:text-body hover:border-primary-300 transition-colors",
                          onClick: ($event) => steps.value.push({ module_id: m.id, params: {} })
                        }, toDisplayString(typeIcons[m.injection_type]) + " " + toDisplayString(m.name), 9, _hoisted_32);
                      }), 128))
                    ])
                  ])) : (openBlock(), createElementBlock("div", _hoisted_33, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(steps.value, (step, i) => {
                      return openBlock(), createElementBlock("div", { key: i }, [
                        i > 0 ? (openBlock(), createElementBlock("div", _hoisted_34, [..._cache[24] || (_cache[24] = [
                          createBaseVNode("div", { class: "flex items-center gap-1 text-[10px] text-primary-400 font-mono" }, [
                            createBaseVNode("svg", {
                              width: "12",
                              height: "20",
                              class: "text-primary-300"
                            }, [
                              createBaseVNode("line", {
                                x1: "6",
                                y1: "0",
                                x2: "6",
                                y2: "18",
                                stroke: "currentColor",
                                "stroke-width": "2",
                                "stroke-dasharray": "3,2"
                              }),
                              createBaseVNode("polygon", {
                                points: "0,14 6,20 12,14",
                                fill: "currentColor"
                              })
                            ]),
                            createBaseVNode("span", null, "自动传入上一步结果")
                          ], -1)
                        ])])) : createCommentVNode("", true),
                        createBaseVNode("div", _hoisted_35, [
                          createBaseVNode("div", _hoisted_36, [
                            createBaseVNode("span", _hoisted_37, toDisplayString(i + 1), 1),
                            createBaseVNode("div", _hoisted_38, [
                              createBaseVNode("select", {
                                class: "w-full rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-2.5 py-1.5 text-sm font-medium outline-none focus:border-primary-400",
                                value: step.module_id,
                                onChange: ($event) => updateStepModule(i, Number($event.target.value))
                              }, [
                                (openBlock(true), createElementBlock(Fragment, null, renderList(modules.value, (m) => {
                                  return openBlock(), createElementBlock("option", {
                                    key: m.id,
                                    value: m.id
                                  }, toDisplayString(typeIcons[m.injection_type]) + " " + toDisplayString(m.name) + " — " + toDisplayString(m.description || "无描述"), 9, _hoisted_40);
                                }), 128))
                              ], 40, _hoisted_39)
                            ]),
                            createBaseVNode("div", _hoisted_41, [
                              createBaseVNode("button", {
                                class: "rounded p-1.5 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors",
                                onClick: ($event) => moveStepUp(i),
                                disabled: i === 0,
                                title: "上移"
                              }, "↑", 8, _hoisted_42),
                              createBaseVNode("button", {
                                class: "rounded p-1.5 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors",
                                onClick: ($event) => moveStepDown(i),
                                disabled: i === steps.value.length - 1,
                                title: "下移"
                              }, "↓", 8, _hoisted_43),
                              createBaseVNode("button", {
                                class: "rounded p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors",
                                onClick: ($event) => removeStep(i),
                                title: "删除"
                              }, [
                                createVNode(unref(X), { class: "h-3.5 w-3.5" })
                              ], 8, _hoisted_44)
                            ])
                          ]),
                          getStepParams(i).length ? (openBlock(), createElementBlock("div", _hoisted_45, [
                            _cache[25] || (_cache[25] = createBaseVNode("div", { class: "text-[11px] font-medium text-hint mb-2 uppercase tracking-wider" }, "参数配置", -1)),
                            createBaseVNode("div", _hoisted_46, [
                              (openBlock(true), createElementBlock(Fragment, null, renderList(getStepParams(i), (param) => {
                                return openBlock(), createElementBlock("div", {
                                  key: param.name,
                                  class: "flex flex-col gap-0.5"
                                }, [
                                  createBaseVNode("label", _hoisted_47, [
                                    createTextVNode(toDisplayString(param.name) + " ", 1),
                                    param.description ? (openBlock(), createElementBlock("span", _hoisted_48, "— " + toDisplayString(param.description), 1)) : createCommentVNode("", true)
                                  ]),
                                  withDirectives(createBaseVNode("input", {
                                    "onUpdate:modelValue": ($event) => step.params[param.name] = $event,
                                    class: "h-7 rounded border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-2 text-xs outline-none focus:border-primary-400 focus:ring-1 focus:ring-primary-400/20",
                                    placeholder: param.default || "请输入..."
                                  }, null, 8, _hoisted_49), [
                                    [vModelText, step.params[param.name]]
                                  ])
                                ]);
                              }), 128))
                            ])
                          ])) : createCommentVNode("", true),
                          getStepModule(i)?.output_key ? (openBlock(), createElementBlock("div", _hoisted_50, [
                            _cache[26] || (_cache[26] = createTextVNode(" 📤 输出键: ", -1)),
                            createBaseVNode("code", _hoisted_51, toDisplayString(getStepModule(i)?.output_key), 1),
                            _cache[27] || (_cache[27] = createTextVNode(" — 后续步骤用 ", -1)),
                            createBaseVNode("code", _hoisted_52, "{{step." + toDisplayString(getStepModule(i)?.output_key) + "}}", 1),
                            _cache[28] || (_cache[28] = createTextVNode(" 引用 ", -1))
                          ])) : createCommentVNode("", true)
                        ])
                      ]);
                    }), 128))
                  ]))
                ]),
                steps.value.length >= 1 ? (openBlock(), createElementBlock("div", _hoisted_53, [
                  _cache[30] || (_cache[30] = createBaseVNode("p", null, [
                    createBaseVNode("strong", null, "💡 模板变量速查：")
                  ], -1)),
                  _cache[31] || (_cache[31] = createBaseVNode("p", null, [
                    createBaseVNode("code", { class: "bg-blue-100 dark:bg-blue-800/50 px-1 rounded" }, "{{params.xxx}}"),
                    createTextVNode(" — 当前步骤的参数值")
                  ], -1)),
                  _cache[32] || (_cache[32] = createBaseVNode("p", null, [
                    createBaseVNode("code", { class: "bg-blue-100 dark:bg-blue-800/50 px-1 rounded" }, "{{prev}}"),
                    createTextVNode(" — 上一步的完整输出")
                  ], -1)),
                  steps.value.length > 1 ? (openBlock(), createElementBlock("p", _hoisted_54, [..._cache[29] || (_cache[29] = [
                    createBaseVNode("code", { class: "bg-blue-100 dark:bg-blue-800/50 px-1 rounded" }, "{{step.xxx}}", -1),
                    createTextVNode(" — 引用指定步骤的输出", -1)
                  ])])) : createCommentVNode("", true)
                ])) : createCommentVNode("", true)
              ]),
              createBaseVNode("div", _hoisted_55, [
                createBaseVNode("button", {
                  class: "rounded-lg border border-gray-200 dark:border-gray-700 px-4 py-2 text-sm text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors",
                  onClick: _cache[6] || (_cache[6] = ($event) => showForm.value = false)
                }, "取消"),
                createBaseVNode("button", {
                  class: "rounded-lg bg-primary-600 px-5 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-40 transition-all",
                  onClick: savePipeline,
                  disabled: !pipelineName.value || !steps.value.length
                }, [
                  createVNode(unref(Save), { class: "h-4 w-4 inline mr-1" }),
                  _cache[33] || (_cache[33] = createTextVNode("保存流水线 ", -1))
                ], 8, _hoisted_56)
              ])
            ])
          ])) : createCommentVNode("", true)
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showExecResult.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/30",
            onClick: _cache[9] || (_cache[9] = withModifiers(($event) => showExecResult.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_57, [
              createBaseVNode("div", _hoisted_58, [
                _cache[34] || (_cache[34] = createBaseVNode("div", { class: "flex items-center gap-2" }, [
                  createBaseVNode("div", { class: "w-2 h-2 rounded-full bg-green-500 animate-pulse" }),
                  createBaseVNode("h3", { class: "text-lg font-semibold" }, "运行结果")
                ], -1)),
                createBaseVNode("button", {
                  class: "rounded-full p-1.5 text-hint hover:text-body hover:bg-gray-100 dark:hover:bg-gray-800",
                  onClick: _cache[8] || (_cache[8] = ($event) => showExecResult.value = false)
                }, [
                  createVNode(unref(X), { class: "h-4 w-4" })
                ])
              ]),
              createBaseVNode("div", _hoisted_59, [
                executing.value ? (openBlock(), createElementBlock("div", _hoisted_60, [..._cache[35] || (_cache[35] = [
                  createBaseVNode("div", { class: "w-8 h-8 border-2 border-primary-400 border-t-transparent rounded-full animate-spin mb-3" }, null, -1),
                  createBaseVNode("p", { class: "text-sm" }, "正在执行流水线...", -1)
                ])])) : execResult.value ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(execResult.value.steps, (step, i) => {
                    return openBlock(), createElementBlock("div", {
                      key: i,
                      class: "rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden"
                    }, [
                      createBaseVNode("div", _hoisted_61, [
                        createBaseVNode("span", _hoisted_62, toDisplayString(i + 1), 1),
                        createBaseVNode("span", _hoisted_63, toDisplayString(step.module_name), 1),
                        _cache[36] || (_cache[36] = createBaseVNode("span", { class: "text-[10px] text-green-500 ml-auto" }, "✓ 完成", -1))
                      ]),
                      createBaseVNode("pre", _hoisted_64, toDisplayString(step.content), 1)
                    ]);
                  }), 128)),
                  createBaseVNode("div", _hoisted_65, [
                    _cache[37] || (_cache[37] = createBaseVNode("div", { class: "px-4 py-2.5 bg-green-100/50 dark:bg-green-900/30 border-b border-green-200 dark:border-green-800" }, [
                      createBaseVNode("span", { class: "text-sm font-semibold text-green-700 dark:text-green-400" }, "🏁 最终输出")
                    ], -1)),
                    createBaseVNode("pre", _hoisted_66, toDisplayString(execResult.value.finalOutput), 1)
                  ])
                ], 64)) : createCommentVNode("", true)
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
