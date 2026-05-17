import { B as createLucideIcon, d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, N as Cpu, F as Fragment, j as renderList, g as createCommentVNode, i as createTextVNode, I as Image, h as createBlock, V as withModifiers, t as toDisplayString, x as withDirectives, y as vModelText, U as vModelSelect, S as Teleport, a2 as Music, p as ref, s as normalizeClass, r as resolveDynamicComponent, a3 as Palette } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { P as Plus } from "./plus-CjbLQVnS.js";
import { B as Brain } from "./brain-Cttz5KyU.js";
import { S as Sparkles } from "./sparkles-DsyNOLBY.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
import { Z as Zap } from "./zap-DjIFhv4e.js";
import { P as Pencil } from "./pencil-CEajifSN.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Bot = createLucideIcon("bot", [
  ["path", { d: "M12 8V4H8", key: "hb8ula" }],
  ["rect", { width: "16", height: "12", x: "4", y: "8", rx: "2", key: "enze0r" }],
  ["path", { d: "M2 14h2", key: "vft8re" }],
  ["path", { d: "M20 14h2", key: "4cs60a" }],
  ["path", { d: "M15 13v2", key: "1xurst" }],
  ["path", { d: "M9 13v2", key: "rq6x2g" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const PenTool = createLucideIcon("pen-tool", [
  [
    "path",
    {
      d: "M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z",
      key: "nt11vn"
    }
  ],
  [
    "path",
    {
      d: "m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18",
      key: "15qc1e"
    }
  ],
  ["path", { d: "m2.3 2.3 7.286 7.286", key: "1wuzzi" }],
  ["circle", { cx: "11", cy: "11", r: "2", key: "xmgehs" }]
]);
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center gap-2" };
const _hoisted_3 = { key: 0 };
const _hoisted_4 = { class: "grid grid-cols-4 gap-3" };
const _hoisted_5 = ["onClick"];
const _hoisted_6 = { class: "text-sm font-semibold text-title" };
const _hoisted_7 = { class: "text-xs text-hint mt-0.5" };
const _hoisted_8 = { class: "card border border-divider p-5" };
const _hoisted_9 = { class: "flex items-center justify-between mb-4" };
const _hoisted_10 = {
  key: 0,
  class: "animate-pulse space-y-3"
};
const _hoisted_11 = {
  key: 1,
  class: "w-full text-sm"
};
const _hoisted_12 = { class: "py-3 font-medium text-title" };
const _hoisted_13 = { class: "py-3" };
const _hoisted_14 = { class: "py-3 font-mono text-xs text-body" };
const _hoisted_15 = { class: "py-3 text-body" };
const _hoisted_16 = { class: "py-3 text-body" };
const _hoisted_17 = { class: "py-3" };
const _hoisted_18 = { class: "py-3 text-right" };
const _hoisted_19 = { class: "flex items-center justify-end gap-0.5" };
const _hoisted_20 = ["title", "disabled", "onClick"];
const _hoisted_21 = ["onClick"];
const _hoisted_22 = ["onClick"];
const _hoisted_23 = { key: 0 };
const _hoisted_24 = {
  colspan: "7",
  class: "py-16 text-center"
};
const _hoisted_25 = { class: "card border border-divider p-5" };
const _hoisted_26 = { class: "flex items-center justify-between mb-4" };
const _hoisted_27 = { key: 0 };
const _hoisted_28 = { class: "grid grid-cols-3 gap-3" };
const _hoisted_29 = ["onClick"];
const _hoisted_30 = { class: "text-sm font-semibold text-title" };
const _hoisted_31 = { class: "text-xs text-hint mt-0.5" };
const _hoisted_32 = {
  key: 1,
  class: "animate-pulse space-y-3"
};
const _hoisted_33 = {
  key: 2,
  class: "w-full text-sm"
};
const _hoisted_34 = { class: "py-3 font-medium text-title" };
const _hoisted_35 = { class: "py-3" };
const _hoisted_36 = { class: "py-3 font-mono text-xs text-body" };
const _hoisted_37 = { class: "py-3 text-body" };
const _hoisted_38 = { class: "py-3 text-body" };
const _hoisted_39 = { class: "py-3" };
const _hoisted_40 = { class: "py-3 text-right" };
const _hoisted_41 = { class: "flex items-center justify-end gap-0.5" };
const _hoisted_42 = ["title", "disabled", "onClick"];
const _hoisted_43 = ["onClick"];
const _hoisted_44 = ["onClick"];
const _hoisted_45 = {
  key: 0,
  class: "mt-1"
};
const _hoisted_46 = ["href"];
const _hoisted_47 = { key: 0 };
const _hoisted_48 = {
  colspan: "7",
  class: "py-16 text-center"
};
const _hoisted_49 = { class: "w-full max-w-lg card card-raised p-6 max-h-[85vh] overflow-y-auto" };
const _hoisted_50 = { class: "mb-5 text-lg font-semibold text-title" };
const _hoisted_51 = { class: "space-y-4" };
const _hoisted_52 = ["placeholder"];
const _hoisted_53 = {
  key: 0,
  class: "mt-1 text-xs text-amber-600"
};
const _hoisted_54 = ["placeholder"];
const _hoisted_55 = ["placeholder"];
const _hoisted_56 = {
  key: 0,
  class: "mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
};
const _hoisted_57 = { class: "mt-5 flex justify-end gap-2" };
const _hoisted_58 = { class: "w-full max-w-lg card card-raised p-6 max-h-[85vh] overflow-y-auto" };
const _hoisted_59 = { class: "mb-5 text-lg font-semibold text-title" };
const _hoisted_60 = { class: "space-y-4" };
const _hoisted_61 = ["placeholder"];
const _hoisted_62 = { class: "grid grid-cols-2 gap-3" };
const _hoisted_63 = {
  key: 0,
  class: "mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
};
const _hoisted_64 = { class: "mt-5 flex justify-end gap-2" };
const _hoisted_65 = { class: "card border border-divider p-5" };
const _hoisted_66 = { class: "flex items-center justify-between mb-4" };
const _hoisted_67 = { key: 0 };
const _hoisted_68 = { class: "grid grid-cols-2 gap-3" };
const _hoisted_69 = ["onClick"];
const _hoisted_70 = { class: "text-sm font-semibold text-title" };
const _hoisted_71 = { class: "text-xs text-hint mt-0.5" };
const _hoisted_72 = {
  key: 1,
  class: "animate-pulse space-y-3"
};
const _hoisted_73 = {
  key: 2,
  class: "w-full text-sm"
};
const _hoisted_74 = { class: "py-3 font-medium text-title" };
const _hoisted_75 = { class: "py-3" };
const _hoisted_76 = { class: "py-3 font-mono text-xs text-body" };
const _hoisted_77 = { class: "py-3" };
const _hoisted_78 = { class: "tag bg-violet-100 text-violet-800" };
const _hoisted_79 = { class: "py-3" };
const _hoisted_80 = { class: "py-3 text-right" };
const _hoisted_81 = { class: "flex items-center justify-end gap-0.5" };
const _hoisted_82 = ["title", "disabled", "onClick"];
const _hoisted_83 = ["onClick"];
const _hoisted_84 = ["onClick"];
const _hoisted_85 = { key: 0 };
const _hoisted_86 = {
  colspan: "6",
  class: "py-16 text-center"
};
const _hoisted_87 = { class: "w-full max-w-lg card card-raised p-6 max-h-[85vh] overflow-y-auto" };
const _hoisted_88 = { class: "mb-5 text-lg font-semibold text-title" };
const _hoisted_89 = { class: "space-y-4" };
const _hoisted_90 = ["placeholder"];
const _hoisted_91 = { key: 0 };
const _hoisted_92 = {
  key: 1,
  class: "space-y-3"
};
const _hoisted_93 = { class: "grid grid-cols-3 gap-3" };
const _hoisted_94 = {
  key: 0,
  class: "mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
};
const _hoisted_95 = { class: "mt-5 flex justify-end gap-2" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "ModelManage",
  setup(__props) {
    const models = ref([]);
    const loading = ref(true);
    const showForm = ref(false);
    const editing = ref(null);
    const form = ref({ name: "", provider: "openai", model_name: "", base_url: "", api_key: "", price_per_1m_input: 0, price_per_1m_output: 0 });
    const testingId = ref(null);
    const testResults = ref({});
    const imageModels = ref([]);
    const imageLoading = ref(true);
    const showImageForm = ref(false);
    const editingImage = ref(null);
    const imageForm = ref({ name: "", provider: "minimax", model_name: "", base_url: "", api_key: "", default_size: "1024x1024", price_per_image: 0 });
    const testingImageId = ref(null);
    const imageTestResults = ref({});
    const creativeModels = ref([]);
    const creativeLoading = ref(true);
    const showCreativeForm = ref(false);
    const editingCreative = ref(null);
    const creativeForm = ref({ name: "", provider: "minimax", model_type: "lyrics", model_name: "", base_url: "", api_key: "", lyrics_mode: "write_full_song", audio_sample_rate: 44100, audio_bitrate: 256e3, audio_format: "mp3" });
    const testingCreativeId = ref(null);
    const creativeTestResults = ref({});
    const creativePresets = [
      { name: "MiniMax 歌词", model_type: "lyrics", model_name: "", icon: PenTool, color: "bg-rose-50 border-rose-200 hover:border-rose-400" },
      { name: "MiniMax 音乐", model_type: "music", model_name: "music-2.6", icon: Music, color: "bg-cyan-50 border-cyan-200 hover:border-cyan-400" }
    ];
    const imagePresets = [
      { name: "MiniMax", provider: "minimax", model_name: "image-01", icon: Image, color: "bg-indigo-50 border-indigo-200 hover:border-indigo-400" },
      { name: "DALL-E 3", provider: "openai", model_name: "dall-e-3", icon: Palette, color: "bg-emerald-50 border-emerald-200 hover:border-emerald-400" },
      { name: "Stable Diffusion", provider: "stability", model_name: "stable-image", icon: Image, color: "bg-purple-50 border-purple-200 hover:border-purple-400" }
    ];
    const presets = [
      { name: "Claude Sonnet", provider: "anthropic", model_name: "claude-sonnet-4-6", icon: Brain, color: "bg-amber-50 border-amber-200 hover:border-amber-400" },
      { name: "Claude Opus", provider: "anthropic", model_name: "claude-opus-4-7", icon: Sparkles, color: "bg-purple-50 border-purple-200 hover:border-purple-400" },
      { name: "GPT-4o", provider: "openai", model_name: "gpt-4o", icon: Cpu, color: "bg-emerald-50 border-emerald-200 hover:border-emerald-400" },
      { name: "DeepSeek V3", provider: "custom", model_name: "deepseek-chat", icon: Bot, color: "bg-blue-50 border-blue-200 hover:border-blue-400" }
    ];
    onMounted(async () => {
      await Promise.all([fetchModels(), fetchImageModels(), fetchCreativeModels()]);
      loading.value = false;
      imageLoading.value = false;
      creativeLoading.value = false;
    });
    async function fetchModels() {
      try {
        const res = await axios.get("/api/models");
        models.value = res.data.data;
      } catch {
      }
    }
    function openNew() {
      editing.value = null;
      form.value = { name: "", provider: "openai", model_name: "", base_url: "", api_key: "", price_per_1m_input: 0, price_per_1m_output: 0 };
      showForm.value = true;
    }
    function quickAdd(preset) {
      form.value = {
        name: preset.name,
        provider: preset.provider,
        model_name: preset.model_name,
        base_url: preset.provider === "anthropic" ? "" : preset.provider === "custom" ? "https://api.deepseek.com/v1" : "",
        api_key: "",
        price_per_1m_input: preset.provider === "anthropic" ? 3 : preset.provider === "openai" ? 2.5 : 0.27,
        price_per_1m_output: preset.provider === "anthropic" ? 15 : preset.provider === "openai" ? 10 : 1.1
      };
      showForm.value = true;
    }
    function openEdit(m) {
      editing.value = m;
      form.value = {
        name: m.name,
        provider: m.provider,
        model_name: m.model_name,
        base_url: m.base_url || "",
        api_key: "",
        price_per_1m_input: m.price_per_1m_input,
        price_per_1m_output: m.price_per_1m_output
      };
      showForm.value = true;
    }
    const saveError = ref("");
    async function save() {
      saveError.value = "";
      try {
        if (editing.value) {
          await axios.put(`/api/models/${editing.value.id}`, form.value);
        } else {
          await axios.post("/api/models", form.value);
        }
        showForm.value = false;
        await fetchModels();
      } catch (e) {
        saveError.value = e?.response?.data?.message || e.message || "保存失败，请检查后端是否运行";
      }
    }
    async function remove(m) {
      if (!confirm(`确定删除模型 "${m.name}"？`)) return;
      try {
        await axios.delete(`/api/models/${m.id}`);
        models.value = models.value.filter((x) => x.id !== m.id);
        delete testResults.value[m.id];
      } catch {
      }
    }
    async function testModel(m) {
      testingId.value = m.id;
      delete testResults.value[m.id];
      try {
        const res = await axios.post(`/api/models/${m.id}/test`);
        testResults.value[m.id] = { ok: res.data.data.success, message: res.data.data.message };
      } catch (e) {
        testResults.value[m.id] = { ok: false, message: e?.response?.data?.message || e.message || "测试失败" };
      } finally {
        testingId.value = null;
      }
    }
    async function fetchImageModels() {
      try {
        const res = await axios.get("/api/image-models");
        imageModels.value = res.data.data;
      } catch {
      }
    }
    function openNewImage() {
      editingImage.value = null;
      imageForm.value = { name: "", provider: "minimax", model_name: "", base_url: "", api_key: "", default_size: "1024x1024", price_per_image: 0 };
      showImageForm.value = true;
    }
    function quickAddImage(preset) {
      imageForm.value = {
        name: preset.name,
        provider: preset.provider,
        model_name: preset.model_name,
        base_url: preset.provider === "minimax" ? "" : "",
        api_key: "",
        default_size: "1024x1024",
        price_per_image: preset.provider === "openai" ? 0.04 : preset.provider === "stability" ? 0.01 : 0.1
      };
      showImageForm.value = true;
    }
    function openEditImage(m) {
      editingImage.value = m;
      imageForm.value = {
        name: m.name,
        provider: m.provider,
        model_name: m.model_name,
        base_url: m.base_url || "",
        api_key: "",
        default_size: m.default_size,
        price_per_image: m.price_per_image
      };
      showImageForm.value = true;
    }
    const imageSaveError = ref("");
    async function saveImage() {
      imageSaveError.value = "";
      try {
        if (editingImage.value) {
          await axios.put(`/api/image-models/${editingImage.value.id}`, imageForm.value);
        } else {
          await axios.post("/api/image-models", imageForm.value);
        }
        showImageForm.value = false;
        await fetchImageModels();
      } catch (e) {
        imageSaveError.value = e?.response?.data?.message || e.message || "保存失败";
      }
    }
    async function removeImage(m) {
      if (!confirm(`确定删除图片模型 "${m.name}"？`)) return;
      try {
        await axios.delete(`/api/image-models/${m.id}`);
        imageModels.value = imageModels.value.filter((x) => x.id !== m.id);
        delete imageTestResults.value[m.id];
      } catch {
      }
    }
    async function testImageModel(m) {
      testingImageId.value = m.id;
      delete imageTestResults.value[m.id];
      try {
        const res = await axios.post(`/api/image-models/${m.id}/test`);
        imageTestResults.value[m.id] = {
          ok: res.data.data.ok,
          message: res.data.data.message,
          preview_url: res.data.data.preview_url || void 0
        };
      } catch (e) {
        imageTestResults.value[m.id] = { ok: false, message: e?.response?.data?.message || e.message || "测试失败" };
      } finally {
        testingImageId.value = null;
      }
    }
    async function fetchCreativeModels() {
      try {
        const res = await axios.get("/api/creative-models");
        creativeModels.value = res.data.data;
      } catch {
      }
    }
    function openNewCreative() {
      editingCreative.value = null;
      creativeForm.value = { name: "", provider: "minimax", model_type: "lyrics", model_name: "", base_url: "", api_key: "", lyrics_mode: "write_full_song", audio_sample_rate: 44100, audio_bitrate: 256e3, audio_format: "mp3" };
      showCreativeForm.value = true;
    }
    function quickAddCreative(preset) {
      creativeForm.value = {
        name: preset.name,
        provider: "minimax",
        model_type: preset.model_type,
        model_name: preset.model_name,
        base_url: "",
        api_key: "",
        lyrics_mode: "write_full_song",
        audio_sample_rate: 44100,
        audio_bitrate: 256e3,
        audio_format: "mp3"
      };
      showCreativeForm.value = true;
    }
    function openEditCreative(m) {
      editingCreative.value = m;
      creativeForm.value = {
        name: m.name,
        provider: m.provider,
        model_type: m.model_type,
        model_name: m.model_name,
        base_url: m.base_url || "",
        api_key: "",
        lyrics_mode: m.lyrics_mode || "write_full_song",
        audio_sample_rate: m.audio_sample_rate || 44100,
        audio_bitrate: m.audio_bitrate || 256e3,
        audio_format: m.audio_format || "mp3"
      };
      showCreativeForm.value = true;
    }
    const creativeSaveError = ref("");
    async function saveCreative() {
      creativeSaveError.value = "";
      try {
        if (editingCreative.value) {
          await axios.put(`/api/creative-models/${editingCreative.value.id}`, creativeForm.value);
        } else {
          await axios.post("/api/creative-models", creativeForm.value);
        }
        showCreativeForm.value = false;
        await fetchCreativeModels();
      } catch (e) {
        creativeSaveError.value = e?.response?.data?.message || e.message || "保存失败";
      }
    }
    async function removeCreative(m) {
      if (!confirm(`确定删除模型 "${m.name}"？`)) return;
      try {
        await axios.delete(`/api/creative-models/${m.id}`);
        creativeModels.value = creativeModels.value.filter((x) => x.id !== m.id);
        delete creativeTestResults.value[m.id];
      } catch {
      }
    }
    async function testCreativeModel(m) {
      testingCreativeId.value = m.id;
      delete creativeTestResults.value[m.id];
      try {
        const res = await axios.post(`/api/creative-models/${m.id}/test`);
        creativeTestResults.value[m.id] = { ok: res.data.data.ok, message: res.data.data.message };
      } catch (e) {
        creativeTestResults.value[m.id] = { ok: false, message: e?.response?.data?.message || e.message || "测试失败" };
      } finally {
        testingCreativeId.value = null;
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createVNode(unref(Cpu), { class: "h-6 w-6 text-primary-500" }),
          _cache[27] || (_cache[27] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "模型管理", -1))
        ]),
        !models.value.length && !loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, [
          _cache[28] || (_cache[28] = createBaseVNode("p", { class: "mb-3 text-sm text-hint" }, "快速添加常用模型：", -1)),
          createBaseVNode("div", _hoisted_4, [
            (openBlock(), createElementBlock(Fragment, null, renderList(presets, (p) => {
              return createBaseVNode("button", {
                key: p.name,
                class: normalizeClass(["flex flex-col items-center gap-2 rounded-xl border p-5 text-center transition-all hover:shadow-md hover:-translate-y-0.5", p.color]),
                onClick: ($event) => quickAdd(p)
              }, [
                (openBlock(), createBlock(resolveDynamicComponent(p.icon), { class: "h-8 w-8 text-body" })),
                createBaseVNode("div", null, [
                  createBaseVNode("p", _hoisted_6, toDisplayString(p.name), 1),
                  createBaseVNode("p", _hoisted_7, toDisplayString(p.provider === "anthropic" ? "Anthropic" : p.provider === "openai" ? "OpenAI" : "自定义 API"), 1)
                ])
              ], 10, _hoisted_5);
            }), 64))
          ])
        ])) : createCommentVNode("", true),
        createBaseVNode("div", _hoisted_8, [
          createBaseVNode("div", _hoisted_9, [
            _cache[30] || (_cache[30] = createBaseVNode("h2", { class: "font-display text-base font-semibold text-title" }, "文本模型", -1)),
            createBaseVNode("button", {
              class: "btn btn-primary text-xs px-3 py-1.5",
              onClick: openNew
            }, [
              createVNode(unref(Plus), { class: "h-3.5 w-3.5" }),
              _cache[29] || (_cache[29] = createTextVNode("新增模型 ", -1))
            ])
          ]),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_10, [
            (openBlock(), createElementBlock(Fragment, null, renderList(3, (i) => {
              return createBaseVNode("div", {
                key: i,
                class: "h-12 skeleton"
              });
            }), 64))
          ])) : (openBlock(), createElementBlock("table", _hoisted_11, [
            _cache[32] || (_cache[32] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "border-b text-left text-hint" }, [
                createBaseVNode("th", { class: "pb-3 font-medium" }, "名称"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "提供商"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "模型名"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "输入价格"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "输出价格"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "状态"),
                createBaseVNode("th", { class: "pb-3 font-medium text-right" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(models.value, (m) => {
                return openBlock(), createElementBlock("tr", {
                  key: m.id,
                  class: "border-b border-gray-50 hover:bg-canvas/50 transition-colors"
                }, [
                  createBaseVNode("td", _hoisted_12, toDisplayString(m.name), 1),
                  createBaseVNode("td", _hoisted_13, [
                    createBaseVNode("span", {
                      class: normalizeClass(["tag", m.provider === "anthropic" ? "bg-amber-100 text-amber-800" : m.provider === "openai" ? "bg-emerald-100 text-emerald-800" : "bg-gray-100 dark:bg-gray-800 text-body"])
                    }, toDisplayString(m.provider === "anthropic" ? "Anthropic" : m.provider === "openai" ? "OpenAI" : m.provider), 3)
                  ]),
                  createBaseVNode("td", _hoisted_14, toDisplayString(m.model_name), 1),
                  createBaseVNode("td", _hoisted_15, "$" + toDisplayString(m.price_per_1m_input) + "/M", 1),
                  createBaseVNode("td", _hoisted_16, "$" + toDisplayString(m.price_per_1m_output) + "/M", 1),
                  createBaseVNode("td", _hoisted_17, [
                    createBaseVNode("span", {
                      class: normalizeClass(["tag", m.status === "enabled" ? "bg-green-100 text-green-700" : "bg-gray-100 dark:bg-gray-800 text-hint"])
                    }, [
                      createBaseVNode("span", {
                        class: normalizeClass(["h-1.5 w-1.5 rounded-full", m.status === "enabled" ? "bg-green-500" : "bg-gray-400"])
                      }, null, 2),
                      createTextVNode(" " + toDisplayString(m.status === "enabled" ? "启用" : "禁用"), 1)
                    ], 2)
                  ]),
                  createBaseVNode("td", _hoisted_18, [
                    createBaseVNode("div", _hoisted_19, [
                      createBaseVNode("button", {
                        class: normalizeClass(["rounded-lg p-1.5 transition-colors", testResults.value[m.id]?.ok === true ? "text-green-600 bg-green-50" : testResults.value[m.id]?.ok === false ? "text-red-600 bg-red-50" : "text-hint hover:text-amber-600 hover:bg-amber-50"]),
                        title: testResults.value[m.id] ? testResults.value[m.id].message : "测试连接",
                        disabled: testingId.value === m.id,
                        onClick: ($event) => testModel(m)
                      }, [
                        testingId.value === m.id ? (openBlock(), createBlock(unref(LoaderCircle), {
                          key: 0,
                          class: "h-3.5 w-3.5 animate-spin"
                        })) : (openBlock(), createBlock(unref(Zap), {
                          key: 1,
                          class: "h-3.5 w-3.5"
                        }))
                      ], 10, _hoisted_20),
                      createBaseVNode("button", {
                        class: "rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors",
                        title: "编辑",
                        onClick: ($event) => openEdit(m)
                      }, [
                        createVNode(unref(Pencil), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_21),
                      createBaseVNode("button", {
                        class: "rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors",
                        title: "删除",
                        onClick: ($event) => remove(m)
                      }, [
                        createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_22)
                    ])
                  ])
                ]);
              }), 128)),
              !models.value.length ? (openBlock(), createElementBlock("tr", _hoisted_23, [
                createBaseVNode("td", _hoisted_24, [
                  createVNode(unref(Cpu), { class: "mx-auto mb-3 h-10 w-10 text-gray-200" }),
                  _cache[31] || (_cache[31] = createBaseVNode("p", { class: "text-sm text-hint" }, "暂无模型，请通过上方「快速添加」或「新增模型」添加", -1))
                ])
              ])) : createCommentVNode("", true)
            ])
          ]))
        ]),
        createBaseVNode("div", _hoisted_25, [
          createBaseVNode("div", _hoisted_26, [
            _cache[34] || (_cache[34] = createBaseVNode("h2", { class: "font-display text-base font-semibold text-title" }, "图片模型", -1)),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1 rounded-lg bg-purple-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-purple-500 active:scale-[0.98] transition-all",
              onClick: openNewImage
            }, [
              createVNode(unref(Plus), { class: "h-3.5 w-3.5" }),
              _cache[33] || (_cache[33] = createTextVNode("新增模型 ", -1))
            ])
          ]),
          !imageModels.value.length && !imageLoading.value ? (openBlock(), createElementBlock("div", _hoisted_27, [
            _cache[35] || (_cache[35] = createBaseVNode("p", { class: "mb-3 text-sm text-hint" }, "快速添加常用图片模型：", -1)),
            createBaseVNode("div", _hoisted_28, [
              (openBlock(), createElementBlock(Fragment, null, renderList(imagePresets, (p) => {
                return createBaseVNode("button", {
                  key: p.name,
                  class: normalizeClass(["flex flex-col items-center gap-2 rounded-xl border p-5 text-center transition-all hover:shadow-md hover:-translate-y-0.5", p.color]),
                  onClick: ($event) => quickAddImage(p)
                }, [
                  (openBlock(), createBlock(resolveDynamicComponent(p.icon), { class: "h-8 w-8 text-body" })),
                  createBaseVNode("div", null, [
                    createBaseVNode("p", _hoisted_30, toDisplayString(p.name), 1),
                    createBaseVNode("p", _hoisted_31, toDisplayString(p.provider === "minimax" ? "MiniMax API" : p.provider === "openai" ? "DALL-E API" : "Stability AI"), 1)
                  ])
                ], 10, _hoisted_29);
              }), 64))
            ])
          ])) : createCommentVNode("", true),
          imageLoading.value ? (openBlock(), createElementBlock("div", _hoisted_32, [
            (openBlock(), createElementBlock(Fragment, null, renderList(3, (i) => {
              return createBaseVNode("div", {
                key: i,
                class: "h-12 skeleton"
              });
            }), 64))
          ])) : (openBlock(), createElementBlock("table", _hoisted_33, [
            _cache[37] || (_cache[37] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "border-b text-left text-hint" }, [
                createBaseVNode("th", { class: "pb-3 font-medium" }, "名称"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "提供商"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "模型名"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "默认尺寸"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "价格/张"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "状态"),
                createBaseVNode("th", { class: "pb-3 font-medium text-right" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(imageModels.value, (m) => {
                return openBlock(), createElementBlock("tr", {
                  key: m.id,
                  class: "border-b border-gray-50 hover:bg-canvas/50 transition-colors"
                }, [
                  createBaseVNode("td", _hoisted_34, toDisplayString(m.name), 1),
                  createBaseVNode("td", _hoisted_35, [
                    createBaseVNode("span", {
                      class: normalizeClass(["tag", m.provider === "minimax" ? "bg-indigo-100 text-indigo-800" : m.provider === "openai" ? "bg-emerald-100 text-emerald-800" : m.provider === "stability" ? "bg-purple-100 text-purple-800" : "bg-gray-100 dark:bg-gray-800 text-body"])
                    }, toDisplayString(m.provider === "minimax" ? "MiniMax" : m.provider === "openai" ? "DALL-E" : m.provider === "stability" ? "Stability" : m.provider), 3)
                  ]),
                  createBaseVNode("td", _hoisted_36, toDisplayString(m.model_name), 1),
                  createBaseVNode("td", _hoisted_37, toDisplayString(m.default_size), 1),
                  createBaseVNode("td", _hoisted_38, "$" + toDisplayString(m.price_per_image), 1),
                  createBaseVNode("td", _hoisted_39, [
                    createBaseVNode("span", {
                      class: normalizeClass(["tag", m.status === "enabled" ? "bg-green-100 text-green-700" : "bg-gray-100 dark:bg-gray-800 text-hint"])
                    }, [
                      createBaseVNode("span", {
                        class: normalizeClass(["h-1.5 w-1.5 rounded-full", m.status === "enabled" ? "bg-green-500" : "bg-gray-400"])
                      }, null, 2),
                      createTextVNode(" " + toDisplayString(m.status === "enabled" ? "启用" : "禁用"), 1)
                    ], 2)
                  ]),
                  createBaseVNode("td", _hoisted_40, [
                    createBaseVNode("div", _hoisted_41, [
                      createBaseVNode("button", {
                        class: normalizeClass(["rounded-lg p-1.5 transition-colors", imageTestResults.value[m.id]?.ok === true ? "text-green-600 bg-green-50" : imageTestResults.value[m.id]?.ok === false ? "text-red-600 bg-red-50" : "text-hint hover:text-amber-600 hover:bg-amber-50"]),
                        title: imageTestResults.value[m.id] ? imageTestResults.value[m.id].message : "测试连接",
                        disabled: testingImageId.value === m.id,
                        onClick: ($event) => testImageModel(m)
                      }, [
                        testingImageId.value === m.id ? (openBlock(), createBlock(unref(LoaderCircle), {
                          key: 0,
                          class: "h-3.5 w-3.5 animate-spin"
                        })) : (openBlock(), createBlock(unref(Zap), {
                          key: 1,
                          class: "h-3.5 w-3.5"
                        }))
                      ], 10, _hoisted_42),
                      createBaseVNode("button", {
                        class: "rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors",
                        title: "编辑",
                        onClick: ($event) => openEditImage(m)
                      }, [
                        createVNode(unref(Pencil), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_43),
                      createBaseVNode("button", {
                        class: "rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors",
                        title: "删除",
                        onClick: ($event) => removeImage(m)
                      }, [
                        createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_44)
                    ]),
                    imageTestResults.value[m.id]?.ok && imageTestResults.value[m.id]?.preview_url ? (openBlock(), createElementBlock("div", _hoisted_45, [
                      createBaseVNode("a", {
                        href: imageTestResults.value[m.id].preview_url,
                        target: "_blank",
                        class: "text-xs text-purple-500 hover:underline"
                      }, "查看测试图片", 8, _hoisted_46)
                    ])) : createCommentVNode("", true)
                  ])
                ]);
              }), 128)),
              !imageModels.value.length ? (openBlock(), createElementBlock("tr", _hoisted_47, [
                createBaseVNode("td", _hoisted_48, [
                  createVNode(unref(Image), { class: "mx-auto mb-3 h-10 w-10 text-gray-200" }),
                  _cache[36] || (_cache[36] = createBaseVNode("p", { class: "text-sm text-hint" }, "暂无图片模型，请通过上方「快速添加」或「新增图片模型」添加", -1))
                ])
              ])) : createCommentVNode("", true)
            ])
          ]))
        ]),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm",
            onClick: _cache[6] || (_cache[6] = withModifiers(($event) => showForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_49, [
              createBaseVNode("h3", _hoisted_50, toDisplayString(editing.value ? "编辑模型" : "新增模型"), 1),
              createBaseVNode("div", _hoisted_51, [
                createBaseVNode("div", null, [
                  _cache[38] || (_cache[38] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.value.name = $event),
                    class: "input",
                    placeholder: "如: Claude Sonnet 4.6"
                  }, null, 512), [
                    [vModelText, form.value.name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[40] || (_cache[40] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "提供商", -1)),
                  withDirectives(createBaseVNode("select", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.provider = $event),
                    class: "input"
                  }, [..._cache[39] || (_cache[39] = [
                    createBaseVNode("option", { value: "openai" }, "OpenAI", -1),
                    createBaseVNode("option", { value: "anthropic" }, "Anthropic (Claude)", -1),
                    createBaseVNode("option", { value: "custom" }, "自定义 (兼容 OpenAI API)", -1)
                  ])], 512), [
                    [vModelSelect, form.value.provider]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[41] || (_cache[41] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "模型名", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.model_name = $event),
                    class: "input",
                    placeholder: form.value.provider === "anthropic" ? "如: claude-sonnet-4-6" : "如: gpt-4o"
                  }, null, 8, _hoisted_52), [
                    [vModelText, form.value.model_name]
                  ]),
                  form.value.provider === "anthropic" ? (openBlock(), createElementBlock("p", _hoisted_53, "Claude 模型名示例: claude-sonnet-4-6, claude-opus-4-7, claude-haiku-4-5")) : createCommentVNode("", true)
                ]),
                createBaseVNode("div", null, [
                  _cache[42] || (_cache[42] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, [
                    createTextVNode("API Base URL "),
                    createBaseVNode("span", { class: "text-hint font-normal" }, "(可选)")
                  ], -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => form.value.base_url = $event),
                    class: "input",
                    placeholder: form.value.provider === "anthropic" ? "留空使用默认 Anthropic API" : "留空使用默认 OpenAI API"
                  }, null, 8, _hoisted_54), [
                    [vModelText, form.value.base_url]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[43] || (_cache[43] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "API Key", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => form.value.api_key = $event),
                    type: "password",
                    class: "input",
                    placeholder: form.value.provider === "anthropic" ? "sk-ant-..." : "sk-..."
                  }, null, 8, _hoisted_55), [
                    [vModelText, form.value.api_key]
                  ])
                ])
              ]),
              saveError.value ? (openBlock(), createElementBlock("div", _hoisted_56, toDisplayString(saveError.value), 1)) : createCommentVNode("", true),
              createBaseVNode("div", _hoisted_57, [
                createBaseVNode("button", {
                  class: "btn btn-secondary",
                  onClick: _cache[5] || (_cache[5] = ($event) => showForm.value = false)
                }, "取消"),
                createBaseVNode("button", {
                  class: "btn btn-primary",
                  onClick: save
                }, "保存模型")
              ])
            ])
          ])) : createCommentVNode("", true)
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showImageForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm",
            onClick: _cache[15] || (_cache[15] = withModifiers(($event) => showImageForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_58, [
              createBaseVNode("h3", _hoisted_59, toDisplayString(editingImage.value ? "编辑图片模型" : "新增图片模型"), 1),
              createBaseVNode("div", _hoisted_60, [
                createBaseVNode("div", null, [
                  _cache[44] || (_cache[44] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => imageForm.value.name = $event),
                    class: "input",
                    placeholder: "如: MiniMax 图片"
                  }, null, 512), [
                    [vModelText, imageForm.value.name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[46] || (_cache[46] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "提供商", -1)),
                  withDirectives(createBaseVNode("select", {
                    "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => imageForm.value.provider = $event),
                    class: "input"
                  }, [..._cache[45] || (_cache[45] = [
                    createBaseVNode("option", { value: "minimax" }, "MiniMax", -1),
                    createBaseVNode("option", { value: "openai" }, "OpenAI (DALL-E)", -1),
                    createBaseVNode("option", { value: "stability" }, "Stability AI", -1),
                    createBaseVNode("option", { value: "custom" }, "自定义 (兼容 OpenAI API)", -1)
                  ])], 512), [
                    [vModelSelect, imageForm.value.provider]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[47] || (_cache[47] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "模型名", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => imageForm.value.model_name = $event),
                    class: "input",
                    placeholder: imageForm.value.provider === "minimax" ? "如: image-01" : imageForm.value.provider === "openai" ? "如: dall-e-3" : "如: stable-image"
                  }, null, 8, _hoisted_61), [
                    [vModelText, imageForm.value.model_name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[48] || (_cache[48] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, [
                    createTextVNode("API Base URL "),
                    createBaseVNode("span", { class: "text-hint font-normal" }, "(可选)")
                  ], -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[10] || (_cache[10] = ($event) => imageForm.value.base_url = $event),
                    class: "input",
                    placeholder: "留空使用默认 API 地址"
                  }, null, 512), [
                    [vModelText, imageForm.value.base_url]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[49] || (_cache[49] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "API Key", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[11] || (_cache[11] = ($event) => imageForm.value.api_key = $event),
                    type: "password",
                    class: "input",
                    placeholder: "输入 API Key"
                  }, null, 512), [
                    [vModelText, imageForm.value.api_key]
                  ])
                ]),
                createBaseVNode("div", _hoisted_62, [
                  createBaseVNode("div", null, [
                    _cache[51] || (_cache[51] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "默认尺寸", -1)),
                    withDirectives(createBaseVNode("select", {
                      "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => imageForm.value.default_size = $event),
                      class: "input"
                    }, [..._cache[50] || (_cache[50] = [
                      createBaseVNode("option", { value: "1024x1024" }, "1024x1024 (1:1)", -1),
                      createBaseVNode("option", { value: "1792x1024" }, "1792x1024 (16:9)", -1),
                      createBaseVNode("option", { value: "1024x1792" }, "1024x1792 (9:16)", -1),
                      createBaseVNode("option", { value: "512x512" }, "512x512 (1:1)", -1),
                      createBaseVNode("option", { value: "256x256" }, "256x256 (1:1)", -1)
                    ])], 512), [
                      [vModelSelect, imageForm.value.default_size]
                    ])
                  ]),
                  createBaseVNode("div", null, [
                    _cache[52] || (_cache[52] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "价格/张 ($)", -1)),
                    withDirectives(createBaseVNode("input", {
                      "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => imageForm.value.price_per_image = $event),
                      type: "number",
                      step: "0.01",
                      min: "0",
                      class: "input",
                      placeholder: "0.10"
                    }, null, 512), [
                      [
                        vModelText,
                        imageForm.value.price_per_image,
                        void 0,
                        { number: true }
                      ]
                    ])
                  ])
                ])
              ]),
              imageSaveError.value ? (openBlock(), createElementBlock("div", _hoisted_63, toDisplayString(imageSaveError.value), 1)) : createCommentVNode("", true),
              createBaseVNode("div", _hoisted_64, [
                createBaseVNode("button", {
                  class: "btn btn-secondary",
                  onClick: _cache[14] || (_cache[14] = ($event) => showImageForm.value = false)
                }, "取消"),
                createBaseVNode("button", {
                  class: "rounded-lg bg-purple-600 px-5 py-2 text-sm font-medium text-white hover:bg-purple-500 active:scale-[0.98] transition-all",
                  onClick: saveImage
                }, "保存图片模型")
              ])
            ])
          ])) : createCommentVNode("", true)
        ])),
        createBaseVNode("div", _hoisted_65, [
          createBaseVNode("div", _hoisted_66, [
            _cache[54] || (_cache[54] = createBaseVNode("h2", { class: "font-display text-base font-semibold text-title" }, "创意生成模型", -1)),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500 active:scale-[0.98] transition-all",
              onClick: openNewCreative
            }, [
              createVNode(unref(Plus), { class: "h-3.5 w-3.5" }),
              _cache[53] || (_cache[53] = createTextVNode("新增模型 ", -1))
            ])
          ]),
          !creativeModels.value.length && !creativeLoading.value ? (openBlock(), createElementBlock("div", _hoisted_67, [
            _cache[55] || (_cache[55] = createBaseVNode("p", { class: "mb-3 text-sm text-hint" }, "快速添加常用创意模型：", -1)),
            createBaseVNode("div", _hoisted_68, [
              (openBlock(), createElementBlock(Fragment, null, renderList(creativePresets, (p) => {
                return createBaseVNode("button", {
                  key: p.name,
                  class: normalizeClass(["flex flex-col items-center gap-2 rounded-xl border p-5 text-center transition-all hover:shadow-md hover:-translate-y-0.5", p.color]),
                  onClick: ($event) => quickAddCreative(p)
                }, [
                  (openBlock(), createBlock(resolveDynamicComponent(p.icon), { class: "h-8 w-8 text-body" })),
                  createBaseVNode("div", null, [
                    createBaseVNode("p", _hoisted_70, toDisplayString(p.name), 1),
                    createBaseVNode("p", _hoisted_71, toDisplayString(p.model_type === "lyrics" ? "歌词生成 API" : "音乐生成 API"), 1)
                  ])
                ], 10, _hoisted_69);
              }), 64))
            ])
          ])) : createCommentVNode("", true),
          creativeLoading.value ? (openBlock(), createElementBlock("div", _hoisted_72, [
            (openBlock(), createElementBlock(Fragment, null, renderList(2, (i) => {
              return createBaseVNode("div", {
                key: i,
                class: "h-12 skeleton"
              });
            }), 64))
          ])) : (openBlock(), createElementBlock("table", _hoisted_73, [
            _cache[57] || (_cache[57] = createBaseVNode("thead", null, [
              createBaseVNode("tr", { class: "border-b text-left text-hint" }, [
                createBaseVNode("th", { class: "pb-3 font-medium" }, "名称"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "类型"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "模型名"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "提供商"),
                createBaseVNode("th", { class: "pb-3 font-medium" }, "状态"),
                createBaseVNode("th", { class: "pb-3 font-medium text-right" }, "操作")
              ])
            ], -1)),
            createBaseVNode("tbody", null, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(creativeModels.value, (m) => {
                return openBlock(), createElementBlock("tr", {
                  key: m.id,
                  class: "border-b border-gray-50 hover:bg-canvas/50 transition-colors"
                }, [
                  createBaseVNode("td", _hoisted_74, toDisplayString(m.name), 1),
                  createBaseVNode("td", _hoisted_75, [
                    createBaseVNode("span", {
                      class: normalizeClass(["tag", m.model_type === "lyrics" ? "bg-rose-100 text-rose-800" : "bg-cyan-100 text-cyan-800"])
                    }, toDisplayString(m.model_type === "lyrics" ? "歌词" : "音乐"), 3)
                  ]),
                  createBaseVNode("td", _hoisted_76, toDisplayString(m.model_name || "-"), 1),
                  createBaseVNode("td", _hoisted_77, [
                    createBaseVNode("span", _hoisted_78, toDisplayString(m.provider === "minimax" ? "MiniMax" : m.provider), 1)
                  ]),
                  createBaseVNode("td", _hoisted_79, [
                    createBaseVNode("span", {
                      class: normalizeClass(["tag", m.status === "enabled" ? "bg-green-100 text-green-700" : "bg-gray-100 dark:bg-gray-800 text-hint"])
                    }, [
                      createBaseVNode("span", {
                        class: normalizeClass(["h-1.5 w-1.5 rounded-full", m.status === "enabled" ? "bg-green-500" : "bg-gray-400"])
                      }, null, 2),
                      createTextVNode(" " + toDisplayString(m.status === "enabled" ? "启用" : "禁用"), 1)
                    ], 2)
                  ]),
                  createBaseVNode("td", _hoisted_80, [
                    createBaseVNode("div", _hoisted_81, [
                      createBaseVNode("button", {
                        class: normalizeClass(["rounded-lg p-1.5 transition-colors", creativeTestResults.value[m.id]?.ok === true ? "text-green-600 bg-green-50" : creativeTestResults.value[m.id]?.ok === false ? "text-red-600 bg-red-50" : "text-hint hover:text-amber-600 hover:bg-amber-50"]),
                        title: creativeTestResults.value[m.id] ? creativeTestResults.value[m.id].message : "测试连接",
                        disabled: testingCreativeId.value === m.id,
                        onClick: ($event) => testCreativeModel(m)
                      }, [
                        testingCreativeId.value === m.id ? (openBlock(), createBlock(unref(LoaderCircle), {
                          key: 0,
                          class: "h-3.5 w-3.5 animate-spin"
                        })) : (openBlock(), createBlock(unref(Zap), {
                          key: 1,
                          class: "h-3.5 w-3.5"
                        }))
                      ], 10, _hoisted_82),
                      createBaseVNode("button", {
                        class: "rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors",
                        title: "编辑",
                        onClick: ($event) => openEditCreative(m)
                      }, [
                        createVNode(unref(Pencil), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_83),
                      createBaseVNode("button", {
                        class: "rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors",
                        title: "删除",
                        onClick: ($event) => removeCreative(m)
                      }, [
                        createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                      ], 8, _hoisted_84)
                    ])
                  ])
                ]);
              }), 128)),
              !creativeModels.value.length ? (openBlock(), createElementBlock("tr", _hoisted_85, [
                createBaseVNode("td", _hoisted_86, [
                  createVNode(unref(Music), { class: "mx-auto mb-3 h-10 w-10 text-gray-200" }),
                  _cache[56] || (_cache[56] = createBaseVNode("p", { class: "text-sm text-hint" }, "暂无创意模型，请通过上方「快速添加」或「新增创意模型」添加", -1))
                ])
              ])) : createCommentVNode("", true)
            ])
          ]))
        ]),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showCreativeForm.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm",
            onClick: _cache[26] || (_cache[26] = withModifiers(($event) => showCreativeForm.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_87, [
              createBaseVNode("h3", _hoisted_88, toDisplayString(editingCreative.value ? "编辑创意模型" : "新增创意模型"), 1),
              createBaseVNode("div", _hoisted_89, [
                createBaseVNode("div", null, [
                  _cache[58] || (_cache[58] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[16] || (_cache[16] = ($event) => creativeForm.value.name = $event),
                    class: "input",
                    placeholder: "如: MiniMax 歌词生成"
                  }, null, 512), [
                    [vModelText, creativeForm.value.name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[60] || (_cache[60] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "类型", -1)),
                  withDirectives(createBaseVNode("select", {
                    "onUpdate:modelValue": _cache[17] || (_cache[17] = ($event) => creativeForm.value.model_type = $event),
                    class: "input"
                  }, [..._cache[59] || (_cache[59] = [
                    createBaseVNode("option", { value: "lyrics" }, "歌词生成", -1),
                    createBaseVNode("option", { value: "music" }, "音乐生成", -1)
                  ])], 512), [
                    [vModelSelect, creativeForm.value.model_type]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[61] || (_cache[61] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, [
                    createTextVNode("模型名 "),
                    createBaseVNode("span", { class: "text-hint font-normal" }, "(音乐模型必填)")
                  ], -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[18] || (_cache[18] = ($event) => creativeForm.value.model_name = $event),
                    class: "input",
                    placeholder: creativeForm.value.model_type === "music" ? "如: music-2.6" : "可选"
                  }, null, 8, _hoisted_90), [
                    [vModelText, creativeForm.value.model_name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[62] || (_cache[62] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, [
                    createTextVNode("API Base URL "),
                    createBaseVNode("span", { class: "text-hint font-normal" }, "(可选)")
                  ], -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[19] || (_cache[19] = ($event) => creativeForm.value.base_url = $event),
                    class: "input",
                    placeholder: "留空使用默认 https://api.minimaxi.com"
                  }, null, 512), [
                    [vModelText, creativeForm.value.base_url]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[63] || (_cache[63] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "API Key", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[20] || (_cache[20] = ($event) => creativeForm.value.api_key = $event),
                    type: "password",
                    class: "input",
                    placeholder: "输入 MiniMax API Key"
                  }, null, 512), [
                    [vModelText, creativeForm.value.api_key]
                  ])
                ]),
                creativeForm.value.model_type === "lyrics" ? (openBlock(), createElementBlock("div", _hoisted_91, [
                  _cache[65] || (_cache[65] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "生成模式", -1)),
                  withDirectives(createBaseVNode("select", {
                    "onUpdate:modelValue": _cache[21] || (_cache[21] = ($event) => creativeForm.value.lyrics_mode = $event),
                    class: "input"
                  }, [..._cache[64] || (_cache[64] = [
                    createBaseVNode("option", { value: "write_full_song" }, "完整歌曲 (write_full_song)", -1),
                    createBaseVNode("option", { value: "write_verse" }, "写主歌 (write_verse)", -1),
                    createBaseVNode("option", { value: "write_chorus" }, "写副歌 (write_chorus)", -1),
                    createBaseVNode("option", { value: "continue_song" }, "续写 (continue_song)", -1)
                  ])], 512), [
                    [vModelSelect, creativeForm.value.lyrics_mode]
                  ])
                ])) : createCommentVNode("", true),
                creativeForm.value.model_type === "music" ? (openBlock(), createElementBlock("div", _hoisted_92, [
                  _cache[72] || (_cache[72] = createBaseVNode("p", { class: "text-sm font-medium text-body" }, "音频设置", -1)),
                  createBaseVNode("div", _hoisted_93, [
                    createBaseVNode("div", null, [
                      _cache[67] || (_cache[67] = createBaseVNode("label", { class: "mb-1 block text-xs text-hint" }, "采样率 (Hz)", -1)),
                      withDirectives(createBaseVNode("select", {
                        "onUpdate:modelValue": _cache[22] || (_cache[22] = ($event) => creativeForm.value.audio_sample_rate = $event),
                        class: "input"
                      }, [..._cache[66] || (_cache[66] = [
                        createBaseVNode("option", { value: 44100 }, "44100", -1),
                        createBaseVNode("option", { value: 48e3 }, "48000", -1),
                        createBaseVNode("option", { value: 22050 }, "22050", -1)
                      ])], 512), [
                        [
                          vModelSelect,
                          creativeForm.value.audio_sample_rate,
                          void 0,
                          { number: true }
                        ]
                      ])
                    ]),
                    createBaseVNode("div", null, [
                      _cache[69] || (_cache[69] = createBaseVNode("label", { class: "mb-1 block text-xs text-hint" }, "比特率 (bps)", -1)),
                      withDirectives(createBaseVNode("select", {
                        "onUpdate:modelValue": _cache[23] || (_cache[23] = ($event) => creativeForm.value.audio_bitrate = $event),
                        class: "input"
                      }, [..._cache[68] || (_cache[68] = [
                        createBaseVNode("option", { value: 256e3 }, "256k", -1),
                        createBaseVNode("option", { value: 32e4 }, "320k", -1),
                        createBaseVNode("option", { value: 128e3 }, "128k", -1)
                      ])], 512), [
                        [
                          vModelSelect,
                          creativeForm.value.audio_bitrate,
                          void 0,
                          { number: true }
                        ]
                      ])
                    ]),
                    createBaseVNode("div", null, [
                      _cache[71] || (_cache[71] = createBaseVNode("label", { class: "mb-1 block text-xs text-hint" }, "格式", -1)),
                      withDirectives(createBaseVNode("select", {
                        "onUpdate:modelValue": _cache[24] || (_cache[24] = ($event) => creativeForm.value.audio_format = $event),
                        class: "input"
                      }, [..._cache[70] || (_cache[70] = [
                        createBaseVNode("option", { value: "mp3" }, "MP3", -1),
                        createBaseVNode("option", { value: "wav" }, "WAV", -1)
                      ])], 512), [
                        [vModelSelect, creativeForm.value.audio_format]
                      ])
                    ])
                  ])
                ])) : createCommentVNode("", true)
              ]),
              creativeSaveError.value ? (openBlock(), createElementBlock("div", _hoisted_94, toDisplayString(creativeSaveError.value), 1)) : createCommentVNode("", true),
              createBaseVNode("div", _hoisted_95, [
                createBaseVNode("button", {
                  class: "btn btn-secondary",
                  onClick: _cache[25] || (_cache[25] = ($event) => showCreativeForm.value = false)
                }, "取消"),
                createBaseVNode("button", {
                  class: "rounded-lg bg-rose-600 px-5 py-2 text-sm font-medium text-white hover:bg-rose-500 active:scale-[0.98] transition-all",
                  onClick: saveCreative
                }, "保存创意模型")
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
