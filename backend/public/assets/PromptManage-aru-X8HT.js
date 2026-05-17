import { B as createLucideIcon, d as defineComponent, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, a8 as Command, F as Fragment, j as renderList, t as toDisplayString, i as createTextVNode, x as withDirectives, y as vModelText, a9 as createStaticVNode, g as createCommentVNode, p as ref, s as normalizeClass } from "./index-C1NXA5Bx.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const RotateCcw = createLucideIcon("rotate-ccw", [
  ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
  ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
]);
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center gap-2" };
const _hoisted_3 = { class: "flex gap-6" };
const _hoisted_4 = { class: "w-48 flex-shrink-0 space-y-1" };
const _hoisted_5 = ["onClick"];
const _hoisted_6 = { class: "flex-1 card p-6" };
const _hoisted_7 = { class: "flex items-center justify-between mb-4" };
const _hoisted_8 = { class: "text-lg font-semibold text-title" };
const _hoisted_9 = { class: "flex gap-2" };
const _hoisted_10 = {
  key: 0,
  class: "rounded-lg bg-gray-50 p-4"
};
const _hoisted_11 = { class: "text-sm font-mono text-body whitespace-pre-wrap" };
const _hoisted_12 = {
  key: 2,
  class: "mt-2 text-sm text-green-600 animate-pulse"
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "PromptManage",
  setup(__props) {
    const steps = [
      { id: "S01", name: "热点抓取" },
      { id: "S02", name: "选题" },
      { id: "S03", name: "框架生成" },
      { id: "S04", name: "内容增强" },
      { id: "S05", name: "写作" },
      { id: "S06", name: "SEO 优化" },
      { id: "S07", name: "配图" }
    ];
    const defaultPrompts = {
      S01: "从 {source} 获取实时热搜数据，返回标题、热度、排名、链接等信息。",
      S02: '根据用户选中的热点 "{topic}"，推荐 3 个不同角度的写作切入点，考虑目标读者和写作目的。\n\n写作意图: {intent}',
      S03: "你是专业的文章策划。请为以下主题设计详细文章大纲：\n\n主题: {topic}\n文章类型: {articleType}\n\n请用 Markdown 格式输出大纲，包含 H1 和 H2 标题。",
      S04: "为以下主题补充背景资料、数据、案例和金句推荐。\n\n主题: {topic}\n大纲: {outline}",
      S05: "你是一位专业的内容创作者。根据用户提供的主题和大纲，生成一篇结构完整、内容丰富的文章。\n\n主题: {topic}\n大纲: {outline}\n文章类型: {articleType}\n写作风格: {style}\n\n要求:\n1. 语言流畅，逻辑清晰\n2. 适当使用数据和案例\n3. 段落之间过渡自然\n4. 结尾有总结和升华",
      S06: '你是 SEO 优化专家。请分析以下文章并提供优化建议。输出 JSON 格式。\n\n标题: {title}\n内容: {content}\n\n输出: {{"seo_title": "...", "summary": "...", "tags": ["标签1", "标签2"], "sensitive_words": []}}',
      S07: "为文章选择/生成配图。根据内容风格选择合适的图片风格：写实、插画、3D、水墨、赛博朋克等。"
    };
    const activeStep = ref("S05");
    const prompts = ref({ ...defaultPrompts });
    const editing = ref(false);
    const editText = ref("");
    const saved = ref(false);
    function selectStep(step) {
      editing.value = false;
      activeStep.value = step;
    }
    function startEdit() {
      editText.value = prompts.value[activeStep.value];
      editing.value = true;
    }
    function savePrompt() {
      prompts.value[activeStep.value] = editText.value;
      editing.value = false;
      saved.value = true;
      setTimeout(() => saved.value = false, 2e3);
    }
    function restoreDefault() {
      prompts.value[activeStep.value] = defaultPrompts[activeStep.value];
      if (editing.value) editText.value = defaultPrompts[activeStep.value];
      else editing.value = false;
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createVNode(unref(Command), { class: "h-6 w-6 text-primary-500" }),
          _cache[1] || (_cache[1] = createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "Prompt 管理", -1))
        ]),
        createBaseVNode("div", _hoisted_3, [
          createBaseVNode("div", _hoisted_4, [
            (openBlock(), createElementBlock(Fragment, null, renderList(steps, (s) => {
              return createBaseVNode("button", {
                key: s.id,
                class: normalizeClass(["w-full rounded-lg px-4 py-2 text-left text-sm font-medium transition-colors", activeStep.value === s.id ? "bg-primary-50 text-primary-700" : "text-body hover:bg-gray-100"]),
                onClick: ($event) => selectStep(s.id)
              }, toDisplayString(s.name), 11, _hoisted_5);
            }), 64))
          ]),
          createBaseVNode("div", _hoisted_6, [
            createBaseVNode("div", _hoisted_7, [
              createBaseVNode("h2", _hoisted_8, toDisplayString(steps.find((s) => s.id === activeStep.value)?.name) + " Prompt 模板 ", 1),
              createBaseVNode("div", _hoisted_9, [
                createBaseVNode("button", {
                  class: "btn btn-secondary px-3 py-1.5",
                  onClick: restoreDefault
                }, [
                  createVNode(unref(RotateCcw), { class: "h-3.5 w-3.5" }),
                  _cache[2] || (_cache[2] = createTextVNode("恢复默认 ", -1))
                ]),
                !editing.value ? (openBlock(), createElementBlock("button", {
                  key: 0,
                  class: "btn btn-primary py-1.5",
                  onClick: startEdit
                }, "编辑")) : (openBlock(), createElementBlock("button", {
                  key: 1,
                  class: "btn btn-primary py-1.5",
                  onClick: savePrompt
                }, "保存"))
              ])
            ]),
            !editing.value ? (openBlock(), createElementBlock("div", _hoisted_10, [
              createBaseVNode("pre", _hoisted_11, toDisplayString(prompts.value[activeStep.value]), 1)
            ])) : withDirectives((openBlock(), createElementBlock("textarea", {
              key: 1,
              "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => editText.value = $event),
              class: "input min-h-[300px] p-4 font-mono resize-y"
            }, null, 512)), [
              [vModelText, editText.value]
            ]),
            _cache[3] || (_cache[3] = createStaticVNode('<div class="mt-4 p-3 rounded-lg bg-blue-50 text-xs text-blue-700"> 可用变量: <code class="bg-blue-100 px-1 rounded">{topic}</code><code class="bg-blue-100 px-1 rounded">{outline}</code><code class="bg-blue-100 px-1 rounded">{articleType}</code><code class="bg-blue-100 px-1 rounded">{style}</code><code class="bg-blue-100 px-1 rounded">{intent}</code><code class="bg-blue-100 px-1 rounded">{source}</code><code class="bg-blue-100 px-1 rounded">{title}</code><code class="bg-blue-100 px-1 rounded">{content}</code></div>', 1)),
            saved.value ? (openBlock(), createElementBlock("p", _hoisted_12, "提示词已保存")) : createCommentVNode("", true)
          ])
        ])
      ]);
    };
  }
});
export {
  _sfc_main as default
};
