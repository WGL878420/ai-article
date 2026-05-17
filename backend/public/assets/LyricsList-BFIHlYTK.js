import { d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, aa as Pen, t as toDisplayString, a2 as Music, i as createTextVNode, x as withDirectives, y as vModelText, R as withKeys, U as vModelSelect, h as createBlock, g as createCommentVNode, F as Fragment, j as renderList, p as ref, A as computed, m as useRouter, V as withModifiers } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { S as Sparkles } from "./sparkles-DsyNOLBY.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
import { S as Search } from "./search-IaKtEsUF.js";
import { C as Check } from "./check-BL89Ds1T.js";
import { C as Copy } from "./copy-DtMLf83q.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "text-sm text-hint" };
const _hoisted_5 = { class: "card border border-divider p-5" };
const _hoisted_6 = { class: "font-display text-base font-semibold text-title mb-4 flex items-center gap-2" };
const _hoisted_7 = { class: "flex items-end gap-3" };
const _hoisted_8 = { class: "flex-1" };
const _hoisted_9 = ["disabled"];
const _hoisted_10 = {
  key: 0,
  class: "mt-3 text-sm text-red-500"
};
const _hoisted_11 = { class: "flex items-center gap-3" };
const _hoisted_12 = { class: "relative flex-1 max-w-sm" };
const _hoisted_13 = {
  key: 0,
  class: "space-y-3"
};
const _hoisted_14 = {
  key: 1,
  class: "space-y-3"
};
const _hoisted_15 = ["onClick"];
const _hoisted_16 = { class: "flex-1 min-w-0" };
const _hoisted_17 = { class: "text-sm font-medium text-title truncate" };
const _hoisted_18 = { class: "flex items-center gap-2 mt-1" };
const _hoisted_19 = { class: "tag bg-rose-100 text-rose-700" };
const _hoisted_20 = { class: "text-xs text-hint" };
const _hoisted_21 = { class: "flex items-center gap-1 ml-3" };
const _hoisted_22 = ["title", "onClick"];
const _hoisted_23 = ["onClick"];
const _hoisted_24 = {
  key: 0,
  class: "px-4 pb-4 border-t border-divider"
};
const _hoisted_25 = { class: "mt-3 text-sm text-body leading-relaxed whitespace-pre-wrap font-sans" };
const _hoisted_26 = {
  key: 2,
  class: "flex flex-col items-center py-20 text-center"
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "LyricsList",
  setup(__props) {
    const lyrics = ref([]);
    const loading = ref(true);
    const searchQuery = ref("");
    const generating = ref(false);
    const generateForm = ref({ prompt: "", mode: "write_full_song" });
    const generateError = ref("");
    const expanded = ref(/* @__PURE__ */ new Set());
    const copied = ref(null);
    const router = useRouter();
    const filtered = computed(() => {
      if (!searchQuery.value) return lyrics.value;
      const q = searchQuery.value.toLowerCase();
      return lyrics.value.filter((l) => l.prompt.includes(q) || l.lyrics_content.includes(q));
    });
    onMounted(fetchLyrics);
    async function fetchLyrics() {
      try {
        const res = await axios.get("/api/lyrics?pageSize=200");
        lyrics.value = res.data.data?.list || [];
      } catch {
      }
      loading.value = false;
    }
    async function generate() {
      if (!generateForm.value.prompt.trim()) return;
      generateError.value = "";
      generating.value = true;
      try {
        const res = await axios.post("/api/lyrics/generate", generateForm.value);
        lyrics.value.unshift(res.data.data);
        generateForm.value.prompt = "";
      } catch (e) {
        generateError.value = e?.response?.data?.message || e.message || "生成失败";
      } finally {
        generating.value = false;
      }
    }
    async function remove(id) {
      if (!confirm("确定删除这条歌词？")) return;
      try {
        await axios.delete(`/api/lyrics/${id}`);
        lyrics.value = lyrics.value.filter((l) => l.id !== id);
        expanded.value.delete(id);
      } catch {
      }
    }
    function toggleExpand(id) {
      if (expanded.value.has(id)) expanded.value.delete(id);
      else expanded.value.add(id);
      expanded.value = new Set(expanded.value);
    }
    async function copyText(text, id) {
      try {
        await navigator.clipboard.writeText(text);
        copied.value = id;
        setTimeout(() => copied.value = null, 2e3);
      } catch {
      }
    }
    function formatDate(d) {
      try {
        return new Date(d).toLocaleString("zh-CN");
      } catch {
        return d;
      }
    }
    const modeLabels = {
      write_full_song: "完整歌曲",
      write_verse: "写主歌",
      write_chorus: "写副歌",
      continue_song: "续写"
    };
    function goMusic() {
      router.push("/music");
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(Pen), { class: "h-6 w-6 text-rose-500" }),
            _cache[3] || (_cache[3] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "歌词管理", -1)),
            createBaseVNode("span", _hoisted_4, "(" + toDisplayString(lyrics.value.length) + " 首)", 1)
          ]),
          createBaseVNode("button", {
            class: "btn bg-cyan-600 text-white hover:bg-cyan-500 px-3 py-1.5",
            onClick: goMusic
          }, [
            createVNode(unref(Music), { class: "h-4 w-4" }),
            _cache[4] || (_cache[4] = createTextVNode("音乐管理 ", -1))
          ])
        ]),
        createBaseVNode("div", _hoisted_5, [
          createBaseVNode("h2", _hoisted_6, [
            createVNode(unref(Sparkles), { class: "h-4 w-4 text-rose-500" }),
            _cache[5] || (_cache[5] = createTextVNode("生成歌词 ", -1))
          ]),
          createBaseVNode("div", _hoisted_7, [
            createBaseVNode("div", _hoisted_8, [
              _cache[6] || (_cache[6] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "创作提示", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => generateForm.value.prompt = $event),
                class: "input",
                placeholder: "如：一首关于夏日海边的轻快情歌",
                onKeydown: withKeys(generate, ["enter"])
              }, null, 544), [
                [vModelText, generateForm.value.prompt]
              ])
            ]),
            createBaseVNode("div", null, [
              _cache[8] || (_cache[8] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "生成模式", -1)),
              withDirectives(createBaseVNode("select", {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => generateForm.value.mode = $event),
                class: "input"
              }, [..._cache[7] || (_cache[7] = [
                createBaseVNode("option", { value: "write_full_song" }, "完整歌曲", -1),
                createBaseVNode("option", { value: "write_verse" }, "写主歌", -1),
                createBaseVNode("option", { value: "write_chorus" }, "写副歌", -1),
                createBaseVNode("option", { value: "continue_song" }, "续写", -1)
              ])], 512), [
                [vModelSelect, generateForm.value.mode]
              ])
            ]),
            createBaseVNode("button", {
              class: "btn bg-rose-600 text-white hover:bg-rose-500 disabled:opacity-50",
              disabled: generating.value || !generateForm.value.prompt.trim(),
              onClick: generate
            }, [
              generating.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                key: 0,
                class: "h-4 w-4 animate-spin"
              })) : (openBlock(), createBlock(unref(Sparkles), {
                key: 1,
                class: "h-4 w-4"
              })),
              createTextVNode(" " + toDisplayString(generating.value ? "生成中..." : "生成"), 1)
            ], 8, _hoisted_9)
          ]),
          generateError.value ? (openBlock(), createElementBlock("p", _hoisted_10, toDisplayString(generateError.value), 1)) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", _hoisted_11, [
          createBaseVNode("div", _hoisted_12, [
            createVNode(unref(Search), { class: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" }),
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => searchQuery.value = $event),
              class: "input pl-9",
              placeholder: "搜索歌词..."
            }, null, 512), [
              [vModelText, searchQuery.value]
            ])
          ])
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_13, [
          (openBlock(), createElementBlock(Fragment, null, renderList(5, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "h-20 skeleton"
            });
          }), 64))
        ])) : filtered.value.length ? (openBlock(), createElementBlock("div", _hoisted_14, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(filtered.value, (item) => {
            return openBlock(), createElementBlock("div", {
              key: item.id,
              class: "card card-hover border border-divider overflow-hidden"
            }, [
              createBaseVNode("div", {
                class: "flex items-center justify-between px-4 py-3 cursor-pointer",
                onClick: ($event) => toggleExpand(item.id)
              }, [
                createBaseVNode("div", _hoisted_16, [
                  createBaseVNode("p", _hoisted_17, toDisplayString(item.prompt), 1),
                  createBaseVNode("div", _hoisted_18, [
                    createBaseVNode("span", _hoisted_19, toDisplayString(modeLabels[item.mode] || item.mode), 1),
                    createBaseVNode("span", _hoisted_20, toDisplayString(item.provider) + " · " + toDisplayString(formatDate(item.createdAt)), 1)
                  ])
                ]),
                createBaseVNode("div", _hoisted_21, [
                  createBaseVNode("button", {
                    class: "rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors",
                    title: copied.value === item.id ? "已复制" : "复制歌词",
                    onClick: withModifiers(($event) => copyText(item.lyrics_content, item.id), ["stop"])
                  }, [
                    copied.value === item.id ? (openBlock(), createBlock(unref(Check), {
                      key: 0,
                      class: "h-3.5 w-3.5 text-green-500"
                    })) : (openBlock(), createBlock(unref(Copy), {
                      key: 1,
                      class: "h-3.5 w-3.5"
                    }))
                  ], 8, _hoisted_22),
                  createBaseVNode("button", {
                    class: "rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors",
                    title: "删除",
                    onClick: withModifiers(($event) => remove(item.id), ["stop"])
                  }, [
                    createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                  ], 8, _hoisted_23)
                ])
              ], 8, _hoisted_15),
              expanded.value.has(item.id) ? (openBlock(), createElementBlock("div", _hoisted_24, [
                createBaseVNode("pre", _hoisted_25, toDisplayString(item.lyrics_content), 1)
              ])) : createCommentVNode("", true)
            ]);
          }), 128))
        ])) : (openBlock(), createElementBlock("div", _hoisted_26, [
          createVNode(unref(Pen), { class: "mb-4 h-14 w-14 text-gray-200" }),
          _cache[9] || (_cache[9] = createBaseVNode("p", { class: "text-hint font-medium mb-1" }, "暂无生成的歌词", -1)),
          _cache[10] || (_cache[10] = createBaseVNode("p", { class: "text-sm text-hint" }, "使用上方的「生成歌词」功能创建你的第一首歌词", -1))
        ]))
      ]);
    };
  }
});
export {
  _sfc_main as default
};
