import { d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, a3 as Palette, n as normalizeStyle, g as createCommentVNode, h as createBlock, I as Image, i as createTextVNode, t as toDisplayString, F as Fragment, j as renderList, V as withModifiers, x as withDirectives, y as vModelText, S as Teleport, p as ref } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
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
const _hoisted_9 = { class: "mb-2 flex items-center justify-between" };
const _hoisted_10 = { class: "font-semibold text-title" };
const _hoisted_11 = {
  key: 0,
  class: "tag tag-emerald"
};
const _hoisted_12 = { class: "mb-3 text-sm text-hint" };
const _hoisted_13 = { class: "flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity" };
const _hoisted_14 = ["onClick"];
const _hoisted_15 = ["onClick"];
const _hoisted_16 = ["onClick"];
const _hoisted_17 = {
  key: 0,
  class: "col-span-3 flex flex-col items-center py-16 text-hint"
};
const _hoisted_18 = { class: "w-full max-w-lg card card-raised p-6" };
const _hoisted_19 = { class: "mb-4 text-lg font-semibold" };
const _hoisted_20 = { class: "space-y-3" };
const _hoisted_21 = { class: "mt-4 flex justify-end gap-2" };
const BANNER_KEY = "writing-styles-bg";
const BANNER_PROMPT = "Elegant abstract brush strokes with fluid color gradients and artistic textures, representing different writing styles and creative expression, soft editorial design aesthetic, muted warm tones with subtle ink splatter accents, wide cinematic banner composition";
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "StyleManage",
  setup(__props) {
    const styles = ref([]);
    const loading = ref(true);
    const showForm = ref(false);
    const editing = ref(null);
    const form = ref({ name: "", description: "", prompt_template: "", is_default: false });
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
    const defaultStyles = [
      { id: 0, name: "科技博主风", description: "适用于技术资讯、产品评测", is_default: true },
      { id: 0, name: "轻松科普风", description: "面向大众的科普内容，通俗易懂", is_default: false },
      { id: 0, name: "深度观点风", description: "行业分析、观点输出", is_default: false },
      { id: 0, name: "故事叙述风", description: "以故事为主线的内容", is_default: false },
      { id: 0, name: "官方通告风", description: "正式的企业/产品公告", is_default: false }
    ];
    onMounted(async () => {
      try {
        const res = await axios.get("/api/styles");
        if (res.data.data?.length) {
          styles.value = res.data.data;
        } else {
          styles.value = [...defaultStyles];
        }
      } catch {
        styles.value = [...defaultStyles];
      }
      loading.value = false;
      loadBgImage();
    });
    function openNew() {
      editing.value = null;
      form.value = { name: "", description: "", prompt_template: "", is_default: false };
      showForm.value = true;
    }
    function openEdit(s) {
      editing.value = s;
      form.value = {
        name: s.name,
        description: s.description || "",
        prompt_template: s.prompt_template || "",
        is_default: s.is_default
      };
      showForm.value = true;
    }
    async function save() {
      try {
        if (editing.value?.id) {
          await axios.put(`/api/styles/${editing.value.id}`, form.value);
        } else {
          await axios.post("/api/styles", form.value);
        }
        showForm.value = false;
        const res = await axios.get("/api/styles");
        styles.value = res.data.data;
      } catch {
        if (!editing.value?.id) {
          styles.value.push({ id: Date.now(), ...form.value });
        }
        showForm.value = false;
      }
    }
    async function setDefault(s) {
      try {
        await axios.put(`/api/styles/${s.id}/default`);
        styles.value.forEach((x) => {
          x.is_default = x.id === s.id;
        });
      } catch {
        styles.value.forEach((x) => {
          x.is_default = x.id === s.id;
        });
      }
    }
    async function remove(s) {
      if (!confirm("确定删除此风格？")) return;
      try {
        await axios.delete(`/api/styles/${s.id}`);
        styles.value = styles.value.filter((x) => x.id !== s.id);
      } catch {
        styles.value = styles.value.filter((x) => x.id !== s.id);
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(Palette), { class: "h-6 w-6 text-primary-500" }),
            _cache[5] || (_cache[5] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "风格管理", -1))
          ]),
          createBaseVNode("button", {
            class: "btn btn-primary",
            onClick: openNew
          }, " 新增风格 ")
        ]),
        createBaseVNode("div", _hoisted_4, [
          bgImage.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "absolute inset-0 bg-cover bg-center opacity-60",
            style: normalizeStyle({ backgroundImage: `url(${bgImage.value})` })
          }, null, 4)) : createCommentVNode("", true),
          _cache[7] || (_cache[7] = createBaseVNode("div", { class: "absolute inset-0 bg-gradient-to-br from-primary-100/60 via-transparent to-transparent dark:from-primary-900/20" }, null, -1)),
          createBaseVNode("div", _hoisted_5, [
            _cache[6] || (_cache[6] = createBaseVNode("div", null, [
              createBaseVNode("p", { class: "text-sm font-medium text-title mb-1" }, "写作风格管理"),
              createBaseVNode("p", { class: "text-xs text-hint max-w-sm" }, "管理不同写作风格的 Prompt 模板，让 AI 按照你设定的语调和文风生成内容")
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
          (openBlock(), createElementBlock(Fragment, null, renderList(3, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "h-24 skeleton"
            });
          }), 64))
        ])) : (openBlock(), createElementBlock("div", _hoisted_8, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(styles.value, (s) => {
            return openBlock(), createElementBlock("div", {
              key: s.id,
              class: "group card card-hover p-5 relative overflow-hidden"
            }, [
              createBaseVNode("div", _hoisted_9, [
                createBaseVNode("h3", _hoisted_10, toDisplayString(s.name), 1),
                s.is_default ? (openBlock(), createElementBlock("span", _hoisted_11, "默认")) : createCommentVNode("", true)
              ]),
              createBaseVNode("p", _hoisted_12, toDisplayString(s.description), 1),
              createBaseVNode("div", _hoisted_13, [
                createBaseVNode("button", {
                  class: "rounded px-2 py-1 text-xs text-primary-600 hover:bg-primary-50",
                  onClick: ($event) => openEdit(s)
                }, "编辑", 8, _hoisted_14),
                !s.is_default ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  class: "rounded px-2 py-1 text-xs text-green-600 hover:bg-green-50",
                  onClick: ($event) => setDefault(s)
                }, "设为默认", 8, _hoisted_15)) : createCommentVNode("", true),
                createBaseVNode("button", {
                  class: "rounded px-2 py-1 text-xs text-red-500 hover:bg-red-50",
                  onClick: ($event) => remove(s)
                }, "删除", 8, _hoisted_16)
              ])
            ]);
          }), 128)),
          !styles.value.length ? (openBlock(), createElementBlock("div", _hoisted_17, [
            createVNode(unref(Palette), { class: "mb-3 h-10 w-10 text-gray-300" }),
            _cache[8] || (_cache[8] = createBaseVNode("p", { class: "text-sm" }, "暂无写作风格，请新增", -1))
          ])) : createCommentVNode("", true)
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/30",
            onClick: _cache[4] || (_cache[4] = withModifiers(($event) => showForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_18, [
              createBaseVNode("h3", _hoisted_19, toDisplayString(editing.value?.id ? "编辑风格" : "新增风格"), 1),
              createBaseVNode("div", _hoisted_20, [
                createBaseVNode("div", null, [
                  _cache[9] || (_cache[9] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.value.name = $event),
                    class: "input"
                  }, null, 512), [
                    [vModelText, form.value.name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[10] || (_cache[10] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "描述", -1)),
                  withDirectives(createBaseVNode("textarea", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.description = $event),
                    class: "input",
                    rows: "2"
                  }, null, 512), [
                    [vModelText, form.value.description]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[11] || (_cache[11] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "Prompt 模板", -1)),
                  withDirectives(createBaseVNode("textarea", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.prompt_template = $event),
                    class: "w-full rounded-lg border px-3 py-2 text-sm font-mono focus:border-primary-500 outline-none",
                    rows: "3",
                    placeholder: "描述写作风格的特征..."
                  }, null, 512), [
                    [vModelText, form.value.prompt_template]
                  ])
                ])
              ]),
              createBaseVNode("div", _hoisted_21, [
                createBaseVNode("button", {
                  class: "btn btn-secondary",
                  onClick: _cache[3] || (_cache[3] = ($event) => showForm.value = false)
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
