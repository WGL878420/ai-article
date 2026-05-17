import { B as createLucideIcon, d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, n as normalizeStyle, g as createCommentVNode, h as createBlock, I as Image, i as createTextVNode, t as toDisplayString, F as Fragment, j as renderList, V as withModifiers, x as withDirectives, y as vModelText, S as Teleport, p as ref } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Tag = createLucideIcon("tag", [
  [
    "path",
    {
      d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
      key: "vktsd0"
    }
  ],
  ["circle", { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor", key: "kqv944" }]
]);
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "relative overflow-hidden rounded-2xl bg-card border border-divider h-48 group/banner" };
const _hoisted_5 = { class: "relative z-10 flex items-center justify-between h-full px-6" };
const _hoisted_6 = ["disabled"];
const _hoisted_7 = {
  key: 0,
  class: "grid grid-cols-3 gap-4"
};
const _hoisted_8 = {
  key: 1,
  class: "grid grid-cols-3 gap-4"
};
const _hoisted_9 = { class: "mb-2 flex items-center gap-2" };
const _hoisted_10 = { class: "text-xl" };
const _hoisted_11 = { class: "font-semibold text-title" };
const _hoisted_12 = {
  key: 0,
  class: "tag bg-primary-50 text-primary-600"
};
const _hoisted_13 = { class: "mb-3 text-sm text-hint" };
const _hoisted_14 = { class: "mb-3 text-xs text-hint" };
const _hoisted_15 = { class: "flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity" };
const _hoisted_16 = ["onClick"];
const _hoisted_17 = ["onClick"];
const _hoisted_18 = {
  key: 0,
  class: "col-span-3 flex flex-col items-center py-16 text-hint"
};
const _hoisted_19 = { class: "w-full max-w-lg card card-raised p-6 max-h-[80vh] overflow-y-auto" };
const _hoisted_20 = { class: "mb-4 text-lg font-semibold" };
const _hoisted_21 = { class: "space-y-3" };
const _hoisted_22 = { class: "mt-4 flex justify-end gap-2" };
const BANNER_KEY = "article-types-bg";
const BANNER_PROMPT = "Abstract flowing geometric shapes representing writing categories and content organization, soft pastel tones with subtle typography texture, minimalist editorial design aesthetic, warm paper background with ink-brush accents, wide cinematic banner composition";
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "ArticleTypes",
  setup(__props) {
    const types = ref([]);
    const loading = ref(true);
    const showForm = ref(false);
    const editing = ref(null);
    const form = ref({ name: "", description: "", structure_template: "", writing_prompt: "", seo_prompt: "", icon: "📝", sort_order: 0, is_default: false });
    const bgImage = ref("");
    const generatingBg = ref(false);
    const genStatus = ref("");
    function loadBgImage() {
      const cached = localStorage.getItem(BANNER_KEY);
      if (cached && cached.startsWith("/uploads/")) {
        bgImage.value = cached;
      }
    }
    async function generateBg() {
      generatingBg.value = true;
      genStatus.value = "AI 正在生成背景图...";
      try {
        const res = await axios.post("/api/images/generate", {
          prompt: BANNER_PROMPT,
          size: "1792x1024",
          n: 1
        });
        const urls = res.data.data?.urls || [];
        if (urls.length) {
          bgImage.value = urls[0];
          localStorage.setItem(BANNER_KEY, urls[0]);
        }
      } catch (e) {
        genStatus.value = e?.response?.data?.message || "生成失败，请稍后重试";
        setTimeout(() => {
          genStatus.value = "";
        }, 3e3);
      }
      generatingBg.value = false;
    }
    const defaultTypes = [
      { id: 0, name: "教程类", description: "技术教学、操作指南", structure_template: "引言 → 前置准备 → 分步操作 → 常见问题 → 总结", writing_prompt: "以教学为目的，逐步讲解", seo_prompt: "", icon: "📚", sort_order: 1, is_default: true },
      { id: 0, name: "评测类", description: "产品评测、对比", structure_template: "背景 → 外观/功能 → 优缺点 → 评分 → 购买建议", writing_prompt: "", seo_prompt: "", icon: "🔍", sort_order: 2, is_default: false },
      { id: 0, name: "资讯类", description: "行业快讯、动态报道", structure_template: "导语(5W1H) → 详情 → 影响分析 → 展望", writing_prompt: "", seo_prompt: "", icon: "📰", sort_order: 3, is_default: false },
      { id: 0, name: "观点类", description: "行业分析、热点评论", structure_template: "引入 → 论点1/2/3 → 反驳 → 结论", writing_prompt: "", seo_prompt: "", icon: "💡", sort_order: 4, is_default: false },
      { id: 0, name: "科普类", description: "知识普及、原理讲解", structure_template: "引入问题 → 原理拆分 → 类比解释 → 总结", writing_prompt: "", seo_prompt: "", icon: "🔬", sort_order: 5, is_default: false },
      { id: 0, name: "故事类", description: "品牌故事、经历分享", structure_template: "背景 → 冲突 → 转折 → 结局 → 感悟", writing_prompt: "", seo_prompt: "", icon: "📖", sort_order: 6, is_default: false }
    ];
    onMounted(async () => {
      try {
        const res = await axios.get("/api/article-types");
        if (res.data.data?.length) {
          types.value = res.data.data;
        } else {
          types.value = [...defaultTypes];
        }
      } catch {
        types.value = [...defaultTypes];
      }
      loading.value = false;
      loadBgImage();
    });
    function openNew() {
      editing.value = null;
      form.value = { name: "", description: "", structure_template: "", writing_prompt: "", seo_prompt: "", icon: "📝", sort_order: 0, is_default: false };
      showForm.value = true;
    }
    function openEdit(t) {
      editing.value = t;
      form.value = {
        name: t.name,
        description: t.description || "",
        structure_template: t.structure_template || "",
        writing_prompt: t.writing_prompt || "",
        seo_prompt: t.seo_prompt || "",
        icon: t.icon || "📝",
        sort_order: t.sort_order || 0,
        is_default: t.is_default || false
      };
      showForm.value = true;
    }
    async function save() {
      try {
        if (editing.value?.id) {
          await axios.put(`/api/article-types/${editing.value.id}`, form.value);
        } else {
          await axios.post("/api/article-types", form.value);
        }
        showForm.value = false;
        const res = await axios.get("/api/article-types");
        types.value = res.data.data;
      } catch {
        if (!editing.value?.id) {
          types.value.push({ id: Date.now(), ...form.value });
        }
        showForm.value = false;
      }
    }
    async function remove(t) {
      if (!confirm("确定删除此类型？")) return;
      try {
        await axios.delete(`/api/article-types/${t.id}`);
        types.value = types.value.filter((x) => x.id !== t.id);
      } catch {
        types.value = types.value.filter((x) => x.id !== t.id);
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(Tag), { class: "h-6 w-6 text-primary-500" }),
            _cache[7] || (_cache[7] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "文章类型", -1))
          ]),
          createBaseVNode("button", {
            class: "btn btn-primary",
            onClick: openNew
          }, " 新增类型 ")
        ]),
        createBaseVNode("div", _hoisted_4, [
          bgImage.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "absolute inset-0 bg-cover bg-center opacity-60",
            style: normalizeStyle({ backgroundImage: `url(${bgImage.value})` })
          }, null, 4)) : createCommentVNode("", true),
          _cache[9] || (_cache[9] = createBaseVNode("div", { class: "absolute inset-0 bg-gradient-to-br from-primary-100/60 via-transparent to-transparent dark:from-primary-900/20" }, null, -1)),
          createBaseVNode("div", _hoisted_5, [
            _cache[8] || (_cache[8] = createBaseVNode("div", null, [
              createBaseVNode("p", { class: "text-sm font-medium text-title mb-1" }, "文章类型管理"),
              createBaseVNode("p", { class: "text-xs text-hint max-w-sm" }, "定义不同文章类型的结构模板与写作提示，让 AI 按照你设定的框架生成内容")
            ], -1)),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg border border-divider bg-canvas px-3 py-1.5 text-xs font-medium text-body hover:bg-white dark:hover:bg-slate-700 transition-colors",
              disabled: generatingBg.value,
              onClick: generateBg
            }, [
              generatingBg.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                key: 0,
                class: "h-3 w-3 animate-spin"
              })) : (openBlock(), createBlock(unref(Image), {
                key: 1,
                class: "h-3 w-3"
              })),
              createTextVNode(" " + toDisplayString(generatingBg.value ? genStatus.value : bgImage.value ? "重新生成" : "AI 生成背景"), 1)
            ], 8, _hoisted_6)
          ])
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_7, [
          (openBlock(), createElementBlock(Fragment, null, renderList(6, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "h-32 skeleton"
            });
          }), 64))
        ])) : (openBlock(), createElementBlock("div", _hoisted_8, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(types.value, (t) => {
            return openBlock(), createElementBlock("div", {
              key: t.id,
              class: "group card card-hover p-5 relative overflow-hidden"
            }, [
              createBaseVNode("div", _hoisted_9, [
                createBaseVNode("span", _hoisted_10, toDisplayString(t.icon), 1),
                createBaseVNode("h3", _hoisted_11, toDisplayString(t.name), 1),
                t.is_default ? (openBlock(), createElementBlock("span", _hoisted_12, "默认")) : createCommentVNode("", true)
              ]),
              createBaseVNode("p", _hoisted_13, toDisplayString(t.description), 1),
              createBaseVNode("p", _hoisted_14, "结构: " + toDisplayString(t.structure_template), 1),
              createBaseVNode("div", _hoisted_15, [
                createBaseVNode("button", {
                  class: "rounded px-2 py-1 text-xs text-primary-600 hover:bg-primary-50",
                  onClick: ($event) => openEdit(t)
                }, "编辑", 8, _hoisted_16),
                createBaseVNode("button", {
                  class: "rounded px-2 py-1 text-xs text-red-500 hover:bg-red-50",
                  onClick: ($event) => remove(t)
                }, "删除", 8, _hoisted_17)
              ])
            ]);
          }), 128)),
          !types.value.length ? (openBlock(), createElementBlock("div", _hoisted_18, [
            createVNode(unref(Tag), { class: "mb-3 h-10 w-10 text-gray-300" }),
            _cache[10] || (_cache[10] = createBaseVNode("p", { class: "text-sm" }, "暂无文章类型，请新增", -1))
          ])) : createCommentVNode("", true)
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/30",
            onClick: _cache[6] || (_cache[6] = withModifiers(($event) => showForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_19, [
              createBaseVNode("h3", _hoisted_20, toDisplayString(editing.value?.id ? "编辑类型" : "新增类型"), 1),
              createBaseVNode("div", _hoisted_21, [
                createBaseVNode("div", null, [
                  _cache[11] || (_cache[11] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.value.name = $event),
                    class: "input"
                  }, null, 512), [
                    [vModelText, form.value.name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[12] || (_cache[12] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "图标", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.icon = $event),
                    class: "input",
                    placeholder: "如 📝"
                  }, null, 512), [
                    [vModelText, form.value.icon]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[13] || (_cache[13] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "描述", -1)),
                  withDirectives(createBaseVNode("textarea", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.description = $event),
                    class: "input",
                    rows: "2"
                  }, null, 512), [
                    [vModelText, form.value.description]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[14] || (_cache[14] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "结构模板", -1)),
                  withDirectives(createBaseVNode("textarea", {
                    "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => form.value.structure_template = $event),
                    class: "input",
                    rows: "2"
                  }, null, 512), [
                    [vModelText, form.value.structure_template]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[15] || (_cache[15] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "写作 Prompt", -1)),
                  withDirectives(createBaseVNode("textarea", {
                    "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => form.value.writing_prompt = $event),
                    class: "input",
                    rows: "2"
                  }, null, 512), [
                    [vModelText, form.value.writing_prompt]
                  ])
                ])
              ]),
              createBaseVNode("div", _hoisted_22, [
                createBaseVNode("button", {
                  class: "btn btn-secondary",
                  onClick: _cache[5] || (_cache[5] = ($event) => showForm.value = false)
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
