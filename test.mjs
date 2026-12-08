import worker from "./worker.js";

function makeEnv() {
  const store = new Map();
  const db = {
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value, options) {
      store.set(key, value);
    },
    async list({ prefix = "", cursor, limit = 1000 } = {}) {
      const keys = [...store.keys()]
        .filter((k) => k.startsWith(prefix))
        .sort();
      let start = 0;
      if (cursor) {
        const idx = keys.findIndex((k) => k > cursor);
        start = idx >= 0 ? idx : keys.length;
      }
      const page = keys.slice(start, start + limit);
      const listComplete = start + page.length >= keys.length;
      return {
        keys: page.map((name) => ({ name })),
        list_complete: listComplete,
        cursor: listComplete ? null : page[page.length - 1],
      };
    },
  };
  return {
    env: {
      DB: db,
      ADMIN_PASSWORD: "adminpass",
      WEBSITE_API_TOKEN: "tok123",
    },
    store,
  };
}

let pass = 0;
let fail = 0;
function check(name, ok) {
  if (ok) { pass++; console.log("PASS", name); }
  else { fail++; console.log("FAIL", name); }
}

function req(path, method, body, headers = {}) {
  const init = { method, headers: { ...headers } };
  if (body !== undefined) {
    init.headers["content-type"] = "application/json";
    init.body = JSON.stringify(body);
  }
  return new Request("https://debaobakery.com" + path, init);
}

const { env, store } = makeEnv();

// 正常提交询盘
{
  const r = await worker.fetch(req("/api/inquiry", "POST", {
    name: "Test Buyer", email: "buyer@example.com", country: "Malaysia",
    product: "Dough Sheeter", message: "I need 100-200g dough",
  }, { "CF-Connecting-IP": "1.2.3.4" }), env);
  const j = await r.json();
  check("提交询盘返回 201 且带 id", r.status === 201 && Boolean(j.id));
  const keys = [...store.keys()].filter((k) => k.startsWith("inquiry:"));
  check("询盘写入独立 KV 键", keys.length === 1);
}

// 无效数据
{
  const r = await worker.fetch(req("/api/inquiry", "POST", { name: "No Contact" }, { "CF-Connecting-IP": "1.2.3.4" }), env);
  check("缺少联系方式返回 400", r.status === 400);
}
{
  const r = await worker.fetch(req("/api/inquiry", "POST", {
    name: "Long", email: "x".repeat(300) + "@example.com", product: "x", message: "x",
  }, { "CF-Connecting-IP": "1.2.3.4" }), env);
  check("字段超长返回 400", r.status === 400);
}

// 未授权 / 错误 Token 读取
{
  const r1 = await worker.fetch(new Request("https://debaobakery.com/api/inquiries"), env);
  check("无 Token 读取返回 401", r1.status === 401);
  const r2 = await worker.fetch(new Request("https://debaobakery.com/api/inquiries", { headers: { Authorization: "Bearer wrong" } }), env);
  check("错误 Token 读取返回 401", r2.status === 401);
}

// 正确 Token 读取
{
  const r = await worker.fetch(new Request("https://debaobakery.com/api/inquiries", { headers: { Authorization: "Bearer tok123" } }), env);
  const j = await r.json();
  check("正确 Token 读取返回 200 且含 inquiries", r.status === 200 && Array.isArray(j.inquiries) && j.inquiries.length === 1);
  const first = j.inquiries[0];
  check("询盘保留来源/产品/时间", first.source === "website" && first.product === "Dough Sheeter" && Boolean(first.createdAt));
}

// 防滥用：同 IP 快速提交超过限额
{
  let last;
  for (let i = 0; i < 6; i++) {
    last = await worker.fetch(req("/api/inquiry", "POST", {
      name: "Spam " + i, email: "s" + i + "@example.com", product: "x", message: "x",
    }, { "CF-Connecting-IP": "9.9.9.9" }), env);
  }
  check("同 IP 第 6 次提交被限流(429)", last.status === 429);
}

// 现有 admin 登录不受影响
{
  const r = await worker.fetch(req("/api/login", "POST", { password: "adminpass" }), env);
  check("现有 /api/login 仍可用", r.status === 200 && r.headers.get("set-cookie")?.includes("debao_admin="));
}

// /api/admin/* 仍必须管理员 Cookie 鉴权（真实路由入口）
{
  const r = await worker.fetch(new Request("https://debaobakery.com/api/admin/bootstrap"), env);
  check("无管理员 Cookie 访问 /api/admin/bootstrap 返回 401", r.status === 401);
}
{
  const login = await worker.fetch(req("/api/login", "POST", { password: "adminpass" }), env);
  const setCookie = login.headers.get("set-cookie") || "";
  const cookie = setCookie.split(";")[0];
  const r = await worker.fetch(
    new Request("https://debaobakery.com/api/admin/bootstrap", { headers: { Cookie: cookie } }),
    env
  );
  const j = await r.json();
  check("带管理员 Cookie 访问 /api/admin/bootstrap 返回 200", r.status === 200 && Array.isArray(j.products));
}

console.log(`\nPASS ${pass}, FAIL ${fail}`);
if (fail > 0) process.exit(1);
