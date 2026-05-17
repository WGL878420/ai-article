import { B as createLucideIcon, d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, i as createTextVNode, F as Fragment, j as renderList, h as createBlock, V as withModifiers, t as toDisplayString, x as withDirectives, y as vModelText, g as createCommentVNode, S as Teleport, p as ref } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { P as Plus } from "./plus-CjbLQVnS.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
import { P as Pencil } from "./pencil-CEajifSN.js";
import { T as Trash2 } from "./trash-2-DPHB5ggk.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ShieldCheck = createLucideIcon("shield-check", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ShieldX = createLucideIcon("shield-x", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m14.5 9.5-5 5", key: "17q4r4" }],
  ["path", { d: "m9.5 9.5 5 5", key: "18nt4w" }]
]);
const _hoisted_1 = { class: "space-y-6" };
const _hoisted_2 = { class: "flex items-center justify-between" };
const _hoisted_3 = {
  key: 0,
  class: "animate-pulse space-y-3"
};
const _hoisted_4 = {
  key: 1,
  class: "space-y-3"
};
const _hoisted_5 = { class: "flex items-center justify-between" };
const _hoisted_6 = { class: "flex items-center gap-3" };
const _hoisted_7 = { class: "flex h-10 w-10 items-center justify-center rounded-lg bg-green-50" };
const _hoisted_8 = { class: "font-semibold text-title" };
const _hoisted_9 = { class: "text-sm text-hint" };
const _hoisted_10 = { class: "flex items-center gap-2" };
const _hoisted_11 = ["disabled", "onClick"];
const _hoisted_12 = ["onClick"];
const _hoisted_13 = ["onClick"];
const _hoisted_14 = {
  key: 2,
  class: "flex flex-col items-center py-16 text-center"
};
const _hoisted_15 = { class: "w-full max-w-md card card-raised p-6" };
const _hoisted_16 = { class: "text-lg font-semibold text-title mb-4" };
const _hoisted_17 = { class: "mb-1 block text-sm font-medium text-body" };
const _hoisted_18 = {
  key: 0,
  class: "text-hint font-normal"
};
const _hoisted_19 = ["required", "placeholder"];
const _hoisted_20 = { class: "flex justify-end gap-3 pt-2" };
const _hoisted_21 = {
  type: "submit",
  class: "btn btn-primary"
};
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "WechatAccountManage",
  setup(__props) {
    const accounts = ref([]);
    const loading = ref(true);
    const showModal = ref(false);
    const testing = ref({});
    const editId = ref(null);
    const form = ref({
      name: "",
      appid: "",
      secret: "",
      author: ""
    });
    async function fetchAccounts() {
      try {
        const res = await axios.get("/api/wechat/accounts");
        accounts.value = res.data.data || [];
      } catch {
      }
      loading.value = false;
    }
    function openAdd() {
      editId.value = null;
      form.value = { name: "", appid: "", secret: "", author: "" };
      showModal.value = true;
    }
    function openEdit(account) {
      editId.value = account.id;
      form.value = { name: account.name, appid: account.appid, secret: "", author: account.author || "" };
      showModal.value = true;
    }
    async function saveAccount() {
      const payload = {
        name: form.value.name,
        appid: form.value.appid,
        author: form.value.author || void 0
      };
      if (form.value.secret) {
        payload.secret = form.value.secret;
      }
      try {
        if (editId.value) {
          await axios.put(`/api/wechat/accounts/${editId.value}`, payload);
        } else {
          if (!form.value.secret) return;
          await axios.post("/api/wechat/accounts", { ...payload, secret: form.value.secret });
        }
        showModal.value = false;
        await fetchAccounts();
      } catch (e) {
        alert(`保存失败：${e?.response?.data?.message || e?.message || "未知错误"}`);
      }
    }
    async function deleteAccount(id) {
      if (!confirm("确定要删除这个微信账号吗？")) return;
      await axios.delete(`/api/wechat/accounts/${id}`);
      await fetchAccounts();
    }
    async function testAccount(id) {
      testing.value[id] = true;
      try {
        const res = await axios.post(`/api/wechat/accounts/${id}/test`);
        const result = res.data.data;
        alert(result.ok ? "连接成功！认证凭据有效。" : `连接失败：${result.errmsg || "未知错误"}`);
      } catch {
        alert("测试请求失败");
      }
      testing.value[id] = false;
    }
    onMounted(fetchAccounts);
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          _cache[7] || (_cache[7] = createBaseVNode("div", null, [
            createBaseVNode("h1", { class: "font-display text-2xl font-bold text-title" }, "微信账号管理"),
            createBaseVNode("p", { class: "mt-1 text-sm text-hint" }, "管理微信公众号凭据，支持多账号发布到草稿箱")
          ], -1)),
          createBaseVNode("button", {
            class: "btn btn-primary",
            onClick: openAdd
          }, [
            createVNode(unref(Plus), { class: "h-4 w-4" }),
            _cache[6] || (_cache[6] = createTextVNode(" 添加账号 ", -1))
          ])
        ]),
        loading.value ? (openBlock(), createElementBlock("div", _hoisted_3, [
          (openBlock(), createElementBlock(Fragment, null, renderList(3, (i) => {
            return createBaseVNode("div", {
              key: i,
              class: "h-20 skeleton"
            });
          }), 64))
        ])) : accounts.value.length ? (openBlock(), createElementBlock("div", _hoisted_4, [
          (openBlock(true), createElementBlock(Fragment, null, renderList(accounts.value, (account) => {
            return openBlock(), createElementBlock("div", {
              key: account.id,
              class: "card card-hover border border-divider p-5"
            }, [
              createBaseVNode("div", _hoisted_5, [
                createBaseVNode("div", _hoisted_6, [
                  createBaseVNode("div", _hoisted_7, [
                    createVNode(unref(ShieldCheck), { class: "h-5 w-5 text-green-600" })
                  ]),
                  createBaseVNode("div", null, [
                    createBaseVNode("h3", _hoisted_8, toDisplayString(account.name), 1),
                    createBaseVNode("p", _hoisted_9, " AppId: " + toDisplayString(account.appid) + " · Secret: " + toDisplayString(account.secret), 1)
                  ])
                ]),
                createBaseVNode("div", _hoisted_10, [
                  createBaseVNode("button", {
                    class: "btn btn-secondary text-xs px-3 py-1.5",
                    disabled: testing.value[account.id],
                    onClick: ($event) => testAccount(account.id)
                  }, [
                    testing.value[account.id] ? (openBlock(), createBlock(unref(LoaderCircle), {
                      key: 0,
                      class: "h-3.5 w-3.5 animate-spin"
                    })) : (openBlock(), createBlock(unref(ShieldCheck), {
                      key: 1,
                      class: "h-3.5 w-3.5"
                    })),
                    _cache[8] || (_cache[8] = createTextVNode(" 测试 ", -1))
                  ], 8, _hoisted_11),
                  createBaseVNode("button", {
                    class: "rounded-lg p-1.5 text-hint hover:text-title hover:bg-canvas transition-colors",
                    onClick: ($event) => openEdit(account)
                  }, [
                    createVNode(unref(Pencil), { class: "h-4 w-4" })
                  ], 8, _hoisted_12),
                  createBaseVNode("button", {
                    class: "rounded-lg p-1.5 text-hint hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors",
                    onClick: ($event) => deleteAccount(account.id)
                  }, [
                    createVNode(unref(Trash2), { class: "h-4 w-4" })
                  ], 8, _hoisted_13)
                ])
              ])
            ]);
          }), 128))
        ])) : (openBlock(), createElementBlock("div", _hoisted_14, [
          createVNode(unref(ShieldX), { class: "mb-3 h-12 w-12 text-gray-200 dark:text-gray-600" }),
          _cache[10] || (_cache[10] = createBaseVNode("p", { class: "text-body" }, "还没有配置微信账号", -1)),
          _cache[11] || (_cache[11] = createBaseVNode("p", { class: "mt-1 text-sm text-hint" }, "添加公众号 AppId 和 Secret，即可将文章发布到草稿箱", -1)),
          createBaseVNode("button", {
            class: "mt-4 inline-flex items-center gap-2 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white hover:bg-primary-500 transition-all",
            onClick: openAdd
          }, [
            createVNode(unref(Plus), { class: "h-4 w-4" }),
            _cache[9] || (_cache[9] = createTextVNode(" 添加第一个账号 ", -1))
          ])
        ])),
        (openBlock(), createBlock(Teleport, { to: "body" }, [
          showModal.value ? (openBlock(), createElementBlock("div", {
            key: 0,
            class: "fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm",
            onClick: _cache[5] || (_cache[5] = withModifiers(($event) => showModal.value = false, ["self"]))
          }, [
            createBaseVNode("div", _hoisted_15, [
              createBaseVNode("h2", _hoisted_16, toDisplayString(editId.value ? "编辑微信账号" : "添加微信账号"), 1),
              createBaseVNode("form", {
                onSubmit: withModifiers(saveAccount, ["prevent"]),
                class: "space-y-4"
              }, [
                createBaseVNode("div", null, [
                  _cache[12] || (_cache[12] = createBaseVNode("label", { class: "mb-1 block text-sm font-medium text-body" }, "账号名称", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[0] || (_cache[0] = ($event) => form.value.name = $event),
                    required: "",
                    placeholder: "如：公司号、个人号",
                    class: "input"
                  }, null, 512), [
                    [vModelText, form.value.name]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[13] || (_cache[13] = createBaseVNode("label", { class: "mb-1 block text-sm font-medium text-body" }, "AppId", -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => form.value.appid = $event),
                    required: "",
                    placeholder: "wx...",
                    class: "input font-mono"
                  }, null, 512), [
                    [vModelText, form.value.appid]
                  ])
                ]),
                createBaseVNode("div", null, [
                  createBaseVNode("label", _hoisted_17, [
                    _cache[14] || (_cache[14] = createTextVNode(" AppSecret ", -1)),
                    editId.value ? (openBlock(), createElementBlock("span", _hoisted_18, "（留空则不修改）")) : createCommentVNode("", true)
                  ]),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => form.value.secret = $event),
                    required: !editId.value,
                    placeholder: editId.value ? "留空则保留原密钥" : "公众号密钥",
                    class: "input font-mono"
                  }, null, 8, _hoisted_19), [
                    [vModelText, form.value.secret]
                  ])
                ]),
                createBaseVNode("div", null, [
                  _cache[15] || (_cache[15] = createBaseVNode("label", { class: "mb-1 block text-sm font-medium text-body" }, [
                    createTextVNode("默认作者名 "),
                    createBaseVNode("span", { class: "text-hint font-normal" }, "（可选）")
                  ], -1)),
                  withDirectives(createBaseVNode("input", {
                    "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => form.value.author = $event),
                    placeholder: "文章作者署名",
                    class: "input"
                  }, null, 512), [
                    [vModelText, form.value.author]
                  ])
                ]),
                createBaseVNode("div", _hoisted_20, [
                  createBaseVNode("button", {
                    type: "button",
                    class: "btn btn-secondary",
                    onClick: _cache[4] || (_cache[4] = ($event) => showModal.value = false)
                  }, " 取消 "),
                  createBaseVNode("button", _hoisted_21, toDisplayString(editId.value ? "保存" : "添加"), 1)
                ])
              ], 32)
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
