import { B as createLucideIcon, d as defineComponent, o as onMounted, b as openBlock, c as createElementBlock, e as createBaseVNode, f as createVNode, u as unref, t as toDisplayString, g as createCommentVNode, F as Fragment, j as renderList, x as withDirectives, y as vModelText, h as createBlock, i as createTextVNode, X as useRoute, p as ref, s as normalizeClass } from "./index-C1NXA5Bx.js";
import axios from "./index-MTz3_qG3.js";
import { L as LoaderCircle } from "./loader-circle-BHQDw5XB.js";
/**
 * @license lucide-vue-next v1.0.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ChevronLeft = createLucideIcon("chevron-left", [
  ["path", { d: "m15 18-6-6 6-6", key: "1wnfg3" }]
]);
const _hoisted_1 = { class: "p-6 max-w-2xl mx-auto" };
const _hoisted_2 = { class: "flex items-center gap-3 mb-6" };
const _hoisted_3 = { class: "text-xl font-semibold text-body" };
const _hoisted_4 = { class: "space-y-3 mb-6" };
const _hoisted_5 = {
  key: 0,
  class: "text-sm text-hint"
};
const _hoisted_6 = { class: "flex items-center justify-between" };
const _hoisted_7 = { class: "text-sm font-medium text-body" };
const _hoisted_8 = { class: "text-xs text-hint mt-1" };
const _hoisted_9 = { class: "flex gap-2 mt-3" };
const _hoisted_10 = ["onClick"];
const _hoisted_11 = {
  key: 1,
  class: "text-sm text-hint text-center py-8"
};
const _hoisted_12 = { class: "rounded-xl border border-border p-4" };
const _hoisted_13 = {
  key: 1,
  class: "text-xs text-hint mb-3"
};
const _hoisted_14 = {
  key: 2,
  class: "text-xs text-red-500 mb-2"
};
const _hoisted_15 = ["disabled"];
const _sfc_main = /* @__PURE__ */ defineComponent({
  __name: "PlatformAccountManage",
  setup(__props) {
    const route = useRoute();
    const platformId = Number(route.params.id);
    const platform = ref(null);
    const accounts = ref([]);
    const loading = ref(true);
    const adding = ref(false);
    const error = ref("");
    const newLabel = ref("");
    const newAppid = ref("");
    const newSecret = ref("");
    const newAuthor = ref("");
    const newUrl = ref("");
    const newUsername = ref("");
    const newPassword = ref("");
    onMounted(async () => {
      try {
        const [platRes, accRes] = await Promise.all([
          axios.get(`/api/platforms/${platformId}`),
          axios.get(`/api/platforms/${platformId}/accounts`)
        ]);
        platform.value = platRes.data.data;
        accounts.value = accRes.data.data || [];
      } catch {
        loading.value = false;
      }
    });
    function authTypeLabel(type) {
      const map = {
        api_credentials: "API凭证",
        browser_session: "浏览器会话",
        none: "无需认证"
      };
      return map[type] || type;
    }
    async function addAccount() {
      adding.value = true;
      error.value = "";
      try {
        let credentials = null;
        let platformConfig = null;
        if (platform.value?.publish_method === "server-api") {
          if (platform.value.type === "weixin") {
            if (!newAppid.value || !newSecret.value) {
              error.value = "请填写 AppID 和 AppSecret";
              adding.value = false;
              return;
            }
            credentials = { appid: newAppid.value, secret: newSecret.value };
            platformConfig = { author: newAuthor.value || "" };
          } else {
            if (!newUrl.value || !newUsername.value || !newPassword.value) {
              error.value = "请填写 URL、用户名和密码";
              adding.value = false;
              return;
            }
            credentials = { url: newUrl.value, username: newUsername.value, password: newPassword.value };
          }
        }
        const res = await axios.post(`/api/platforms/${platformId}/accounts`, {
          label: newLabel.value,
          auth_type: platform.value?.publish_method === "server-api" ? "api_credentials" : "browser_session",
          credentials,
          platform_config: platformConfig
        });
        accounts.value.push(res.data.data);
        newLabel.value = "";
        newAppid.value = "";
        newSecret.value = "";
        newAuthor.value = "";
        newUrl.value = "";
        newUsername.value = "";
        newPassword.value = "";
      } catch (e) {
        error.value = e?.response?.data?.message || "添加失败";
      }
      adding.value = false;
    }
    async function deleteAccount(id) {
      if (!confirm("确认删除此账号？")) return;
      try {
        await axios.delete(`/api/platforms/${platformId}/accounts/${id}`);
        accounts.value = accounts.value.filter((a) => a.id !== id);
      } catch (e) {
        alert(`删除失败：${e?.response?.data?.message || "未知错误"}`);
      }
    }
    return (_ctx, _cache) => {
      return openBlock(), createElementBlock("div", _hoisted_1, [
        createBaseVNode("div", _hoisted_2, [
          createBaseVNode("button", {
            onClick: _cache[0] || (_cache[0] = ($event) => _ctx.$router.back()),
            class: "text-hint hover:text-body"
          }, [
            createVNode(unref(ChevronLeft), { class: "h-5 w-5" })
          ]),
          createBaseVNode("h1", _hoisted_3, toDisplayString(platform.value?.name || "平台") + " — 账号管理", 1)
        ]),
        createBaseVNode("div", _hoisted_4, [
          loading.value ? (openBlock(), createElementBlock("div", _hoisted_5, "加载中...")) : createCommentVNode("", true),
          (openBlock(true), createElementBlock(Fragment, null, renderList(accounts.value, (acc) => {
            return openBlock(), createElementBlock("div", {
              key: acc.id,
              class: "rounded-xl border border-border p-4"
            }, [
              createBaseVNode("div", _hoisted_6, [
                createBaseVNode("span", _hoisted_7, toDisplayString(acc.label), 1),
                createBaseVNode("span", {
                  class: normalizeClass(["text-xs", acc.status === "enabled" ? "text-green-600" : "text-hint"])
                }, toDisplayString(acc.status === "enabled" ? "已启用" : "已禁用"), 3)
              ]),
              createBaseVNode("div", _hoisted_8, toDisplayString(authTypeLabel(acc.auth_type)) + " · " + toDisplayString(acc.auth_status), 1),
              createBaseVNode("div", _hoisted_9, [
                createBaseVNode("button", {
                  class: "text-xs text-red-500 hover:underline",
                  onClick: ($event) => deleteAccount(acc.id)
                }, "删除", 8, _hoisted_10)
              ])
            ]);
          }), 128)),
          !loading.value && !accounts.value.length ? (openBlock(), createElementBlock("div", _hoisted_11, " 暂无账号，请添加 ")) : createCommentVNode("", true)
        ]),
        createBaseVNode("div", _hoisted_12, [
          _cache[8] || (_cache[8] = createBaseVNode("h3", { class: "text-sm font-medium text-body mb-3" }, "添加账号", -1)),
          withDirectives(createBaseVNode("input", {
            "onUpdate:modelValue": _cache[1] || (_cache[1] = ($event) => newLabel.value = $event),
            placeholder: "账号名称 (如: 我的公众号)",
            class: "w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body"
          }, null, 512), [
            [vModelText, newLabel.value]
          ]),
          platform.value?.publish_method === "server-api" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
            platform.value?.type === "weixin" ? (openBlock(), createElementBlock(Fragment, { key: 0 }, [
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[2] || (_cache[2] = ($event) => newAppid.value = $event),
                placeholder: "AppID",
                class: "w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body"
              }, null, 512), [
                [vModelText, newAppid.value]
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[3] || (_cache[3] = ($event) => newSecret.value = $event),
                type: "password",
                placeholder: "AppSecret",
                class: "w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body"
              }, null, 512), [
                [vModelText, newSecret.value]
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[4] || (_cache[4] = ($event) => newAuthor.value = $event),
                placeholder: "作者名称 (选填)",
                class: "w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body"
              }, null, 512), [
                [vModelText, newAuthor.value]
              ])
            ], 64)) : (openBlock(), createElementBlock(Fragment, { key: 1 }, [
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[5] || (_cache[5] = ($event) => newUrl.value = $event),
                placeholder: "站点URL (如 https://example.com)",
                class: "w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body"
              }, null, 512), [
                [vModelText, newUrl.value]
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[6] || (_cache[6] = ($event) => newUsername.value = $event),
                placeholder: "用户名",
                class: "w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body"
              }, null, 512), [
                [vModelText, newUsername.value]
              ]),
              withDirectives(createBaseVNode("input", {
                "onUpdate:modelValue": _cache[7] || (_cache[7] = ($event) => newPassword.value = $event),
                type: "password",
                placeholder: "密码",
                class: "w-full rounded-lg border border-border px-3 py-2 text-sm mb-2 bg-surface text-body"
              }, null, 512), [
                [vModelText, newPassword.value]
              ])
            ], 64))
          ], 64)) : (openBlock(), createElementBlock("p", _hoisted_13, "此平台通过浏览器扩展发布，请先在扩展中登录账号")),
          error.value ? (openBlock(), createElementBlock("div", _hoisted_14, toDisplayString(error.value), 1)) : createCommentVNode("", true),
          createBaseVNode("button", {
            class: "rounded-lg bg-primary px-4 py-2 text-sm text-white disabled:opacity-50",
            disabled: !newLabel.value || adding.value,
            onClick: addAccount
          }, [
            adding.value ? (openBlock(), createBlock(unref(LoaderCircle), {
              key: 0,
              class: "h-3.5 w-3.5 inline animate-spin mr-1"
            })) : createCommentVNode("", true),
            createTextVNode(" " + toDisplayString(adding.value ? "添加中..." : "添加"), 1)
          ], 8, _hoisted_15)
        ])
      ]);
    };
  }
});
export {
  _sfc_main as default
};
