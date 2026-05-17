import axios from "./index-MTz3_qG3.js";
import { B as createLucideIcon, d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, Z as ChartColumn, F as Fragment, j as renderList, k as FileText, t as toDisplayString, p as ref, n as normalizeStyle } from "./index-C1NXA5Bx.js";
import { Z as Zap } from "./zap-DjIFhv4e.js";
import { T as TrendingUp } from "./trending-up-DQhenLuB.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const DollarSign = createLucideIcon("dollar-sign", [
  ["line", { x1: "12", x2: "12", y1: "2", y2: "22", key: "7eqyqh" }],
  ["path", { d: "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6", key: "1b0p4s" }]
]);
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center gap-2" };
const _hoisted_3 = {
  key: 0,
  class: "space-y-6"
};
const _hoisted_4 = { class: "grid grid-cols-4 gap-6" };
const _hoisted_5 = { class: "grid grid-cols-4 gap-6" };
const _hoisted_6 = { class: "card p-5" };
const _hoisted_7 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_8 = { class: "font-display text-2xl font-bold text-title" };
const _hoisted_9 = { class: "card p-5" };
const _hoisted_10 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_11 = { class: "font-display text-2xl font-bold text-title" };
const _hoisted_12 = { class: "card p-5" };
const _hoisted_13 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_14 = { class: "font-display text-2xl font-bold text-title" };
const _hoisted_15 = { class: "card p-5" };
const _hoisted_16 = { class: "flex items-center gap-2 mb-1" };
const _hoisted_17 = { class: "font-display text-2xl font-bold text-green-600" };
const _hoisted_18 = { class: "card p-6" };
const _hoisted_19 = {
  key: 0,
  class: "flex items-end gap-2 h-32"
};
const _hoisted_20 = { class: "text-xs text-hint" };
const _hoisted_21 = { class: "text-[10px] text-hint" };
const _hoisted_22 = {
  key: 1,
  class: "py-12 text-center text-sm text-hint"
};
const _hoisted_23 = { class: "card p-6" };
const _hoisted_24 = {
  key: 0,
  class: "w-full text-sm"
};
const _hoisted_25 = { class: "py-2.5 font-medium text-title" };
const _hoisted_26 = { class: "py-2.5 text-hint" };
const _hoisted_27 = { class: "py-2.5 text-body" };
const _hoisted_28 = { class: "py-2.5 text-title" };
const _hoisted_29 = { class: "py-2.5" };
const _hoisted_30 = { class: "h-2 w-full rounded-full bg-gray-100" };
const _hoisted_31 = {
  key: 1,
  class: "py-12 text-center text-sm text-hint"
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "StatsDashboard",
  setup(__props) {
    const stats = ref({ totalArticles: 0, totalTokens: 0, totalCost: 0, successRate: 0 });
    const dailyData = ref([]);
    const modelCosts = ref([]);
    const loading = ref(true);
    onMounted(async () => {
      try {
        const [overview, daily, costs] = await Promise.all([
          axios.get("/api/stats/overview"),
          axios.get("/api/stats/daily"),
          axios.get("/api/stats/model-costs")
        ]);
        const o = overview.data.data;
        const dailyList = daily.data.data || [];
        const costList = costs.data.data || [];
        stats.value = {
          totalArticles: o.totalArticles || 0,
          totalTokens: dailyList.reduce((s, d) => s + (Number(d.total_tokens) || 0), 0),
          totalCost: o.monthlyCost || 0,
          successRate: o.publishSuccessRate || 0
        };
        dailyData.value = dailyList;
        modelCosts.value = costList;
      } catch {
      }
      loading.value = false;
    });
    function formatCost(n) {
      return n >= 0.01 ? `$${n.toFixed(2)}` : n > 0 ? `$${n.toFixed(4)}` : "$0";
    }
    function fmtTokens(n) {
      n = Number(n) || 0;
      return n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e3 ? (n / 1e3).toFixed(1) + "K" : String(n);
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createVNode(unref(ChartColumn), { class: "h-6 w-6 text-primary-500" }),
          _cache[0] || (_cache[0] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "统计看板", -1))
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, [
          createBaseVNode("div", _hoisted_4, [
            (openBlock(), createElementBlock(Fragment, null, renderList(4, (i) => {
              return createBaseVNode("div", {
                key: i,
                class: "h-24 skeleton"
              });
            }), 64))
          ])
        ])) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
          createBaseVNode("div", _hoisted_5, [
            createBaseVNode("div", _hoisted_6, [
              createBaseVNode("div", _hoisted_7, [
                createVNode(unref(FileText), { class: "h-4 w-4 text-blue-500" }),
                _cache[1] || (_cache[1] = createBaseVNode("span", { class: "text-sm text-hint" }, "总文章", -1))
              ]),
              createBaseVNode("p", _hoisted_8, toDisplayString(stats.value.totalArticles), 1)
            ]),
            createBaseVNode("div", _hoisted_9, [
              createBaseVNode("div", _hoisted_10, [
                createVNode(unref(Zap), { class: "h-4 w-4 text-amber-500" }),
                _cache[2] || (_cache[2] = createBaseVNode("span", { class: "text-sm text-hint" }, "总 Tokens", -1))
              ]),
              createBaseVNode("p", _hoisted_11, toDisplayString(fmtTokens(stats.value.totalTokens)), 1)
            ]),
            createBaseVNode("div", _hoisted_12, [
              createBaseVNode("div", _hoisted_13, [
                createVNode(unref(DollarSign), { class: "h-4 w-4 text-emerald-500" }),
                _cache[3] || (_cache[3] = createBaseVNode("span", { class: "text-sm text-hint" }, "本月花费", -1))
              ]),
              createBaseVNode("p", _hoisted_14, toDisplayString(formatCost(Number(stats.value.totalCost))), 1)
            ]),
            createBaseVNode("div", _hoisted_15, [
              createBaseVNode("div", _hoisted_16, [
                createVNode(unref(TrendingUp), { class: "h-4 w-4 text-green-500" }),
                _cache[4] || (_cache[4] = createBaseVNode("span", { class: "text-sm text-hint" }, "发布成功率", -1))
              ]),
              createBaseVNode("p", _hoisted_17, toDisplayString(stats.value.successRate) + "%", 1)
            ])
          ]),
          createBaseVNode("div", _hoisted_18, [
            _cache[5] || (_cache[5] = createBaseVNode("h2", { class: "mb-4 text-lg font-semibold text-title font-display" }, "近 7 天 Token 消耗趋势", -1)),
            dailyData.value.length ? (openBlock(), createElementBlock("div", _hoisted_19, [
              (openBlock(true), createElementBlock(Fragment, null, renderList(dailyData.value, (d) => {
                return openBlock(), createElementBlock("div", {
                  key: d.date,
                  class: "flex-1 flex flex-col items-center gap-1"
                }, [
                  createBaseVNode("span", _hoisted_20, toDisplayString(fmtTokens(d.total_tokens)), 1),
                  createBaseVNode("div", {
                    class: "w-full rounded-t bg-primary-500 transition-all",
                    style: normalizeStyle({ height: Math.max(2, (Number(d.total_tokens) || 0) / Math.max(1, ...dailyData.value.map((x) => Number(x.total_tokens) || 0)) * 100) + "%" })
                  }, null, 4),
                  createBaseVNode("span", _hoisted_21, toDisplayString((d.date || "").slice(5)), 1)
                ]);
              }), 128))
            ])) : (openBlock(), createElementBlock("div", _hoisted_22, "暂无数据"))
          ]),
          createBaseVNode("div", _hoisted_23, [
            _cache[7] || (_cache[7] = createBaseVNode("h2", { class: "mb-4 text-lg font-semibold text-title font-display" }, "模型成本排行", -1)),
            modelCosts.value.length ? (openBlock(), createElementBlock("table", _hoisted_24, [
              _cache[6] || (_cache[6] = createBaseVNode("thead", null, [
                createBaseVNode("tr", { class: "border-b text-left text-hint" }, [
                  createBaseVNode("th", { class: "pb-2 font-medium" }, "模型"),
                  createBaseVNode("th", { class: "pb-2 font-medium" }, "提供商"),
                  createBaseVNode("th", { class: "pb-2 font-medium" }, "Tokens"),
                  createBaseVNode("th", { class: "pb-2 font-medium" }, "花费"),
                  createBaseVNode("th", { class: "pb-2 font-medium w-32" }, "占比")
                ])
              ], -1)),
              createBaseVNode("tbody", null, [
                (openBlock(true), createElementBlock(Fragment, null, renderList(modelCosts.value, (m) => {
                  return openBlock(), createElementBlock("tr", {
                    key: m.name,
                    class: "border-b border-gray-50"
                  }, [
                    createBaseVNode("td", _hoisted_25, toDisplayString(m.name), 1),
                    createBaseVNode("td", _hoisted_26, toDisplayString(m.provider), 1),
                    createBaseVNode("td", _hoisted_27, toDisplayString(fmtTokens(m.total_tokens)), 1),
                    createBaseVNode("td", _hoisted_28, toDisplayString(formatCost(Number(m.total_cost))), 1),
                    createBaseVNode("td", _hoisted_29, [
                      createBaseVNode("div", _hoisted_30, [
                        createBaseVNode("div", {
                          class: "h-full rounded-full bg-primary-500",
                          style: normalizeStyle({ width: Number(stats.value.totalCost) > 0 ? (Number(m.total_cost) / Number(stats.value.totalCost) * 100).toFixed(0) + "%" : "0%" })
                        }, null, 4)
                      ])
                    ])
                  ]);
                }), 128))
              ])
            ])) : (openBlock(), createElementBlock("div", _hoisted_31, "暂无成本数据"))
          ])
        ], 64))
      ]);
    };
  }
});
export {
  _sfc_main as default
};
