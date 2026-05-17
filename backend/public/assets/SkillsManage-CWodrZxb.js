import { d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, O as Puzzle, t as toDisplayString, i as createTextVNode, F as Fragment, j as renderList, g as createCommentVNode, h as createBlock, V as withModifiers, x as withDirectives, y as vModelText, S as Teleport, p as ref, A as computed, s as normalizeClass } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { P as Plus } from "./plus-CjbLQVnS.js";
const _hoisted_1 = { class: "w-full space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "text-sm text-hint" };
const _hoisted_5 = {
  key: 0,
  class: "space-y-4"
};
const _hoisted_6 = { class: "text-sm font-semibold text-hint tracking-wider uppercase" };
const _hoisted_7 = { class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3" };
const _hoisted_8 = { class: "flex items-start justify-between mb-2" };
const _hoisted_9 = { class: "flex items-center gap-2" };
const _hoisted_10 = { class: "text-xl" };
const _hoisted_11 = { class: "text-sm font-semibold text-title" };
const _hoisted_12 = { class: "text-xs text-hint mt-0.5 line-clamp-2" };
const _hoisted_13 = ["onClick"];
const _hoisted_14 = { class: "flex gap-2 opacity-0 hover:opacity-100 transition-opacity" };
const _hoisted_15 = ["onClick"];
const _hoisted_16 = ["onClick"];
const _hoisted_17 = {
  key: 2,
  class: "flex flex-col items-center py-16 text-hint"
};
const _hoisted_18 = { class: "w-full max-w-lg card card-raised p-6 max-h-[80vh] overflow-y-auto" };
const _hoisted_19 = { class: "mb-4 text-lg font-semibold" };
const _hoisted_20 = { class: "space-y-3" };
const _hoisted_21 = { class: "mt-4 flex justify-end gap-2" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "SkillsManage",
  setup(__props) {
    const skills = ref([]);
    const loading = ref(true);
    const showForm = ref(false);
    const editing = ref(null);
    const form = ref({ name: "", description: "", category: "写作增强", prompt_augment: "", icon: "🛠️", is_active: true });
    const grouped = computed(() => {
      const map = {};
      for (const s of skills.value) {
        if (!map[s.category]) map[s.category] = [];
        map[s.category].push(s);
      }
      return Object.entries(map);
    });
    onMounted(async () => {
      await fetchSkills();
      loading.value = false;
    });
    async function fetchSkills() {
      try {
        const res = await axios.get("/api/skills");
        skills.value = res.data.data || [];
      } catch {
      }
    }
    function openNew() {
      editing.value = null;
      form.value = { name: "", description: "", category: "写作增强", prompt_augment: "", icon: "🛠️", is_active: true };
      showForm.value = true;
    }
    function openEdit(s) {
      editing.value = s;
      form.value = { name: s.name, description: s.description, category: s.category, prompt_augment: s.prompt_augment, icon: s.icon, is_active: s.is_active };
      showForm.value = true;
    }
    async function save() {
      try {
        if (editing.value?.id) {
          await axios.put(`/api/skills/${editing.value.id}`, form.value);
        } else {
          await axios.post("/api/skills", form.value);
        }
        showForm.value = false;
        await fetchSkills();
      } catch (e) {
        alert(`保存失败：${e?.response?.data?.message || e?.message || "未知错误"}`);
      }
    }
    async function toggleActive(s) {
      try {
        await axios.put(`/api/skills/${s.id}/toggle`);
        await fetchSkills();
      } catch {
      }
    }
    async function remove(s) {
      if (!confirm("确定删除此技能？")) return;
      try {
        await axios.delete(`/api/skills/${s.id}`);
        skills.value = skills.value.filter((x) => x.id !== s.id);
      } catch {
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(Puzzle), { class: "h-6 w-6 text-primary-500" }),
            _cache[7] || (_cache[7] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "写作技能", -1)),
            createBaseVNode("span", _hoisted_4, "(" + toDisplayString(skills.value.length) + " 个)", 1)
          ]),
          createBaseVNode("button", {
            class: "btn btn-primary",
            onClick: openNew
          }, [
            createVNode(unref(Plus), { class: "h-4 w-4" }),
            _cache[8] || (_cache[8] = createTextVNode(" 新增技能 ", -1))
          ])
        ]),
        _cache[15] || (_cache[15] = createBaseVNode("p", { class: "text-sm text-hint -mt-4" }, "激活的技能会在 AI 写作时自动注入到系统提示中，改善文章质量和风格", -1)),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_5, [
          (openBlock(), createElementBlock(Fragment, null, renderList(4, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "skeleton h-20 rounded-xl"
            });
          }), 64))
        ])) : (openBlock(true), createElementBlock(Fragment, { key: 1 }, renderList(grouped.value, ([cat, items]) => {
          return openBlock(), createElementBlock("div", {
            key: cat,
            class: "space-y-3"
          }, [
            createBaseVNode("h3", _hoisted_6, toDisplayString(cat), 1),
            createBaseVNode("div", _hoisted_7, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(items, (s) => {
                return openBlock(), createElementBlock("div", {
                  key: s.id,
                  class: normalizeClass(["card p-4 relative overflow-hidden cursor-pointer transition-all", s.is_active ? "ring-1 ring-primary-200 dark:ring-primary-800 border-primary-200 dark:border-primary-800" : "opacity-60"]),
                  style: { "background": "linear-gradient(135deg, var(--cp-50, #EFF6FF) 0%, var(--cp-100, #DBEAFE) 15%, var(--cv-card, #fff) 50%, var(--cv-card, #fff) 100%)" }
                }, [
                  createBaseVNode("div", _hoisted_8, [
                    createBaseVNode("div", _hoisted_9, [
                      createBaseVNode("span", _hoisted_10, toDisplayString(s.icon), 1),
                      createBaseVNode("div", null, [
                        createBaseVNode("h4", _hoisted_11, toDisplayString(s.name), 1),
                        createBaseVNode("p", _hoisted_12, toDisplayString(s.description), 1)
                      ])
                    ]),
                    createBaseVNode("button", {
                      class: normalizeClass(["flex-shrink-0 relative inline-flex h-5 w-9 items-center rounded-full transition-colors", s.is_active ? "bg-primary-500" : "bg-gray-300 dark:bg-gray-600"]),
                      onClick: withModifiers(($event) => toggleActive(s), ["stop"])
                    }, [
                      createBaseVNode("span", {
                        class: normalizeClass(["inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm", s.is_active ? "translate-x-[18px]" : "translate-x-[3px]"])
                      }, null, 2)
                    ], 10, _hoisted_13)
                  ]),
                  createBaseVNode("div", _hoisted_14, [
                    createBaseVNode("button", {
                      class: "rounded px-2 py-1 text-xs text-primary-600 hover:bg-primary-50",
                      onClick: withModifiers(($event) => openEdit(s), ["stop"])
                    }, "编辑", 8, _hoisted_15),
                    createBaseVNode("button", {
                      class: "rounded px-2 py-1 text-xs text-red-500 hover:bg-red-50",
                      onClick: withModifiers(($event) => remove(s), ["stop"])
                    }, "删除", 8, _hoisted_16)
                  ])
                ], 2);
              }), 128))
            ])
          ]);
        }), 128)),
        !loading.value && !skills.value.length ? (openBlock(), createElementBlock("div", _hoisted_17, [
          createVNode(unref(Puzzle), { class: "mb-3 h-10 w-10 text-gray-300" }),
          _cache[9] || (_cache[9] = createBaseVNode("p", { class: "text-sm" }, '暂无写作技能，点击"新增技能"添加', -1))
        ])) : createCommentVNode("", true),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/30",
            onClick: _cache[6] || (_cache[6] = withModifiers(($event) => showForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_18, [
              createBaseVNode("h3", _hoisted_19, toDisplayString(editing.value?.id ? "编辑技能" : "新增技能"), 1),
              createBaseVNode("div", _hoisted_20, [
                createBaseVNode("div", null, [
                  _cache[10] || (_cache[10] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.value.name = $event),
                    class: "input"
                  }, null, 512), [
                    [vModelText, form.value.name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[11] || (_cache[11] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "图标", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.icon = $event),
                    class: "input",
                    placeholder: "🛠️"
                  }, null, 512), [
                    [vModelText, form.value.icon]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[12] || (_cache[12] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "分类", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.category = $event),
                    class: "input"
                  }, null, 512), [
                    [vModelText, form.value.category]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[13] || (_cache[13] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "描述", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => form.value.description = $event),
                    class: "input"
                  }, null, 512), [
                    [vModelText, form.value.description]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[14] || (_cache[14] = createBaseVNode("label", { class: "block text-sm text-body mb-1" }, "Prompt 增强", -1)),
                  withDirectives(createBaseVNode("textarea", {
                    "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => form.value.prompt_augment = $event),
                    class: "w-full rounded-lg border px-3 py-2 text-sm font-mono focus:border-primary-500 outline-none",
                    rows: "5",
                    placeholder: "输入注入到系统提示的内容..."
                  }, null, 512), [
                    [vModelText, form.value.prompt_augment]
                  ])
                ])
              ]),
              createBaseVNode("div", _hoisted_21, [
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
