import { B as createLucideIcon, d as defineComponent, ab as useAppStore, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, s as normalizeClass, u as unref, i as createTextVNode, h as createBlock, r as resolveDynamicComponent, t as toDisplayString, g as createCommentVNode, F as Fragment, j as renderList, Y as FolderOpen, x as withDirectives, y as vModelText, p as ref, A as computed, a1 as vModelCheckbox, $ as Clock, ac as Monitor, ad as Shield } from "./index-C1NXA5Bx.js";
import { R as RefreshCw } from "./refresh-cw-B3DTAeoI.js";
import { S as Sparkles } from "./sparkles-DsyNOLBY.js";
import { D as Download } from "./download-bTIrpyKa.js";
import { C as Copy } from "./copy-DtMLf83q.js";
import { C as CircleX } from "./circle-x-ctyEdbRw.js";
import { C as CircleCheck } from "./circle-check-DobS9tJA.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Key = createLucideIcon("key", [
  ["path", { d: "m15.5 7.5 2.3 2.3a1 1 0 0 0 1.4 0l2.1-2.1a1 1 0 0 0 0-1.4L19 4", key: "g0fldk" }],
  ["path", { d: "m21 2-9.6 9.6", key: "1j0ho8" }],
  ["circle", { cx: "7.5", cy: "15.5", r: "5.5", key: "yqb3hr" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const TriangleAlert = createLucideIcon("triangle-alert", [
  [
    "path",
    {
      d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
      key: "wmoenq"
    }
  ],
  ["path", { d: "M12 9v4", key: "juzpu7" }],
  ["path", { d: "M12 17h.01", key: "p32p05" }]
]);
const _hoisted_1 = { class: "w-full space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = {
  key: 0,
  class: "card p-5"
};
const _hoisted_4 = { class: "flex items-center gap-4" };
const _hoisted_5 = { class: "mt-0.5 text-sm text-hint" };
const _hoisted_6 = {
  key: 1,
  class: "card p-5"
};
const _hoisted_7 = { class: "grid grid-cols-2 sm:grid-cols-3 gap-4" };
const _hoisted_8 = { class: "mt-0.5 text-sm font-medium text-title" };
const _hoisted_9 = { class: "mt-0.5 text-sm font-medium text-title" };
const _hoisted_10 = { class: "mt-0.5 text-sm font-medium text-title" };
const _hoisted_11 = { class: "mt-3 flex flex-wrap gap-1.5" };
const _hoisted_12 = { class: "card p-5" };
const _hoisted_13 = { class: "flex items-center gap-3" };
const _hoisted_14 = ["disabled"];
const _hoisted_15 = {
  key: 2,
  class: "card p-5 border-primary-200 dark:border-primary-800"
};
const _hoisted_16 = { class: "flex items-center gap-2 mb-3" };
const _hoisted_17 = { class: "grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4" };
const _hoisted_18 = { class: "mb-4" };
const _hoisted_19 = { class: "flex items-center justify-between mb-2" };
const _hoisted_20 = { class: "grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2" };
const _hoisted_21 = ["onUpdate:modelValue"];
const _hoisted_22 = { class: "text-sm text-title select-none" };
const _hoisted_23 = ["disabled"];
const _hoisted_24 = {
  key: 0,
  class: "text-sm font-medium text-emerald-700 dark:text-emerald-400"
};
const _hoisted_25 = {
  key: 1,
  class: "text-sm font-medium text-red-600"
};
const _hoisted_26 = {
  key: 2,
  class: "mt-1 text-xs font-mono text-body break-all"
};
const _hoisted_27 = {
  key: 3,
  class: "card p-5"
};
const _hoisted_28 = { class: "flex items-center gap-3 mb-3" };
const _hoisted_29 = {
  key: 0,
  class: "rounded-lg bg-canvas p-3 text-sm"
};
const _hoisted_30 = { class: "flex items-center gap-2" };
const _hoisted_31 = {
  key: 0,
  class: "text-amber-500"
};
const _hoisted_32 = {
  key: 1,
  class: "text-emerald-500 font-medium"
};
const _hoisted_33 = {
  key: 2,
  class: "text-amber-500"
};
const _hoisted_34 = {
  key: 0,
  class: "mt-1 text-xs text-hint font-mono"
};
const _hoisted_35 = {
  key: 4,
  class: "card p-5"
};
const _hoisted_36 = { class: "relative rounded-lg bg-canvas p-4" };
const _hoisted_37 = { class: "font-mono text-sm text-title break-all pr-8 select-all" };
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "LicenseDev",
  setup(__props) {
    const app = useAppStore();
    const api = window.aiarticle;
    const loading = ref(true);
    const isDev = ref(false);
    const licenseResult = ref(null);
    const hardwareInfo = ref(null);
    const importing = ref(false);
    const importMsg = ref("");
    const generating = ref(false);
    const genResult = ref(null);
    const genForm = ref({
      customerName: "本地开发",
      expireDate: "2099-12-31",
      features: {
        write: true,
        publish: true,
        hot: true,
        editor: true,
        gallery: true,
        models: true,
        styles: true,
        stats: true,
        lyrics: true,
        music: true,
        wechat: true,
        platforms: true
      }
    });
    const featureList = [
      { key: "write", label: "写作" },
      { key: "publish", label: "发布" },
      { key: "hot", label: "热点" },
      { key: "editor", label: "编辑器" },
      { key: "gallery", label: "图片" },
      { key: "models", label: "模型" },
      { key: "styles", label: "风格" },
      { key: "stats", label: "统计" },
      { key: "lyrics", label: "歌词" },
      { key: "music", label: "音乐" },
      { key: "wechat", label: "微信" },
      { key: "platforms", label: "平台" }
    ];
    const selectedFeatures = computed(
      () => Object.entries(genForm.value.features).filter(([, v]) => v).map(([k]) => k)
    );
    const featureLabel = (key) => featureList.find((f) => f.key === key)?.label || key;
    function toggleAll() {
      const allOn = selectedFeatures.value.length === featureList.length;
      for (const f of featureList) {
        genForm.value.features[f.key] = !allOn;
      }
    }
    const keyInfo = ref(null);
    const showAdmin = ref(false);
    const titleClicks = ref(0);
    function onTitleClick() {
      titleClicks.value++;
      if (titleClicks.value >= 5) {
        showAdmin.value = true;
        titleClicks.value = 0;
      }
      setTimeout(() => {
        titleClicks.value = 0;
      }, 2e3);
    }
    async function refresh() {
      loading.value = true;
      try {
        if (!api?.verifyLicense) {
          licenseResult.value = { error: "no_electron" };
          loading.value = false;
          return;
        }
        isDev.value = await api.isDev?.() || false;
        const data = await api.verifyLicense();
        licenseResult.value = data.result;
        hardwareInfo.value = data.hardware;
        keyInfo.value = await api.getDevKey?.();
        if (keyInfo.value?.hasKey) showAdmin.value = true;
      } catch (e) {
        licenseResult.value = { error: e.message };
      }
      loading.value = false;
    }
    const importKeyMsg = ref("");
    async function importSigningKey() {
      importKeyMsg.value = "正在打开文件选择器...";
      try {
        const result = await api.importSigningKey?.();
        if (!result) {
          importKeyMsg.value = "调用失败：API 未就绪";
          setTimeout(() => {
            importKeyMsg.value = "";
          }, 4e3);
          return;
        }
        if (result.canceled) {
          importKeyMsg.value = "已取消";
          setTimeout(() => {
            importKeyMsg.value = "";
          }, 2e3);
          return;
        }
        if (result.success) {
          importKeyMsg.value = result.matchesEmbedded !== false ? "导入成功，正在验证..." : "导入成功，验证密钥匹配...";
          showAdmin.value = true;
          setTimeout(refresh, 300);
        } else {
          importKeyMsg.value = "导入失败: " + (result.error || "未知错误");
          setTimeout(() => {
            importKeyMsg.value = "";
          }, 6e3);
        }
      } catch (e) {
        importKeyMsg.value = "异常: " + (e.message || "未知错误");
        setTimeout(() => {
          importKeyMsg.value = "";
        }, 6e3);
      }
    }
    async function browseAndImport() {
      importing.value = true;
      importMsg.value = "正在打开文件选择器...";
      try {
        const result = await api.browseLicenseFile();
        if (result.canceled) {
          importMsg.value = "已取消";
          importing.value = false;
          return;
        }
        if (result.success) {
          importMsg.value = "已导入，正在验证...";
          await app.fetchLicenseInfo();
          setTimeout(refresh, 500);
        } else {
          importMsg.value = "导入失败";
        }
      } catch (e) {
        importMsg.value = "导入失败: " + e.message;
      }
      importing.value = false;
      setTimeout(() => {
        importMsg.value = "";
      }, 4e3);
    }
    async function generateLicense() {
      if (!hardwareInfo.value?.fingerprint) return;
      generating.value = true;
      genResult.value = null;
      try {
        const result = await api.generateDevLicense({
          licenseId: "DEV-" + Date.now(),
          customerName: genForm.value.customerName || "未命名",
          expireDate: genForm.value.expireDate,
          features: selectedFeatures.value,
          hardwareFingerprint: hardwareInfo.value.fingerprint
        });
        genResult.value = result;
        if (result.success) {
          await app.fetchLicenseInfo();
          setTimeout(refresh, 500);
        }
      } catch (e) {
        genResult.value = { filePath: void 0 };
      }
      generating.value = false;
    }
    function copyFingerprint() {
      if (hardwareInfo.value?.fingerprint) {
        navigator.clipboard.writeText(hardwareInfo.value.fingerprint);
      }
    }
    const statusInfo = computed(() => {
      const r = licenseResult.value;
      if (!r) return null;
      const map = {
        no_electron: [Shield, "text-amber-500", "未在 Electron 环境", "请通过桌面客户端打开"],
        license_file_not_found: [CircleX, "text-amber-500", "未找到授权文件", "请导入或生成授权文件"],
        license_file_read_error: [CircleX, "text-red-500", "授权文件读取失败", "文件可能已损坏"],
        license_format_invalid: [CircleX, "text-red-500", "授权文件格式无效", "文件可能已损坏"],
        license_signature_invalid: [CircleX, "text-red-500", "签名验证失败", "文件可能被篡改"],
        license_expired: [Clock, "text-amber-500", "授权已过期", `到期日期: ${r.data?.expireDate}`],
        hardware_mismatch: [Monitor, "text-amber-500", "设备不匹配", "此授权绑定在其他设备上"],
        public_key_mismatch: [Key, "text-amber-500", "版本不兼容", "请重新生成授权文件"]
      };
      if (r.error?.startsWith("time_tamper")) return { icon: TriangleAlert, color: "text-red-500", msg: "时间校验异常", hint: "系统时间可能被篡改" };
      const m = map[r.error || ""];
      if (m) return { icon: m[0], color: m[1], msg: m[2], hint: m[3] };
      if (r.valid && r.data) return { icon: CircleCheck, color: "text-emerald-500", msg: "授权有效", hint: `${r.data.customerName}  ·  有效期至 ${r.data.expireDate}` };
      return { icon: CircleX, color: "text-red-500", msg: "验证失败", hint: r.error || "未知错误" };
    });
    onMounted(refresh);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("div", null, [
            createBaseVNode("h1", {
              class: "font-display text-2xl font-bold text-title select-none",
              onClick: onTitleClick
            }, "授权管理"),
            _cache[2] || (_cache[2] = createBaseVNode("p", { class: "mt-1 text-sm text-hint" }, "管理软件授权文件，选择导入或本地生成", -1))
          ]),
          createBaseVNode("button", {
            class: "inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-hint hover:text-title hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors",
            onClick: refresh
          }, [
            createVNode(unref(RefreshCw), {
              class: normalizeClass(["h-3.5 w-3.5", { "animate-spin": loading.value }])
            }, null, 8, ["class"]),
            _cache[3] || (_cache[3] = createTextVNode(" 刷新 ", -1))
          ])
        ]),
        statusInfo.value ? (openBlock(), createElementBlock("div", _hoisted_3, [
          createBaseVNode("div", _hoisted_4, [
            createBaseVNode("div", {
              class: normalizeClass(["flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl", statusInfo.value.color === "text-emerald-500" ? "bg-emerald-50 dark:bg-emerald-900/20" : statusInfo.value.color === "text-amber-500" ? "bg-amber-50 dark:bg-amber-900/20" : "bg-red-50 dark:bg-red-900/20"])
            }, [
              (openBlock(), createBlock(resolveDynamicComponent(statusInfo.value.icon), {
                class: normalizeClass(["h-6 w-6", statusInfo.value.color])
              }, null, 8, ["class"]))
            ], 2),
            createBaseVNode("div", null, [
              createBaseVNode("p", {
                class: normalizeClass(["text-base font-semibold", statusInfo.value.color])
              }, toDisplayString(statusInfo.value.msg), 3),
              createBaseVNode("p", _hoisted_5, toDisplayString(statusInfo.value.hint), 1)
            ])
          ])
        ])) : createCommentVNode("", true),
        licenseResult.value?.valid && licenseResult.value?.data ? (openBlock(), createElementBlock("div", _hoisted_6, [
          _cache[7] || (_cache[7] = createBaseVNode("h2", { class: "mb-4 text-sm font-semibold text-hint tracking-wider uppercase" }, "当前授权", -1)),
          createBaseVNode("div", _hoisted_7, [
            createBaseVNode("div", null, [
              _cache[4] || (_cache[4] = createBaseVNode("p", { class: "text-xs text-hint" }, "授权 ID", -1)),
              createBaseVNode("p", _hoisted_8, toDisplayString(licenseResult.value.data.licenseId), 1)
            ]),
            createBaseVNode("div", null, [
              _cache[5] || (_cache[5] = createBaseVNode("p", { class: "text-xs text-hint" }, "客户", -1)),
              createBaseVNode("p", _hoisted_9, toDisplayString(licenseResult.value.data.customerName), 1)
            ]),
            createBaseVNode("div", null, [
              _cache[6] || (_cache[6] = createBaseVNode("p", { class: "text-xs text-hint" }, "到期", -1)),
              createBaseVNode("p", _hoisted_10, toDisplayString(licenseResult.value.data.expireDate), 1)
            ])
          ]),
          createBaseVNode("div", _hoisted_11, [
            (openBlock(true), createElementBlock(Fragment, null, renderList(licenseResult.value.data.features, (f) => {
              return openBlock(), createElementBlock("span", {
                key: f,
                class: "inline-flex items-center rounded-md bg-emerald-50 dark:bg-emerald-900/20 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400"
              }, toDisplayString(featureLabel(f)), 1);
            }), 128))
          ])
        ])) : createCommentVNode("", true),
        createBaseVNode("div", _hoisted_12, [
          _cache[8] || (_cache[8] = createBaseVNode("h2", { class: "mb-3 text-sm font-semibold text-hint tracking-wider uppercase" }, "导入授权", -1)),
          _cache[9] || (_cache[9] = createBaseVNode("p", { class: "mb-4 text-sm text-body" }, [
            createTextVNode("从本地文件选择已有的 "),
            createBaseVNode("code", { class: "rounded bg-canvas px-1.5 py-0.5 text-xs font-mono text-primary-600" }, "license.lic")
          ], -1)),
          createBaseVNode("div", _hoisted_13, [
            createBaseVNode("button", {
              class: "inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-sm",
              disabled: importing.value,
              onClick: browseAndImport
            }, [
              createVNode(unref(FolderOpen), { class: "h-4 w-4" }),
              createTextVNode(" " + toDisplayString(importing.value ? "导入中..." : "选择授权文件"), 1)
            ], 8, _hoisted_14),
            importMsg.value ? (openBlock(), createElementBlock("p", {
              key: 0,
              class: normalizeClass(["text-sm", importMsg.value.includes("失败") || importMsg.value.includes("已取消") ? "text-amber-500" : "text-emerald-600"])
            }, toDisplayString(importMsg.value), 3)) : createCommentVNode("", true)
          ])
        ]),
        keyInfo.value?.hasKey && keyInfo.value?.matchesEmbedded ? (openBlock(), createElementBlock("div", _hoisted_15, [
          createBaseVNode("div", _hoisted_16, [
            createVNode(unref(Sparkles), { class: "h-4 w-4 text-primary-500" }),
            _cache[10] || (_cache[10] = createBaseVNode("h2", { class: "text-sm font-semibold text-hint tracking-wider uppercase" }, "生成授权文件", -1)),
            _cache[11] || (_cache[11] = createBaseVNode("span", { class: "inline-flex items-center rounded bg-primary-50 dark:bg-primary-900/20 px-1.5 py-0.5 text-[10px] font-medium text-primary-600" }, "颁发给客户", -1))
          ]),
          _cache[15] || (_cache[15] = createBaseVNode("p", { class: "mb-4 text-sm text-body" }, "使用已导入的私钥创建绑定目标设备的授权文件，可发给客户使用", -1)),
          createBaseVNode("div", _hoisted_17, [
            createBaseVNode("div", null, [
              _cache[12] || (_cache[12] = createBaseVNode("label", { class: "block mb-1 text-xs font-medium text-body" }, "客户名称", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => genForm.value.customerName = $event),
                class: "w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-title focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 placeholder:text-hint/40"
              }, null, 512), [
                [vModelText, genForm.value.customerName]
              ])
            ]),
            createBaseVNode("div", null, [
              _cache[13] || (_cache[13] = createBaseVNode("label", { class: "block mb-1 text-xs font-medium text-body" }, "到期日期", -1)),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => genForm.value.expireDate = $event),
                type: "date",
                class: "w-full rounded-lg border border-divider bg-canvas px-3 py-2 text-sm text-title focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500"
              }, null, 512), [
                [vModelText, genForm.value.expireDate]
              ])
            ])
          ]),
          createBaseVNode("div", _hoisted_18, [
            createBaseVNode("div", _hoisted_19, [
              _cache[14] || (_cache[14] = createBaseVNode("label", { class: "text-xs font-medium text-body" }, "功能权限", -1)),
              createBaseVNode("button", {
                class: "text-xs font-medium text-primary-600 hover:text-primary-500 transition-colors",
                onClick: toggleAll
              }, toDisplayString(selectedFeatures.value.length === featureList.length ? "取消全选" : "全选") + " (" + toDisplayString(selectedFeatures.value.length) + "/" + toDisplayString(featureList.length) + ") ", 1)
            ]),
            createBaseVNode("div", _hoisted_20, [
              (openBlock(), createElementBlock(Fragment, null, renderList(featureList, (f) => {
                return createBaseVNode("label", {
                  key: f.key,
                  class: normalizeClass(["flex items-center gap-2 rounded-lg border px-3 py-2 cursor-pointer transition-colors hover:border-primary-300", genForm.value.features[f.key] ? "border-primary-300 bg-primary-50/50 dark:border-primary-600 dark:bg-primary-900/20" : "border-divider"])
                }, [
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": ($event) => genForm.value.features[f.key] = $event,
                    type: "checkbox",
                    class: "h-3.5 w-3.5 rounded border-divider text-primary-600 focus:ring-primary-500"
                  }, null, 8, _hoisted_21), [
                    [vModelCheckbox, genForm.value.features[f.key]]
                  ]),
                  createBaseVNode("span", _hoisted_22, toDisplayString(f.label), 1)
                ], 2);
              }), 64))
            ])
          ]),
          createBaseVNode("button", {
            class: "inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors disabled:opacity-50 shadow-sm",
            disabled: generating.value || !hardwareInfo.value?.fingerprint,
            onClick: generateLicense
          }, [
            createVNode(unref(Download), { class: "h-4 w-4" }),
            createTextVNode(" " + toDisplayString(generating.value ? "生成中..." : "生成授权文件"), 1)
          ], 8, _hoisted_23),
          genResult.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: normalizeClass(["mt-4 rounded-lg p-4", genResult.value.success ? "bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800" : "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"])
          }, [
            genResult.value.success ? (openBlock(), createElementBlock("p", _hoisted_24, "授权文件已生成")) : (openBlock(), createElementBlock("p", _hoisted_25, "生成失败")),
            genResult.value.filePath ? (openBlock(), createElementBlock("p", _hoisted_26, toDisplayString(genResult.value.filePath), 1)) : createCommentVNode("", true)
          ], 2)) : createCommentVNode("", true)
        ])) : createCommentVNode("", true),
        showAdmin.value ? (openBlock(), createElementBlock("div", _hoisted_27, [
          _cache[18] || (_cache[18] = createBaseVNode("h2", { class: "mb-3 text-sm font-semibold text-hint tracking-wider uppercase" }, "签发密钥", -1)),
          _cache[19] || (_cache[19] = createBaseVNode("p", { class: "mb-3 text-sm text-body" }, "导入与 App 内嵌公钥匹配的私钥，即可为客户颁发可用的授权文件", -1)),
          createBaseVNode("div", _hoisted_28, [
            createBaseVNode("button", {
              class: "inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-primary-700 transition-colors shadow-sm disabled:opacity-50",
              onClick: importSigningKey
            }, [
              createVNode(unref(Key), { class: "h-4 w-4" }),
              _cache[16] || (_cache[16] = createTextVNode(" 导入私钥 (.pem) ", -1))
            ]),
            importKeyMsg.value ? (openBlock(), createElementBlock("p", {
              key: 0,
              class: normalizeClass(["text-sm", importKeyMsg.value.includes("成功") || importKeyMsg.value.includes("验证") ? "text-emerald-600" : importKeyMsg.value.includes("取消") ? "text-hint" : "text-amber-500"])
            }, toDisplayString(importKeyMsg.value), 3)) : createCommentVNode("", true)
          ]),
          keyInfo.value ? (openBlock(), createElementBlock("div", _hoisted_29, [
            createBaseVNode("div", _hoisted_30, [
              _cache[17] || (_cache[17] = createBaseVNode("span", { class: "text-hint" }, "密钥状态:", -1)),
              !keyInfo.value.hasKey ? (openBlock(), createElementBlock("span", _hoisted_31, "未导入")) : keyInfo.value.matchesEmbedded ? (openBlock(), createElementBlock("span", _hoisted_32, "已就绪 (匹配 App 内嵌公钥)")) : (openBlock(), createElementBlock("span", _hoisted_33, "已导入但指纹不匹配，请导入正确的私钥"))
            ]),
            keyInfo.value.fingerprint ? (openBlock(), createElementBlock("div", _hoisted_34, "密钥指纹: " + toDisplayString(keyInfo.value.fingerprint), 1)) : createCommentVNode("", true)
          ])) : createCommentVNode("", true)
        ])) : createCommentVNode("", true),
        hardwareInfo.value ? (openBlock(), createElementBlock("div", _hoisted_35, [
          _cache[21] || (_cache[21] = createBaseVNode("h2", { class: "mb-3 text-sm font-semibold text-hint tracking-wider uppercase" }, "设备信息", -1)),
          _cache[22] || (_cache[22] = createBaseVNode("p", { class: "mb-3 text-sm text-body" }, "此指纹与授权文件绑定，发送给管理员以获取正式授权", -1)),
          createBaseVNode("div", _hoisted_36, [
            _cache[20] || (_cache[20] = createBaseVNode("p", { class: "text-xs text-hint mb-1" }, "硬件指纹", -1)),
            createBaseVNode("p", _hoisted_37, toDisplayString(hardwareInfo.value.fingerprint), 1),
            createBaseVNode("button", {
              class: "absolute right-3 top-3 rounded-md p-1 text-hint hover:text-title hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors",
              title: "复制",
              onClick: copyFingerprint
            }, [
              createVNode(unref(Copy), { class: "h-3.5 w-3.5" })
            ])
          ])
        ])) : createCommentVNode("", true)
      ]);
    };
  }
});
export {
  _sfc_main as default
};
