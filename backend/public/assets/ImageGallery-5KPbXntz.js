import { d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, I as Image, t as toDisplayString, i as createTextVNode, g as createCommentVNode, x as withDirectives, y as vModelText, F as Fragment, j as renderList, p as ref, A as computed, s as normalizeClass, h as createBlock, V as withModifiers } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
import { S as Search } from "./search-IaKtEsUF.js";
import { C as Check } from "./check-BL89Ds1T.js";
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "text-sm text-hint" };
const _hoisted_5 = { class: "flex items-center gap-2" };
const _hoisted_6 = { class: "flex items-center gap-3" };
const _hoisted_7 = { class: "relative flex-1 max-w-sm" };
const _hoisted_8 = {
  key: 0,
  class: "grid grid-cols-4 gap-4"
};
const _hoisted_9 = {
  key: 1,
  class: "grid grid-cols-2 lg:grid-cols-4 gap-4"
};
const _hoisted_10 = ["onClick"];
const _hoisted_11 = { class: "aspect-square bg-gray-50 overflow-hidden" };
const _hoisted_12 = ["src", "alt"];
const _hoisted_13 = { class: "flex items-center justify-between px-3 py-2 bg-card" };
const _hoisted_14 = { class: "text-xs text-hint truncate mr-2" };
const _hoisted_15 = ["onClick"];
const _hoisted_16 = {
  key: 2,
  class: "flex flex-col items-center py-20 text-center"
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "ImageGallery",
  setup(__props) {
    const images = ref([]);
    const loading = ref(true);
    const searchQuery = ref("");
    const selected = ref(/* @__PURE__ */ new Set());
    const filtered = computed(() => {
      if (!searchQuery.value) return images.value;
      return images.value.filter((i) => i.prompt.includes(searchQuery.value));
    });
    onMounted(async () => {
      try {
        const res = await axios.get("/api/gallery?pageSize=200");
        images.value = res.data.data?.list || [];
      } catch {
      }
      loading.value = false;
    });
    async function remove(id) {
      try {
        await axios.delete(`/api/gallery/${id}`);
        images.value = images.value.filter((i) => i.id !== id);
        selected.value.delete(id);
      } catch {
      }
    }
    async function batchDelete() {
      if (!selected.value.size) return;
      if (!confirm(`确定删除选中的 ${selected.value.size} 张图片？`)) return;
      try {
        await axios.post("/api/gallery/batch-delete", { ids: [...selected.value] });
        images.value = images.value.filter((i) => !selected.value.has(i.id));
        selected.value.clear();
      } catch {
      }
    }
    function toggleSelect(id) {
      if (selected.value.has(id)) selected.value.delete(id);
      else selected.value.add(id);
      selected.value = new Set(selected.value);
    }
    function selectAll() {
      if (selected.value.size === filtered.value.length) {
        selected.value.clear();
      } else {
        selected.value = new Set(filtered.value.map((i) => i.id));
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(Image), { class: "h-6 w-6 text-primary-500" }),
            _cache[2] || (_cache[2] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "图片管理", -1)),
            createBaseVNode("span", _hoisted_4, "(" + toDisplayString(images.value.length) + " 张)", 1)
          ]),
          createBaseVNode("div", _hoisted_5, [
            selected.value.size ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "btn bg-red-500 text-white hover:bg-red-400 px-3 py-1.5",
              onClick: batchDelete
            }, [
              createVNode(unref(Trash2), { class: "h-4 w-4" }),
              createTextVNode("删除选中 (" + toDisplayString(selected.value.size) + ") ", 1)
            ])) : createCommentVNode("", true)
          ])
        ]),
        createBaseVNode("div", _hoisted_6, [
          createBaseVNode("div", _hoisted_7, [
            createVNode(unref(Search), { class: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" }),
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => searchQuery.value = $event),
              class: "input pl-9",
              placeholder: "搜索图片描述..."
            }, null, 512), [
              [vModelText, searchQuery.value]
            ])
          ]),
          createBaseVNode("button", {
            class: "text-sm text-hint hover:text-body",
            onClick: selectAll
          }, toDisplayString(selected.value.size === filtered.value.length && filtered.value.length > 0 ? "取消全选" : "全选"), 1)
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_8, [
          (openBlock(), createElementBlock(Fragment, null, renderList(8, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "aspect-square skeleton"
            });
          }), 64))
        ])) : filtered.value.length ? (openBlock(), createElementBlock("div", _hoisted_9, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(filtered.value, (img) => {
            return openBlock(), createElementBlock("div", {
              key: img.id,
              class: normalizeClass(["group relative card card-hover border border-divider overflow-hidden", { "ring-2 ring-primary-500": selected.value.has(img.id) }])
            }, [
              createBaseVNode("button", {
                class: normalizeClass(["absolute top-2 left-2 z-10 flex h-6 w-6 items-center justify-center rounded-md transition-all", selected.value.has(img.id) ? "bg-primary-600 text-white" : "bg-white/80 text-hint opacity-0 group-hover:opacity-100"]),
                onClick: withModifiers(($event) => toggleSelect(img.id), ["stop"])
              }, [
                selected.value.has(img.id) ? (openBlock(), createBlock(unref(Check), {
                  key: 0,
                  class: "h-4 w-4"
                })) : createCommentVNode("", true)
              ], 10, _hoisted_10),
              createBaseVNode("div", _hoisted_11, [
                createBaseVNode("img", {
                  src: img.image_url,
                  alt: img.prompt,
                  class: "h-full w-full object-cover",
                  loading: "lazy",
                  onError: _cache[1] || (_cache[1] = ($event) => $event.target.style.display = "none")
                }, null, 40, _hoisted_12)
              ]),
              createBaseVNode("div", _hoisted_13, [
                createBaseVNode("span", _hoisted_14, toDisplayString(img.provider) + " · " + toDisplayString(img.size), 1),
                createBaseVNode("button", {
                  class: "rounded p-1 text-hint hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 transition-colors flex-shrink-0",
                  title: "删除",
                  onClick: ($event) => remove(img.id)
                }, [
                  createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                ], 8, _hoisted_15)
              ])
            ], 2);
          }), 128))
        ])) : (openBlock(), createElementBlock("div", _hoisted_16, [
          createVNode(unref(Image), { class: "mb-4 h-14 w-14 text-gray-200" }),
          _cache[3] || (_cache[3] = createBaseVNode("p", { class: "text-hint font-medium mb-1" }, "暂无生成的图片", -1)),
          _cache[4] || (_cache[4] = createBaseVNode("p", { class: "text-sm text-hint" }, "在写作向导中使用「AI 配图」功能生成的图片会出现在这里", -1))
        ]))
      ]);
    };
  }
});
export {
  _sfc_main as default
};
