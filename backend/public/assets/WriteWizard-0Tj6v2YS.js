import { B as createLucideIcon, C as defineStore, p as ref, A as computed, d as defineComponent, b as openBlock, c as createElementBlock, e as createBaseVNode, F as Fragment, j as renderList, u as unref, s as normalizeClass, h as createBlock, i as createTextVNode, t as toDisplayString, g as createCommentVNode, D as useId, E as inject, G as watchEffect, o as onMounted, H as cloneVNode, J as h$1, K as provide, v as watch, a as onUnmounted, L as toRaw, z as nextTick, w as withCtx, f as createVNode, M as ChevronDown, T as Transition, m as useRouter, q as resolveComponent, N as Cpu, I as Image, O as Puzzle, Q as CodeXml, x as withDirectives, y as vModelText, R as withKeys, l as Flame, n as normalizeStyle, S as Teleport, U as vModelSelect, V as withModifiers, _ as _export_sfc, W as __vitePreload, P as PenLine, k as FileText, X as useRoute } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { C as Check } from "./check-BL89Ds1T.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
import { R as RefreshCw } from "./refresh-cw-B3DTAeoI.js";
import { g as g$1, S as Send } from "./marked.esm-BxcQFRSq.js";
import { S as Sparkles } from "./sparkles-DsyNOLBY.js";
import { B as Brain } from "./brain-Cttz5KyU.js";
import { C as CircleCheck } from "./circle-check-DobS9tJA.js";
import { S as Save } from "./save-VOT4QNTi.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ArrowRight = createLucideIcon("arrow-right", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CircleCheckBig = createLucideIcon("circle-check-big", [
  ["path", { d: "M21.801 10A10 10 0 1 1 17 3.335", key: "yps3ct" }],
  ["path", { d: "m9 11 3 3L22 4", key: "1pflzl" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Square = createLucideIcon("square", [
  ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }]
]);
const WIZARD_STEPS = [
  { id: "topic", title: "选题", description: "选择主题与类型" },
  { id: "write", title: "写作", description: "AI 生成与编辑" },
  { id: "finish", title: "完成", description: "检查与发布" }
];
const useWizardStore = defineStore("wizard", () => {
  const currentStepIndex = ref(0);
  const currentStep = computed(() => WIZARD_STEPS[currentStepIndex.value]);
  const isFirstStep = computed(() => currentStepIndex.value === 0);
  const isLastStep = computed(() => currentStepIndex.value === WIZARD_STEPS.length - 1);
  const completedSteps = ref(/* @__PURE__ */ new Set());
  const selectedHotTopics = ref([]);
  const topic = ref("");
  const articleType = ref("");
  const writingIntent = ref("");
  const selectedModelId = ref(null);
  const selectedImageModelId = ref(null);
  const selectedSkillIds = ref([]);
  const selectedInjectionIds = ref([]);
  const outline = ref("");
  const content = ref("");
  const selectedStyle = ref("");
  const isGenerating = ref(false);
  const seoTitle = ref("");
  const seoSummary = ref("");
  const seoTags = ref([]);
  const coverImage = ref("");
  const readTime = ref(0);
  const draftId = ref(null);
  const saving = ref(false);
  const lastSaved = ref("");
  const selectedPlatformIds = ref([]);
  const availablePlatforms = ref([]);
  const loadingPlatforms = ref(false);
  async function fetchAvailablePlatforms() {
    loadingPlatforms.value = true;
    try {
      const res = await axios.get("/api/platforms");
      availablePlatforms.value = (res.data.data || []).filter(
        (p2) => p2.status === "enabled"
      );
    } catch {
    }
    loadingPlatforms.value = false;
  }
  function togglePlatform(platformId) {
    const idx = selectedPlatformIds.value.indexOf(platformId);
    if (idx >= 0) {
      selectedPlatformIds.value.splice(idx, 1);
    } else {
      selectedPlatformIds.value.push(platformId);
    }
  }
  const maxCoverDimensions = computed(() => {
    let w2 = 0, h2 = 0;
    for (const pid of selectedPlatformIds.value) {
      const p2 = availablePlatforms.value.find((p22) => p22.id === pid);
      if (p2?.constraints?.cover?.required) {
        w2 = Math.max(w2, p2.constraints.cover.width);
        h2 = Math.max(h2, p2.constraints.cover.height);
      }
    }
    return { width: w2 || 900, height: h2 || 383 };
  });
  async function saveDraft() {
    if (!topic.value || !content.value || saving.value) return;
    saving.value = true;
    try {
      if (draftId.value) {
        await axios.put(`/api/articles/${draftId.value}`, {
          title: topic.value,
          content: content.value,
          article_type: articleType.value || void 0,
          style_id: selectedStyle.value || void 0,
          summary: seoSummary.value || void 0,
          seo_title: seoTitle.value || void 0,
          tags: seoTags.value.length ? seoTags.value.join(",") : void 0,
          cover_image: coverImage.value || void 0,
          read_time: readTime.value || void 0,
          platform_ids: selectedPlatformIds.value.length ? selectedPlatformIds.value : void 0
        });
      } else {
        const res = await axios.post("/api/articles", {
          title: topic.value,
          content: content.value,
          article_type: articleType.value || void 0,
          style_id: selectedStyle.value || void 0,
          summary: seoSummary.value || void 0,
          seo_title: seoTitle.value || void 0,
          tags: seoTags.value.length ? seoTags.value.join(",") : void 0,
          cover_image: coverImage.value || void 0,
          read_time: readTime.value || void 0,
          platform_ids: selectedPlatformIds.value.length ? selectedPlatformIds.value : void 0
        });
        draftId.value = res.data.data?.id || null;
      }
      const now = /* @__PURE__ */ new Date();
      lastSaved.value = `${now.getHours().toString().padStart(2, "0")}:${now.getMinutes().toString().padStart(2, "0")}`;
    } catch (e2) {
      alert("保存失败：" + (e2?.response?.data?.message || e2?.message || "网络异常，请检查后端服务"));
    }
    saving.value = false;
  }
  function goToStep(index) {
    if (index >= 0 && index < WIZARD_STEPS.length) {
      completedSteps.value.add(WIZARD_STEPS[currentStepIndex.value].id);
      currentStepIndex.value = index;
    }
  }
  function nextStep() {
    if (!isLastStep.value) {
      completedSteps.value.add(currentStep.value.id);
      if (currentStep.value.id === "write" && topic.value && content.value) {
        saveDraft().then(() => {
          currentStepIndex.value++;
        });
        return;
      }
      currentStepIndex.value++;
    }
  }
  function prevStep() {
    if (!isFirstStep.value) currentStepIndex.value--;
  }
  function canGoNext() {
    switch (currentStep.value.id) {
      case "topic":
        return !!topic.value;
      case "write":
        return !!content.value;
      default:
        return true;
    }
  }
  function reset() {
    currentStepIndex.value = 0;
    completedSteps.value = /* @__PURE__ */ new Set();
    selectedHotTopics.value = [];
    topic.value = "";
    articleType.value = "";
    writingIntent.value = "";
    selectedModelId.value = null;
    selectedImageModelId.value = null;
    outline.value = "";
    content.value = "";
    selectedStyle.value = "";
    seoTitle.value = "";
    seoSummary.value = "";
    seoTags.value = [];
    coverImage.value = "";
    readTime.value = 0;
    draftId.value = null;
    selectedPlatformIds.value = [];
    availablePlatforms.value = [];
  }
  return {
    currentStepIndex,
    currentStep,
    isFirstStep,
    isLastStep,
    completedSteps,
    selectedHotTopics,
    topic,
    articleType,
    writingIntent,
    selectedModelId,
    selectedImageModelId,
    selectedSkillIds,
    selectedInjectionIds,
    outline,
    content,
    selectedStyle,
    isGenerating,
    seoTitle,
    seoSummary,
    seoTags,
    coverImage,
    readTime,
    draftId,
    saving,
    lastSaved,
    selectedPlatformIds,
    availablePlatforms,
    loadingPlatforms,
    fetchAvailablePlatforms,
    togglePlatform,
    maxCoverDimensions,
    goToStep,
    nextStep,
    prevStep,
    canGoNext,
    reset,
    saveDraft
  };
});
const _hoisted_1$6 = { class: "flex items-center justify-center" };
const _hoisted_2$6 = { class: "inline-flex items-center" };
const _hoisted_3$5 = ["onClick", "title"];
const _hoisted_4$5 = {
  key: 0,
  class: "h-px w-6 bg-gray-200 dark:bg-gray-700 flex-shrink-0 mx-1"
};
const _sfc_main$6 = /* @__PURE__ */ defineComponent({
  __name: "WizardSidebar",
  setup(__props) {
    const wizard = useWizardStore();
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$6, [
        createBaseVNode("div", _hoisted_2$6, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(unref(WIZARD_STEPS), (step, idx) => {
            return openBlock(), createElementBlock(Fragment, {
              key: step.id
            }, [
              createBaseVNode("button", {
                class: normalizeClass(["flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm font-medium transition-all", [
                  unref(wizard).currentStep.id === step.id ? "text-primary-700 dark:text-primary-300" : unref(wizard).completedSteps.has(step.id) ? "text-emerald-600 dark:text-emerald-400" : "text-gray-400 dark:text-gray-600",
                  unref(wizard).completedSteps.has(step.id) ? "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" : "cursor-default"
                ]]),
                onClick: ($event) => unref(wizard).completedSteps.has(step.id) ? unref(wizard).goToStep(idx) : void 0,
                title: step.description
              }, [
                createBaseVNode("span", {
                  class: normalizeClass(["flex h-6 w-6 items-center justify-center rounded-full text-[11px] font-bold transition-all", [
                    unref(wizard).currentStep.id === step.id ? "bg-primary-600 text-white shadow-sm" : unref(wizard).completedSteps.has(step.id) ? "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-700" : "bg-gray-100 dark:bg-gray-800 text-gray-400"
                  ]])
                }, [
                  unref(wizard).completedSteps.has(step.id) ? (openBlock(), createBlock(unref(Check), {
                    key: 0,
                    class: "h-3 w-3"
                  })) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                    createTextVNode(toDisplayString(idx + 1), 1)
                  ], 64))
                ], 2),
                createBaseVNode("span", null, toDisplayString(step.title), 1)
              ], 10, _hoisted_3$5),
              idx < unref(WIZARD_STEPS).length - 1 ? (openBlock(), createElementBlock("span", _hoisted_4$5)) : createCommentVNode("", true)
            ], 64);
          }), 128))
        ])
      ]);
    };
  }
});
function d$1(u2, e2, r2) {
  let i2 = ref(r2 == null ? void 0 : r2.value), f2 = computed(() => u2.value !== void 0);
  return [computed(() => f2.value ? u2.value : i2.value), function(t2) {
    return f2.value || (i2.value = t2), e2 == null ? void 0 : e2(t2);
  }];
}
var r$2;
let n$3 = Symbol("headlessui.useid"), o$4 = 0;
const i$4 = (r$2 = useId) != null ? r$2 : function() {
  return inject(n$3, () => `${++o$4}`)();
};
function o$3(e2) {
  var l2;
  if (e2 == null || e2.value == null) return null;
  let n2 = (l2 = e2.value.$el) != null ? l2 : e2.value;
  return n2 instanceof Node ? n2 : null;
}
function u$4(r2, n2, ...a2) {
  if (r2 in n2) {
    let e2 = n2[r2];
    return typeof e2 == "function" ? e2(...a2) : e2;
  }
  let t2 = new Error(`Tried to handle "${r2}" but there is no handler defined. Only defined handlers are: ${Object.keys(n2).map((e2) => `"${e2}"`).join(", ")}.`);
  throw Error.captureStackTrace && Error.captureStackTrace(t2, u$4), t2;
}
var i$3 = Object.defineProperty;
var d = (t2, e2, r2) => e2 in t2 ? i$3(t2, e2, { enumerable: true, configurable: true, writable: true, value: r2 }) : t2[e2] = r2;
var n$2 = (t2, e2, r2) => (d(t2, typeof e2 != "symbol" ? e2 + "" : e2, r2), r2);
let s$1 = class s {
  constructor() {
    n$2(this, "current", this.detect());
    n$2(this, "currentId", 0);
  }
  set(e2) {
    this.current !== e2 && (this.currentId = 0, this.current = e2);
  }
  reset() {
    this.set(this.detect());
  }
  nextId() {
    return ++this.currentId;
  }
  get isServer() {
    return this.current === "server";
  }
  get isClient() {
    return this.current === "client";
  }
  detect() {
    return typeof window == "undefined" || typeof document == "undefined" ? "server" : "client";
  }
};
let c$2 = new s$1();
function i$2(r2) {
  if (c$2.isServer) return null;
  if (r2 instanceof Node) return r2.ownerDocument;
  if (r2 != null && r2.hasOwnProperty("value")) {
    let n2 = o$3(r2);
    if (n2) return n2.ownerDocument;
  }
  return document;
}
let c$1 = ["[contentEditable=true]", "[tabindex]", "a[href]", "area[href]", "button:not([disabled])", "iframe", "input:not([disabled])", "select:not([disabled])", "textarea:not([disabled])"].map((e2) => `${e2}:not([tabindex='-1'])`).join(",");
var N$1 = ((n2) => (n2[n2.First = 1] = "First", n2[n2.Previous = 2] = "Previous", n2[n2.Next = 4] = "Next", n2[n2.Last = 8] = "Last", n2[n2.WrapAround = 16] = "WrapAround", n2[n2.NoScroll = 32] = "NoScroll", n2))(N$1 || {}), T$1 = ((o2) => (o2[o2.Error = 0] = "Error", o2[o2.Overflow = 1] = "Overflow", o2[o2.Success = 2] = "Success", o2[o2.Underflow = 3] = "Underflow", o2))(T$1 || {}), F = ((t2) => (t2[t2.Previous = -1] = "Previous", t2[t2.Next = 1] = "Next", t2))(F || {});
var h = ((t2) => (t2[t2.Strict = 0] = "Strict", t2[t2.Loose = 1] = "Loose", t2))(h || {});
function w$2(e2, r2 = 0) {
  var t2;
  return e2 === ((t2 = i$2(e2)) == null ? void 0 : t2.body) ? false : u$4(r2, { [0]() {
    return e2.matches(c$1);
  }, [1]() {
    let l2 = e2;
    for (; l2 !== null; ) {
      if (l2.matches(c$1)) return true;
      l2 = l2.parentElement;
    }
    return false;
  } });
}
var y$1 = ((t2) => (t2[t2.Keyboard = 0] = "Keyboard", t2[t2.Mouse = 1] = "Mouse", t2))(y$1 || {});
typeof window != "undefined" && typeof document != "undefined" && (document.addEventListener("keydown", (e2) => {
  e2.metaKey || e2.altKey || e2.ctrlKey || (document.documentElement.dataset.headlessuiFocusVisible = "");
}, true), document.addEventListener("click", (e2) => {
  e2.detail === 1 ? delete document.documentElement.dataset.headlessuiFocusVisible : e2.detail === 0 && (document.documentElement.dataset.headlessuiFocusVisible = "");
}, true));
function O(e2, r2 = (t2) => t2) {
  return e2.slice().sort((t2, l2) => {
    let o2 = r2(t2), i2 = r2(l2);
    if (o2 === null || i2 === null) return 0;
    let n2 = o2.compareDocumentPosition(i2);
    return n2 & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : n2 & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0;
  });
}
function t$1() {
  return /iPhone/gi.test(window.navigator.platform) || /Mac/gi.test(window.navigator.platform) && window.navigator.maxTouchPoints > 0;
}
function i$1() {
  return /Android/gi.test(window.navigator.userAgent);
}
function n$1() {
  return t$1() || i$1();
}
function u$3(e2, t2, n2) {
  c$2.isServer || watchEffect((o2) => {
    document.addEventListener(e2, t2, n2), o2(() => document.removeEventListener(e2, t2, n2));
  });
}
function w$1(e2, n2, t2) {
  c$2.isServer || watchEffect((o2) => {
    window.addEventListener(e2, n2, t2), o2(() => window.removeEventListener(e2, n2, t2));
  });
}
function w(f2, m, l2 = computed(() => true)) {
  function a2(e2, r2) {
    if (!l2.value || e2.defaultPrevented) return;
    let t2 = r2(e2);
    if (t2 === null || !t2.getRootNode().contains(t2)) return;
    let c2 = (function o2(n2) {
      return typeof n2 == "function" ? o2(n2()) : Array.isArray(n2) || n2 instanceof Set ? n2 : [n2];
    })(f2);
    for (let o2 of c2) {
      if (o2 === null) continue;
      let n2 = o2 instanceof HTMLElement ? o2 : o$3(o2);
      if (n2 != null && n2.contains(t2) || e2.composed && e2.composedPath().includes(n2)) return;
    }
    return !w$2(t2, h.Loose) && t2.tabIndex !== -1 && e2.preventDefault(), m(e2, t2);
  }
  let u2 = ref(null);
  u$3("pointerdown", (e2) => {
    var r2, t2;
    l2.value && (u2.value = ((t2 = (r2 = e2.composedPath) == null ? void 0 : r2.call(e2)) == null ? void 0 : t2[0]) || e2.target);
  }, true), u$3("mousedown", (e2) => {
    var r2, t2;
    l2.value && (u2.value = ((t2 = (r2 = e2.composedPath) == null ? void 0 : r2.call(e2)) == null ? void 0 : t2[0]) || e2.target);
  }, true), u$3("click", (e2) => {
    n$1() || u2.value && (a2(e2, () => u2.value), u2.value = null);
  }, true), u$3("touchend", (e2) => a2(e2, () => e2.target instanceof HTMLElement ? e2.target : null), true), w$1("blur", (e2) => a2(e2, () => window.document.activeElement instanceof HTMLIFrameElement ? window.document.activeElement : null), true);
}
function r$1(t2, e2) {
  if (t2) return t2;
  let n2 = e2 != null ? e2 : "button";
  if (typeof n2 == "string" && n2.toLowerCase() === "button") return "button";
}
function s2(t2, e2) {
  let n2 = ref(r$1(t2.value.type, t2.value.as));
  return onMounted(() => {
    n2.value = r$1(t2.value.type, t2.value.as);
  }), watchEffect(() => {
    var u2;
    n2.value || o$3(e2) && o$3(e2) instanceof HTMLButtonElement && !((u2 = o$3(e2)) != null && u2.hasAttribute("type")) && (n2.value = "button");
  }), n2;
}
function r(e2) {
  return [e2.screenX, e2.screenY];
}
function u$2() {
  let e2 = ref([-1, -1]);
  return { wasMoved(n2) {
    let t2 = r(n2);
    return e2.value[0] === t2[0] && e2.value[1] === t2[1] ? false : (e2.value = t2, true);
  }, update(n2) {
    e2.value = r(n2);
  } };
}
var N = ((o2) => (o2[o2.None = 0] = "None", o2[o2.RenderStrategy = 1] = "RenderStrategy", o2[o2.Static = 2] = "Static", o2))(N || {}), S = ((e2) => (e2[e2.Unmount = 0] = "Unmount", e2[e2.Hidden = 1] = "Hidden", e2))(S || {});
function A$1({ visible: r2 = true, features: t2 = 0, ourProps: e2, theirProps: o2, ...i2 }) {
  var a2;
  let n2 = j(o2, e2), l2 = Object.assign(i2, { props: n2 });
  if (r2 || t2 & 2 && n2.static) return y(l2);
  if (t2 & 1) {
    let d2 = (a2 = n2.unmount) == null || a2 ? 0 : 1;
    return u$4(d2, { [0]() {
      return null;
    }, [1]() {
      return y({ ...i2, props: { ...n2, hidden: true, style: { display: "none" } } });
    } });
  }
  return y(l2);
}
function y({ props: r2, attrs: t2, slots: e2, slot: o2, name: i2 }) {
  var m, h2;
  let { as: n2, ...l2 } = T(r2, ["unmount", "static"]), a2 = (m = e2.default) == null ? void 0 : m.call(e2, o2), d2 = {};
  if (o2) {
    let u2 = false, c2 = [];
    for (let [p2, f2] of Object.entries(o2)) typeof f2 == "boolean" && (u2 = true), f2 === true && c2.push(p2);
    u2 && (d2["data-headlessui-state"] = c2.join(" "));
  }
  if (n2 === "template") {
    if (a2 = b(a2 != null ? a2 : []), Object.keys(l2).length > 0 || Object.keys(t2).length > 0) {
      let [u2, ...c2] = a2 != null ? a2 : [];
      if (!v(u2) || c2.length > 0) throw new Error(['Passing props on "template"!', "", `The current component <${i2} /> is rendering a "template".`, "However we need to passthrough the following props:", Object.keys(l2).concat(Object.keys(t2)).map((s3) => s3.trim()).filter((s3, g2, R) => R.indexOf(s3) === g2).sort((s3, g2) => s3.localeCompare(g2)).map((s3) => `  - ${s3}`).join(`
`), "", "You can apply a few solutions:", ['Add an `as="..."` prop, to ensure that we render an actual element instead of a "template".', "Render a single element as the child so that we can forward the props onto that element."].map((s3) => `  - ${s3}`).join(`
`)].join(`
`));
      let p2 = j((h2 = u2.props) != null ? h2 : {}, l2, d2), f2 = cloneVNode(u2, p2, true);
      for (let s3 in p2) s3.startsWith("on") && (f2.props || (f2.props = {}), f2.props[s3] = p2[s3]);
      return f2;
    }
    return Array.isArray(a2) && a2.length === 1 ? a2[0] : a2;
  }
  return h$1(n2, Object.assign({}, l2, d2), { default: () => a2 });
}
function b(r2) {
  return r2.flatMap((t2) => t2.type === Fragment ? b(t2.children) : [t2]);
}
function j(...r2) {
  if (r2.length === 0) return {};
  if (r2.length === 1) return r2[0];
  let t2 = {}, e2 = {};
  for (let i2 of r2) for (let n2 in i2) n2.startsWith("on") && typeof i2[n2] == "function" ? (e2[n2] != null || (e2[n2] = []), e2[n2].push(i2[n2])) : t2[n2] = i2[n2];
  if (t2.disabled || t2["aria-disabled"]) return Object.assign(t2, Object.fromEntries(Object.keys(e2).map((i2) => [i2, void 0])));
  for (let i2 in e2) Object.assign(t2, { [i2](n2, ...l2) {
    let a2 = e2[i2];
    for (let d2 of a2) {
      if (n2 instanceof Event && n2.defaultPrevented) return;
      d2(n2, ...l2);
    }
  } });
  return t2;
}
function E(r2) {
  let t2 = Object.assign({}, r2);
  for (let e2 in t2) t2[e2] === void 0 && delete t2[e2];
  return t2;
}
function T(r2, t2 = []) {
  let e2 = Object.assign({}, r2);
  for (let o2 of t2) o2 in e2 && delete e2[o2];
  return e2;
}
function v(r2) {
  return r2 == null ? false : typeof r2.type == "string" || typeof r2.type == "object" || typeof r2.type == "function";
}
var u$1 = ((e2) => (e2[e2.None = 1] = "None", e2[e2.Focusable = 2] = "Focusable", e2[e2.Hidden = 4] = "Hidden", e2))(u$1 || {});
let f$2 = defineComponent({ name: "Hidden", props: { as: { type: [Object, String], default: "div" }, features: { type: Number, default: 1 } }, setup(t2, { slots: n2, attrs: i2 }) {
  return () => {
    var r2;
    let { features: e2, ...d2 } = t2, o2 = { "aria-hidden": (e2 & 2) === 2 ? true : (r2 = d2["aria-hidden"]) != null ? r2 : void 0, hidden: (e2 & 4) === 4 ? true : void 0, style: { position: "fixed", top: 1, left: 1, width: 1, height: 0, padding: 0, margin: -1, overflow: "hidden", clip: "rect(0, 0, 0, 0)", whiteSpace: "nowrap", borderWidth: "0", ...(e2 & 4) === 4 && (e2 & 2) !== 2 && { display: "none" } } };
    return A$1({ ourProps: o2, theirProps: d2, slot: {}, attrs: i2, slots: n2, name: "Hidden" });
  };
} });
let n = Symbol("Context");
var i = ((e2) => (e2[e2.Open = 1] = "Open", e2[e2.Closed = 2] = "Closed", e2[e2.Closing = 4] = "Closing", e2[e2.Opening = 8] = "Opening", e2))(i || {});
function l() {
  return inject(n, null);
}
function t(o2) {
  provide(n, o2);
}
var o$2 = ((r2) => (r2.Space = " ", r2.Enter = "Enter", r2.Escape = "Escape", r2.Backspace = "Backspace", r2.Delete = "Delete", r2.ArrowLeft = "ArrowLeft", r2.ArrowUp = "ArrowUp", r2.ArrowRight = "ArrowRight", r2.ArrowDown = "ArrowDown", r2.Home = "Home", r2.End = "End", r2.PageUp = "PageUp", r2.PageDown = "PageDown", r2.Tab = "Tab", r2))(o$2 || {});
function u(l2) {
  throw new Error("Unexpected object: " + l2);
}
var c = ((i2) => (i2[i2.First = 0] = "First", i2[i2.Previous = 1] = "Previous", i2[i2.Next = 2] = "Next", i2[i2.Last = 3] = "Last", i2[i2.Specific = 4] = "Specific", i2[i2.Nothing = 5] = "Nothing", i2))(c || {});
function f$1(l2, n2) {
  let t2 = n2.resolveItems();
  if (t2.length <= 0) return null;
  let r2 = n2.resolveActiveIndex(), s3 = r2 != null ? r2 : -1;
  switch (l2.focus) {
    case 0: {
      for (let e2 = 0; e2 < t2.length; ++e2) if (!n2.resolveDisabled(t2[e2], e2, t2)) return e2;
      return r2;
    }
    case 1: {
      s3 === -1 && (s3 = t2.length);
      for (let e2 = s3 - 1; e2 >= 0; --e2) if (!n2.resolveDisabled(t2[e2], e2, t2)) return e2;
      return r2;
    }
    case 2: {
      for (let e2 = s3 + 1; e2 < t2.length; ++e2) if (!n2.resolveDisabled(t2[e2], e2, t2)) return e2;
      return r2;
    }
    case 3: {
      for (let e2 = t2.length - 1; e2 >= 0; --e2) if (!n2.resolveDisabled(t2[e2], e2, t2)) return e2;
      return r2;
    }
    case 4: {
      for (let e2 = 0; e2 < t2.length; ++e2) if (n2.resolveId(t2[e2], e2, t2) === l2.id) return e2;
      return r2;
    }
    case 5:
      return null;
    default:
      u(l2);
  }
}
function e(i2 = {}, s3 = null, t2 = []) {
  for (let [r2, n2] of Object.entries(i2)) o$1(t2, f(s3, r2), n2);
  return t2;
}
function f(i2, s3) {
  return i2 ? i2 + "[" + s3 + "]" : s3;
}
function o$1(i2, s3, t2) {
  if (Array.isArray(t2)) for (let [r2, n2] of t2.entries()) o$1(i2, f(s3, r2.toString()), n2);
  else t2 instanceof Date ? i2.push([s3, t2.toISOString()]) : typeof t2 == "boolean" ? i2.push([s3, t2 ? "1" : "0"]) : typeof t2 == "string" ? i2.push([s3, t2]) : typeof t2 == "number" ? i2.push([s3, `${t2}`]) : t2 == null ? i2.push([s3, ""]) : e(t2, s3, i2);
}
let a = /([\u2700-\u27BF]|[\uE000-\uF8FF]|\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|[\u2011-\u26FF]|\uD83E[\uDD10-\uDDFF])/g;
function o(e2) {
  var r2, i2;
  let n2 = (r2 = e2.innerText) != null ? r2 : "", t2 = e2.cloneNode(true);
  if (!(t2 instanceof HTMLElement)) return n2;
  let u2 = false;
  for (let f2 of t2.querySelectorAll('[hidden],[aria-hidden],[role="img"]')) f2.remove(), u2 = true;
  let l2 = u2 ? (i2 = t2.innerText) != null ? i2 : "" : n2;
  return a.test(l2) && (l2 = l2.replace(a, "")), l2;
}
function g(e2) {
  let n2 = e2.getAttribute("aria-label");
  if (typeof n2 == "string") return n2.trim();
  let t2 = e2.getAttribute("aria-labelledby");
  if (t2) {
    let u2 = t2.split(" ").map((l2) => {
      let r2 = document.getElementById(l2);
      if (r2) {
        let i2 = r2.getAttribute("aria-label");
        return typeof i2 == "string" ? i2.trim() : o(r2).trim();
      }
      return null;
    }).filter(Boolean);
    if (u2.length > 0) return u2.join(", ");
  }
  return o(e2).trim();
}
function p(a2) {
  let t2 = ref(""), r2 = ref("");
  return () => {
    let e2 = o$3(a2);
    if (!e2) return "";
    let l2 = e2.innerText;
    if (t2.value === l2) return r2.value;
    let u2 = g(e2).trim().toLowerCase();
    return t2.value = l2, r2.value = u2, u2;
  };
}
function pe(o2, b2) {
  return o2 === b2;
}
var ce = ((r2) => (r2[r2.Open = 0] = "Open", r2[r2.Closed = 1] = "Closed", r2))(ce || {}), ve = ((r2) => (r2[r2.Single = 0] = "Single", r2[r2.Multi = 1] = "Multi", r2))(ve || {}), be = ((r2) => (r2[r2.Pointer = 0] = "Pointer", r2[r2.Other = 1] = "Other", r2))(be || {});
function me(o2) {
  requestAnimationFrame(() => requestAnimationFrame(o2));
}
let $ = Symbol("ListboxContext");
function A(o2) {
  let b2 = inject($, null);
  if (b2 === null) {
    let r2 = new Error(`<${o2} /> is missing a parent <Listbox /> component.`);
    throw Error.captureStackTrace && Error.captureStackTrace(r2, A), r2;
  }
  return b2;
}
let Ie = defineComponent({ name: "Listbox", emits: { "update:modelValue": (o2) => true }, props: { as: { type: [Object, String], default: "template" }, disabled: { type: [Boolean], default: false }, by: { type: [String, Function], default: () => pe }, horizontal: { type: [Boolean], default: false }, modelValue: { type: [Object, String, Number, Boolean], default: void 0 }, defaultValue: { type: [Object, String, Number, Boolean], default: void 0 }, form: { type: String, optional: true }, name: { type: String, optional: true }, multiple: { type: [Boolean], default: false } }, inheritAttrs: false, setup(o2, { slots: b2, attrs: r2, emit: w$12 }) {
  let n2 = ref(1), e$1 = ref(null), f2 = ref(null), v2 = ref(null), s3 = ref([]), m = ref(""), p2 = ref(null), a2 = ref(1);
  function u2(t2 = (i2) => i2) {
    let i2 = p2.value !== null ? s3.value[p2.value] : null, l2 = O(t2(s3.value.slice()), (O2) => o$3(O2.dataRef.domRef)), d2 = i2 ? l2.indexOf(i2) : null;
    return d2 === -1 && (d2 = null), { options: l2, activeOptionIndex: d2 };
  }
  let D = computed(() => o2.multiple ? 1 : 0), [y2, L] = d$1(computed(() => o2.modelValue), (t2) => w$12("update:modelValue", t2), computed(() => o2.defaultValue)), M = computed(() => y2.value === void 0 ? u$4(D.value, { [1]: [], [0]: void 0 }) : y2.value), k = { listboxState: n2, value: M, mode: D, compare(t2, i2) {
    if (typeof o2.by == "string") {
      let l2 = o2.by;
      return (t2 == null ? void 0 : t2[l2]) === (i2 == null ? void 0 : i2[l2]);
    }
    return o2.by(t2, i2);
  }, orientation: computed(() => o2.horizontal ? "horizontal" : "vertical"), labelRef: e$1, buttonRef: f2, optionsRef: v2, disabled: computed(() => o2.disabled), options: s3, searchQuery: m, activeOptionIndex: p2, activationTrigger: a2, closeListbox() {
    o2.disabled || n2.value !== 1 && (n2.value = 1, p2.value = null);
  }, openListbox() {
    o2.disabled || n2.value !== 0 && (n2.value = 0);
  }, goToOption(t2, i2, l2) {
    if (o2.disabled || n2.value === 1) return;
    let d2 = u2(), O2 = f$1(t2 === c.Specific ? { focus: c.Specific, id: i2 } : { focus: t2 }, { resolveItems: () => d2.options, resolveActiveIndex: () => d2.activeOptionIndex, resolveId: (h2) => h2.id, resolveDisabled: (h2) => h2.dataRef.disabled });
    m.value = "", p2.value = O2, a2.value = l2 != null ? l2 : 1, s3.value = d2.options;
  }, search(t2) {
    if (o2.disabled || n2.value === 1) return;
    let l2 = m.value !== "" ? 0 : 1;
    m.value += t2.toLowerCase();
    let O2 = (p2.value !== null ? s3.value.slice(p2.value + l2).concat(s3.value.slice(0, p2.value + l2)) : s3.value).find((I) => I.dataRef.textValue.startsWith(m.value) && !I.dataRef.disabled), h2 = O2 ? s3.value.indexOf(O2) : -1;
    h2 === -1 || h2 === p2.value || (p2.value = h2, a2.value = 1);
  }, clearSearch() {
    o2.disabled || n2.value !== 1 && m.value !== "" && (m.value = "");
  }, registerOption(t2, i2) {
    let l2 = u2((d2) => [...d2, { id: t2, dataRef: i2 }]);
    s3.value = l2.options, p2.value = l2.activeOptionIndex;
  }, unregisterOption(t2) {
    let i2 = u2((l2) => {
      let d2 = l2.findIndex((O2) => O2.id === t2);
      return d2 !== -1 && l2.splice(d2, 1), l2;
    });
    s3.value = i2.options, p2.value = i2.activeOptionIndex, a2.value = 1;
  }, theirOnChange(t2) {
    o2.disabled || L(t2);
  }, select(t2) {
    o2.disabled || L(u$4(D.value, { [0]: () => t2, [1]: () => {
      let i2 = toRaw(k.value.value).slice(), l2 = toRaw(t2), d2 = i2.findIndex((O2) => k.compare(l2, toRaw(O2)));
      return d2 === -1 ? i2.push(l2) : i2.splice(d2, 1), i2;
    } }));
  } };
  w([f2, v2], (t2, i2) => {
    var l2;
    k.closeListbox(), w$2(i2, h.Loose) || (t2.preventDefault(), (l2 = o$3(f2)) == null || l2.focus());
  }, computed(() => n2.value === 0)), provide($, k), t(computed(() => u$4(n2.value, { [0]: i.Open, [1]: i.Closed })));
  let C = computed(() => {
    var t2;
    return (t2 = o$3(f2)) == null ? void 0 : t2.closest("form");
  });
  return onMounted(() => {
    watch([C], () => {
      if (!C.value || o2.defaultValue === void 0) return;
      function t2() {
        k.theirOnChange(o2.defaultValue);
      }
      return C.value.addEventListener("reset", t2), () => {
        var i2;
        (i2 = C.value) == null || i2.removeEventListener("reset", t2);
      };
    }, { immediate: true });
  }), () => {
    let { name: t2, modelValue: i2, disabled: l2, form: d2, ...O2 } = o2, h2 = { open: n2.value === 0, disabled: l2, value: M.value };
    return h$1(Fragment, [...t2 != null && M.value != null ? e({ [t2]: M.value }).map(([I, Q]) => h$1(f$2, E({ features: u$1.Hidden, key: I, as: "input", type: "hidden", hidden: true, readOnly: true, form: d2, disabled: l2, name: I, value: Q }))) : [], A$1({ ourProps: {}, theirProps: { ...r2, ...T(O2, ["defaultValue", "onUpdate:modelValue", "horizontal", "multiple", "by"]) }, slot: h2, slots: b2, attrs: r2, name: "Listbox" })]);
  };
} }), je = defineComponent({ name: "ListboxButton", props: { as: { type: [Object, String], default: "button" }, id: { type: String, default: null } }, setup(o2, { attrs: b2, slots: r2, expose: w2 }) {
  var p2;
  let n2 = (p2 = o2.id) != null ? p2 : `headlessui-listbox-button-${i$4()}`, e2 = A("ListboxButton");
  w2({ el: e2.buttonRef, $el: e2.buttonRef });
  function f2(a2) {
    switch (a2.key) {
      case o$2.Space:
      case o$2.Enter:
      case o$2.ArrowDown:
        a2.preventDefault(), e2.openListbox(), nextTick(() => {
          var u2;
          (u2 = o$3(e2.optionsRef)) == null || u2.focus({ preventScroll: true }), e2.value.value || e2.goToOption(c.First);
        });
        break;
      case o$2.ArrowUp:
        a2.preventDefault(), e2.openListbox(), nextTick(() => {
          var u2;
          (u2 = o$3(e2.optionsRef)) == null || u2.focus({ preventScroll: true }), e2.value.value || e2.goToOption(c.Last);
        });
        break;
    }
  }
  function v2(a2) {
    switch (a2.key) {
      case o$2.Space:
        a2.preventDefault();
        break;
    }
  }
  function s$12(a2) {
    e2.disabled.value || (e2.listboxState.value === 0 ? (e2.closeListbox(), nextTick(() => {
      var u2;
      return (u2 = o$3(e2.buttonRef)) == null ? void 0 : u2.focus({ preventScroll: true });
    })) : (a2.preventDefault(), e2.openListbox(), me(() => {
      var u2;
      return (u2 = o$3(e2.optionsRef)) == null ? void 0 : u2.focus({ preventScroll: true });
    })));
  }
  let m = s2(computed(() => ({ as: o2.as, type: b2.type })), e2.buttonRef);
  return () => {
    var y2, L;
    let a2 = { open: e2.listboxState.value === 0, disabled: e2.disabled.value, value: e2.value.value }, { ...u2 } = o2, D = { ref: e2.buttonRef, id: n2, type: m.value, "aria-haspopup": "listbox", "aria-controls": (y2 = o$3(e2.optionsRef)) == null ? void 0 : y2.id, "aria-expanded": e2.listboxState.value === 0, "aria-labelledby": e2.labelRef.value ? [(L = o$3(e2.labelRef)) == null ? void 0 : L.id, n2].join(" ") : void 0, disabled: e2.disabled.value === true ? true : void 0, onKeydown: f2, onKeyup: v2, onClick: s$12 };
    return A$1({ ourProps: D, theirProps: u2, slot: a2, attrs: b2, slots: r2, name: "ListboxButton" });
  };
} }), Ae = defineComponent({ name: "ListboxOptions", props: { as: { type: [Object, String], default: "ul" }, static: { type: Boolean, default: false }, unmount: { type: Boolean, default: true }, id: { type: String, default: null } }, setup(o2, { attrs: b2, slots: r2, expose: w2 }) {
  var p2;
  let n2 = (p2 = o2.id) != null ? p2 : `headlessui-listbox-options-${i$4()}`, e2 = A("ListboxOptions"), f2 = ref(null);
  w2({ el: e2.optionsRef, $el: e2.optionsRef });
  function v2(a2) {
    switch (f2.value && clearTimeout(f2.value), a2.key) {
      case o$2.Space:
        if (e2.searchQuery.value !== "") return a2.preventDefault(), a2.stopPropagation(), e2.search(a2.key);
      case o$2.Enter:
        if (a2.preventDefault(), a2.stopPropagation(), e2.activeOptionIndex.value !== null) {
          let u2 = e2.options.value[e2.activeOptionIndex.value];
          e2.select(u2.dataRef.value);
        }
        e2.mode.value === 0 && (e2.closeListbox(), nextTick(() => {
          var u2;
          return (u2 = o$3(e2.buttonRef)) == null ? void 0 : u2.focus({ preventScroll: true });
        }));
        break;
      case u$4(e2.orientation.value, { vertical: o$2.ArrowDown, horizontal: o$2.ArrowRight }):
        return a2.preventDefault(), a2.stopPropagation(), e2.goToOption(c.Next);
      case u$4(e2.orientation.value, { vertical: o$2.ArrowUp, horizontal: o$2.ArrowLeft }):
        return a2.preventDefault(), a2.stopPropagation(), e2.goToOption(c.Previous);
      case o$2.Home:
      case o$2.PageUp:
        return a2.preventDefault(), a2.stopPropagation(), e2.goToOption(c.First);
      case o$2.End:
      case o$2.PageDown:
        return a2.preventDefault(), a2.stopPropagation(), e2.goToOption(c.Last);
      case o$2.Escape:
        a2.preventDefault(), a2.stopPropagation(), e2.closeListbox(), nextTick(() => {
          var u2;
          return (u2 = o$3(e2.buttonRef)) == null ? void 0 : u2.focus({ preventScroll: true });
        });
        break;
      case o$2.Tab:
        a2.preventDefault(), a2.stopPropagation();
        break;
      default:
        a2.key.length === 1 && (e2.search(a2.key), f2.value = setTimeout(() => e2.clearSearch(), 350));
        break;
    }
  }
  let s3 = l(), m = computed(() => s3 !== null ? (s3.value & i.Open) === i.Open : e2.listboxState.value === 0);
  return () => {
    var y2, L;
    let a2 = { open: e2.listboxState.value === 0 }, { ...u2 } = o2, D = { "aria-activedescendant": e2.activeOptionIndex.value === null || (y2 = e2.options.value[e2.activeOptionIndex.value]) == null ? void 0 : y2.id, "aria-multiselectable": e2.mode.value === 1 ? true : void 0, "aria-labelledby": (L = o$3(e2.buttonRef)) == null ? void 0 : L.id, "aria-orientation": e2.orientation.value, id: n2, onKeydown: v2, role: "listbox", tabIndex: 0, ref: e2.optionsRef };
    return A$1({ ourProps: D, theirProps: u2, slot: a2, attrs: b2, slots: r2, features: N.RenderStrategy | N.Static, visible: m.value, name: "ListboxOptions" });
  };
} }), Fe = defineComponent({ name: "ListboxOption", props: { as: { type: [Object, String], default: "li" }, value: { type: [Object, String, Number, Boolean] }, disabled: { type: Boolean, default: false }, id: { type: String, default: null } }, setup(o2, { slots: b2, attrs: r2, expose: w2 }) {
  var C;
  let n2 = (C = o2.id) != null ? C : `headlessui-listbox-option-${i$4()}`, e2 = A("ListboxOption"), f2 = ref(null);
  w2({ el: f2, $el: f2 });
  let v2 = computed(() => e2.activeOptionIndex.value !== null ? e2.options.value[e2.activeOptionIndex.value].id === n2 : false), s3 = computed(() => u$4(e2.mode.value, { [0]: () => e2.compare(toRaw(e2.value.value), toRaw(o2.value)), [1]: () => toRaw(e2.value.value).some((t2) => e2.compare(toRaw(t2), toRaw(o2.value))) })), m = computed(() => u$4(e2.mode.value, { [1]: () => {
    var i2;
    let t2 = toRaw(e2.value.value);
    return ((i2 = e2.options.value.find((l2) => t2.some((d2) => e2.compare(toRaw(d2), toRaw(l2.dataRef.value))))) == null ? void 0 : i2.id) === n2;
  }, [0]: () => s3.value })), p$1 = p(f2), a2 = computed(() => ({ disabled: o2.disabled, value: o2.value, get textValue() {
    return p$1();
  }, domRef: f2 }));
  onMounted(() => e2.registerOption(n2, a2)), onUnmounted(() => e2.unregisterOption(n2)), onMounted(() => {
    watch([e2.listboxState, s3], () => {
      e2.listboxState.value === 0 && s3.value && u$4(e2.mode.value, { [1]: () => {
        m.value && e2.goToOption(c.Specific, n2);
      }, [0]: () => {
        e2.goToOption(c.Specific, n2);
      } });
    }, { immediate: true });
  }), watchEffect(() => {
    e2.listboxState.value === 0 && v2.value && e2.activationTrigger.value !== 0 && nextTick(() => {
      var t2, i2;
      return (i2 = (t2 = o$3(f2)) == null ? void 0 : t2.scrollIntoView) == null ? void 0 : i2.call(t2, { block: "nearest" });
    });
  });
  function u2(t2) {
    if (o2.disabled) return t2.preventDefault();
    e2.select(o2.value), e2.mode.value === 0 && (e2.closeListbox(), nextTick(() => {
      var i2;
      return (i2 = o$3(e2.buttonRef)) == null ? void 0 : i2.focus({ preventScroll: true });
    }));
  }
  function D() {
    if (o2.disabled) return e2.goToOption(c.Nothing);
    e2.goToOption(c.Specific, n2);
  }
  let y2 = u$2();
  function L(t2) {
    y2.update(t2);
  }
  function M(t2) {
    y2.wasMoved(t2) && (o2.disabled || v2.value || e2.goToOption(c.Specific, n2, 0));
  }
  function k(t2) {
    y2.wasMoved(t2) && (o2.disabled || v2.value && e2.goToOption(c.Nothing));
  }
  return () => {
    let { disabled: t2 } = o2, i2 = { active: v2.value, selected: s3.value, disabled: t2 }, { value: l2, disabled: d2, ...O2 } = o2, h2 = { id: n2, ref: f2, role: "option", tabIndex: t2 === true ? void 0 : -1, "aria-disabled": t2 === true ? true : void 0, "aria-selected": s3.value, disabled: void 0, onClick: u2, onFocus: D, onPointerenter: L, onMouseenter: L, onPointermove: M, onMousemove: M, onPointerleave: k, onMouseleave: k };
    return A$1({ ourProps: h2, theirProps: O2, slot: i2, attrs: r2, slots: b2, name: "ListboxOption" });
  };
} });
const _hoisted_1$5 = { class: "flex-1 truncate text-left" };
const _hoisted_2$5 = { class: "truncate" };
const _sfc_main$5 = /* @__PURE__ */ defineComponent({
  __name: "AppSelect",
  props: {
    modelValue: {},
    options: {},
    placeholder: { default: "请选择" },
    size: { default: "md" },
    align: { default: "left" }
  },
  emits: ["update:modelValue"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    function select(value) {
      emit("update:modelValue", value);
    }
    const selectedLabel = computed(() => {
      const opt = props.options.find((o2) => o2.value === props.modelValue);
      return opt?.label || props.placeholder;
    });
    const sizeClass = {
      sm: "h-8 text-xs",
      md: "h-9 text-sm",
      lg: "h-10 text-sm"
    }[props.size];
    const optionSizeClass = {
      sm: "text-xs py-1.5 px-3",
      md: "text-sm py-2 px-3",
      lg: "text-sm py-2.5 px-3"
    }[props.size];
    return (_ctx, _cache) => {
      return openBlock(), createBlock(unref(Ie), {
        "model-value": __props.modelValue,
        "onUpdate:modelValue": select,
        as: "div",
        class: "relative"
      }, {
        default: withCtx(() => [
          createVNode(unref(je), {
            class: normalizeClass([
              unref(sizeClass),
              "flex items-center gap-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 w-full outline-none cursor-pointer text-body hover:border-gray-300 dark:hover:border-gray-600 transition-colors",
              __props.modelValue === null || __props.modelValue === "" ? "text-hint" : ""
            ])
          }, {
            default: withCtx(() => [
              createBaseVNode("span", _hoisted_1$5, toDisplayString(selectedLabel.value), 1),
              createVNode(unref(ChevronDown), { class: "h-3.5 w-3.5 text-hint/50 flex-shrink-0" })
            ]),
            _: 1
          }, 8, ["class"]),
          createVNode(Transition, {
            "enter-active-class": "transition duration-150 ease-out",
            "enter-from-class": "opacity-0 scale-95 -translate-y-1",
            "enter-to-class": "opacity-100 scale-100 translate-y-0",
            "leave-active-class": "transition duration-100 ease-in",
            "leave-from-class": "opacity-100 scale-100",
            "leave-to-class": "opacity-0 scale-95"
          }, {
            default: withCtx(() => [
              createVNode(unref(Ae), {
                class: normalizeClass([
                  __props.align === "right" ? "right-0" : "left-0",
                  "absolute z-50 mt-1 min-w-[var(--button-width,auto)] w-full max-h-60 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 shadow-lg py-1 focus:outline-none"
                ])
              }, {
                default: withCtx(() => [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(__props.options, (option) => {
                    return openBlock(), createBlock(unref(Fe), {
                      key: String(option.value),
                      value: option.value,
                      disabled: option.disabled
                    }, {
                      default: withCtx(({ active, selected }) => [
                        createBaseVNode("div", {
                          class: normalizeClass([
                            unref(optionSizeClass),
                            "flex items-center justify-between cursor-pointer select-none",
                            active ? "bg-gray-50 dark:bg-gray-800" : "",
                            option.disabled ? "opacity-40 cursor-not-allowed" : "",
                            selected ? "font-medium text-primary-600" : "text-body"
                          ])
                        }, [
                          createBaseVNode("span", _hoisted_2$5, toDisplayString(option.label), 1),
                          selected ? (openBlock(), createBlock(unref(Check), {
                            key: 0,
                            class: "h-3.5 w-3.5 text-primary-500 flex-shrink-0 ml-2"
                          })) : createCommentVNode("", true)
                        ], 2)
                      ]),
                      _: 2
                    }, 1032, ["value", "disabled"]);
                  }), 128))
                ]),
                _: 1
              }, 8, ["class"])
            ]),
            _: 1
          })
        ]),
        _: 1
      }, 8, ["model-value"]);
    };
  }
});
const _hoisted_1$4 = { class: "space-y-3" };
const _hoisted_2$4 = { class: "flex items-center justify-between" };
const _hoisted_3$4 = {
  key: 0,
  class: "flex items-center gap-2 text-sm text-hint"
};
const _hoisted_4$4 = {
  key: 1,
  class: "grid grid-cols-3 gap-2"
};
const _hoisted_5$4 = ["onClick"];
const _hoisted_6$4 = { class: "truncate" };
const _hoisted_7$4 = {
  key: 2,
  class: "space-y-1 rounded-lg bg-amber-50 dark:bg-amber-950 p-3"
};
const _sfc_main$4 = /* @__PURE__ */ defineComponent({
  __name: "PlatformSelector",
  props: {
    platforms: {},
    selectedIds: {},
    loading: { type: Boolean }
  },
  emits: ["toggle"],
  setup(__props, { emit: __emit }) {
    const props = __props;
    const emit = __emit;
    const selectedCount = computed(() => props.selectedIds.length);
    const selectedPlatforms = computed(
      () => props.platforms.filter((p2) => props.selectedIds.includes(p2.id))
    );
    function isSelected(id) {
      return props.selectedIds.includes(id);
    }
    function clearAll() {
      props.selectedIds.forEach((id) => emit("toggle", id));
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$4, [
        createBaseVNode("div", _hoisted_2$4, [
          _cache[0] || (_cache[0] = createBaseVNode("label", { class: "text-sm font-medium text-body" }, [
            createTextVNode("发布平台 "),
            createBaseVNode("span", { class: "text-hint font-normal" }, "(可多选)")
          ], -1)),
          selectedCount.value > 0 ? (openBlock(), createElementBlock("button", {
            key: 0,
            class: "text-xs text-primary hover:underline",
            onClick: clearAll
          }, "清除")) : createCommentVNode("", true)
        ]),
        __props.loading ? (openBlock(), createElementBlock("div", _hoisted_3$4, [
          createVNode(unref(LoaderCircle), { class: "h-3.5 w-3.5 animate-spin" }),
          _cache[1] || (_cache[1] = createTextVNode(" 加载平台列表... ", -1))
        ])) : (openBlock(), createElementBlock("div", _hoisted_4$4, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(__props.platforms, (platform) => {
            return openBlock(), createElementBlock("button", {
              key: platform.id,
              class: normalizeClass(["flex items-center gap-2 rounded-lg border px-3 py-2 text-xs transition-colors", isSelected(platform.id) ? "border-primary bg-primary/10 text-primary" : "border-border bg-surface hover:border-hint text-body"]),
              onClick: ($event) => _ctx.$emit("toggle", platform.id)
            }, [
              createBaseVNode("span", _hoisted_6$4, toDisplayString(platform.name), 1)
            ], 10, _hoisted_5$4);
          }), 128))
        ])),
        selectedPlatforms.value.length ? (openBlock(), createElementBlock("div", _hoisted_7$4, [
          _cache[2] || (_cache[2] = createBaseVNode("div", { class: "text-xs font-medium text-amber-800 dark:text-amber-200 mb-1" }, "已选平台提醒", -1)),
          (openBlock(true), createElementBlock(Fragment, null, renderList(selectedPlatforms.value, (p2) => {
            return openBlock(), createElementBlock("div", {
              key: p2.id,
              class: "text-xs text-amber-700 dark:text-amber-300"
            }, [
              createTextVNode(" · " + toDisplayString(p2.name) + ": ", 1),
              p2.constraints?.cover?.required ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
                createTextVNode(" 封面" + toDisplayString(p2.constraints.cover.width) + "×" + toDisplayString(p2.constraints.cover.height) + "必需 ", 1)
              ], 64)) : createCommentVNode("", true),
              p2.constraints?.title?.maxChars > 0 ? (openBlock(), createElementBlock(Fragment, { key: 1 }, [
                createTextVNode(" 标题≤" + toDisplayString(p2.constraints.title.maxChars) + "字 ", 1)
              ], 64)) : createCommentVNode("", true),
              p2.constraints?.content?.maxChars ? (openBlock(), createElementBlock(Fragment, { key: 2 }, [
                createTextVNode(" 正文≤" + toDisplayString(p2.constraints.content.maxChars) + "字 ", 1)
              ], 64)) : createCommentVNode("", true),
              p2.constraints?.links && !p2.constraints.links.allowExternal ? (openBlock(), createElementBlock(Fragment, { key: 3 }, [
                createTextVNode(" 禁止外链 ")
              ], 64)) : createCommentVNode("", true),
              p2.publish_method === "browser-extension" ? (openBlock(), createElementBlock(Fragment, { key: 4 }, [
                createTextVNode(" 需登录浏览器扩展 ")
              ], 64)) : createCommentVNode("", true)
            ]);
          }), 128))
        ])) : createCommentVNode("", true)
      ]);
    };
  }
});
const _hoisted_1$3 = { class: "mb-5 grid grid-cols-2 gap-3" };
const _hoisted_2$3 = { class: "rounded-xl border border-divider bg-canvas/50 p-4" };
const _hoisted_3$3 = { class: "flex items-center gap-2 mb-2.5" };
const _hoisted_4$3 = {
  key: 1,
  class: "flex items-center justify-between"
};
const _hoisted_5$3 = { class: "rounded-xl border border-divider bg-canvas/50 p-4" };
const _hoisted_6$3 = { class: "flex items-center gap-2 mb-2.5" };
const _hoisted_7$3 = {
  key: 1,
  class: "text-sm text-hint"
};
const _hoisted_8$3 = {
  key: 0,
  class: "mb-5 rounded-xl border border-divider bg-canvas/50 p-4"
};
const _hoisted_9$3 = { class: "flex items-center gap-2 mb-2.5" };
const _hoisted_10$3 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_11$2 = ["onClick"];
const _hoisted_12$2 = {
  key: 1,
  class: "mb-5 rounded-xl border border-divider bg-canvas/50 p-4"
};
const _hoisted_13$2 = { class: "flex items-center gap-2 mb-2.5" };
const _hoisted_14$2 = { class: "ml-auto text-xs text-hint" };
const _hoisted_15$2 = { class: "flex flex-wrap gap-1.5" };
const _hoisted_16$2 = ["onClick"];
const _hoisted_17$2 = {
  key: 0,
  class: "text-[9px] opacity-60 font-mono"
};
const _hoisted_18$2 = { class: "mb-4" };
const _hoisted_19$2 = { class: "flex items-center gap-2.5 mb-3" };
const _hoisted_20$2 = ["disabled"];
const _hoisted_21$2 = { class: "mb-5" };
const _hoisted_22$2 = { class: "flex items-center justify-between mb-3" };
const _hoisted_23$2 = { class: "flex items-center gap-2 text-sm font-medium text-body" };
const _hoisted_24$2 = { class: "flex items-center gap-2" };
const _hoisted_25$2 = ["onClick"];
const _hoisted_26$2 = ["onClick"];
const _hoisted_27$2 = { class: "text-[10px] text-hint/40 hidden sm:inline" };
const _hoisted_28$2 = {
  key: 2,
  class: "grid grid-cols-2 gap-2"
};
const _hoisted_29$2 = {
  key: 3,
  class: "grid grid-cols-2 gap-2"
};
const _hoisted_30$1 = ["onClick"];
const _hoisted_31$1 = { class: "truncate flex-1" };
const _sfc_main$3 = /* @__PURE__ */ defineComponent({
  __name: "StepTopic",
  setup(__props) {
    const wizard = useWizardStore();
    const router = useRouter();
    const hotItems = ref([]);
    const articleTypes = ref([]);
    const models = ref([]);
    const imageModels = ref([]);
    const skills = ref([]);
    const selectedSkillIds = ref(wizard.selectedSkillIds || []);
    const injections = ref([]);
    const selectedInjectionIds = ref(wizard.selectedInjectionIds || []);
    const selectedModelId = ref(wizard.selectedModelId);
    const selectedImageModelId = ref(wizard.selectedImageModelId);
    const loadingHot = ref(true);
    const hotSource = ref("all");
    const hotFilterMode = ref("source");
    const hotCategory = ref("全部");
    const hotSources = ["all", "weibo", "zhihu", "baidu", "toutiao", "bilibili", "juejin", "csdn", "douyin", "tieba", "douban", "esports"];
    const hotCategories = ["全部", "科技", "娱乐", "体育", "财经", "游戏", "教育", "社会", "生活"];
    const sourceLabels = { all: "综合", weibo: "微博", zhihu: "知乎", baidu: "百度", toutiao: "头条", douyin: "抖音", bilibili: "B站", juejin: "掘金", csdn: "CSDN", douban: "豆瓣", esports: "电竞", tieba: "贴吧" };
    const categoryKeywords = {
      科技: ["AI", "人工智能", "大模型", "芯片", "5G", "量子", "自动驾驶", "机器人", "Apple", "华为", "小米", "OpenAI", "GPT", "编程", "代码", "开源", "服务器", "云计算"],
      娱乐: ["综艺", "明星", "演唱会", "八卦", "电影", "电视剧", "网剧", "票房", "偶像", "演员", "歌手", "网红", "脱口秀"],
      体育: ["NBA", "足球", "世界杯", "奥运会", "CBA", "中超", "英超", "欧冠", "女排", "乒乓", "马拉松", "F1", "网球"],
      财经: ["股市", "A股", "基金", "比特币", "房价", "央行", "美联储", "GDP", "通胀", "投资", "理财", "上市", "财报"],
      游戏: ["LOL", "王者荣耀", "原神", "DOTA2", "CS2", "APEX", "Switch", "PS5", "Steam", "手游", "电竞", "LPL", "KPL"]
    };
    const stepTabRef = ref(null);
    const stepTabRefs = {};
    const stepPillLeft = ref(0);
    const stepPillWidth = ref(0);
    function setStepTabRef(s3, el) {
      if (el) stepTabRefs[s3] = el;
    }
    function updateStepPill() {
      nextTick(() => {
        const container = stepTabRef.value;
        const key = hotFilterMode.value === "source" ? hotSource.value : hotCategory.value;
        const activeEl = stepTabRefs[key];
        if (container && activeEl) {
          stepPillLeft.value = activeEl.offsetLeft;
          stepPillWidth.value = activeEl.offsetWidth;
        }
      });
    }
    watch([hotSource, hotCategory, hotFilterMode], () => {
      setTimeout(updateStepPill, 50);
    });
    onMounted(() => {
      updateStepPill();
    });
    const sourceMap = {
      weibo: "bg-yellow-100 text-yellow-800",
      zhihu: "bg-blue-100 text-blue-800",
      baidu: "bg-red-100 text-red-800",
      toutiao: "bg-green-100 text-green-800"
    };
    const providerNames = { anthropic: "Claude", openai: "GPT", custom: "自定义" };
    const hasModels = computed(() => models.value.length > 0);
    const modelOptions = computed(() => models.value.map((m) => ({ label: `${providerNames[m.provider] || m.provider} — ${m.name}`, value: m.id })));
    const imageModelOptions = computed(() => [
      { label: "不使用配图", value: null },
      ...imageModels.value.map((m) => ({ label: `${m.provider} — ${m.model_name || m.name}`, value: m.id }))
    ]);
    watch(selectedModelId, (val) => {
      wizard.selectedModelId = val;
    });
    watch(selectedImageModelId, (val) => {
      wizard.selectedImageModelId = val;
    });
    watch(selectedSkillIds, (val) => {
      wizard.selectedSkillIds = val;
    }, { deep: true });
    watch(selectedInjectionIds, (val) => {
      wizard.selectedInjectionIds = val;
    }, { deep: true });
    const mockHots = [
      { id: "m1", title: "AI 编程工具全面崛起", source: "weibo", 热度: 998e3, rank: 1, url: "#" },
      { id: "m2", title: "大模型降价潮来了", source: "zhihu", 热度: 895e3, rank: 2, url: "#" },
      { id: "m3", title: "量子计算新突破", source: "baidu", 热度: 756e3, rank: 3, url: "#" },
      { id: "m4", title: "智能体 Agent 最新进展", source: "toutiao", 热度: 654e3, rank: 4, url: "#" },
      { id: "m5", title: "Apple 发布 AI 新功能", source: "weibo", 热度: 543e3, rank: 5, url: "#" },
      { id: "m6", title: "特斯拉 FSD 进入中国", source: "zhihu", 热度: 432e3, rank: 6, url: "#" }
    ];
    async function fetchHot() {
      loadingHot.value = true;
      try {
        const src = hotFilterMode.value === "category" ? "all" : hotSource.value;
        const res = await axios.get(`/api/hot?source=${src}`);
        const data = res.data.data;
        if (data.items) hotItems.value = data.items.slice(0, 12);
        else if (data.all) {
          const merged = [];
          for (const key of Object.keys(data.all)) merged.push(...data.all[key]);
          hotItems.value = merged.sort((a2, b2) => (b2.热度 || 0) - (a2.热度 || 0));
          if (hotFilterMode.value === "category" && hotCategory.value !== "全部") {
            const kw = categoryKeywords[hotCategory.value] || [];
            hotItems.value = hotItems.value.filter((i2) => kw.some((k) => i2.title.includes(k))).slice(0, 12);
          } else {
            hotItems.value = hotItems.value.slice(0, 12);
          }
        } else hotItems.value = [...mockHots];
      } catch {
        hotItems.value = [...mockHots];
      }
      loadingHot.value = false;
    }
    onMounted(async () => {
      try {
        const [typeRes, modelRes, imgRes, skillRes] = await Promise.all([
          axios.get("/api/article-types"),
          axios.get("/api/models"),
          axios.get("/api/image-models"),
          axios.get("/api/skills")
        ]);
        articleTypes.value = typeRes.data.data || [];
        models.value = modelRes.data.data || [];
        imageModels.value = imgRes.data.data || [];
        skills.value = (skillRes.data.data || []).filter((s3) => s3.is_active);
        if (!selectedSkillIds.value.length) {
          const coreSkills = ["去AI味 — 自然口语", "深度思考 — 批判性思维", "实战派 — 经验驱动", "钩子工程 — 开头即巅峰", "总结升华 — 余音绕梁"];
          selectedSkillIds.value = skills.value.filter((s3) => coreSkills.includes(s3.name)).map((s3) => s3.id);
        }
        if (models.value.length) selectedModelId.value = models.value[0].id;
        if (imageModels.value.length) {
          const minimax = imageModels.value.find((m) => m.provider === "minimax");
          selectedImageModelId.value = minimax ? minimax.id : imageModels.value[0].id;
        }
        wizard.fetchAvailablePlatforms();
        try {
          const injRes = await axios.get("/api/injections");
          injections.value = (injRes.data.data || []).filter((i2) => i2.is_active && i2.injection_type === "content");
        } catch {
        }
      } catch {
        articleTypes.value = [
          { id: 1, name: "教程类", description: "", structure_template: "", writing_prompt: "", seo_prompt: "", icon: "📚", sort_order: 1, is_default: true },
          { id: 2, name: "评测类", description: "", structure_template: "", writing_prompt: "", seo_prompt: "", icon: "🔍", sort_order: 2, is_default: false },
          { id: 3, name: "资讯类", description: "", structure_template: "", writing_prompt: "", seo_prompt: "", icon: "📰", sort_order: 3, is_default: false },
          { id: 4, name: "观点类", description: "", structure_template: "", writing_prompt: "", seo_prompt: "", icon: "💡", sort_order: 4, is_default: false },
          { id: 5, name: "科普类", description: "", structure_template: "", writing_prompt: "", seo_prompt: "", icon: "🔬", sort_order: 5, is_default: false }
        ];
      }
      fetchHot();
    });
    function pickHot(item) {
      wizard.topic = item.title;
      wizard.selectedHotTopics = [item];
    }
    function quickStart() {
      if (!wizard.topic) return;
      if (!wizard.selectedModelId) {
        alert("请先选择 AI 写作模型");
        return;
      }
      wizard.nextStep();
    }
    return (_ctx, _cache) => {
      const _component_router_link = resolveComponent("router-link");
      return openBlock(), createElementBlock("div", null, [
        _cache[17] || (_cache[17] = createBaseVNode("h2", { class: "mb-1 text-xl font-bold text-title" }, "开始创作", -1)),
        _cache[18] || (_cache[18] = createBaseVNode("p", { class: "mb-4 text-sm text-hint" }, "选择模型，输入主题，开始 AI 写作", -1)),
        createBaseVNode("div", _hoisted_1$3, [
          createBaseVNode("div", _hoisted_2$3, [
            createBaseVNode("div", _hoisted_3$3, [
              createVNode(unref(Cpu), { class: "h-4 w-4 text-primary-500" }),
              _cache[7] || (_cache[7] = createBaseVNode("span", { class: "text-sm font-medium text-body" }, "AI 写作模型", -1))
            ]),
            hasModels.value ? (openBlock(), createBlock(_sfc_main$5, {
              key: 0,
              modelValue: selectedModelId.value,
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => selectedModelId.value = $event),
              options: modelOptions.value,
              placeholder: "请选择写作模型"
            }, null, 8, ["modelValue", "options"])) : (openBlock(), createElementBlock("div", _hoisted_4$3, [
              _cache[8] || (_cache[8] = createBaseVNode("span", { class: "text-sm text-amber-600" }, "未配置模型", -1)),
              createBaseVNode("button", {
                class: "text-sm text-primary-600 hover:text-primary-500 font-medium",
                onClick: _cache[1] || (_cache[1] = ($event) => unref(router).push("/models"))
              }, "去配置 →")
            ])),
            _cache[9] || (_cache[9] = createBaseVNode("p", { class: "mt-1.5 text-xs text-hint" }, "用于大纲生成和文章写作", -1))
          ]),
          createBaseVNode("div", _hoisted_5$3, [
            createBaseVNode("div", _hoisted_6$3, [
              createVNode(unref(Image), { class: "h-4 w-4 text-purple-500" }),
              _cache[10] || (_cache[10] = createBaseVNode("span", { class: "text-sm font-medium text-body" }, [
                createTextVNode("配图模型 "),
                createBaseVNode("span", { class: "text-xs text-hint font-normal" }, "(可选)")
              ], -1))
            ]),
            imageModels.value.length ? (openBlock(), createBlock(_sfc_main$5, {
              key: 0,
              modelValue: selectedImageModelId.value,
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => selectedImageModelId.value = $event),
              options: imageModelOptions.value,
              placeholder: "不使用配图"
            }, null, 8, ["modelValue", "options"])) : (openBlock(), createElementBlock("span", _hoisted_7$3, "暂无图片模型")),
            _cache[11] || (_cache[11] = createBaseVNode("p", { class: "mt-1.5 text-xs text-hint" }, "AI 配图生成（MiniMax / DALL-E / Stability）", -1))
          ])
        ]),
        skills.value.length ? (openBlock(), createElementBlock("div", _hoisted_8$3, [
          createBaseVNode("div", _hoisted_9$3, [
            createVNode(unref(Puzzle), { class: "h-4 w-4 text-amber-500" }),
            _cache[12] || (_cache[12] = createBaseVNode("span", { class: "text-sm font-medium text-body" }, [
              createTextVNode("写作技能 "),
              createBaseVNode("span", { class: "text-xs text-hint font-normal" }, "(可多选)")
            ], -1))
          ]),
          createBaseVNode("div", _hoisted_10$3, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(skills.value, (s3) => {
              return openBlock(), createElementBlock("button", {
                key: s3.id,
                class: normalizeClass(["inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors", selectedSkillIds.value.includes(s3.id) ? "bg-primary-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700"]),
                onClick: ($event) => selectedSkillIds.value.includes(s3.id) ? selectedSkillIds.value = selectedSkillIds.value.filter((id) => id !== s3.id) : selectedSkillIds.value.push(s3.id)
              }, toDisplayString(s3.icon) + " " + toDisplayString(s3.name), 11, _hoisted_11$2);
            }), 128))
          ])
        ])) : createCommentVNode("", true),
        injections.value.length ? (openBlock(), createElementBlock("div", _hoisted_12$2, [
          createBaseVNode("div", _hoisted_13$2, [
            createVNode(unref(CodeXml), { class: "h-4 w-4 text-green-500" }),
            _cache[13] || (_cache[13] = createBaseVNode("span", { class: "text-sm font-medium text-body" }, [
              createTextVNode("代码片段 "),
              createBaseVNode("span", { class: "text-xs text-hint font-normal" }, "(选择要注入文章的代码)")
            ], -1)),
            createBaseVNode("span", _hoisted_14$2, toDisplayString(selectedInjectionIds.value.length) + "/" + toDisplayString(injections.value.length) + " 个已选", 1)
          ]),
          createBaseVNode("div", _hoisted_15$2, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(injections.value, (inj) => {
              return openBlock(), createElementBlock("button", {
                key: inj.id,
                class: normalizeClass(["inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-colors", selectedInjectionIds.value.includes(inj.id) ? "bg-green-600 text-white" : "bg-gray-100 dark:bg-gray-800 text-hint hover:text-body hover:bg-gray-200 dark:hover:bg-gray-700"]),
                onClick: ($event) => selectedInjectionIds.value.includes(inj.id) ? selectedInjectionIds.value = selectedInjectionIds.value.filter((id) => id !== inj.id) : selectedInjectionIds.value.push(inj.id)
              }, [
                createTextVNode(" 📄 " + toDisplayString(inj.name) + " ", 1),
                inj.marker ? (openBlock(), createElementBlock("span", _hoisted_17$2, toDisplayString(inj.marker), 1)) : createCommentVNode("", true)
              ], 10, _hoisted_16$2);
            }), 128)),
            !injections.value.length ? (openBlock(), createBlock(_component_router_link, {
              key: 0,
              to: "/code-manage",
              class: "text-xs text-primary-600 hover:text-primary-500 mt-1"
            }, {
              default: withCtx(() => [..._cache[14] || (_cache[14] = [
                createTextVNode("+ 去代码管理添加", -1)
              ])]),
              _: 1
            })) : createCommentVNode("", true)
          ])
        ])) : createCommentVNode("", true),
        createBaseVNode("div", _hoisted_18$2, [
          createVNode(_sfc_main$4, {
            platforms: unref(wizard).availablePlatforms,
            "selected-ids": unref(wizard).selectedPlatformIds,
            loading: unref(wizard).loadingPlatforms,
            onToggle: unref(wizard).togglePlatform
          }, null, 8, ["platforms", "selected-ids", "loading", "onToggle"])
        ]),
        createBaseVNode("div", _hoisted_19$2, [
          withDirectives(createBaseVNode("input", {
            "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => unref(wizard).topic = $event),
            type: "text",
            placeholder: "输入文章主题或标题...",
            class: "flex-1 h-10 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-4 text-sm outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/10 transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600",
            onKeyup: withKeys(quickStart, ["enter"])
          }, null, 544), [
            [vModelText, unref(wizard).topic]
          ]),
          createVNode(_sfc_main$5, {
            modelValue: unref(wizard).articleType,
            "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => unref(wizard).articleType = $event),
            options: [{ label: "文章类型", value: "" }, ...articleTypes.value.map((t2) => ({ label: `${t2.icon} ${t2.name}`, value: String(t2.id) }))],
            size: "lg",
            class: "w-36"
          }, null, 8, ["modelValue", "options"]),
          createBaseVNode("button", {
            class: "h-10 inline-flex items-center gap-1.5 rounded-xl bg-primary-600 px-5 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-40 transition-all shrink-0",
            disabled: !unref(wizard).topic || !hasModels.value,
            onClick: quickStart
          }, [
            _cache[15] || (_cache[15] = createTextVNode(" 开始 ", -1)),
            createVNode(unref(ArrowRight), { class: "h-3.5 w-3.5" })
          ], 8, _hoisted_20$2)
        ]),
        createBaseVNode("div", _hoisted_21$2, [
          withDirectives(createBaseVNode("input", {
            "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => unref(wizard).writingIntent = $event),
            type: "text",
            placeholder: "写作意图（可选）：写给谁看？要解决什么问题？期望什么风格？...",
            class: "w-full h-9 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 px-3 text-xs outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-400/10 transition-all placeholder:text-gray-300 dark:placeholder:text-gray-600"
          }, null, 512), [
            [vModelText, unref(wizard).writingIntent]
          ])
        ]),
        createBaseVNode("div", _hoisted_22$2, [
          createBaseVNode("div", _hoisted_23$2, [
            createVNode(unref(Flame), { class: "h-4 w-4 text-amber-500" }),
            _cache[16] || (_cache[16] = createTextVNode(" 实时热搜", -1))
          ]),
          createBaseVNode("div", _hoisted_24$2, [
            hotFilterMode.value === "source" ? (openBlock(), createElementBlock("div", {
              key: 0,
              ref_key: "stepTabRef",
              ref: stepTabRef,
              class: "tab-group"
            }, [
              createBaseVNode("div", {
                class: "tab-pill",
                style: normalizeStyle({ left: stepPillLeft.value + "px", width: stepPillWidth.value + "px" })
              }, null, 4),
              (openBlock(), createElementBlock(Fragment, null, renderList(hotSources, (s3) => {
                return createBaseVNode("button", {
                  key: s3,
                  ref_for: true,
                  ref: (el) => setStepTabRef(s3, el),
                  class: normalizeClass(["tab-item", { active: hotSource.value === s3 }]),
                  onClick: ($event) => {
                    hotSource.value = s3;
                    fetchHot();
                  }
                }, toDisplayString(sourceLabels[s3]), 11, _hoisted_25$2);
              }), 64))
            ], 512)) : (openBlock(), createElementBlock("div", {
              key: 1,
              ref_key: "stepTabRef",
              ref: stepTabRef,
              class: "tab-group"
            }, [
              createBaseVNode("div", {
                class: "tab-pill",
                style: normalizeStyle({ left: stepPillLeft.value + "px", width: stepPillWidth.value + "px" })
              }, null, 4),
              (openBlock(), createElementBlock(Fragment, null, renderList(hotCategories, (c2) => {
                return createBaseVNode("button", {
                  key: c2,
                  ref_for: true,
                  ref: (el) => setStepTabRef(c2, el),
                  class: normalizeClass(["tab-item", { active: hotCategory.value === c2 }]),
                  onClick: ($event) => {
                    hotCategory.value = c2;
                    fetchHot();
                  }
                }, toDisplayString(c2), 11, _hoisted_26$2);
              }), 64))
            ], 512)),
            createBaseVNode("span", _hoisted_27$2, toDisplayString(hotFilterMode.value === "source" ? "平台" : "分类"), 1),
            createBaseVNode("button", {
              class: normalizeClass(["relative inline-flex h-5 w-9 items-center rounded-full transition-colors flex-shrink-0", hotFilterMode.value === "category" ? "bg-primary-500" : "bg-gray-300 dark:bg-gray-600"]),
              onClick: _cache[6] || (_cache[6] = ($event) => {
                hotFilterMode.value = hotFilterMode.value === "source" ? "category" : "source";
                hotSource.value = "all";
                hotCategory.value = "全部";
                fetchHot();
              })
            }, [
              createBaseVNode("span", {
                class: normalizeClass(["inline-block h-3.5 w-3.5 rounded-full bg-white transition-transform shadow-sm", hotFilterMode.value === "category" ? "translate-x-[18px]" : "translate-x-[3px]"])
              }, null, 2)
            ], 2),
            createBaseVNode("button", {
              class: "rounded-md p-1 text-hint hover:text-gray-600 hover:bg-gray-100 transition-colors",
              onClick: fetchHot,
              title: "刷新"
            }, [
              createVNode(unref(RefreshCw), { class: "h-3.5 w-3.5" })
            ])
          ])
        ]),
        loadingHot.value ? (openBlock(), createElementBlock("div", _hoisted_28$2, [
          (openBlock(), createElementBlock(Fragment, null, renderList(6, (i2) => {
            return createBaseVNode("div", {
              key: i2,
              class: "h-10 animate-pulse rounded-lg bg-gray-100"
            });
          }), 64))
        ])) : (openBlock(), createElementBlock("div", _hoisted_29$2, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(hotItems.value, (item) => {
            return openBlock(), createElementBlock("button", {
              key: item.id,
              class: normalizeClass(["flex items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-all card card-hover", unref(wizard).topic === item.title ? "border-primary-400 bg-primary-50 dark:bg-primary-900/30 dark:border-primary-600 dark:text-primary-200 ring-1 ring-primary-200 dark:ring-primary-700 shadow-sm" : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-sm bg-card"]),
              onClick: ($event) => pickHot(item)
            }, [
              createBaseVNode("span", _hoisted_31$1, toDisplayString(item.title), 1),
              createBaseVNode("span", {
                class: normalizeClass(["flex-shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-medium", sourceMap[item.source] || "bg-gray-100 text-gray-600"])
              }, toDisplayString(sourceLabels[item.source] || item.source), 3)
            ], 10, _hoisted_30$1);
          }), 128))
        ]))
      ]);
    };
  }
});
const _hoisted_1$2 = { class: "flex flex-col h-full" };
const _hoisted_2$2 = {
  key: 0,
  class: "flex items-start gap-2 mb-4 px-3 py-2.5 rounded-lg bg-primary-50/50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-800/50 flex-shrink-0"
};
const _hoisted_3$2 = { class: "text-sm text-title font-medium" };
const _hoisted_4$2 = {
  key: 2,
  class: "text-xs text-hint flex-shrink-0"
};
const _hoisted_5$2 = ["disabled"];
const _hoisted_6$2 = {
  key: 1,
  class: "mb-3 flex items-center gap-2 rounded-lg bg-purple-50 dark:bg-purple-900/20 px-3 py-2 text-sm text-purple-700 dark:text-purple-400 flex-shrink-0"
};
const _hoisted_7$2 = {
  key: 2,
  class: "mb-3 rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-600 dark:text-red-400 flex items-center justify-between flex-shrink-0"
};
const _hoisted_8$2 = { class: "flex gap-4 flex-1 min-h-0" };
const _hoisted_9$2 = { class: "flex-1 flex flex-col min-h-0" };
const _hoisted_10$2 = ["innerHTML"];
const _hoisted_11$1 = {
  key: 0,
  class: "fixed inset-0 z-50 flex justify-end"
};
const _hoisted_12$1 = { class: "relative w-full max-w-md bg-card h-full shadow-2xl flex flex-col overflow-hidden" };
const _hoisted_13$1 = { class: "flex items-center justify-between px-5 py-4 border-b border-divider flex-shrink-0" };
const _hoisted_14$1 = { class: "flex items-center gap-2" };
const _hoisted_15$1 = { class: "flex-1 overflow-y-auto p-5 space-y-4" };
const _hoisted_16$1 = ["value"];
const _hoisted_17$1 = {
  key: 1,
  class: "text-xs text-amber-600"
};
const _hoisted_18$1 = { class: "flex items-center gap-2" };
const _hoisted_19$1 = { class: "w-8 text-center text-sm font-medium" };
const _hoisted_20$1 = { class: "mb-1.5 block text-xs font-medium text-hint" };
const _hoisted_21$1 = { class: "space-y-2" };
const _hoisted_22$1 = { class: "text-hint mr-1" };
const _hoisted_23$1 = {
  key: 0,
  class: "text-xs text-hint"
};
const _hoisted_24$1 = {
  key: 0,
  class: "space-y-3"
};
const _hoisted_25$1 = ["src"];
const _hoisted_26$1 = {
  key: 1,
  class: "rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
};
const _hoisted_27$1 = { class: "flex items-center justify-between px-5 py-4 border-t border-divider flex-shrink-0 gap-2" };
const _hoisted_28$1 = { class: "flex gap-2" };
const _hoisted_29$1 = ["disabled"];
const _hoisted_30 = { class: "w-full max-w-md rounded-xl bg-card p-6 shadow-2xl" };
const _hoisted_31 = { class: "flex items-center gap-2 mb-4" };
const _hoisted_32 = { class: "mb-3" };
const _hoisted_33 = ["value"];
const _hoisted_34 = { class: "mb-3" };
const _hoisted_35 = { class: "mb-3" };
const _hoisted_36 = {
  key: 0,
  class: "mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600"
};
const _hoisted_37 = { class: "flex justify-end gap-2" };
const _hoisted_38 = ["disabled"];
const _hoisted_39 = { class: "w-full max-w-md card card-raised p-6 mx-4 max-h-[80vh] flex flex-col" };
const _hoisted_40 = { class: "text-sm text-hint mb-4" };
const _hoisted_41 = { class: "flex-1 overflow-y-auto space-y-2 mb-4 min-h-0" };
const _hoisted_42 = ["checked", "onChange"];
const _hoisted_43 = { class: "text-sm text-body truncate" };
const _hoisted_44 = { class: "flex items-center justify-end gap-2" };
const _hoisted_45 = ["disabled"];
const _sfc_main$2 = /* @__PURE__ */ defineComponent({
  __name: "StepWrite",
  setup(__props) {
    const wizard = useWizardStore();
    const streaming = ref(false);
    const thinking = ref("");
    const error = ref("");
    const abortController = ref(null);
    const styles = ref([]);
    const showImageDialog = ref(false);
    const imagePrompt = ref("");
    const imageSize = ref("1024x1024");
    const imageLoading = ref(false);
    const imageError = ref("");
    const imageModels = ref([]);
    const coverGenerating = ref(false);
    const styleOptions = computed(() => [
      { label: "默认风格", value: "" },
      ...styles.value.map((s3) => ({ label: s3.name, value: String(s3.id) }))
    ]);
    async function generateCover() {
      coverGenerating.value = true;
      try {
        const res = await axios.post("/api/images/generate", {
          image_model_id: wizard.selectedImageModelId,
          prompt: `为文章"${wizard.topic}"生成一张文章封面图，风格现代简洁有视觉冲击力，适合作为文章封面`,
          size: "1792x1024",
          n: 1
        });
        const urls = res.data.data?.urls || [];
        if (urls.length) {
          wizard.coverImage = urls[0];
        }
      } catch (e2) {
        imageError.value = e2?.response?.data?.message || "封面生成失败";
      }
      coverGenerating.value = false;
    }
    const showImageDrawer = ref(false);
    const imageDrawerCount = ref(3);
    const imageDrawerPrompts = ref([]);
    const imageDrawerLoading = ref(false);
    const imageDrawerResults = ref([]);
    function extractImagePrompts() {
      const text = wizard.content;
      if (!text) return [];
      const prompts = [];
      const headings = text.match(/^#{2,3}\s+(.+)$/gm);
      if (headings) {
        for (const h2 of headings) {
          const title = h2.replace(/^#{2,3}\s+/, "").trim();
          if (title && title.length > 3 && title.length < 50) {
            prompts.push(`为文章段落"${title}"生成配图，高质量，现代插画风格`);
          }
        }
      }
      const descKeywords = ["画面", "图片", "图示", "如图", "展示", "描绘", "呈现", "示例"];
      const sentences = text.split(/[。！？\n]/);
      for (const s3 of sentences) {
        if (prompts.length >= 6) break;
        const trimmed = s3.trim();
        if (trimmed.length > 15 && trimmed.length < 80) {
          if (descKeywords.some((kw) => trimmed.includes(kw))) {
            prompts.push(`根据描述生成配图：${trimmed}`);
          }
        }
      }
      if (prompts.length < 2) {
        prompts.push(`为文章"${wizard.topic}"生成高质量配图，现代简约风格`);
        prompts.push(`为文章"${wizard.topic}"生成概念插图，科技感设计`);
      }
      return prompts.slice(0, 6);
    }
    function openImageDrawer() {
      if (!imageModels.value.length) {
        imageError.value = "请先在模型管理中配置图片模型";
        return;
      }
      imageDrawerPrompts.value = extractImagePrompts();
      imageDrawerCount.value = Math.min(3, imageDrawerPrompts.value.length);
      imageDrawerResults.value = [];
      imageError.value = "";
      showImageDrawer.value = true;
    }
    async function generateDrawerImages() {
      imageDrawerLoading.value = true;
      imageDrawerResults.value = [];
      imageError.value = "";
      const selectedPrompts = imageDrawerPrompts.value.slice(0, imageDrawerCount.value);
      try {
        for (const prompt of selectedPrompts) {
          const res = await axios.post("/api/images/generate", {
            image_model_id: wizard.selectedImageModelId,
            prompt,
            size: imageSize.value,
            n: 1
          });
          const urls = res.data.data?.urls || [];
          if (urls.length) imageDrawerResults.value.push(urls[0]);
        }
      } catch (e2) {
        imageError.value = e2?.response?.data?.message || "图片生成失败";
      }
      imageDrawerLoading.value = false;
    }
    function insertDrawerImages() {
      if (!imageDrawerResults.value.length) return;
      for (const url of imageDrawerResults.value) {
        wizard.content += `

![AI 配图](${url})

`;
      }
      showImageDrawer.value = false;
    }
    const editorEl = ref(null);
    const previewEl = ref(null);
    let scrollSyncLock = false;
    function syncScroll(source) {
      if (scrollSyncLock) return;
      scrollSyncLock = true;
      const editor = editorEl.value;
      const preview = previewEl.value;
      if (!editor || !preview) {
        scrollSyncLock = false;
        return;
      }
      if (source === "editor") {
        const pct = editor.scrollTop / (editor.scrollHeight - editor.clientHeight);
        preview.scrollTop = pct * (preview.scrollHeight - preview.clientHeight);
      } else {
        const pct = preview.scrollTop / (preview.scrollHeight - preview.clientHeight);
        editor.scrollTop = pct * (editor.scrollHeight - editor.clientHeight);
      }
      requestAnimationFrame(() => {
        scrollSyncLock = false;
      });
    }
    const renderedHtml = computed(() => {
      try {
        return g$1(wizard.content || " ");
      } catch {
        return wizard.content;
      }
    });
    const wordCount = computed(() => wizard.content.replace(/\s/g, "").length);
    const paraCount = computed(() => wizard.content.split("\n\n").filter((p2) => p2.trim()).length);
    onMounted(async () => {
      try {
        const [styleRes, imgRes] = await Promise.all([
          axios.get("/api/styles"),
          axios.get("/api/image-models")
        ]);
        styles.value = styleRes.data.data || [];
        imageModels.value = imgRes.data.data || [];
      } catch {
        styles.value = [{ id: 1, name: "通用风格" }];
      }
    });
    watch(() => wizard.content, () => {
      if (!streaming.value) return;
      nextTick(() => {
        if (editorEl.value) editorEl.value.scrollTop = editorEl.value.scrollHeight;
        if (previewEl.value) previewEl.value.scrollTop = previewEl.value.scrollHeight;
      });
    });
    async function startGenerate() {
      if (wizard.selectedModelId == null) {
        error.value = "请先在选题步骤选择 AI 模型。";
        return;
      }
      error.value = "";
      thinking.value = "AI 正在思考...";
      streaming.value = true;
      wizard.content = "";
      const controller = new AbortController();
      abortController.value = controller;
      try {
        const res = await fetch("/api/write/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            model_id: wizard.selectedModelId,
            topic: wizard.topic,
            outline: wizard.outline,
            article_type_id: wizard.articleType ? Number(wizard.articleType) : void 0,
            style_id: wizard.selectedStyle ? Number(wizard.selectedStyle) : void 0,
            skill_ids: wizard.selectedSkillIds?.length ? wizard.selectedSkillIds : void 0,
            injection_ids: wizard.selectedInjectionIds?.length ? wizard.selectedInjectionIds : void 0,
            writing_intent: wizard.writingIntent || void 0,
            save_as_article: false
          }),
          signal: controller.signal
        });
        if (!res.ok) {
          const errText = await res.text();
          try {
            error.value = JSON.parse(errText).message || "请求失败";
          } catch {
            error.value = "服务器错误";
          }
          streaming.value = false;
          return;
        }
        const reader = res.body?.getReader();
        if (!reader) {
          streaming.value = false;
          return;
        }
        const decoder = new TextDecoder();
        let buffer = "";
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() || "";
          for (const line of lines) {
            if (line.startsWith("data: ")) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.type === "chunk" && data.content) {
                  wizard.content += data.content;
                  thinking.value = "AI 正在生成...";
                }
                if (data.type === "done") onStreamDone();
                if (data.type === "error") {
                  error.value = data.error || "生成失败";
                  streaming.value = false;
                }
              } catch {
              }
            }
          }
        }
      } catch (err) {
        if (err.name !== "AbortError") error.value = err.message || "网络错误";
      }
      if (streaming.value) onStreamDone();
    }
    function stopGenerate() {
      abortController.value?.abort();
      streaming.value = false;
      thinking.value = "";
    }
    const showImageSuggestion = ref(false);
    const selectedSections = ref(/* @__PURE__ */ new Set());
    const generatingSections = ref(false);
    const articleSections = computed(() => {
      const lines = wizard.content.split("\n");
      const sections = [];
      lines.forEach((line, i2) => {
        const m = line.match(/^##\s+(.+)/);
        if (m) sections.push({ index: sections.length, line: i2, title: m[1].trim() });
      });
      return sections;
    });
    function onStreamDone() {
      streaming.value = false;
      thinking.value = "";
      if (articleSections.value.length > 0 && wizard.selectedImageModelId) {
        selectedSections.value = new Set(articleSections.value.map((s3) => s3.index));
        showImageSuggestion.value = true;
      }
    }
    async function generateSectionImages() {
      if (!wizard.selectedImageModelId) return;
      generatingSections.value = true;
      const sections = articleSections.value.filter((s3) => selectedSections.value.has(s3.index));
      const lines = wizard.content.split("\n");
      const inserts = [];
      for (const section of sections) {
        try {
          const prompt = `为文章章节"${section.title}"生成一张配图，风格现代简约，适合作为该章节的插图`;
          const res = await axios.post("/api/images/generate", {
            image_model_id: wizard.selectedImageModelId,
            prompt,
            size: "1024x1024",
            n: 1
          });
          const urls = res.data.data?.urls || [];
          if (urls.length) {
            inserts.push({
              line: section.line + 1,
              markdown: `![${section.title}](${urls[0]})
`
            });
          }
        } catch {
        }
      }
      inserts.sort((a2, b2) => b2.line - a2.line);
      for (const ins of inserts) {
        lines.splice(ins.line, 0, ins.markdown);
      }
      wizard.content = lines.join("\n");
      generatingSections.value = false;
      showImageSuggestion.value = false;
    }
    async function generateAndInsertImage() {
      if (!imagePrompt.value.trim()) return;
      imageError.value = "";
      imageLoading.value = true;
      try {
        const res = await axios.post("/api/images/generate", {
          image_model_id: wizard.selectedImageModelId,
          prompt: imagePrompt.value,
          size: imageSize.value,
          n: 1
        });
        const urls = res.data.data?.urls || [];
        if (urls.length) {
          const mdImage = `

![${imagePrompt.value}](${urls[0]})

`;
          wizard.content += mdImage;
          showImageDialog.value = false;
          imagePrompt.value = "";
        } else {
          imageError.value = "未能生成图片，请重试";
        }
      } catch (e2) {
        imageError.value = e2?.response?.data?.message || e2.message || "图片生成失败";
      }
      imageLoading.value = false;
    }
    async function saveAndContinue() {
      await wizard.saveDraft();
      wizard.seoTitle = wizard.topic;
      wizard.readTime = Math.max(1, Math.ceil(wordCount.value / 500));
      if (!wizard.draftId) return;
      wizard.nextStep();
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$2, [
        unref(wizard).topic ? (openBlock(), createElementBlock("div", _hoisted_2$2, [
          _cache[19] || (_cache[19] = createBaseVNode("span", { class: "text-xs font-medium text-primary-600 dark:text-primary-400 whitespace-nowrap mt-0.5" }, "写作主题", -1)),
          createBaseVNode("span", _hoisted_3$2, toDisplayString(unref(wizard).topic), 1)
        ])) : createCommentVNode("", true),
        (openBlock(), createBlock(Teleport, { to: "#step-actions" }, [
          createVNode(_sfc_main$5, {
            modelValue: unref(wizard).selectedStyle,
            "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => unref(wizard).selectedStyle = $event),
            options: styleOptions.value,
            class: "w-32"
          }, null, 8, ["modelValue", "options"]),
          !streaming.value ? (openBlock(), createElementBlock("button", {
            key: 0,
            class: "inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 h-8 text-xs font-medium text-white hover:bg-primary-500 active:scale-[0.98] transition-all flex-shrink-0",
            onClick: startGenerate
          }, [
            createVNode(unref(Sparkles), { class: "h-3.5 w-3.5" }),
            _cache[20] || (_cache[20] = createTextVNode(" AI 生成全文 ", -1))
          ])) : (openBlock(), createElementBlock("button", {
            key: 1,
            class: "inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-4 h-8 text-xs font-medium text-white hover:bg-red-400 active:scale-[0.98] transition-all flex-shrink-0",
            onClick: stopGenerate
          }, [
            createVNode(unref(Square), { class: "h-3.5 w-3.5" }),
            _cache[21] || (_cache[21] = createTextVNode(" 停止生成 ", -1))
          ])),
          unref(wizard).content ? (openBlock(), createElementBlock("span", _hoisted_4$2, toDisplayString(wordCount.value) + " 字 · " + toDisplayString(paraCount.value) + " 段 · " + toDisplayString(Math.max(1, Math.round(wordCount.value / 300))) + "min ", 1)) : createCommentVNode("", true),
          unref(wizard).content && !streaming.value ? (openBlock(), createElementBlock("button", {
            key: 3,
            class: "inline-flex items-center gap-1.5 rounded-lg border-2 border-dashed border-purple-300 px-4 h-8 text-xs font-medium text-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 hover:border-purple-400 active:scale-[0.98] transition-all flex-shrink-0",
            onClick: openImageDrawer
          }, [
            createVNode(unref(Image), { class: "h-3.5 w-3.5" }),
            _cache[22] || (_cache[22] = createTextVNode(" AI 配图 ", -1))
          ])) : createCommentVNode("", true),
          unref(wizard).content && !streaming.value ? (openBlock(), createElementBlock("button", {
            key: 4,
            class: "inline-flex items-center gap-1.5 rounded-lg border-2 border-dashed border-green-300 px-4 h-8 text-xs font-medium text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 hover:border-green-400 active:scale-[0.98] transition-all flex-shrink-0",
            disabled: coverGenerating.value,
            onClick: generateCover
          }, [
            coverGenerating.value ? (openBlock(), createBlock(unref(LoaderCircle), {
              key: 0,
              class: "h-3.5 w-3.5 animate-spin"
            })) : (openBlock(), createBlock(unref(Image), {
              key: 1,
              class: "h-3.5 w-3.5"
            })),
            createTextVNode(" " + toDisplayString(coverGenerating.value ? "生成中..." : unref(wizard).coverImage ? "重新生成封面" : "生成封面"), 1)
          ], 8, _hoisted_5$2)) : createCommentVNode("", true),
          unref(wizard).content && !streaming.value ? (openBlock(), createElementBlock("button", {
            key: 5,
            class: "inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 h-8 text-xs font-medium text-white hover:bg-primary-500 active:scale-[0.98] transition-all flex-shrink-0",
            onClick: saveAndContinue
          }, [
            _cache[23] || (_cache[23] = createTextVNode(" 保存并继续 ", -1)),
            createVNode(unref(ArrowRight), { class: "h-3.5 w-3.5" })
          ])) : createCommentVNode("", true)
        ])),
        thinking.value ? (openBlock(), createElementBlock("div", _hoisted_6$2, [
          createVNode(unref(Brain), { class: "h-4 w-4 animate-pulse" }),
          createTextVNode(" " + toDisplayString(thinking.value), 1)
        ])) : createCommentVNode("", true),
        error.value ? (openBlock(), createElementBlock("div", _hoisted_7$2, [
          createBaseVNode("span", null, toDisplayString(error.value), 1),
          createBaseVNode("button", {
            class: "text-red-400 hover:text-red-600",
            onClick: _cache[1] || (_cache[1] = ($event) => error.value = "")
          }, "✕")
        ])) : createCommentVNode("", true),
        createBaseVNode("div", _hoisted_8$2, [
          createBaseVNode("div", _hoisted_9$2, [
            withDirectives(createBaseVNode("textarea", {
              ref_key: "editorEl",
              ref: editorEl,
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => unref(wizard).content = $event),
              class: normalizeClass(["flex-1 w-full rounded-lg border border-divider p-4 font-mono text-sm leading-relaxed resize-none focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none", { "typewriter-cursor": streaming.value }]),
              placeholder: "选择模型后点击「AI 生成全文」，或直接手动写作...",
              onScroll: _cache[3] || (_cache[3] = ($event) => syncScroll("editor"))
            }, null, 34), [
              [vModelText, unref(wizard).content]
            ])
          ]),
          createBaseVNode("div", {
            ref_key: "previewEl",
            ref: previewEl,
            class: "flex-1 overflow-auto rounded-lg border border-divider bg-card p-5",
            onScroll: _cache[4] || (_cache[4] = ($event) => syncScroll("preview"))
          }, [
            createBaseVNode("div", {
              class: "prose-preview",
              innerHTML: renderedHtml.value
            }, null, 8, _hoisted_10$2)
          ], 544)
        ]),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          createVNode(Transition, { name: "drawer-slide" }, {
            default: withCtx(() => [
              showImageDrawer.value ? (openBlock(), createElementBlock("div", _hoisted_11$1, [
                createBaseVNode("div", {
                  class: "absolute inset-0 bg-black/40 backdrop-blur-sm",
                  onClick: _cache[5] || (_cache[5] = ($event) => showImageDrawer.value = false)
                }),
                createBaseVNode("div", _hoisted_12$1, [
                  createBaseVNode("div", _hoisted_13$1, [
                    createBaseVNode("div", _hoisted_14$1, [
                      createVNode(unref(Image), { class: "h-5 w-5 text-purple-600" }),
                      _cache[24] || (_cache[24] = createBaseVNode("h3", { class: "text-base font-semibold text-title" }, "AI 生成配图", -1))
                    ]),
                    createBaseVNode("button", {
                      class: "rounded-lg p-1.5 text-hint hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors",
                      onClick: _cache[6] || (_cache[6] = ($event) => showImageDrawer.value = false)
                    }, "×")
                  ]),
                  createBaseVNode("div", _hoisted_15$1, [
                    createBaseVNode("div", null, [
                      _cache[25] || (_cache[25] = createBaseVNode("label", { class: "mb-1 block text-xs font-medium text-hint" }, "图片模型", -1)),
                      imageModels.value.length ? withDirectives((openBlock(), createElementBlock("select", {
                        key: 0,
                        "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => unref(wizard).selectedImageModelId = $event),
                        class: "w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-card px-3 py-2 text-sm focus:border-purple-500 outline-none"
                      }, [
                        (openBlock(true), createElementBlock(Fragment, null, renderList(imageModels.value, (m) => {
                          return openBlock(), createElementBlock("option", {
                            key: m.id,
                            value: m.id
                          }, toDisplayString(m.provider) + " — " + toDisplayString(m.model_name || m.name), 9, _hoisted_16$1);
                        }), 128))
                      ], 512)), [
                        [vModelSelect, unref(wizard).selectedImageModelId]
                      ]) : (openBlock(), createElementBlock("div", _hoisted_17$1, "暂无图片模型"))
                    ]),
                    createBaseVNode("div", null, [
                      _cache[27] || (_cache[27] = createBaseVNode("label", { class: "mb-1 block text-xs font-medium text-hint" }, "尺寸", -1)),
                      withDirectives(createBaseVNode("select", {
                        "onUpdate:modelValue": _cache[8] || (_cache[8] = ($event) => imageSize.value = $event),
                        class: "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 outline-none"
                      }, [..._cache[26] || (_cache[26] = [
                        createBaseVNode("option", { value: "1024x1024" }, "1024×1024 (正方形)", -1),
                        createBaseVNode("option", { value: "1792x1024" }, "1792×1024 (横版)", -1),
                        createBaseVNode("option", { value: "1024x1792" }, "1024×1792 (竖版)", -1)
                      ])], 512), [
                        [vModelSelect, imageSize.value]
                      ])
                    ]),
                    createBaseVNode("div", null, [
                      _cache[28] || (_cache[28] = createBaseVNode("label", { class: "mb-1 block text-xs font-medium text-hint" }, "生成数量", -1)),
                      createBaseVNode("div", _hoisted_18$1, [
                        createBaseVNode("button", {
                          class: "w-8 h-8 rounded-lg border border-gray-300 text-sm hover:bg-gray-50",
                          onClick: _cache[9] || (_cache[9] = ($event) => imageDrawerCount.value = Math.max(1, imageDrawerCount.value - 1))
                        }, "-"),
                        createBaseVNode("span", _hoisted_19$1, toDisplayString(imageDrawerCount.value), 1),
                        createBaseVNode("button", {
                          class: "w-8 h-8 rounded-lg border border-gray-300 text-sm hover:bg-gray-50",
                          onClick: _cache[10] || (_cache[10] = ($event) => imageDrawerCount.value = Math.min(imageDrawerPrompts.value.length, imageDrawerCount.value + 1))
                        }, "+")
                      ])
                    ]),
                    createBaseVNode("div", null, [
                      createBaseVNode("label", _hoisted_20$1, "匹配到的配图提示词（将生成前 " + toDisplayString(imageDrawerCount.value) + " 张）", 1),
                      createBaseVNode("div", _hoisted_21$1, [
                        (openBlock(true), createElementBlock(Fragment, null, renderList(imageDrawerPrompts.value.slice(0, imageDrawerCount.value), (p2, i2) => {
                          return openBlock(), createElementBlock("div", {
                            key: i2,
                            class: "rounded-lg border border-divider bg-canvas/50 px-3 py-2 text-xs text-body"
                          }, [
                            createBaseVNode("span", _hoisted_22$1, toDisplayString(i2 + 1) + ".", 1),
                            createTextVNode(toDisplayString(p2), 1)
                          ]);
                        }), 128)),
                        !imageDrawerPrompts.value.length ? (openBlock(), createElementBlock("div", _hoisted_23$1, "暂无匹配的提示词")) : createCommentVNode("", true)
                      ])
                    ]),
                    imageDrawerResults.value.length ? (openBlock(), createElementBlock("div", _hoisted_24$1, [
                      _cache[29] || (_cache[29] = createBaseVNode("label", { class: "block text-xs font-medium text-hint" }, "生成结果", -1)),
                      (openBlock(true), createElementBlock(Fragment, null, renderList(imageDrawerResults.value, (url, i2) => {
                        return openBlock(), createElementBlock("div", {
                          key: i2,
                          class: "rounded-lg border border-divider overflow-hidden"
                        }, [
                          createBaseVNode("img", {
                            src: url,
                            class: "w-full object-cover",
                            style: { "max-height": "200px" }
                          }, null, 8, _hoisted_25$1)
                        ]);
                      }), 128))
                    ])) : createCommentVNode("", true),
                    imageError.value ? (openBlock(), createElementBlock("div", _hoisted_26$1, toDisplayString(imageError.value), 1)) : createCommentVNode("", true)
                  ]),
                  createBaseVNode("div", _hoisted_27$1, [
                    createBaseVNode("button", {
                      class: "rounded-lg border border-gray-300 px-4 h-9 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
                      onClick: _cache[11] || (_cache[11] = ($event) => showImageDrawer.value = false)
                    }, "取消"),
                    createBaseVNode("div", _hoisted_28$1, [
                      !imageDrawerResults.value.length ? (openBlock(), createElementBlock("button", {
                        key: 0,
                        class: "inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 h-9 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50 transition-all",
                        disabled: !imageModels.value.length || !imageDrawerPrompts.value.length || imageDrawerLoading.value,
                        onClick: generateDrawerImages
                      }, [
                        imageDrawerLoading.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                          key: 0,
                          class: "h-4 w-4 animate-spin"
                        })) : (openBlock(), createBlock(unref(Image), {
                          key: 1,
                          class: "h-4 w-4"
                        })),
                        createTextVNode(" " + toDisplayString(imageDrawerLoading.value ? "生成中..." : "开始生成"), 1)
                      ], 8, _hoisted_29$1)) : (openBlock(), createElementBlock("button", {
                        key: 1,
                        class: "inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 h-9 text-sm font-medium text-white hover:bg-primary-500 transition-all",
                        onClick: insertDrawerImages
                      }, " 插入文章 "))
                    ])
                  ])
                ])
              ])) : createCommentVNode("", true)
            ]),
            _: 1
          })
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showImageDialog.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm",
            onClick: _cache[16] || (_cache[16] = withModifiers(($event) => showImageDialog.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_30, [
              createBaseVNode("div", _hoisted_31, [
                createVNode(unref(Image), { class: "h-5 w-5 text-purple-600" }),
                _cache[30] || (_cache[30] = createBaseVNode("h3", { class: "text-lg font-semibold text-title" }, "AI 生成配图", -1))
              ]),
              createBaseVNode("div", _hoisted_32, [
                _cache[31] || (_cache[31] = createBaseVNode("label", { class: "mb-1 block text-xs font-medium text-hint" }, "图片模型", -1)),
                imageModels.value.length ? withDirectives((openBlock(), createElementBlock("select", {
                  key: 0,
                  "onUpdate:modelValue": _cache[12] || (_cache[12] = ($event) => unref(wizard).selectedImageModelId = $event),
                  class: "w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-card px-3 py-1.5 text-sm focus:border-purple-500 outline-none"
                }, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(imageModels.value, (m) => {
                    return openBlock(), createElementBlock("option", {
                      key: m.id,
                      value: m.id
                    }, toDisplayString(m.provider) + " — " + toDisplayString(m.model_name || m.name), 9, _hoisted_33);
                  }), 128))
                ], 512)), [
                  [vModelSelect, unref(wizard).selectedImageModelId]
                ]) : createCommentVNode("", true)
              ]),
              createBaseVNode("div", _hoisted_34, [
                _cache[32] || (_cache[32] = createBaseVNode("label", { class: "mb-1 block text-xs font-medium text-hint" }, "图片描述", -1)),
                withDirectives(createBaseVNode("textarea", {
                  "onUpdate:modelValue": _cache[13] || (_cache[13] = ($event) => imagePrompt.value = $event),
                  class: "w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-purple-500 outline-none resize-none",
                  rows: "3",
                  placeholder: "描述你想要的图片"
                }, null, 512), [
                  [vModelText, imagePrompt.value]
                ])
              ]),
              createBaseVNode("div", _hoisted_35, [
                _cache[34] || (_cache[34] = createBaseVNode("label", { class: "mb-1 block text-xs font-medium text-hint" }, "尺寸", -1)),
                withDirectives(createBaseVNode("select", {
                  "onUpdate:modelValue": _cache[14] || (_cache[14] = ($event) => imageSize.value = $event),
                  class: "w-full rounded-lg border border-gray-300 px-3 py-1.5 text-sm focus:border-purple-500 outline-none"
                }, [..._cache[33] || (_cache[33] = [
                  createBaseVNode("option", { value: "1024x1024" }, "1024×1024", -1),
                  createBaseVNode("option", { value: "1792x1024" }, "1792×1024", -1),
                  createBaseVNode("option", { value: "1024x1792" }, "1024×1792", -1)
                ])], 512), [
                  [vModelSelect, imageSize.value]
                ])
              ]),
              imageError.value ? (openBlock(), createElementBlock("div", _hoisted_36, toDisplayString(imageError.value), 1)) : createCommentVNode("", true),
              createBaseVNode("div", _hoisted_37, [
                createBaseVNode("button", {
                  class: "rounded-lg border border-gray-300 px-4 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800",
                  onClick: _cache[15] || (_cache[15] = ($event) => showImageDialog.value = false)
                }, "取消"),
                createBaseVNode("button", {
                  class: "inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50 active:scale-[0.98] transition-all",
                  disabled: !imagePrompt.value.trim() || !imageModels.value.length || imageLoading.value,
                  onClick: generateAndInsertImage
                }, [
                  imageLoading.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                    key: 0,
                    class: "h-4 w-4 animate-spin"
                  })) : (openBlock(), createBlock(unref(Image), {
                    key: 1,
                    class: "h-4 w-4"
                  })),
                  createTextVNode(" " + toDisplayString(imageLoading.value ? "生成中..." : "生成并插入"), 1)
                ], 8, _hoisted_38)
              ])
            ])
          ])) : createCommentVNode("", true)
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showImageSuggestion.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/30",
            onClick: _cache[18] || (_cache[18] = withModifiers(($event) => showImageSuggestion.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_39, [
              _cache[35] || (_cache[35] = createBaseVNode("h3", { class: "text-lg font-semibold text-title mb-1" }, "生成文章配图", -1)),
              createBaseVNode("p", _hoisted_40, "检测到 " + toDisplayString(articleSections.value.length) + " 个章节，选择需要配图的章节：", 1),
              createBaseVNode("div", _hoisted_41, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(articleSections.value, (s3) => {
                  return openBlock(), createElementBlock("label", {
                    key: s3.index,
                    class: "flex items-center gap-3 rounded-lg border border-gray-200 dark:border-gray-700 px-3 py-2.5 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800/30 transition-colors"
                  }, [
                    createBaseVNode("input", {
                      type: "checkbox",
                      checked: selectedSections.value.has(s3.index),
                      class: "h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500",
                      onChange: ($event) => {
                        selectedSections.value.has(s3.index) ? selectedSections.value.delete(s3.index) : selectedSections.value.add(s3.index);
                        selectedSections.value = new Set(selectedSections.value);
                      }
                    }, null, 40, _hoisted_42),
                    createBaseVNode("span", _hoisted_43, toDisplayString(s3.title), 1)
                  ]);
                }), 128))
              ]),
              createBaseVNode("div", _hoisted_44, [
                createBaseVNode("button", {
                  class: "btn btn-secondary text-sm",
                  onClick: _cache[17] || (_cache[17] = ($event) => showImageSuggestion.value = false)
                }, "跳过"),
                createBaseVNode("button", {
                  class: "inline-flex items-center gap-1.5 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50 transition-all",
                  disabled: !selectedSections.value.size || generatingSections.value,
                  onClick: generateSectionImages
                }, [
                  generatingSections.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                    key: 0,
                    class: "h-4 w-4 animate-spin"
                  })) : (openBlock(), createBlock(unref(Image), {
                    key: 1,
                    class: "h-4 w-4"
                  })),
                  createTextVNode(" " + toDisplayString(generatingSections.value ? `正在生成 (${selectedSections.value.size} 张)...` : `生成 ${selectedSections.value.size} 张配图`), 1)
                ], 8, _hoisted_45)
              ])
            ])
          ])) : createCommentVNode("", true)
        ]))
      ]);
    };
  }
});
const StepWrite = /* @__PURE__ */ _export_sfc(_sfc_main$2, [["__scopeId", "data-v-6ffe50c3"]]);
const _hoisted_1$1 = { class: "flex flex-col h-full" };
const _hoisted_2$1 = { class: "flex items-center gap-2 mb-4 flex-shrink-0" };
const _hoisted_3$1 = { class: "mb-4 grid grid-cols-2 gap-3 flex-shrink-0" };
const _hoisted_4$1 = { class: "rounded-lg border border-divider bg-canvas/50 p-3" };
const _hoisted_5$1 = { class: "flex items-center gap-1.5 mb-2" };
const _hoisted_6$1 = {
  key: 1,
  class: "text-xs text-hint"
};
const _hoisted_7$1 = { class: "rounded-lg border border-divider bg-canvas/50 p-3" };
const _hoisted_8$1 = { class: "flex items-center gap-1.5 mb-2" };
const _hoisted_9$1 = {
  key: 1,
  class: "text-xs text-hint"
};
const _hoisted_10$1 = { class: "mb-4 flex-shrink-0" };
const _hoisted_11 = { class: "flex items-center justify-between mb-2" };
const _hoisted_12 = { class: "text-xs font-medium text-body" };
const _hoisted_13 = {
  key: 0,
  class: "text-hint font-normal"
};
const _hoisted_14 = ["disabled"];
const _hoisted_15 = {
  key: 0,
  class: "rounded-lg border border-divider overflow-hidden bg-gray-100 dark:bg-gray-800"
};
const _hoisted_16 = ["src"];
const _hoisted_17 = {
  key: 1,
  class: "rounded-lg border-2 border-dashed border-amber-300 bg-amber-50 dark:bg-amber-900/10 px-4 py-3 text-center"
};
const _hoisted_18 = { class: "grid grid-cols-4 gap-3 mb-4 flex-shrink-0" };
const _hoisted_19 = { class: "rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center" };
const _hoisted_20 = { class: "text-sm font-medium text-title" };
const _hoisted_21 = { class: "rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center" };
const _hoisted_22 = { class: "text-sm font-medium text-title" };
const _hoisted_23 = { class: "rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center" };
const _hoisted_24 = { class: "text-sm font-medium text-title" };
const _hoisted_25 = { class: "rounded-lg bg-gray-50 dark:bg-gray-800 p-3 text-center" };
const _hoisted_26 = { class: "text-sm font-medium text-title truncate" };
const _hoisted_27 = { class: "rounded-lg border border-divider bg-white dark:bg-gray-800 p-6 flex-1 min-h-0 overflow-y-auto hide-scrollbar" };
const _hoisted_28 = ["innerHTML"];
const _hoisted_29 = { class: "flex items-center gap-2" };
const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "StepFinish",
  setup(__props) {
    const wizard = useWizardStore();
    const router = useRouter();
    const coverGenerating = ref(false);
    const models = ref([]);
    const imageModels = ref([]);
    const selectedModelId = ref(wizard.selectedModelId);
    const selectedImageModelId = ref(wizard.selectedImageModelId);
    const providerNames = { anthropic: "Claude", openai: "GPT", custom: "自定义" };
    const modelOptions = computed(() => models.value.map((m) => ({ label: `${providerNames[m.provider] || m.provider} — ${m.name}`, value: m.id })));
    const imageModelOptions = computed(() => [
      { label: "不使用配图", value: null },
      ...imageModels.value.map((m) => ({ label: `${m.provider} — ${m.model_name || m.name}`, value: m.id }))
    ]);
    onMounted(async () => {
      try {
        const { default: axios2 } = await __vitePreload(async () => {
          const { default: axios3 } = await import("./index-MTz3_qG3.js");
          return { default: axios3 };
        }, true ? [] : void 0, import.meta.url);
        const [modelRes, imgRes] = await Promise.all([
          axios2.get("/api/models"),
          axios2.get("/api/image-models")
        ]);
        models.value = modelRes.data.data || [];
        imageModels.value = imgRes.data.data || [];
      } catch {
      }
    });
    watch(selectedModelId, (val) => {
      wizard.selectedModelId = val;
    });
    watch(selectedImageModelId, (val) => {
      wizard.selectedImageModelId = val;
    });
    async function regenerateCover() {
      coverGenerating.value = true;
      try {
        const { default: axios2 } = await __vitePreload(async () => {
          const { default: axios3 } = await import("./index-MTz3_qG3.js");
          return { default: axios3 };
        }, true ? [] : void 0, import.meta.url);
        const res = await axios2.post("/api/images/generate", {
          image_model_id: wizard.selectedImageModelId,
          prompt: `为文章"${wizard.topic}"生成一张文章封面图，风格现代简洁有视觉冲击力`,
          size: "1792x1024",
          n: 1
        });
        const urls = res.data.data?.urls || [];
        if (urls.length) wizard.coverImage = urls[0];
      } catch {
      }
      coverGenerating.value = false;
    }
    const renderedHtml = computed(() => {
      try {
        return g$1(wizard.content || " ");
      } catch {
        return wizard.content;
      }
    });
    function goEdit() {
      wizard.goToStep(2);
    }
    async function saveAndPublish() {
      if (!wizard.draftId) {
        await wizard.saveDraft();
      }
      if (wizard.draftId) {
        router.push(`/articles/${wizard.draftId}`);
      } else {
        router.push("/articles");
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1$1, [
        createBaseVNode("div", _hoisted_2$1, [
          createVNode(unref(CircleCheckBig), { class: "h-5 w-5 text-green-500" }),
          _cache[2] || (_cache[2] = createBaseVNode("span", { class: "text-base font-bold text-title" }, "写作完成", -1))
        ]),
        createBaseVNode("div", _hoisted_3$1, [
          createBaseVNode("div", _hoisted_4$1, [
            createBaseVNode("div", _hoisted_5$1, [
              createVNode(unref(Cpu), { class: "h-3.5 w-3.5 text-primary-500" }),
              _cache[3] || (_cache[3] = createBaseVNode("span", { class: "text-xs font-medium text-body" }, "写作模型", -1))
            ]),
            models.value.length ? (openBlock(), createBlock(_sfc_main$5, {
              key: 0,
              modelValue: selectedModelId.value,
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => selectedModelId.value = $event),
              options: modelOptions.value,
              placeholder: "请选择写作模型"
            }, null, 8, ["modelValue", "options"])) : (openBlock(), createElementBlock("span", _hoisted_6$1, "暂无模型"))
          ]),
          createBaseVNode("div", _hoisted_7$1, [
            createBaseVNode("div", _hoisted_8$1, [
              createVNode(unref(Image), { class: "h-3.5 w-3.5 text-purple-500" }),
              _cache[4] || (_cache[4] = createBaseVNode("span", { class: "text-xs font-medium text-body" }, "配图模型", -1))
            ]),
            imageModels.value.length ? (openBlock(), createBlock(_sfc_main$5, {
              key: 0,
              modelValue: selectedImageModelId.value,
              "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => selectedImageModelId.value = $event),
              options: imageModelOptions.value,
              placeholder: "不使用配图"
            }, null, 8, ["modelValue", "options"])) : (openBlock(), createElementBlock("span", _hoisted_9$1, "暂无图片模型"))
          ])
        ]),
        createBaseVNode("div", _hoisted_10$1, [
          createBaseVNode("div", _hoisted_11, [
            createBaseVNode("span", _hoisted_12, [
              _cache[5] || (_cache[5] = createTextVNode("文章封面图 ", -1)),
              unref(wizard).selectedPlatformIds.length ? (openBlock(), createElementBlock("span", _hoisted_13, "(建议 " + toDisplayString(unref(wizard).maxCoverDimensions.width) + "×" + toDisplayString(unref(wizard).maxCoverDimensions.height) + ")", 1)) : createCommentVNode("", true)
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1 rounded-lg border border-green-300 px-3 h-7 text-xs text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 transition-colors",
              disabled: coverGenerating.value,
              onClick: regenerateCover
            }, [
              coverGenerating.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                key: 0,
                class: "h-3 w-3 animate-spin"
              })) : (openBlock(), createBlock(unref(Image), {
                key: 1,
                class: "h-3 w-3"
              })),
              createTextVNode(" " + toDisplayString(coverGenerating.value ? "生成中..." : unref(wizard).coverImage ? "重新生成" : "AI 生成封面"), 1)
            ], 8, _hoisted_14)
          ]),
          unref(wizard).coverImage ? (openBlock(), createElementBlock("div", _hoisted_15, [
            createBaseVNode("img", {
              src: unref(wizard).coverImage,
              alt: "封面图",
              class: "w-full h-32 object-cover"
            }, null, 8, _hoisted_16)
          ])) : (openBlock(), createElementBlock("div", _hoisted_17, [..._cache[6] || (_cache[6] = [
            createBaseVNode("p", { class: "text-xs text-amber-700 dark:text-amber-400" }, "尚未生成封面图，建议在发布前生成", -1)
          ])]))
        ]),
        createBaseVNode("div", _hoisted_18, [
          createBaseVNode("div", _hoisted_19, [
            _cache[7] || (_cache[7] = createBaseVNode("p", { class: "text-xs text-hint" }, "字数", -1)),
            createBaseVNode("p", _hoisted_20, toDisplayString(unref(wizard).content.replace(/\s/g, "").length), 1)
          ]),
          createBaseVNode("div", _hoisted_21, [
            _cache[8] || (_cache[8] = createBaseVNode("p", { class: "text-xs text-hint" }, "段落", -1)),
            createBaseVNode("p", _hoisted_22, toDisplayString(unref(wizard).content.split("\n\n").filter((p2) => p2.trim()).length), 1)
          ]),
          createBaseVNode("div", _hoisted_23, [
            _cache[9] || (_cache[9] = createBaseVNode("p", { class: "text-xs text-hint" }, "阅读时长", -1)),
            createBaseVNode("p", _hoisted_24, toDisplayString(unref(wizard).readTime) + " 分钟", 1)
          ]),
          createBaseVNode("div", _hoisted_25, [
            _cache[10] || (_cache[10] = createBaseVNode("p", { class: "text-xs text-hint" }, "SEO 标题", -1)),
            createBaseVNode("p", _hoisted_26, toDisplayString(unref(wizard).seoTitle || unref(wizard).topic), 1)
          ])
        ]),
        createBaseVNode("div", _hoisted_27, [
          createBaseVNode("div", {
            class: "prose-preview text-sm",
            innerHTML: renderedHtml.value
          }, null, 8, _hoisted_28)
        ]),
        (openBlock(), createBlock(Teleport, { to: "#step-actions" }, [
          createBaseVNode("div", _hoisted_29, [
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 h-8 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
              onClick: goEdit
            }, [
              createVNode(unref(PenLine), { class: "h-3.5 w-3.5" }),
              _cache[11] || (_cache[11] = createTextVNode(" 继续编辑 ", -1))
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg border border-gray-300 px-4 h-8 text-xs font-medium text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
              onClick: saveAndPublish
            }, [
              createVNode(unref(FileText), { class: "h-3.5 w-3.5" }),
              _cache[12] || (_cache[12] = createTextVNode(" 查看文章 ", -1))
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg bg-green-600 px-4 h-8 text-xs font-medium text-white hover:bg-green-500 active:scale-[0.98] transition-all",
              onClick: saveAndPublish
            }, [
              createVNode(unref(Send), { class: "h-3.5 w-3.5" }),
              _cache[13] || (_cache[13] = createTextVNode(" 查看文章 ", -1))
            ])
          ])
        ]))
      ]);
    };
  }
});
const _hoisted_1 = { class: "flex flex-col rounded-xl bg-card shadow-sm border border-divider overflow-hidden h-full" };
const _hoisted_2 = { class: "flex items-center gap-4 px-5 pt-4 pb-3 border-b border-divider" };
const _hoisted_3 = { class: "p-5 flex-1 min-h-0 overflow-y-auto hide-scrollbar" };
const _hoisted_4 = { class: "flex items-center justify-between px-6 py-4 border-t border-divider bg-canvas/50 flex-shrink-0" };
const _hoisted_5 = { class: "flex items-center gap-3" };
const _hoisted_6 = { class: "text-sm text-hint" };
const _hoisted_7 = {
  key: 0,
  class: "inline-flex items-center gap-1 text-xs text-green-600 dark:text-green-400"
};
const _hoisted_8 = { class: "flex gap-3" };
const _hoisted_9 = ["disabled"];
const _hoisted_10 = ["disabled"];
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "WriteWizard",
  setup(__props) {
    const wizard = useWizardStore();
    const route = useRoute();
    const showSaveButton = computed(() => {
      return wizard.currentStep.id !== "topic" && wizard.content;
    });
    onMounted(() => {
      if (route.query.topic) {
        wizard.topic = route.query.topic;
      }
    });
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createVNode(_sfc_main$6),
          _cache[3] || (_cache[3] = createBaseVNode("div", {
            id: "step-actions",
            class: "flex items-center gap-2 flex-shrink-0"
          }, null, -1))
        ]),
        createBaseVNode("div", _hoisted_3, [
          createVNode(Transition, {
            name: "step",
            mode: "out-in"
          }, {
            default: withCtx(() => [
              unref(wizard).currentStep.id === "topic" ? (openBlock(), createBlock(_sfc_main$3, { key: 0 })) : unref(wizard).currentStep.id === "write" ? (openBlock(), createBlock(StepWrite, { key: 1 })) : unref(wizard).currentStep.id === "finish" ? (openBlock(), createBlock(_sfc_main$1, { key: 2 })) : createCommentVNode("", true)
            ]),
            _: 1
          })
        ]),
        createBaseVNode("div", _hoisted_4, [
          createBaseVNode("div", _hoisted_5, [
            createBaseVNode("span", _hoisted_6, " 步骤 " + toDisplayString(unref(wizard).currentStepIndex + 1) + " / " + toDisplayString(unref(WIZARD_STEPS).length), 1),
            unref(wizard).lastSaved ? (openBlock(), createElementBlock("span", _hoisted_7, [
              createVNode(unref(CircleCheck), { class: "h-3 w-3" }),
              createTextVNode(" 已保存 " + toDisplayString(unref(wizard).lastSaved), 1)
            ])) : createCommentVNode("", true)
          ]),
          createBaseVNode("div", _hoisted_8, [
            showSaveButton.value ? (openBlock(), createElementBlock("button", {
              key: 0,
              class: "inline-flex items-center gap-1.5 rounded-lg border border-primary-300 px-4 h-9 text-xs font-medium text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 active:scale-[0.98] transition-all",
              disabled: unref(wizard).saving,
              onClick: _cache[0] || (_cache[0] = ($event) => unref(wizard).saveDraft())
            }, [
              unref(wizard).saving ? (openBlock(), createBlock(unref(LoaderCircle), {
                key: 0,
                class: "h-3.5 w-3.5 animate-spin"
              })) : (openBlock(), createBlock(unref(Save), {
                key: 1,
                class: "h-3.5 w-3.5"
              })),
              createTextVNode(" " + toDisplayString(unref(wizard).saving ? "保存中..." : "保存草稿"), 1)
            ], 8, _hoisted_9)) : createCommentVNode("", true),
            !unref(wizard).isFirstStep ? (openBlock(), createElementBlock("button", {
              key: 1,
              class: "btn btn-secondary",
              onClick: _cache[1] || (_cache[1] = ($event) => unref(wizard).prevStep())
            }, " 上一步 ")) : createCommentVNode("", true),
            !unref(wizard).isLastStep ? (openBlock(), createElementBlock("button", {
              key: 2,
              class: "btn btn-primary",
              disabled: !unref(wizard).canGoNext(),
              onClick: _cache[2] || (_cache[2] = ($event) => unref(wizard).nextStep())
            }, " 下一步 ", 8, _hoisted_10)) : createCommentVNode("", true)
          ])
        ])
      ]);
    };
  }
});
const WriteWizard = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-45f7a9a8"]]);
export {
  WriteWizard as default
};
