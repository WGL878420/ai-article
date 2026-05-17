import { B as createLucideIcon, d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, a2 as Music, t as toDisplayString, aa as Pen, i as createTextVNode, x as withDirectives, y as vModelText, R as withKeys, h as createBlock, g as createCommentVNode, F as Fragment, j as renderList, w as withCtx, s as normalizeClass, n as normalizeStyle, T as Transition, p as ref, A as computed, m as useRouter, V as withModifiers, _ as _export_sfc } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { S as Sparkles } from "./sparkles-DsyNOLBY.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
import { S as Search } from "./search-IaKtEsUF.js";
import { P as Play } from "./play-CDo_IIt8.js";
import { D as Download } from "./download-bTIrpyKa.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Pause = createLucideIcon("pause", [
  ["rect", { x: "14", y: "3", width: "5", height: "18", rx: "1", key: "kaeet6" }],
  ["rect", { x: "5", y: "3", width: "5", height: "18", rx: "1", key: "1wsw3u" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Repeat = createLucideIcon("repeat", [
  ["path", { d: "m17 2 4 4-4 4", key: "nntrym" }],
  ["path", { d: "M3 11v-1a4 4 0 0 1 4-4h14", key: "84bu3i" }],
  ["path", { d: "m7 22-4-4 4-4", key: "1wqhfi" }],
  ["path", { d: "M21 13v1a4 4 0 0 1-4 4H3", key: "1rx37r" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const SkipForward = createLucideIcon("skip-forward", [
  ["path", { d: "M21 4v16", key: "7j8fe9" }],
  [
    "path",
    {
      d: "M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z",
      key: "zs4d6"
    }
  ]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const SkipBack = createLucideIcon("skip-back", [
  [
    "path",
    {
      d: "M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z",
      key: "15892j"
    }
  ],
  ["path", { d: "M3 20V4", key: "1ptbpl" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Volume2 = createLucideIcon("volume-2", [
  [
    "path",
    {
      d: "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z",
      key: "uqj9uw"
    }
  ],
  ["path", { d: "M16 9a5 5 0 0 1 0 6", key: "1q6k2b" }],
  ["path", { d: "M19.364 18.364a9 9 0 0 0 0-12.728", key: "ijwkga" }]
]);
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = { class: "flex items-center gap-2" };
const _hoisted_4 = { class: "text-sm text-hint" };
const _hoisted_5 = { class: "card border border-divider p-5" };
const _hoisted_6 = { class: "font-display text-base font-semibold text-title mb-4 flex items-center gap-2" };
const _hoisted_7 = { class: "space-y-3" };
const _hoisted_8 = { class: "flex items-end gap-3" };
const _hoisted_9 = { class: "flex-1" };
const _hoisted_10 = ["disabled"];
const _hoisted_11 = {
  key: 0,
  class: "mt-3 text-sm text-red-500"
};
const _hoisted_12 = { class: "flex items-center gap-3" };
const _hoisted_13 = { class: "relative flex-1 max-w-sm" };
const _hoisted_14 = {
  key: 0,
  class: "space-y-3"
};
const _hoisted_15 = {
  key: 1,
  class: "space-y-2"
};
const _hoisted_16 = ["onClick"];
const _hoisted_17 = { class: "flex-shrink-0" };
const _hoisted_18 = {
  key: 1,
  class: "flex h-10 w-10 items-center justify-center rounded-full bg-red-100 text-red-500"
};
const _hoisted_19 = {
  key: 2,
  class: "flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-hint"
};
const _hoisted_20 = { class: "flex-1 min-w-0" };
const _hoisted_21 = { class: "text-sm font-medium text-title truncate" };
const _hoisted_22 = { class: "flex items-center gap-2 mt-0.5" };
const _hoisted_23 = { class: "text-xs text-hint" };
const _hoisted_24 = {
  key: 0,
  class: "text-xs text-red-500 mt-0.5 truncate"
};
const _hoisted_25 = { class: "flex items-center gap-1 flex-shrink-0" };
const _hoisted_26 = {
  key: 0,
  class: "text-xs text-hint mr-1"
};
const _hoisted_27 = ["href"];
const _hoisted_28 = ["onClick"];
const _hoisted_29 = {
  key: 2,
  class: "flex flex-col items-center py-20 text-center"
};
const _hoisted_30 = {
  key: 0,
  class: "fixed bottom-0 inset-x-0 z-40 bg-card border-t border-divider shadow-2xl"
};
const _hoisted_31 = { class: "max-w-5xl mx-auto flex items-center gap-4 px-6 py-3" };
const _hoisted_32 = { class: "w-40 min-w-0 flex-shrink-0" };
const _hoisted_33 = { class: "text-sm font-medium text-title truncate" };
const _hoisted_34 = { class: "text-xs text-hint truncate" };
const _hoisted_35 = { class: "flex-1 flex flex-col items-center gap-1" };
const _hoisted_36 = { class: "flex items-center gap-3" };
const _hoisted_37 = {
  key: 0,
  class: "absolute text-[8px] font-bold -mt-1"
};
const _hoisted_38 = { class: "text-xs text-hint min-w-[80px] text-center" };
const _hoisted_39 = { class: "w-full flex items-center gap-2" };
const _hoisted_40 = { class: "text-[10px] text-hint w-8 text-right" };
const _hoisted_41 = { class: "text-[10px] text-hint w-8" };
const _hoisted_42 = { class: "w-32 flex items-center gap-2 flex-shrink-0" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "MusicList",
  setup(__props) {
    const musicList = ref([]);
    const loading = ref(true);
    const searchQuery = ref("");
    const generating = ref(false);
    const generateForm = ref({ prompt: "", lyrics: "" });
    const generateError = ref("");
    const router = useRouter();
    const audioRef = ref(null);
    const currentTrack = ref(null);
    const isPlaying = ref(false);
    const currentTime = ref(0);
    const duration = ref(0);
    const volume = ref(1);
    const loopMode = ref("none");
    const filtered = computed(() => {
      if (!searchQuery.value) return musicList.value;
      const q = searchQuery.value.toLowerCase();
      return musicList.value.filter((m) => m.prompt.includes(q) || (m.lyrics || "").includes(q));
    });
    onMounted(fetchMusic);
    async function fetchMusic() {
      try {
        const res = await axios.get("/api/music?pageSize=200");
        musicList.value = res.data.data?.list || [];
      } catch {
      }
      loading.value = false;
    }
    async function generate() {
      if (!generateForm.value.prompt.trim()) return;
      generateError.value = "";
      generating.value = true;
      try {
        const res = await axios.post("/api/music/generate", generateForm.value);
        musicList.value.unshift(res.data.data);
        generateForm.value.prompt = "";
        generateForm.value.lyrics = "";
      } catch (e) {
        generateError.value = e?.response?.data?.message || e.message || "生成失败";
      } finally {
        generating.value = false;
      }
    }
    async function remove(id) {
      if (!confirm("确定删除这条音乐？")) return;
      try {
        await axios.delete(`/api/music/${id}`);
        if (currentTrack.value?.id === id) stopPlayback();
        musicList.value = musicList.value.filter((m) => m.id !== id);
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
    function formatTime(seconds) {
      if (!isFinite(seconds) || seconds < 0) return "0:00";
      const m = Math.floor(seconds / 60);
      const s = Math.floor(seconds % 60);
      return `${m}:${s.toString().padStart(2, "0")}`;
    }
    function playTrack(track) {
      if (!track.audio_url) return;
      currentTrack.value = track;
      if (!audioRef.value) {
        audioRef.value = new Audio();
        audioRef.value.addEventListener("timeupdate", () => {
          currentTime.value = audioRef.value?.currentTime || 0;
        });
        audioRef.value.addEventListener("loadedmetadata", () => {
          duration.value = audioRef.value?.duration || 0;
        });
        audioRef.value.addEventListener("ended", () => {
          if (loopMode.value === "one") {
            if (audioRef.value) {
              audioRef.value.currentTime = 0;
              audioRef.value.play();
            }
          } else if (loopMode.value === "all") {
            playNext();
          } else {
            isPlaying.value = false;
          }
        });
        audioRef.value.addEventListener("play", () => {
          isPlaying.value = true;
        });
        audioRef.value.addEventListener("pause", () => {
          isPlaying.value = false;
        });
      }
      audioRef.value.src = track.audio_url;
      audioRef.value.volume = volume.value;
      audioRef.value.play();
    }
    function togglePlay() {
      if (!audioRef.value) return;
      if (isPlaying.value) {
        audioRef.value.pause();
      } else {
        audioRef.value.play();
      }
    }
    function stopPlayback() {
      if (audioRef.value) {
        audioRef.value.pause();
        audioRef.value.src = "";
      }
      currentTrack.value = null;
      isPlaying.value = false;
      currentTime.value = 0;
      duration.value = 0;
    }
    function playNext() {
      if (!currentTrack.value) return;
      const completed = musicList.value.filter((m) => m.audio_url && m.status === "completed");
      const idx = completed.findIndex((m) => m.id === currentTrack.value.id);
      if (idx < completed.length - 1) {
        playTrack(completed[idx + 1]);
      }
    }
    function playPrev() {
      if (!currentTrack.value) return;
      const completed = musicList.value.filter((m) => m.audio_url && m.status === "completed");
      const idx = completed.findIndex((m) => m.id === currentTrack.value.id);
      if (idx > 0) {
        playTrack(completed[idx - 1]);
      }
    }
    function seek(e) {
      if (!audioRef.value || !duration.value) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = (e.clientX - rect.left) / rect.width;
      audioRef.value.currentTime = ratio * duration.value;
      currentTime.value = audioRef.value.currentTime;
    }
    function setVolume(e) {
      const rect = e.currentTarget.getBoundingClientRect();
      volume.value = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      if (audioRef.value) audioRef.value.volume = volume.value;
    }
    function toggleLoop() {
      if (loopMode.value === "none") loopMode.value = "one";
      else if (loopMode.value === "one") loopMode.value = "all";
      else loopMode.value = "none";
    }
    function goLyrics() {
      router.push("/lyrics");
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", _hoisted_3, [
            createVNode(unref(Music), { class: "h-6 w-6 text-cyan-500" }),
            _cache[4] || (_cache[4] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "音乐管理", -1)),
            createBaseVNode("span", _hoisted_4, "(" + toDisplayString(musicList.value.length) + " 首)", 1)
          ]),
          createBaseVNode("button", {
            class: "btn bg-rose-600 text-white hover:bg-rose-500 px-3 py-1.5",
            onClick: goLyrics
          }, [
            createVNode(unref(Pen), { class: "h-4 w-4" }),
            _cache[5] || (_cache[5] = createTextVNode("歌词管理 ", -1))
          ])
        ]),
        createBaseVNode("div", _hoisted_5, [
          createBaseVNode("h2", _hoisted_6, [
            createVNode(unref(Sparkles), { class: "h-4 w-4 text-cyan-500" }),
            _cache[6] || (_cache[6] = createTextVNode("生成音乐 ", -1))
          ]),
          createBaseVNode("div", _hoisted_7, [
            createBaseVNode("div", _hoisted_8, [
              createBaseVNode("div", _hoisted_9, [
                _cache[7] || (_cache[7] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, "音乐描述", -1)),
                withDirectives(createBaseVNode("input", {
                  "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => generateForm.value.prompt = $event),
                  class: "input",
                  placeholder: "如：独立民谣,忧郁,内省,独自漫步,咖啡馆",
                  onKeydown: withKeys(generate, ["enter"])
                }, null, 544), [
                  [vModelText, generateForm.value.prompt]
                ])
              ]),
              createBaseVNode("button", {
                class: "btn bg-cyan-600 text-white hover:bg-cyan-500 disabled:opacity-50 flex-shrink-0",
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
              ], 8, _hoisted_10)
            ]),
            createBaseVNode("div", null, [
              _cache[8] || (_cache[8] = createBaseVNode("label", { class: "mb-1.5 block text-sm font-medium text-body" }, [
                createTextVNode("歌词 "),
                createBaseVNode("span", { class: "text-hint font-normal" }, "(可选，填入歌词引导音乐风格)")
              ], -1)),
              withDirectives(createBaseVNode("textarea", {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => generateForm.value.lyrics = $event),
                rows: "4",
                class: "input font-mono",
                placeholder: "[verse]\n街灯微亮晚风轻抚\n影子拉长独自漫步\n[chorus]\n推开木门香气弥漫"
              }, null, 512), [
                [vModelText, generateForm.value.lyrics]
              ])
            ])
          ]),
          generateError.value ? (openBlock(), createElementBlock("p", _hoisted_11, toDisplayString(generateError.value), 1)) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", _hoisted_12, [
          createBaseVNode("div", _hoisted_13, [
            createVNode(unref(Search), { class: "absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-hint" }),
            withDirectives(createBaseVNode("input", {
              "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => searchQuery.value = $event),
              class: "input pl-9",
              placeholder: "搜索音乐..."
            }, null, 512), [
              [vModelText, searchQuery.value]
            ])
          ])
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_14, [
          (openBlock(), createElementBlock(Fragment, null, renderList(5, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "h-20 skeleton"
            });
          }), 64))
        ])) : filtered.value.length ? (openBlock(), createElementBlock("div", _hoisted_15, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(filtered.value, (item) => {
            return openBlock(), createElementBlock("div", {
              key: item.id,
              class: normalizeClass(["flex items-center gap-3 card card-hover border border-divider px-4 py-3 cursor-pointer", { "border-cyan-400 bg-cyan-50/50": currentTrack.value?.id === item.id }]),
              onClick: ($event) => item.audio_url ? playTrack(item) : null
            }, [
              createBaseVNode("div", _hoisted_17, [
                item.status === "completed" && item.audio_url ? (openBlock(), createElementBlock("div", {
                  key: 0,
                  class: normalizeClass(["flex h-10 w-10 items-center justify-center rounded-full transition-colors", currentTrack.value?.id === item.id && isPlaying.value ? "bg-cyan-600 text-white" : "bg-cyan-100 text-cyan-700 group-hover:bg-cyan-200"])
                }, [
                  currentTrack.value?.id !== item.id || !isPlaying.value ? (openBlock(), createBlock(unref(Play), {
                    key: 0,
                    class: "h-4 w-4 ml-0.5"
                  })) : (openBlock(), createBlock(unref(LoaderCircle), {
                    key: 1,
                    class: "h-4 w-4 animate-spin"
                  }))
                ], 2)) : item.status === "failed" ? (openBlock(), createElementBlock("div", _hoisted_18, [..._cache[9] || (_cache[9] = [
                  createBaseVNode("span", { class: "text-xs font-bold" }, "!", -1)
                ])])) : (openBlock(), createElementBlock("div", _hoisted_19, [
                  createVNode(unref(LoaderCircle), { class: "h-4 w-4 animate-spin" })
                ]))
              ]),
              createBaseVNode("div", _hoisted_20, [
                createBaseVNode("p", _hoisted_21, toDisplayString(item.prompt), 1),
                createBaseVNode("div", _hoisted_22, [
                  createBaseVNode("span", {
                    class: normalizeClass(["tag", item.status === "completed" ? "tag-emerald" : item.status === "failed" ? "tag-red" : "tag-amber"])
                  }, toDisplayString(item.status === "completed" ? "已完成" : item.status === "failed" ? "失败" : "生成中"), 3),
                  createBaseVNode("span", _hoisted_23, toDisplayString(item.provider) + " · " + toDisplayString(item.audio_format?.toUpperCase()) + " · " + toDisplayString(formatDate(item.createdAt)), 1)
                ]),
                item.error_message ? (openBlock(), createElementBlock("p", _hoisted_24, toDisplayString(item.error_message), 1)) : createCommentVNode("", true)
              ]),
              createBaseVNode("div", _hoisted_25, [
                item.duration ? (openBlock(), createElementBlock("span", _hoisted_26, toDisplayString(formatTime(item.duration)), 1)) : createCommentVNode("", true),
                item.audio_url ? (openBlock(), createElementBlock("button", {
                  key: 1,
                  class: "rounded-lg p-1.5 text-hint hover:text-primary-600 hover:bg-primary-50 transition-colors",
                  title: "下载",
                  onClick: _cache[3] || (_cache[3] = withModifiers(() => {
                  }, ["stop"]))
                }, [
                  createBaseVNode("a", {
                    href: item.audio_url,
                    target: "_blank",
                    download: "",
                    class: "flex"
                  }, [
                    createVNode(unref(Download), { class: "h-3.5 w-3.5" })
                  ], 8, _hoisted_27)
                ])) : createCommentVNode("", true),
                createBaseVNode("button", {
                  class: "rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 transition-colors",
                  title: "删除",
                  onClick: withModifiers(($event) => remove(item.id), ["stop"])
                }, [
                  createVNode(unref(Trash2), { class: "h-3.5 w-3.5" })
                ], 8, _hoisted_28)
              ])
            ], 10, _hoisted_16);
          }), 128))
        ])) : (openBlock(), createElementBlock("div", _hoisted_29, [
          createVNode(unref(Music), { class: "mb-4 h-14 w-14 text-gray-200" }),
          _cache[10] || (_cache[10] = createBaseVNode("p", { class: "text-hint font-medium mb-1" }, "暂无生成的音乐", -1)),
          _cache[11] || (_cache[11] = createBaseVNode("p", { class: "text-sm text-hint" }, "使用上方的「生成音乐」功能创建你的第一首音乐", -1))
        ])),
        createVNode(Transition, { name: "slide-up" }, {
          default: withCtx(() => [
            currentTrack.value ? (openBlock(), createElementBlock("div", _hoisted_30, [
              createBaseVNode("div", _hoisted_31, [
                createBaseVNode("div", _hoisted_32, [
                  createBaseVNode("p", _hoisted_33, toDisplayString(currentTrack.value.prompt), 1),
                  createBaseVNode("p", _hoisted_34, toDisplayString(currentTrack.value.provider) + " · " + toDisplayString(currentTrack.value.audio_format?.toUpperCase()), 1)
                ]),
                createBaseVNode("div", _hoisted_35, [
                  createBaseVNode("div", _hoisted_36, [
                    createBaseVNode("button", {
                      class: normalizeClass(["rounded p-1 transition-colors", loopMode.value !== "none" ? "text-cyan-600" : "text-hint hover:text-body"]),
                      title: "循环模式",
                      onClick: toggleLoop
                    }, [
                      createVNode(unref(Repeat), { class: "h-4 w-4" }),
                      loopMode.value === "one" ? (openBlock(), createElementBlock("span", _hoisted_37, "1")) : createCommentVNode("", true)
                    ], 2),
                    createBaseVNode("button", {
                      class: "rounded p-1 text-hint hover:text-body transition-colors",
                      title: "上一首",
                      onClick: playPrev
                    }, [
                      createVNode(unref(SkipBack), { class: "h-4 w-4" })
                    ]),
                    createBaseVNode("button", {
                      class: "flex h-10 w-10 items-center justify-center rounded-full bg-cyan-600 text-white hover:bg-cyan-500 transition-all active:scale-95",
                      onClick: togglePlay
                    }, [
                      isPlaying.value ? (openBlock(), createBlock(unref(Pause), {
                        key: 0,
                        class: "h-5 w-5"
                      })) : (openBlock(), createBlock(unref(Play), {
                        key: 1,
                        class: "h-5 w-5 ml-0.5"
                      }))
                    ]),
                    createBaseVNode("button", {
                      class: "rounded p-1 text-hint hover:text-body transition-colors",
                      title: "下一首",
                      onClick: playNext
                    }, [
                      createVNode(unref(SkipForward), { class: "h-4 w-4" })
                    ]),
                    createBaseVNode("span", _hoisted_38, toDisplayString(formatTime(currentTime.value)) + " / " + toDisplayString(formatTime(duration.value)), 1)
                  ]),
                  createBaseVNode("div", _hoisted_39, [
                    createBaseVNode("span", _hoisted_40, toDisplayString(formatTime(currentTime.value)), 1),
                    createBaseVNode("div", {
                      class: "flex-1 h-1.5 bg-gray-200 rounded-full cursor-pointer group relative",
                      onClick: seek
                    }, [
                      createBaseVNode("div", {
                        class: "absolute inset-y-0 left-0 bg-cyan-500 rounded-full transition-all",
                        style: normalizeStyle({ width: duration.value ? currentTime.value / duration.value * 100 + "%" : "0%" })
                      }, null, 4),
                      createBaseVNode("div", {
                        class: "absolute top-1/2 -translate-y-1/2 h-3 w-3 bg-cyan-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow",
                        style: normalizeStyle({ left: duration.value ? `calc(${currentTime.value / duration.value * 100}% - 6px)` : "0%" })
                      }, null, 4)
                    ]),
                    createBaseVNode("span", _hoisted_41, toDisplayString(formatTime(duration.value)), 1)
                  ])
                ]),
                createBaseVNode("div", _hoisted_42, [
                  createVNode(unref(Volume2), { class: "h-4 w-4 text-hint" }),
                  createBaseVNode("div", {
                    class: "flex-1 h-1.5 bg-gray-200 rounded-full cursor-pointer relative",
                    onClick: setVolume
                  }, [
                    createBaseVNode("div", {
                      class: "absolute inset-y-0 left-0 bg-gray-600 rounded-full",
                      style: normalizeStyle({ width: volume.value * 100 + "%" })
                    }, null, 4)
                  ])
                ]),
                createBaseVNode("button", {
                  class: "flex-shrink-0 rounded-lg p-1.5 text-hint hover:text-red-500 hover:bg-red-50 transition-colors",
                  title: "关闭播放器",
                  onClick: stopPlayback
                }, [..._cache[12] || (_cache[12] = [
                  createBaseVNode("span", { class: "text-lg leading-none" }, "×", -1)
                ])])
              ])
            ])) : createCommentVNode("", true)
          ]),
          _: 1
        })
      ]);
    };
  }
});
const MusicList = /* @__PURE__ */ _export_sfc(_sfc_main, [["__scopeId", "data-v-990c6da2"]]);
export {
  MusicList as default
};
