import { d as defineComponent, o as onMounted, a as onUnmounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, w as withCtx, n as normalizeStyle, g as createCommentVNode, h as createBlock, r as resolveDynamicComponent, t as toDisplayString, u as unref, i as createTextVNode, T as Transition, F as Fragment, j as renderList, I as Image, P as PenLine, k as FileText, l as Flame, m as useRouter, p as ref, q as resolveComponent, s as normalizeClass, _ as _export_sfc } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { S as Sparkles } from "./sparkles-DsyNOLBY.js";
import { Z as Zap } from "./zap-DjIFhv4e.js";
import { T as TrendingUp } from "./trending-up-DQhenLuB.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
const _hoisted_1 = { class: "space-y-5" };
const _hoisted_2 = { class: "relative overflow-hidden rounded-2xl bg-[#F3F1ED] dark:bg-slate-800 mb-5 group/carousel" };
const _hoisted_3 = { class: "relative h-64" };
const _hoisted_4 = {
  key: 1,
  class: "absolute inset-0 bg-gradient-to-r from-[#F3F1ED]/90 via-[#F3F1ED]/60 to-[#F3F1ED]/40 dark:from-slate-800/95 dark:via-slate-800/70 dark:to-slate-800/50"
};
const _hoisted_5 = { class: "relative z-10 max-w-xl" };
const _hoisted_6 = { class: "mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white/70 dark:bg-white/10 backdrop-blur" };
const _hoisted_7 = { class: "mb-3 font-display text-3xl font-bold text-title tracking-tight" };
const _hoisted_8 = { class: "mb-6 text-base text-body leading-relaxed" };
const _hoisted_9 = { class: "absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-1.5 z-10" };
const _hoisted_10 = ["onClick"];
const _hoisted_11 = ["disabled"];
const _hoisted_12 = {
  key: 0,
  class: "absolute inset-0 z-20 flex items-center justify-center bg-[#F3F1ED]/60 dark:bg-slate-800/60 backdrop-blur-sm"
};
const _hoisted_13 = { class: "flex flex-col items-center gap-3" };
const _hoisted_14 = { class: "text-sm text-body" };
const _hoisted_15 = { class: "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-5" };
const _hoisted_16 = { class: "card p-4" };
const _hoisted_17 = { class: "font-display text-2xl font-bold text-title" };
const _hoisted_18 = { class: "card p-4" };
const _hoisted_19 = { class: "font-display text-2xl font-bold text-title" };
const _hoisted_20 = { class: "card p-4" };
const _hoisted_21 = { class: "font-display text-2xl font-bold text-emerald-600" };
const _hoisted_22 = { class: "card p-4 flex flex-col justify-center gap-1.5" };
const _hoisted_23 = { class: "card p-4" };
const _hoisted_24 = { class: "mb-4 flex items-center justify-between" };
const _hoisted_25 = {
  key: 0,
  class: "space-y-3"
};
const _hoisted_26 = {
  key: 1,
  class: "divide-y divide-divider"
};
const _hoisted_27 = { class: "min-w-0 flex-1" };
const _hoisted_28 = { class: "truncate text-sm font-medium text-title" };
const _hoisted_29 = { class: "mt-0.5 text-xs text-hint" };
const _hoisted_30 = {
  key: 2,
  class: "flex flex-col items-center py-8 text-center"
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "Dashboard",
  setup(__props) {
    const router = useRouter();
    const stats = ref({ totalArticles: 0, todayGenerated: 0, publishSuccessRate: 0, monthlyCost: 0 });
    const recentArticles = ref([]);
    const loading = ref(true);
    const carouselSlides = [
      {
        title: "AI 智能写作",
        subtitle: "从热点发现到文章发布，一条流水线走完",
        icon: Sparkles,
        action: "开始写作",
        actionPath: "/write",
        prompt: "A modern minimalist workspace with warm ambient lighting, a sleek laptop on a wooden desk showing flowing text, ink brush calligraphy elements floating in the air, editorial magazine style, soft cream and deep blue tones, wide cinematic composition",
        size: "1792x1024"
      },
      {
        title: "多平台一键发布",
        subtitle: "支持微信公众号、知乎、CSDN 等 20+ 平台",
        icon: Zap,
        action: "配置平台",
        actionPath: "/platforms",
        prompt: "Abstract network of glowing connection nodes spreading outward like ripples, representing multi-platform publishing, warm golden and teal gradient, soft focus background, editorial design aesthetic, wide banner composition",
        size: "1792x1024"
      },
      {
        title: "实时热点感知",
        subtitle: "微博、知乎、百度多源热搜，发现最佳选题",
        icon: TrendingUp,
        action: "浏览热点",
        actionPath: "/hot",
        prompt: "Dynamic data visualization with flowing heat map waves in amber and coral tones, trending upward curves, abstract news feed particles streaming, editorial magazine layout style, warm paper texture background, wide cinematic banner",
        size: "1792x1024"
      }
    ];
    const currentSlide = ref(0);
    let slideTimer = null;
    function nextSlide() {
      currentSlide.value = (currentSlide.value + 1) % carouselSlides.length;
    }
    function goSlide(i) {
      currentSlide.value = i;
    }
    const carouselImages = ref(["", "", ""]);
    const generatingImages = ref(false);
    const genStatus = ref("");
    async function loadCarouselImages() {
      try {
        const res = await axios.get("/api/carousel");
        const images = res.data.data || [];
        if (images.length) {
          const urls = ["", "", ""];
          images.forEach((img) => {
            if (img.slide_index >= 0 && img.slide_index < 3) {
              urls[img.slide_index] = img.image_url;
            }
          });
          carouselImages.value = urls;
          return;
        }
      } catch {
      }
      try {
        const cached = localStorage.getItem("carousel-bg-images");
        if (cached) {
          const urls = JSON.parse(cached);
          if (urls.length === 3 && urls.some((u) => u && u.startsWith("http"))) {
            carouselImages.value = urls;
            const images = urls.map((url, i) => ({
              slide_index: i,
              title: carouselSlides[i].title,
              image_url: url,
              prompt: carouselSlides[i].prompt,
              size: carouselSlides[i].size
            })).filter((img) => img.image_url);
            if (images.length) {
              await axios.post("/api/carousel", { images });
              localStorage.removeItem("carousel-bg-images");
              localStorage.removeItem("carousel-bg-date");
            }
          }
        }
      } catch {
      }
    }
    async function generateCarouselImages() {
      generatingImages.value = true;
      genStatus.value = "正在生成背景图...";
      const images = [];
      try {
        for (let i = 0; i < carouselSlides.length; i++) {
          genStatus.value = `正在生成第 ${i + 1}/3 张背景图...`;
          const res = await axios.post("/api/images/generate", {
            prompt: carouselSlides[i].prompt,
            size: carouselSlides[i].size,
            n: 1
          });
          const data = res.data.data;
          if (data?.urls?.[0]) {
            carouselImages.value[i] = data.urls[0];
            images.push({
              slide_index: i,
              title: carouselSlides[i].title,
              image_url: data.urls[0],
              prompt: carouselSlides[i].prompt,
              size: carouselSlides[i].size
            });
          }
        }
        if (images.length) {
          await axios.post("/api/carousel", { images });
        }
        genStatus.value = "";
      } catch (e) {
        genStatus.value = e?.response?.data?.message || "生成失败，请检查图片模型配置";
      }
      generatingImages.value = false;
    }
    onMounted(async () => {
      loadCarouselImages();
      try {
        const [statsRes, articlesRes] = await Promise.all([
          axios.get("/api/stats/overview"),
          axios.get("/api/articles?pageSize=5")
        ]);
        const s = statsRes.data.data;
        stats.value = {
          totalArticles: s.totalArticles || 0,
          todayGenerated: s.todayGenerated || 0,
          publishSuccessRate: s.publishSuccessRate || 0,
          monthlyCost: s.monthlyCost || 0
        };
        recentArticles.value = articlesRes.data.data?.rows || articlesRes.data.data?.list || [];
      } catch {
      }
      loading.value = false;
      slideTimer = setInterval(nextSlide, 4e3);
    });
    onUnmounted(() => {
      if (slideTimer) clearInterval(slideTimer);
    });
    return (_ctx, _cache) => {
      const _component_router_link = resolveComponent("router-link");
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(Transition, {
              name: "carousel",
              mode: "out-in"
            }, {
              default: withCtx(() => [
                (openBlock(), createElementBlock("div", {
                  key: currentSlide.value,
                  class: "absolute inset-0 flex items-center px-12 lg:px-16"
                }, [
                  carouselImages.value[currentSlide.value] ? (openBlock(), createElementBlock("div", {
                    key: 0,
                    class: "absolute inset-0 bg-cover bg-center transition-opacity duration-700",
                    style: normalizeStyle({ backgroundImage: `url(${carouselImages.value[currentSlide.value]})` })
                  }, null, 4)) : createCommentVNode("", true),
                  carouselImages.value[currentSlide.value] ? (openBlock(), createElementBlock("div", _hoisted_4)) : createCommentVNode("", true),
                  createBaseVNode("div", _hoisted_5, [
                    createBaseVNode("div", _hoisted_6, [
                      (openBlock(), createBlock(resolveDynamicComponent(carouselSlides[currentSlide.value].icon), { class: "h-5 w-5 text-primary-600 dark:text-primary-400" }))
                    ]),
                    createBaseVNode("h2", _hoisted_7, toDisplayString(carouselSlides[currentSlide.value].title), 1),
                    createBaseVNode("p", _hoisted_8, toDisplayString(carouselSlides[currentSlide.value].subtitle), 1),
                    createBaseVNode("button", {
                      class: "inline-flex items-center gap-2 rounded-xl bg-card px-5 py-2.5 text-sm font-medium text-title shadow-sm hover:shadow-md transition-all active:scale-[0.98]",
                      onClick: _cache[0] || (_cache[0] = ($event) => unref(router).push(carouselSlides[currentSlide.value].actionPath))
                    }, [
                      createTextVNode(toDisplayString(carouselSlides[currentSlide.value].action) + " ", 1),
                      _cache[4] || (_cache[4] = createBaseVNode("span", { class: "text-hint" }, "→", -1))
                    ])
                  ])
                ]))
              ]),
              _: 1
            })
          ]),
          createBaseVNode("div", _hoisted_9, [
            (openBlock(), createElementBlock(Fragment, null, renderList(carouselSlides, (_, i) => {
              return createBaseVNode("button", {
                key: i,
                class: normalizeClass(["h-1 rounded-full transition-all duration-300", i === currentSlide.value ? "w-8 bg-title dark:bg-white" : "w-4 bg-gray-300/80 dark:bg-gray-600"]),
                onClick: ($event) => goSlide(i)
              }, null, 10, _hoisted_10);
            }), 64))
          ]),
          createBaseVNode("button", {
            class: "absolute top-4 right-4 z-20 inline-flex items-center gap-1.5 rounded-lg bg-white/70 dark:bg-black/30 backdrop-blur px-3 py-1.5 text-xs font-medium text-body hover:bg-white dark:hover:bg-black/50 transition-colors",
            disabled: generatingImages.value,
            onClick: generateCarouselImages
          }, [
            generatingImages.value ? (openBlock(), createBlock(unref(LoaderCircle), {
              key: 0,
              class: "h-3 w-3 animate-spin"
            })) : (openBlock(), createBlock(unref(Image), {
              key: 1,
              class: "h-3 w-3"
            })),
            createTextVNode(" " + toDisplayString(generatingImages.value ? genStatus.value : carouselImages.value.some((u) => u) ? "重新生成" : "AI 生成背景图"), 1)
          ], 8, _hoisted_11),
          generatingImages.value ? (openBlock(), createElementBlock("div", _hoisted_12, [
            createBaseVNode("div", _hoisted_13, [
              createVNode(unref(LoaderCircle), { class: "h-8 w-8 animate-spin text-primary-500" }),
              createBaseVNode("span", _hoisted_14, toDisplayString(genStatus.value), 1)
            ])
          ])) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", _hoisted_15, [
          createBaseVNode("div", _hoisted_16, [
            _cache[5] || (_cache[5] = createBaseVNode("p", { class: "mb-0.5 text-xs font-medium text-hint tracking-wide" }, "总文章数", -1)),
            createBaseVNode("p", _hoisted_17, toDisplayString(stats.value.totalArticles), 1)
          ]),
          createBaseVNode("div", _hoisted_18, [
            _cache[6] || (_cache[6] = createBaseVNode("p", { class: "mb-0.5 text-xs font-medium text-hint tracking-wide" }, "今日生成", -1)),
            createBaseVNode("p", _hoisted_19, toDisplayString(stats.value.todayGenerated), 1)
          ]),
          createBaseVNode("div", _hoisted_20, [
            _cache[7] || (_cache[7] = createBaseVNode("p", { class: "mb-0.5 text-xs font-medium text-hint tracking-wide" }, "发布成功率", -1)),
            createBaseVNode("p", _hoisted_21, toDisplayString(stats.value.publishSuccessRate) + "%", 1)
          ]),
          createBaseVNode("div", _hoisted_22, [
            createBaseVNode("button", {
              class: "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-primary-700 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors",
              onClick: _cache[1] || (_cache[1] = ($event) => unref(router).push("/write"))
            }, [
              createVNode(unref(PenLine), { class: "h-4 w-4" }),
              _cache[8] || (_cache[8] = createTextVNode(" AI 智能写作 ", -1))
            ]),
            createBaseVNode("button", {
              class: "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-body hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors",
              onClick: _cache[2] || (_cache[2] = ($event) => unref(router).push("/editor"))
            }, [
              createVNode(unref(FileText), { class: "h-4 w-4" }),
              _cache[9] || (_cache[9] = createTextVNode(" 文章编辑器 ", -1))
            ]),
            createBaseVNode("button", {
              class: "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-amber-700 hover:bg-amber-50 dark:hover:bg-amber-900/20 transition-colors",
              onClick: _cache[3] || (_cache[3] = ($event) => unref(router).push("/hot"))
            }, [
              createVNode(unref(Flame), { class: "h-4 w-4" }),
              _cache[10] || (_cache[10] = createTextVNode(" 热点广场 ", -1))
            ])
          ])
        ]),
        createBaseVNode("div", _hoisted_23, [
          createBaseVNode("div", _hoisted_24, [
            _cache[12] || (_cache[12] = createBaseVNode("h2", { class: "font-display text-lg font-semibold text-title" }, "最近文章", -1)),
            createVNode(_component_router_link, {
              to: "/articles",
              class: "text-sm font-medium text-primary-600 hover:text-primary-500 transition-colors"
            }, {
              default: withCtx(() => [..._cache[11] || (_cache[11] = [
                createTextVNode("查看全部 →", -1)
              ])]),
              _: 1
            })
          ]),
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_25, [
            (openBlock(), createElementBlock(Fragment, null, renderList(3, (i) => {
              return createBaseVNode("div", {
                key: i,
                class: "skeleton h-14"
              });
            }), 64))
          ])) : recentArticles.value.length ? (openBlock(), createElementBlock("div", _hoisted_26, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(recentArticles.value, (a) => {
              return openBlock(), createBlock(_component_router_link, {
                key: a.id,
                to: `/articles/${a.id}`,
                class: "flex items-center justify-between px-2 py-2.5 rounded-lg transition-colors hover:bg-canvas/70"
              }, {
                default: withCtx(() => [
                  createBaseVNode("div", _hoisted_27, [
                    createBaseVNode("p", _hoisted_28, toDisplayString(a.title), 1),
                    createBaseVNode("p", _hoisted_29, toDisplayString(new Date(a.createdAt).toLocaleDateString("zh-CN", { year: "numeric", month: "long", day: "numeric" })), 1)
                  ]),
                  createBaseVNode("span", {
                    class: normalizeClass(["ml-4 flex-shrink-0 tag", a.status === "published" ? "tag-emerald" : a.status === "failed" ? "tag-red" : "tag-amber"])
                  }, toDisplayString(a.status === "published" ? "已发布" : a.status === "failed" ? "失败" : "草稿"), 3)
                ]),
                _: 2
              }, 1032, ["to"]);
            }), 128))
          ])) : (openBlock(), createElementBlock("div", _hoisted_30, [
            createVNode(unref(FileText), { class: "mb-3 h-10 w-10 text-gray-200 dark:text-gray-700" }),
            _cache[13] || (_cache[13] = createBaseVNode("p", { class: "text-sm text-hint" }, "还没有文章，开始创作你的第一篇吧", -1))
          ]))
        ])
      ]);
    };
  }
});
const Dashboard = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-596bd4f9"]]);
export {
  Dashboard as default
};
