import { B as createLucideIcon, d as defineComponent, o as onMounted, a as onUnmounted, b as openBlock, c as createElementBlock, e as createBaseVNode, s as normalizeClass, t as toDisplayString, g as createCommentVNode, F as Fragment, V as withModifiers, f as createVNode, u as unref, M as ChevronDown, T as Transition, w as withCtx, j as renderList, h as createBlock, i as createTextVNode, p as ref, A as computed, q as resolveComponent, _ as _export_sfc, $ as Clock, Z as ChartColumn, I as Image, x as withDirectives, y as vModelText, R as withKeys, a0 as X, U as vModelSelect, S as Teleport, k as FileText, X as useRoute, m as useRouter, a1 as vModelCheckbox } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { S as Send, g } from "./marked.esm-BxcQFRSq.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
import { C as Check } from "./check-BL89Ds1T.js";
import { A as ArrowLeft } from "./arrow-left-7dPM1ptB.js";
import { C as CircleCheck } from "./circle-check-DobS9tJA.js";
import { W as WandSparkles } from "./wand-sparkles-CpVYGTRI.js";
import { P as Pencil } from "./pencil-CEajifSN.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
import { S as Sparkles } from "./sparkles-DsyNOLBY.js";
import { C as CircleX } from "./circle-x-ctyEdbRw.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Camera = createLucideIcon("camera", [
  [
    "path",
    {
      d: "M13.997 4a2 2 0 0 1 1.76 1.05l.486.9A2 2 0 0 0 18.003 7H20a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2h1.997a2 2 0 0 0 1.759-1.048l.489-.904A2 2 0 0 1 10.004 4z",
      key: "18u6gg"
    }
  ],
  ["circle", { cx: "12", cy: "13", r: "3", key: "1vg3eu" }]
]);
const _hoisted_1$1 = { class: "rounded-xl border border-divider bg-card p-5 space-y-4" };
const _hoisted_2$1 = { class: "flex items-center justify-between" };
const _hoisted_3$1 = {
  key: 0,
  class: "text-sm text-hint py-2"
};
const _hoisted_4$1 = { class: "flex items-center gap-2" };
const _hoisted_5$1 = {
  key: 0,
  class: "absolute top-full left-0 right-0 mt-1 z-30 max-h-56 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-card shadow-xl"
};
const _hoisted_6$1 = ["onClick"];
const _hoisted_7$1 = { class: "truncate" };
const _hoisted_8$1 = ["disabled"];
const _hoisted_9$1 = {
  key: 0,
  class: "absolute top-full left-0 right-0 mt-1 z-30 max-h-48 overflow-y-auto rounded-lg border border-gray-200 dark:border-gray-700 bg-card shadow-xl"
};
const _hoisted_10$1 = ["onClick"];
const _hoisted_11$1 = { class: "truncate" };
const _hoisted_12$1 = ["disabled"];
const _hoisted_13$1 = {
  key: 0,
  class: "text-xs text-hint"
};
const _hoisted_14$1 = {
  key: 1,
  class: "border-t border-divider pt-3"
};
const _hoisted_15$1 = { class: "flex flex-wrap gap-2" };
const _hoisted_16$1 = ["disabled", "onClick"];
const _sfc_main$1 = /* @__PURE__ */ defineComponent({
  __name: "PublishPanel",
  props: {
    articleId: {}
  },
  setup(__props) {
    const props = __props;
    const loading = ref(true);
    const publishing = ref(false);
    const pubResult = ref(null);
    const platforms = ref([]);
    const accounts = ref([]);
    const selectedPlatformId = ref(0);
    const selectedAccountId = ref(0);
    const platformOpen = ref(false);
    const accountOpen = ref(false);
    const platformRef = ref(null);
    const accountRef = ref(null);
    const selectedPlatform = computed(() => platforms.value.find((p) => p.id === selectedPlatformId.value));
    const platformAccounts = computed(
      () => accounts.value.filter((a) => a.platform_id === selectedPlatformId.value && a.status === "enabled")
    );
    const batchable = computed(() => {
      return platforms.value.filter(
        (p) => accounts.value.some((a) => a.platform_id === p.id && a.status === "enabled")
      );
    });
    onMounted(async () => {
      try {
        const [platformsRes] = await Promise.all([
          axios.get("/api/platforms")
        ]);
        const allPlatforms = platformsRes.data.data || [];
        platforms.value = allPlatforms.filter((p) => p.status === "enabled");
        const accountResults = await Promise.all(
          platforms.value.map(
            (p) => axios.get(`/api/platforms/${p.id}/accounts`).catch(() => ({ data: { data: [] } }))
          )
        );
        accounts.value = accountResults.flatMap((r) => r.data.data || []);
      } catch {
      }
      loading.value = false;
      document.addEventListener("click", onClickOutside);
    });
    onUnmounted(() => {
      document.removeEventListener("click", onClickOutside);
    });
    function onClickOutside(e) {
      if (platformRef.value && !platformRef.value.contains(e.target)) {
        platformOpen.value = false;
      }
      if (accountRef.value && !accountRef.value.contains(e.target)) {
        accountOpen.value = false;
      }
    }
    function selectPlatform(p) {
      selectedPlatformId.value = p.id;
      platformOpen.value = false;
      selectedAccountId.value = 0;
      const accs = accounts.value.filter((a) => a.platform_id === p.id && a.status === "enabled");
      if (accs.length === 1) selectedAccountId.value = accs[0].id;
    }
    function selectAccount(acc) {
      selectedAccountId.value = acc.id;
      accountOpen.value = false;
    }
    async function handlePublish() {
      if (!selectedPlatformId.value || !selectedAccountId.value) return;
      publishing.value = true;
      pubResult.value = null;
      try {
        const res = await axios.post("/api/publish/execute", {
          article_id: props.articleId,
          platform_type: selectedPlatform.value?.type,
          account_id: selectedAccountId.value
        });
        pubResult.value = res.data.data?.result || { platform_type: selectedPlatform.value?.type, success: true };
      } catch (e) {
        pubResult.value = {
          platform_type: selectedPlatform.value?.type || "",
          success: false,
          error: e?.response?.data?.message || e.message || "发布失败"
        };
      }
      publishing.value = false;
    }
    async function batchPublish(target) {
      publishing.value = true;
      pubResult.value = null;
      try {
        const res = await axios.post("/api/publish/execute", {
          article_id: props.articleId,
          platform_type: target.platform.type,
          account_id: target.account.id
        });
        pubResult.value = res.data.data?.result || { platform_type: target.platform.type, success: true };
      } catch (e) {
        pubResult.value = {
          platform_type: target.platform.type,
          success: false,
          error: e?.response?.data?.message || e.message || "发布失败"
        };
      }
      publishing.value = false;
    }
    return (_ctx, _cache) => {
      const _component_router_link = resolveComponent("router-link");
      return openBlock(), createElementBlock("div", _hoisted_1$1, [
        createBaseVNode("div", _hoisted_2$1, [
          _cache[2] || (_cache[2] = createBaseVNode("h3", { class: "text-base font-semibold text-title" }, "发布文章", -1)),
          pubResult.value ? (openBlock(), createElementBlock("span", {
            key: 0,
            class: normalizeClass(["text-xs", pubResult.value.success ? "text-emerald-600" : "text-red-500"])
          }, toDisplayString(pubResult.value.success ? "发布成功" : pubResult.value.error || "发布失败"), 3)) : createCommentVNode("", true)
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_3$1, "加载中...")) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
          createBaseVNode("div", _hoisted_4$1, [
            createBaseVNode("div", {
              ref_key: "platformRef",
              ref: platformRef,
              class: "relative flex-1 min-w-0"
            }, [
              createBaseVNode("button", {
                class: normalizeClass(["w-full flex items-center justify-between gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-body hover:border-gray-300 dark:hover:border-gray-600 focus:border-primary-500 outline-none transition-colors", platformOpen.value ? "border-primary-500 ring-1 ring-primary-500/20" : ""]),
                onClick: _cache[0] || (_cache[0] = withModifiers(($event) => {
                  platformOpen.value = !platformOpen.value;
                  accountOpen.value = false;
                }, ["stop"]))
              }, [
                createBaseVNode("span", {
                  class: normalizeClass(!selectedPlatformId.value ? "text-hint" : "")
                }, toDisplayString(selectedPlatform.value ? selectedPlatform.value.name : "选择平台..."), 3),
                createVNode(unref(ChevronDown), {
                  class: normalizeClass(["h-4 w-4 text-hint flex-shrink-0 transition-transform", platformOpen.value ? "rotate-180" : ""])
                }, null, 8, ["class"])
              ], 2),
              createVNode(Transition, { name: "dropdown" }, {
                default: withCtx(() => [
                  platformOpen.value ? (openBlock(), createElementBlock("div", _hoisted_5$1, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(platforms.value, (p) => {
                      return openBlock(), createElementBlock("button", {
                        key: p.id,
                        class: normalizeClass(["w-full flex items-center gap-2 px-3 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors", selectedPlatformId.value === p.id ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700" : ""]),
                        onClick: ($event) => selectPlatform(p)
                      }, [
                        createBaseVNode("span", {
                          class: normalizeClass(["h-2 w-2 rounded-full flex-shrink-0", p.publish_method === "server-api" ? "bg-emerald-500" : "bg-amber-500"])
                        }, null, 2),
                        createBaseVNode("span", _hoisted_7$1, toDisplayString(p.name), 1),
                        selectedPlatformId.value === p.id ? (openBlock(), createBlock(unref(Check), {
                          key: 0,
                          class: "h-4 w-4 ml-auto flex-shrink-0 text-primary-500"
                        })) : createCommentVNode("", true)
                      ], 10, _hoisted_6$1);
                    }), 128))
                  ])) : createCommentVNode("", true)
                ]),
                _: 1
              })
            ], 512),
            selectedPlatformId.value ? (openBlock(), createElementBlock("div", {
              key: 0,
              ref_key: "accountRef",
              ref: accountRef,
              class: "relative flex-1 min-w-0"
            }, [
              createBaseVNode("button", {
                class: normalizeClass(["w-full flex items-center justify-between gap-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-sm text-body hover:border-gray-300 dark:hover:border-gray-600 focus:border-primary-500 outline-none transition-colors disabled:opacity-40", accountOpen.value ? "border-primary-500 ring-1 ring-primary-500/20" : ""]),
                disabled: publishing.value || !platformAccounts.value.length,
                onClick: _cache[1] || (_cache[1] = withModifiers(($event) => {
                  accountOpen.value = !accountOpen.value;
                  platformOpen.value = false;
                }, ["stop"]))
              }, [
                createBaseVNode("span", {
                  class: normalizeClass(!selectedAccountId.value ? "text-hint" : "")
                }, toDisplayString(platformAccounts.value.length ? platformAccounts.value.find((a) => a.id === selectedAccountId.value)?.label || "选择账号..." : "暂无账号"), 3),
                platformAccounts.value.length ? (openBlock(), createBlock(unref(ChevronDown), {
                  key: 0,
                  class: normalizeClass(["h-4 w-4 text-hint flex-shrink-0 transition-transform", accountOpen.value ? "rotate-180" : ""])
                }, null, 8, ["class"])) : createCommentVNode("", true)
              ], 10, _hoisted_8$1),
              createVNode(Transition, { name: "dropdown" }, {
                default: withCtx(() => [
                  accountOpen.value && platformAccounts.value.length ? (openBlock(), createElementBlock("div", _hoisted_9$1, [
                    (openBlock(true), createElementBlock(Fragment, null, renderList(platformAccounts.value, (acc) => {
                      return openBlock(), createElementBlock("button", {
                        key: acc.id,
                        class: normalizeClass(["w-full flex items-center gap-2 px-3 py-2 text-sm text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors", selectedAccountId.value === acc.id ? "bg-primary-50 dark:bg-primary-900/20 text-primary-700" : ""]),
                        onClick: ($event) => selectAccount(acc)
                      }, [
                        createBaseVNode("span", {
                          class: normalizeClass(["h-2 w-2 rounded-full flex-shrink-0", acc.auth_status === "authenticated" ? "bg-emerald-500" : "bg-gray-400"])
                        }, null, 2),
                        createBaseVNode("span", _hoisted_11$1, toDisplayString(acc.label), 1),
                        selectedAccountId.value === acc.id ? (openBlock(), createBlock(unref(Check), {
                          key: 0,
                          class: "h-4 w-4 ml-auto flex-shrink-0 text-primary-500"
                        })) : createCommentVNode("", true)
                      ], 10, _hoisted_10$1);
                    }), 128))
                  ])) : createCommentVNode("", true)
                ]),
                _: 1
              })
            ], 512)) : createCommentVNode("", true),
            createBaseVNode("button", {
              class: "flex-shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 disabled:opacity-40 transition-all",
              disabled: !selectedAccountId.value || publishing.value,
              onClick: handlePublish
            }, [
              publishing.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                key: 0,
                class: "h-4 w-4 animate-spin"
              })) : (openBlock(), createBlock(unref(Send), {
                key: 1,
                class: "h-4 w-4"
              })),
              createTextVNode(" " + toDisplayString(publishing.value ? "发布中..." : "发布"), 1)
            ], 8, _hoisted_12$1)
          ]),
          selectedPlatformId.value && !platformAccounts.value.length ? (openBlock(), createElementBlock("p", _hoisted_13$1, [
            _cache[4] || (_cache[4] = createTextVNode(" 该平台暂无可用账号 — ", -1)),
            createVNode(_component_router_link, {
              to: `/platforms/${selectedPlatformId.value}/accounts`,
              class: "text-primary-600 hover:underline"
            }, {
              default: withCtx(() => [..._cache[3] || (_cache[3] = [
                createTextVNode("去添加", -1)
              ])]),
              _: 1
            }, 8, ["to"])
          ])) : createCommentVNode("", true),
          batchable.value.length ? (openBlock(), createElementBlock("div", _hoisted_14$1, [
            _cache[5] || (_cache[5] = createBaseVNode("p", { class: "text-xs text-hint mb-2" }, "快捷发布", -1)),
            createBaseVNode("div", _hoisted_15$1, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(batchable.value, (bp) => {
                return openBlock(), createElementBlock("button", {
                  key: bp.id,
                  class: "inline-flex items-center gap-1 rounded-full bg-gray-100 dark:bg-gray-800 px-3 py-1.5 text-xs text-body hover:bg-primary-50 dark:hover:bg-primary-900/20 hover:text-primary-600 transition-colors",
                  disabled: publishing.value,
                  onClick: ($event) => batchPublish({ platform: bp, account: accounts.value.find((a) => a.platform_id === bp.id && a.status === "enabled") })
                }, [
                  createBaseVNode("span", {
                    class: normalizeClass(["h-1.5 w-1.5 rounded-full", bp.publish_method === "server-api" ? "bg-emerald-500" : "bg-amber-500"])
                  }, null, 2),
                  createTextVNode(" " + toDisplayString(bp.name), 1)
                ], 8, _hoisted_16$1);
              }), 128))
            ])
          ])) : createCommentVNode("", true)
        ], 64))
      ]);
    };
  }
});
const PublishPanel = /* @__PURE__ */ _export_sfc(_sfc_main$1, [["__scopeId", "data-v-a8d83b4f"]]);
const _hoisted_1 = {
  key: 0,
  class: "animate-pulse space-y-4"
};
const _hoisted_2 = {
  key: 1,
  class: "space-y-6"
};
const _hoisted_3 = { class: "space-y-4 flex-shrink-0" };
const _hoisted_4 = { class: "font-display text-2xl font-bold text-title break-words" };
const _hoisted_5 = { class: "flex items-center gap-3 mt-1 text-sm text-hint" };
const _hoisted_6 = { class: "inline-flex items-center gap-1" };
const _hoisted_7 = { class: "inline-flex items-center gap-1" };
const _hoisted_8 = { key: 0 };
const _hoisted_9 = {
  key: 1,
  class: "tag tag-emerald text-xs"
};
const _hoisted_10 = { class: "flex flex-wrap items-center gap-2" };
const _hoisted_11 = ["disabled"];
const _hoisted_12 = {
  id: "publish-section",
  class: "mb-6"
};
const _hoisted_13 = { class: "mb-6 space-y-3" };
const _hoisted_14 = { class: "flex items-center gap-2" };
const _hoisted_15 = ["disabled"];
const _hoisted_16 = {
  key: 0,
  class: "grid grid-cols-2 sm:grid-cols-4 gap-2"
};
const _hoisted_17 = ["onClick"];
const _hoisted_18 = ["src"];
const _hoisted_19 = {
  key: 0,
  class: "absolute top-1.5 left-1.5 rounded bg-primary-500 px-1.5 py-0.5 text-[10px] text-white font-medium"
};
const _hoisted_20 = {
  key: 1,
  class: "relative rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 max-h-48"
};
const _hoisted_21 = ["src"];
const _hoisted_22 = { class: "flex-1 min-h-0 overflow-hidden card border border-divider" };
const _hoisted_23 = { class: "h-full overflow-y-auto p-8 md:p-12" };
const _hoisted_24 = ["innerHTML"];
const _hoisted_25 = {
  key: 0,
  class: "fixed inset-0 z-50 flex"
};
const _hoisted_26 = { class: "relative ml-auto h-full w-full max-w-lg bg-card shadow-2xl overflow-y-auto border-l border-divider" };
const _hoisted_27 = { class: "sticky top-0 z-10 flex items-center justify-between border-b border-divider bg-card/95 backdrop-blur-sm px-6 py-4" };
const _hoisted_28 = { class: "text-xs text-hint mt-0.5" };
const _hoisted_29 = {
  key: 0,
  class: "mx-6 mt-4"
};
const _hoisted_30 = ["value"];
const _hoisted_31 = {
  key: 1,
  class: "mx-6 mt-4 rounded-lg bg-amber-50 dark:bg-amber-900/20 px-3 py-2 text-sm text-amber-700 dark:text-amber-400"
};
const _hoisted_32 = {
  key: 2,
  class: "mx-6 mt-4 rounded-lg bg-red-50 dark:bg-red-900/20 px-3 py-2 text-sm text-red-600 dark:text-red-400 flex items-center justify-between"
};
const _hoisted_33 = { class: "px-6 py-4 space-y-4" };
const _hoisted_34 = { class: "flex items-start justify-between mb-3" };
const _hoisted_35 = { class: "text-xs font-medium text-hint" };
const _hoisted_36 = { class: "flex items-center gap-1" };
const _hoisted_37 = { class: "inline-flex items-center gap-1.5 text-xs cursor-pointer select-none" };
const _hoisted_38 = ["onUpdate:modelValue", "disabled"];
const _hoisted_39 = ["onClick"];
const _hoisted_40 = {
  key: 0,
  class: "mb-3 overflow-hidden rounded-lg border border-divider bg-gray-50 dark:bg-gray-900"
};
const _hoisted_41 = ["src", "alt"];
const _hoisted_42 = {
  key: 1,
  class: "mb-3 flex items-center justify-center h-24 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-xs text-hint"
};
const _hoisted_43 = { class: "mb-2" };
const _hoisted_44 = ["onUpdate:modelValue"];
const _hoisted_45 = { class: "flex items-center gap-2" };
const _hoisted_46 = ["onUpdate:modelValue"];
const _hoisted_47 = ["disabled"];
const _hoisted_48 = { class: "sticky bottom-0 border-t border-divider bg-card/95 backdrop-blur-sm px-6 py-4 flex gap-3" };
const _hoisted_49 = ["disabled"];
const _hoisted_50 = ["disabled"];
const _hoisted_51 = { class: "w-full max-w-lg card card-raised p-6" };
const _hoisted_52 = {
  key: 0,
  class: "text-center py-8"
};
const _hoisted_53 = {
  key: 1,
  class: "space-y-3 mb-6"
};
const _hoisted_54 = ["value"];
const _hoisted_55 = { class: "text-sm font-medium text-title" };
const _hoisted_56 = { class: "text-xs text-hint" };
const _hoisted_57 = {
  key: 2,
  class: "mb-4 space-y-2"
};
const _hoisted_58 = { class: "flex justify-end gap-3" };
const _hoisted_59 = ["disabled"];
const _hoisted_60 = {
  key: 2,
  class: "flex flex-col items-center py-20"
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "ArticleDetail",
  setup(__props) {
    const route = useRoute();
    const router = useRouter();
    const article = ref(null);
    const loading = ref(true);
    const renderedHtml = ref("");
    const showPublishDialog = ref(false);
    const publishing = ref(false);
    const publishResults = ref([]);
    const wechatAccounts = ref([]);
    const selectedAccountIds = ref([]);
    const showImageDrawer = ref(false);
    const imageSlots = ref([]);
    const analyzing = ref(false);
    const generating = ref(false);
    const imageError = ref("");
    const imageModels = ref([]);
    const selectedImageModelId = ref(null);
    const coverGenerating = ref(false);
    const coverPrompt = ref("");
    const coverResults = ref([]);
    const injectedStyleEl = ref(null);
    const injectedScriptEls = ref([]);
    async function loadInjections() {
      try {
        const res = await axios.get("/api/injections/active");
        const { pageScripts, pageStyles } = res.data.data || {};
        if (pageStyles?.length) {
          if (injectedStyleEl.value) injectedStyleEl.value.remove();
          const style = document.createElement("style");
          style.setAttribute("data-injection", "true");
          style.textContent = pageStyles.join("\n");
          document.head.appendChild(style);
          injectedStyleEl.value = style;
        }
        cleanupScripts();
        if (pageScripts?.length) {
          for (const code of pageScripts) {
            const script = document.createElement("script");
            script.setAttribute("data-injection", "true");
            script.textContent = code;
            document.body.appendChild(script);
            injectedScriptEls.value.push(script);
          }
        }
      } catch {
      }
    }
    function cleanupScripts() {
      for (const el of injectedScriptEls.value) el.remove();
      injectedScriptEls.value = [];
    }
    onMounted(async () => {
      try {
        const [articleRes, accountsRes] = await Promise.all([
          axios.get(`/api/articles/${route.params.id}`),
          axios.get("/api/wechat/accounts")
        ]);
        article.value = articleRes.data.data;
        renderedHtml.value = g(article.value?.content || "");
        wechatAccounts.value = (accountsRes.data.data || []).filter((a) => a.status === "enabled");
      } catch {
      }
      loading.value = false;
      await loadInjections();
    });
    onUnmounted(() => {
      if (injectedStyleEl.value) injectedStyleEl.value.remove();
      cleanupScripts();
    });
    async function generateCover() {
      if (!article.value) return;
      coverGenerating.value = true;
      coverResults.value = [];
      try {
        const desc = coverPrompt.value.trim() || `现代简洁有视觉冲击力，适合作为文章封面`;
        const prompt = `为文章"${article.value.title}"生成文章封面图，${desc}`;
        const res = await axios.post("/api/images/generate", {
          image_model_id: selectedImageModelId.value,
          prompt,
          size: "1792x1024",
          n: 4
        });
        const urls = res.data.data?.urls || [];
        coverResults.value = urls;
        if (urls.length > 0) {
          article.value.cover_image = urls[0];
          await axios.put(`/api/articles/${article.value.id}`, { cover_image: urls[0] });
        }
      } catch (e) {
        alert("封面生成失败: " + (e?.response?.data?.message || e.message));
      }
      coverGenerating.value = false;
    }
    function selectCover(url) {
      if (!article.value) return;
      article.value.cover_image = url;
      axios.put(`/api/articles/${article.value.id}`, { cover_image: url }).catch(() => {
      });
    }
    async function deleteArticle() {
      if (!article.value) return;
      if (!confirm(`确定要删除文章「${article.value.title}」吗？此操作不可撤销。`)) return;
      try {
        await axios.delete(`/api/articles/${article.value.id}`);
        router.push("/articles");
      } catch (e) {
        alert("删除失败：" + (e?.response?.data?.message || "未知错误"));
      }
    }
    async function applyInjections() {
      if (!article.value) return;
      try {
        const res = await axios.post(`/api/articles/${article.value.id}/apply-injections`);
        article.value.content = res.data.data.content;
        renderedHtml.value = g(article.value.content);
        alert("代码注入已应用！");
      } catch (e) {
        alert("应用注入失败：" + (e?.response?.data?.message || "未知错误"));
      }
    }
    async function publishToWechat() {
      if (!article.value || !selectedAccountIds.value.length) return;
      publishing.value = true;
      publishResults.value = [];
      try {
        const res = await axios.post("/api/wechat/publish", {
          article_id: article.value.id,
          account_ids: selectedAccountIds.value
        });
        publishResults.value = res.data.data?.results || [];
        const anySuccess = publishResults.value.some((r) => r.status === "success");
        if (anySuccess) article.value.status = "published";
      } catch (e) {
        publishResults.value = [{
          account_id: 0,
          account_name: "请求失败",
          status: "failed",
          error: e?.response?.data?.message || e.message || "网络错误"
        }];
      }
      publishing.value = false;
    }
    async function openImageDrawer() {
      if (!article.value) return;
      imageError.value = "";
      showImageDrawer.value = true;
      const existing = [];
      try {
        const [imgRes, modelRes] = await Promise.all([
          axios.get(`/api/articles/${article.value.id}/images`),
          axios.get("/api/image-models")
        ]);
        existing.push(...imgRes.data.data || []);
        imageModels.value = (modelRes.data.data || []).filter((m) => m.status === "enabled");
        if (imageModels.value.length && !selectedImageModelId.value) {
          const minimax = imageModels.value.find((m) => m.provider === "minimax");
          selectedImageModelId.value = minimax ? minimax.id : imageModels.value[0].id;
        }
      } catch {
      }
      if (existing.length) {
        imageSlots.value = existing.map((img, i) => ({
          id: `existing-${img.id}`,
          image: img,
          prompt: img.prompt,
          size: img.size || "1024x1024",
          keep: true,
          position: i,
          heading: ""
        }));
      } else {
        await analyzeAndSuggest();
      }
    }
    async function analyzeAndSuggest() {
      if (!article.value) return;
      analyzing.value = true;
      imageError.value = "";
      try {
        const res = await axios.post(`/api/articles/${article.value.id}/images/analyze`);
        const { suggestions } = res.data.data;
        imageSlots.value = suggestions.map((s, i) => ({
          id: `slot-${i}`,
          image: null,
          prompt: s.prompt,
          size: "1024x1024",
          keep: false,
          position: s.position,
          heading: s.heading
        }));
      } catch (e) {
        imageError.value = e?.response?.data?.message || "分析失败";
        imageSlots.value = [{
          id: "slot-0",
          image: null,
          prompt: `为文章"${article.value?.title || ""}"生成配图`,
          size: "1024x1024",
          keep: false,
          position: 0,
          heading: article.value?.title || ""
        }];
      }
      analyzing.value = false;
    }
    function removeSlot(id) {
      imageSlots.value = imageSlots.value.filter((s) => s.id !== id);
    }
    function addSlot() {
      imageSlots.value.push({
        id: `slot-${Date.now()}`,
        image: null,
        prompt: "",
        size: "1024x1024",
        keep: false,
        position: imageSlots.value.length,
        heading: ""
      });
    }
    async function generateImages() {
      if (!article.value) return;
      const toGenerate = imageSlots.value.filter((s) => !s.keep);
      if (!toGenerate.length) {
        imageError.value = "没有需要生成/重新生成的图片";
        return;
      }
      generating.value = true;
      imageError.value = "";
      try {
        const res = await axios.post(`/api/articles/${article.value.id}/images/generate`, {
          prompts: toGenerate.map((s) => ({ prompt: s.prompt, size: s.size })),
          image_model_id: selectedImageModelId.value
        });
        const { results, errors } = res.data.data;
        for (const r of results) {
          const slot = imageSlots.value.find((s) => !s.keep && s.prompt === r.prompt);
          if (slot) {
            slot.image = {
              id: r.id,
              prompt: r.prompt,
              image_url: r.url,
              provider: "",
              model_name: "",
              size: slot.size,
              article_id: article.value.id,
              createdAt: (/* @__PURE__ */ new Date()).toISOString()
            };
            slot.keep = true;
          }
        }
        if (errors.length) {
          imageError.value = errors.map((e) => `${e.prompt}: ${e.error}`).join("; ");
        }
      } catch (e) {
        imageError.value = e?.response?.data?.message || "图片生成失败";
      }
      generating.value = false;
    }
    function insertImagesIntoArticle() {
      if (!article.value) return;
      const imagesToInsert = imageSlots.value.filter((s) => s.keep && s.image);
      if (!imagesToInsert.length) {
        imageError.value = "没有可插入的图片";
        return;
      }
      let content = article.value.content || "";
      const inserts = imagesToInsert.map((s) => ({
        position: s.position,
        md: `

![${s.prompt}](${s.image.image_url})

`
      }));
      inserts.sort((a, b) => b.position - a.position);
      for (const ins of inserts) {
        content = content.substring(0, ins.position) + ins.md + content.substring(ins.position);
      }
      article.value.content = content;
      renderedHtml.value = g(content);
      axios.put(`/api/articles/${article.value.id}`, { content }).catch(() => {
      });
      showImageDrawer.value = false;
      imageError.value = "";
    }
    function formatDate(d) {
      try {
        return new Date(d).toLocaleString("zh-CN", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });
      } catch {
        return d;
      }
    }
    return (_ctx, _cache) => {
      const _component_router_link = resolveComponent("router-link");
      return loading.value ? (openBlock(), createElementBlock("div", _hoisted_1, [..._cache[13] || (_cache[13] = [
        createBaseVNode("div", { class: "h-8 w-1/2 skeleton" }, null, -1),
        createBaseVNode("div", { class: "h-4 w-1/3 skeleton" }, null, -1),
        createBaseVNode("div", { class: "h-[60vh] skeleton" }, null, -1)
      ])])) : article.value ? (openBlock(), createElementBlock("div", _hoisted_2, [
        createBaseVNode("div", _hoisted_3, [
          createBaseVNode("div", null, [
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1 text-sm text-hint hover:text-body mb-2 transition-colors",
              onClick: _cache[0] || (_cache[0] = ($event) => unref(router).push("/articles"))
            }, [
              createVNode(unref(ArrowLeft), { class: "h-3.5 w-3.5" }),
              _cache[14] || (_cache[14] = createTextVNode(" 返回列表 ", -1))
            ]),
            createBaseVNode("h1", _hoisted_4, toDisplayString(article.value.title), 1),
            createBaseVNode("div", _hoisted_5, [
              createBaseVNode("span", _hoisted_6, [
                createVNode(unref(Clock), { class: "h-3.5 w-3.5" }),
                createTextVNode(toDisplayString(formatDate(article.value.createdAt)), 1)
              ]),
              createBaseVNode("span", _hoisted_7, [
                createVNode(unref(ChartColumn), { class: "h-3.5 w-3.5" }),
                createTextVNode(toDisplayString(article.value.content?.replace(/\s/g, "").length || 0) + " 字", 1)
              ]),
              article.value.read_time ? (openBlock(), createElementBlock("span", _hoisted_8, toDisplayString(article.value.read_time) + " 分钟阅读", 1)) : createCommentVNode("", true),
              article.value.status === "published" ? (openBlock(), createElementBlock("span", _hoisted_9, [
                createVNode(unref(CircleCheck), { class: "h-3 w-3" }),
                _cache[15] || (_cache[15] = createTextVNode(" 已发布 ", -1))
              ])) : createCommentVNode("", true)
            ])
          ]),
          createBaseVNode("div", _hoisted_10, [
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-700 px-3 py-1.5 text-sm font-medium text-green-700 dark:text-green-300 hover:bg-green-100 dark:hover:bg-green-900/40 transition-colors",
              onClick: _cache[1] || (_cache[1] = ($event) => _ctx.document.getElementById("publish-section")?.scrollIntoView({ behavior: "smooth" }))
            }, [
              createVNode(unref(Send), { class: "h-4 w-4" }),
              _cache[16] || (_cache[16] = createTextVNode(" 发布 ", -1))
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-200 dark:border-indigo-700 px-3 py-1.5 text-sm font-medium text-indigo-700 dark:text-indigo-300 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 transition-colors",
              onClick: applyInjections
            }, [
              createVNode(unref(WandSparkles), { class: "h-4 w-4" }),
              _cache[17] || (_cache[17] = createTextVNode(" 应用注入 ", -1))
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-700 px-3 py-1.5 text-sm font-medium text-purple-700 dark:text-purple-300 hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-colors",
              onClick: openImageDrawer
            }, [
              createVNode(unref(Image), { class: "h-4 w-4" }),
              _cache[18] || (_cache[18] = createTextVNode(" AI 配图 ", -1))
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-700 px-3 py-1.5 text-sm font-medium text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors",
              onClick: _cache[2] || (_cache[2] = ($event) => unref(router).push(`/articles/${article.value.id}/edit`))
            }, [
              createVNode(unref(Pencil), { class: "h-4 w-4" }),
              _cache[19] || (_cache[19] = createTextVNode(" 编辑 ", -1))
            ]),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 px-3 py-1.5 text-sm font-medium text-amber-700 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900/40 transition-colors",
              disabled: coverGenerating.value,
              onClick: generateCover
            }, [
              coverGenerating.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                key: 0,
                class: "h-4 w-4 animate-spin"
              })) : (openBlock(), createBlock(unref(Camera), {
                key: 1,
                class: "h-4 w-4"
              })),
              createTextVNode(" " + toDisplayString(coverGenerating.value ? "生成中..." : "生成封面"), 1)
            ], 8, _hoisted_11),
            createBaseVNode("button", {
              class: "inline-flex items-center gap-1.5 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-700 px-3 py-1.5 text-sm font-medium text-red-700 dark:text-red-300 hover:bg-red-100 dark:hover:bg-red-900/40 transition-colors",
              onClick: deleteArticle
            }, [
              createVNode(unref(Trash2), { class: "h-4 w-4" }),
              _cache[20] || (_cache[20] = createTextVNode(" 删除 ", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_12, [
          createVNode(PublishPanel, {
            "article-id": article.value.id
          }, null, 8, ["article-id"])
        ]),
        createBaseVNode("div", _hoisted_13, [
          createBaseVNode("div", _hoisted_14, [
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => coverPrompt.value = $event),
              placeholder: "封面描述（可选）：如商务风格、深蓝基调、简约科技感...",
              class: "flex-1 rounded-lg border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 px-3 py-2 text-xs focus:border-primary-500 outline-none",
              onKeydown: withKeys(generateCover, ["enter"])
            }, null, 544), [
              [vModelText, coverPrompt.value]
            ]),
            createBaseVNode("button", {
              class: "btn btn-secondary text-xs h-9 flex-shrink-0",
              disabled: coverGenerating.value,
              onClick: generateCover
            }, [
              coverGenerating.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                key: 0,
                class: "h-3.5 w-3.5 animate-spin"
              })) : (openBlock(), createBlock(unref(Camera), {
                key: 1,
                class: "h-3.5 w-3.5"
              })),
              createTextVNode(" " + toDisplayString(coverGenerating.value ? "生成中..." : "生成封面"), 1)
            ], 8, _hoisted_15)
          ]),
          coverResults.value.length ? (openBlock(), createElementBlock("div", _hoisted_16, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(coverResults.value, (url, i) => {
              return openBlock(), createElementBlock("div", {
                key: i,
                class: normalizeClass(["relative rounded-lg overflow-hidden cursor-pointer border-2 transition-all", article.value.cover_image === url ? "border-primary-500 shadow-md" : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"]),
                onClick: ($event) => selectCover(url)
              }, [
                createBaseVNode("img", {
                  src: url,
                  class: "w-full object-cover",
                  style: { "aspect-ratio": "900/383" }
                }, null, 8, _hoisted_18),
                article.value.cover_image === url ? (openBlock(), createElementBlock("span", _hoisted_19, "当前封面")) : createCommentVNode("", true)
              ], 10, _hoisted_17);
            }), 128))
          ])) : createCommentVNode("", true),
          article.value.cover_image && !coverResults.value.length ? (openBlock(), createElementBlock("div", _hoisted_20, [
            createBaseVNode("img", {
              src: article.value.cover_image,
              class: "w-full object-cover",
              style: { "aspect-ratio": "900/383" }
            }, null, 8, _hoisted_21),
            _cache[21] || (_cache[21] = createBaseVNode("span", { class: "absolute top-2 left-2 rounded-md bg-black/50 px-2 py-0.5 text-xs text-white" }, "封面图", -1))
          ])) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", _hoisted_22, [
          createBaseVNode("div", _hoisted_23, [
            createBaseVNode("article", {
              class: "prose-preview max-w-3xl mx-auto",
              innerHTML: renderedHtml.value
            }, null, 8, _hoisted_24)
          ])
        ]),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showImageDrawer.value ? (openBlock(), createElementBlock("div", _hoisted_25, [
            createBaseVNode("div", {
              class: "absolute inset-0 bg-black/40 backdrop-blur-sm",
              onClick: _cache[4] || (_cache[4] = ($event) => showImageDrawer.value = false)
            }),
            createBaseVNode("div", _hoisted_26, [
              createBaseVNode("div", _hoisted_27, [
                createBaseVNode("div", null, [
                  _cache[22] || (_cache[22] = createBaseVNode("h2", { class: "text-lg font-semibold text-title" }, "AI 图片管理", -1)),
                  createBaseVNode("p", _hoisted_28, toDisplayString(imageSlots.value.filter((s) => s.keep && s.image).length) + " 张图片 · " + toDisplayString(imageSlots.value.filter((s) => !s.keep).length) + " 张待生成 ", 1)
                ]),
                createBaseVNode("button", {
                  class: "rounded-lg p-1.5 text-hint hover:text-title hover:bg-canvas transition-colors",
                  onClick: _cache[5] || (_cache[5] = ($event) => showImageDrawer.value = false)
                }, [
                  createVNode(unref(X), { class: "h-5 w-5" })
                ])
              ]),
              imageModels.value.length ? (openBlock(), createElementBlock("div", _hoisted_29, [
                _cache[23] || (_cache[23] = createBaseVNode("label", { class: "mb-1 block text-xs font-medium text-hint" }, "生成模型", -1)),
                withDirectives(createBaseVNode("select", {
                  "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => selectedImageModelId.value = $event),
                  class: "w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-card px-3 py-1.5 text-sm focus:border-purple-500 outline-none"
                }, [
                  (openBlock(true), createElementBlock(Fragment, null, renderList(imageModels.value, (m) => {
                    return openBlock(), createElementBlock("option", {
                      key: m.id,
                      value: m.id
                    }, toDisplayString(m.provider) + " — " + toDisplayString(m.model_name || m.name), 9, _hoisted_30);
                  }), 128))
                ], 512), [
                  [vModelSelect, selectedImageModelId.value]
                ])
              ])) : (openBlock(), createElementBlock("div", _hoisted_31, [
                _cache[25] || (_cache[25] = createTextVNode(" 没有启用的图片模型 — 请先在 ", -1)),
                createVNode(_component_router_link, {
                  to: "/models",
                  class: "font-medium underline"
                }, {
                  default: withCtx(() => [..._cache[24] || (_cache[24] = [
                    createTextVNode("模型管理", -1)
                  ])]),
                  _: 1
                }),
                _cache[26] || (_cache[26] = createTextVNode(" 中添加 ", -1))
              ])),
              imageError.value ? (openBlock(), createElementBlock("div", _hoisted_32, [
                createBaseVNode("span", null, toDisplayString(imageError.value), 1),
                createBaseVNode("button", {
                  class: "text-red-400 hover:text-red-600",
                  onClick: _cache[7] || (_cache[7] = ($event) => imageError.value = "")
                }, [
                  createVNode(unref(X), { class: "h-3.5 w-3.5" })
                ])
              ])) : createCommentVNode("", true),
              createBaseVNode("div", _hoisted_33, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(imageSlots.value, (slot, i) => {
                  return openBlock(), createElementBlock("div", {
                    key: slot.id,
                    class: normalizeClass(["rounded-xl border border-divider p-4", slot.keep && slot.image ? "border-green-200 dark:border-green-800 bg-green-50/30 dark:bg-green-900/10" : "border-amber-200 dark:border-amber-800 bg-amber-50/30 dark:bg-amber-900/10"])
                  }, [
                    createBaseVNode("div", _hoisted_34, [
                      createBaseVNode("span", _hoisted_35, "#" + toDisplayString(i + 1) + " " + toDisplayString(slot.heading ? `· ${slot.heading}` : ""), 1),
                      createBaseVNode("div", _hoisted_36, [
                        createBaseVNode("label", _hoisted_37, [
                          withDirectives(createBaseVNode("input", {
                            type: "checkbox",
                            "onUpdate:modelValue": ($event) => slot.keep = $event,
                            class: "h-3.5 w-3.5 rounded border-gray-300 text-green-600",
                            disabled: !slot.image
                          }, null, 8, _hoisted_38), [
                            [vModelCheckbox, slot.keep]
                          ]),
                          createBaseVNode("span", {
                            class: normalizeClass(slot.keep ? "text-green-600" : "text-amber-600")
                          }, toDisplayString(slot.keep ? "保留" : "生成"), 3)
                        ]),
                        createBaseVNode("button", {
                          class: "rounded p-1 text-hint hover:text-red-500 transition-colors",
                          onClick: ($event) => removeSlot(slot.id)
                        }, [
                          createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                        ], 8, _hoisted_39)
                      ])
                    ]),
                    slot.image ? (openBlock(), createElementBlock("div", _hoisted_40, [
                      createBaseVNode("img", {
                        src: slot.image.image_url,
                        class: "w-full h-40 object-cover",
                        alt: slot.prompt
                      }, null, 8, _hoisted_41)
                    ])) : (openBlock(), createElementBlock("div", _hoisted_42, toDisplayString(generating.value ? "正在生成..." : "点击下方「生成图片」创建"), 1)),
                    createBaseVNode("div", _hoisted_43, [
                      _cache[27] || (_cache[27] = createBaseVNode("label", { class: "mb-1 block text-xs font-medium text-hint" }, "描述文字", -1)),
                      withDirectives(createBaseVNode("textarea", {
                        "onUpdate:modelValue": ($event) => slot.prompt = $event,
                        class: "w-full rounded-lg border border-gray-300 dark:border-gray-600 bg-card px-3 py-1.5 text-xs focus:border-purple-500 outline-none resize-none",
                        rows: "2"
                      }, null, 8, _hoisted_44), [
                        [vModelText, slot.prompt]
                      ])
                    ]),
                    createBaseVNode("div", _hoisted_45, [
                      _cache[29] || (_cache[29] = createBaseVNode("label", { class: "text-xs font-medium text-hint flex-shrink-0" }, "尺寸:", -1)),
                      withDirectives(createBaseVNode("select", {
                        "onUpdate:modelValue": ($event) => slot.size = $event,
                        class: "rounded border border-gray-300 dark:border-gray-600 bg-card px-2 py-1 text-xs focus:border-purple-500 outline-none"
                      }, [..._cache[28] || (_cache[28] = [
                        createBaseVNode("option", { value: "1024x1024" }, "1:1 正方形", -1),
                        createBaseVNode("option", { value: "1792x1024" }, "16:9 横版", -1),
                        createBaseVNode("option", { value: "1024x1792" }, "9:16 竖版", -1)
                      ])], 8, _hoisted_46), [
                        [vModelSelect, slot.size]
                      ])
                    ])
                  ], 2);
                }), 128)),
                createBaseVNode("button", {
                  class: "flex w-full items-center justify-center gap-1 rounded-lg border-2 border-dashed border-gray-300 dark:border-gray-600 py-3 text-sm text-hint hover:border-purple-400 hover:text-purple-600 transition-colors",
                  onClick: addSlot
                }, [
                  createVNode(unref(Sparkles), { class: "h-4 w-4" }),
                  _cache[30] || (_cache[30] = createTextVNode(" 添加图片位 ", -1))
                ]),
                imageSlots.value.length > 0 ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  class: "btn btn-secondary w-full justify-center",
                  disabled: analyzing.value,
                  onClick: analyzeAndSuggest
                }, [
                  !analyzing.value ? (openBlock(), createBlock(unref(WandSparkles), {
                    key: 0,
                    class: "h-4 w-4"
                  })) : (openBlock(), createBlock(unref(LoaderCircle), {
                    key: 1,
                    class: "h-4 w-4 animate-spin"
                  })),
                  createTextVNode(" " + toDisplayString(analyzing.value ? "分析中..." : "重新分析文章"), 1)
                ], 8, _hoisted_47)) : createCommentVNode("", true)
              ]),
              createBaseVNode("div", _hoisted_48, [
                createBaseVNode("button", {
                  class: "btn btn-secondary flex-1 justify-center py-2.5",
                  onClick: _cache[8] || (_cache[8] = ($event) => showImageDrawer.value = false)
                }, " 取消 "),
                createBaseVNode("button", {
                  class: "flex-1 inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 py-2.5 text-sm font-medium text-white hover:bg-purple-500 disabled:opacity-50 transition-all",
                  disabled: generating.value || !imageSlots.value.filter((s) => !s.keep).length || !selectedImageModelId.value,
                  onClick: generateImages
                }, [
                  generating.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                    key: 0,
                    class: "h-4 w-4 animate-spin"
                  })) : (openBlock(), createBlock(unref(Sparkles), {
                    key: 1,
                    class: "h-4 w-4"
                  })),
                  createTextVNode(" " + toDisplayString(generating.value ? "生成中..." : `生成图片 (${imageSlots.value.filter((s) => !s.keep).length})`), 1)
                ], 8, _hoisted_49),
                createBaseVNode("button", {
                  class: "btn btn-primary flex-1 justify-center py-2.5",
                  disabled: !imageSlots.value.filter((s) => s.keep && s.image).length,
                  onClick: insertImagesIntoArticle
                }, " 插入文章 (" + toDisplayString(imageSlots.value.filter((s) => s.keep && s.image).length) + ") ", 9, _hoisted_50)
              ])
            ])
          ])) : createCommentVNode("", true)
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showPublishDialog.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm",
            onClick: _cache[11] || (_cache[11] = withModifiers(($event) => showPublishDialog.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_51, [
              _cache[34] || (_cache[34] = createBaseVNode("h2", { class: "text-lg font-semibold text-title mb-4" }, "发布到微信公众号草稿箱", -1)),
              !wechatAccounts.value.length ? (openBlock(), createElementBlock("div", _hoisted_52, [
                _cache[32] || (_cache[32] = createBaseVNode("p", { class: "text-body mb-4" }, "还没有配置微信账号", -1)),
                createVNode(_component_router_link, {
                  to: "/wechat-accounts",
                  class: "text-primary-600 hover:text-primary-500 font-medium"
                }, {
                  default: withCtx(() => [..._cache[31] || (_cache[31] = [
                    createTextVNode("去配置微信账号 →", -1)
                  ])]),
                  _: 1
                })
              ])) : (openBlock(), createElementBlock("div", _hoisted_53, [
                _cache[33] || (_cache[33] = createBaseVNode("p", { class: "text-sm text-hint" }, "选择要发布到的微信账号（文章将存入对应公众号的草稿箱）：", -1)),
                (openBlock(true), createElementBlock(Fragment, null, renderList(wechatAccounts.value, (account) => {
                  return openBlock(), createElementBlock("label", {
                    key: account.id,
                    class: normalizeClass(["flex items-center gap-3 rounded-lg border border-divider p-3 cursor-pointer transition-colors hover:bg-canvas", selectedAccountIds.value.includes(account.id) ? "border-primary-400 bg-primary-50/50 dark:bg-primary-900/10" : ""])
                  }, [
                    withDirectives(createBaseVNode("input", {
                      type: "checkbox",
                      value: account.id,
                      "onUpdate:modelValue": _cache[9] || (_cache[9] = ($event) => selectedAccountIds.value = $event),
                      class: "h-4 w-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    }, null, 8, _hoisted_54), [
                      [vModelCheckbox, selectedAccountIds.value]
                    ]),
                    createBaseVNode("div", null, [
                      createBaseVNode("p", _hoisted_55, toDisplayString(account.name), 1),
                      createBaseVNode("p", _hoisted_56, "AppId: " + toDisplayString(account.appid), 1)
                    ])
                  ], 2);
                }), 128))
              ])),
              publishResults.value.length ? (openBlock(), createElementBlock("div", _hoisted_57, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(publishResults.value, (r) => {
                  return openBlock(), createElementBlock("div", {
                    key: r.account_id,
                    class: normalizeClass(["flex items-center gap-2 rounded-lg px-3 py-2 text-sm", r.status === "success" ? "bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400" : "bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400"])
                  }, [
                    r.status === "success" ? (openBlock(), createBlock(unref(CircleCheck), {
                      key: 0,
                      class: "h-4 w-4 flex-shrink-0"
                    })) : (openBlock(), createBlock(unref(CircleX), {
                      key: 1,
                      class: "h-4 w-4 flex-shrink-0"
                    })),
                    createBaseVNode("span", null, toDisplayString(r.account_name) + "：" + toDisplayString(r.status === "success" ? "已推送到草稿箱" : r.error || "发布失败"), 1)
                  ], 2);
                }), 128))
              ])) : createCommentVNode("", true),
              createBaseVNode("div", _hoisted_58, [
                createBaseVNode("button", {
                  class: "btn btn-secondary",
                  onClick: _cache[10] || (_cache[10] = ($event) => showPublishDialog.value = false)
                }, toDisplayString(publishResults.value.length ? "关闭" : "取消"), 1),
                wechatAccounts.value.length ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  class: "btn btn-primary",
                  disabled: !selectedAccountIds.value.length || publishing.value,
                  onClick: publishToWechat
                }, [
                  publishing.value ? (openBlock(), createBlock(unref(LoaderCircle), {
                    key: 0,
                    class: "h-4 w-4 animate-spin"
                  })) : (openBlock(), createBlock(unref(Send), {
                    key: 1,
                    class: "h-4 w-4"
                  })),
                  createTextVNode(" " + toDisplayString(publishing.value ? "发布中..." : "推送到草稿箱"), 1)
                ], 8, _hoisted_59)) : createCommentVNode("", true)
              ])
            ])
          ])) : createCommentVNode("", true)
        ]))
      ])) : (openBlock(), createElementBlock("div", _hoisted_60, [
        createVNode(unref(FileText), { class: "mb-3 h-12 w-12 text-gray-200 dark:text-gray-600" }),
        _cache[35] || (_cache[35] = createBaseVNode("p", { class: "text-body" }, "文章不存在", -1)),
        createBaseVNode("button", {
          class: "mt-4 text-primary-600 hover:text-primary-500",
          onClick: _cache[12] || (_cache[12] = ($event) => unref(router).push("/articles"))
        }, "返回列表")
      ]));
    };
  }
});
export {
  _sfc_main as default
};
