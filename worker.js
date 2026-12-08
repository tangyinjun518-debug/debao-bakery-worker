const LANGS = ["en", "zh", "ms", "id", "th", "vi", "ar", "es"];
const NAMES = { en: "English", zh: "简体中文", ms: "Bahasa Melayu", id: "Bahasa Indonesia", th: "ไทย", vi: "Tiếng Việt", ar: "العربية", es: "Español" };

const DEFAULT_CONFIG = {
  company: "Guangzhou Depauw Machinery Co., Ltd.",
  about: "We are a factory-direct manufacturer of commercial bakery equipment and food processing machinery in Guangzhou, China.",
  whatsapp: "8618124272578",
  email: "tangyinjun518@gmail.com",
  factoryVideo: "",
  heroTitle: "Commercial Bakery & Food Processing Equipment",
  heroButton: "Explore Products",
  heroImage: ""
};

const esc = (v) => String(v ?? "").replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      ...headers
    }
  });

const html = (data, status = 200) =>
  new Response(data, {
    status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "x-content-type-options": "nosniff"
    }
  });

async function read(env, key, fallback) {
  if (!env.DB) throw new Error("KV binding DB is missing. Please keep the existing DB binding.");
  const value = await env.DB.get(key);
  if (value === null) return fallback;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

async function save(env, key, value) {
  await env.DB.put(key, JSON.stringify(value));
}

function langFrom(path) {
  const lang = path.split("/")[1];
  return LANGS.includes(lang) ? lang : "en";
}

function pick(item, lang, field) {
  return item?.translations?.[lang]?.[field] || item?.[field] || "";
}

function waNumber(config) {
  return String(config.whatsapp || DEFAULT_CONFIG.whatsapp).replace(/\D/g, "");
}

function pageLayout(lang, title, content, config, metaDescription = "", canonicalUrl = "") {
  const wa = waNumber(config);
  const languageLinks = LANGS.map(code =>
    `<a href="/${code}/">${NAMES[code]}</a>`
  ).join(" · ");

  return `<!doctype html>
<html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(metaDescription || config.about)}">
<meta name="robots" content="index,follow">
${canonicalUrl ? `<link rel="canonical" href="${esc(canonicalUrl)}">` : ""}
<style>
*{box-sizing:border-box}
body{margin:0;font:16px Arial,sans-serif;color:#243244;line-height:1.6}
a{color:inherit;text-decoration:none}
.top{background:#172b43;color:#fff;padding:12px 5%;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}
.nav{padding:18px 5%;display:flex;justify-content:space-between;align-items:center;gap:15px;flex-wrap:wrap;border-bottom:1px solid #eee}
.logo{font-size:20px;font-weight:bold;color:#172b43}
.navlinks{display:flex;gap:18px;flex-wrap:wrap}
.languages{text-align:center;background:#f5f6f8;padding:10px;font-size:13px}
.languages a{margin:0 5px}
.hero{text-align:center;padding:65px 6%;background:#edf2f7}
.hero h1{font-size:36px;margin:0 0 12px}
.hero p{max-width:760px;margin:0 auto 22px;color:#586879}
.btn{display:inline-block;background:#e58b27;color:#fff;padding:11px 20px;border-radius:4px;font-weight:bold}
.wrap{max-width:1200px;margin:auto;padding:42px 5%}
.section-title{text-align:center;font-size:28px;margin:0 0 28px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:20px}
.card{border:1px solid #e5e8ec;border-radius:7px;overflow:hidden}
.card img{width:100%;height:210px;object-fit:cover;background:#f2f3f5}
.cardbody{padding:16px}
.cardbody h3{margin:0 0 8px}
.muted{color:#687584;font-size:14px}
.detail{display:grid;grid-template-columns:1fr 1fr;gap:32px}
.detail>div>img{width:100%;max-height:480px;object-fit:contain}
.gallery{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.gallery img{width:90px;height:75px;object-fit:cover}
footer{background:#172b43;color:white;text-align:center;padding:30px 5%;margin-top:25px}
@media(max-width:700px){.detail{grid-template-columns:1fr}.hero h1{font-size:28px}}
.inquiry-form input,.inquiry-form textarea{padding:9px;border:1px solid #ccd3da;border-radius:4px;font:14px Arial,sans-serif}
.inquiry-form button{background:#e58b27;color:#fff;border:0;padding:10px 14px;border-radius:4px;cursor:pointer;font-weight:bold}
</style>
</head>
<body>
<div class="top">
<span>${esc(config.company)}</span>
<span>
<a href="mailto:${esc(config.email)}">${esc(config.email)}</a>
<a href="https://wa.me/${esc(wa)}">WhatsApp</a>
</span>
</div>
<header class="nav">
<a class="logo" href="/${lang}/">${esc(config.company)}</a>
<nav class="navlinks">
<a href="/${lang}/">${lang === "zh" ? "首页" : "Home"}</a>
<a href="/${lang}/#products">${lang === "zh" ? "产品中心" : "Products"}</a>
<a href="/${lang}/#about">${lang === "zh" ? "关于我们" : "About Us"}</a>
<a href="/${lang}/#contact">${lang === "zh" ? "联系我们" : "Contact"}</a>
</nav>
</header>
<div class="languages">${languageLinks}</div>
${content}
<footer>
<h3>${esc(config.company)}</h3>
<p>${esc(config.about)}</p>
<p>${esc(config.email)}　|　WhatsApp: +${esc(wa)}</p>
<a class="btn" href="https://wa.me/${esc(wa)}">Contact us on WhatsApp</a>
</footer>
</body>
</html>`;
}

function productCard(p, lang) {
  const title = pick(p, lang, "title") || "Product";
  const image = Array.isArray(p.images) ? p.images[0] : "";

  return `<article class="card">
<a href="/${lang}/product/${encodeURIComponent(p.id)}">
${image
  ? `<img src="${esc(image)}" alt="${esc(title)}" loading="lazy">`
  : `<div style="height:210px;background:#f1f3f5;display:grid;place-items:center;color:#899">Product image</div>`}
</a>
<div class="cardbody">
<h3><a href="/${lang}/product/${encodeURIComponent(p.id)}">${esc(title)}</a></h3>
<p class="muted">${esc(pick(p, lang, "description")).slice(0,150)}</p>
<p><b>${esc(p.price || "Contact for price")}</b></p>
<a class="btn" href="/${lang}/product/${encodeURIComponent(p.id)}">
${lang === "zh" ? "查看详情" : "View Details"}
</a>
</div>
</article>`;
}

function inquiryForm(lang, product) {
  const zh = lang === "zh";
  const L = zh ? {
    name: "姓名", email: "邮箱", phone: "电话 / WhatsApp", country: "国家/地区",
    message: "您的需求（设备、产能、用途等）", submit: "提交询盘", thanks: "谢谢，询盘已提交，我们会尽快与您联系。"
  } : {
    name: "Your name", email: "Email", phone: "Phone / WhatsApp", country: "Country",
    message: "Your requirement (equipment, capacity, usage, etc.)", submit: "Submit Inquiry", thanks: "Thank you! Your inquiry has been submitted. We will contact you soon."
  };
  return `<form class="inquiry-form" data-inquiry-form style="margin-top:14px;display:grid;gap:8px;max-width:420px">
<input type="hidden" name="product" value="${esc(product)}">
<input name="name" placeholder="${esc(L.name)}" required>
<input name="email" placeholder="${esc(L.email)}" type="email">
<input name="phone" placeholder="${esc(L.phone)}">
<input name="country" placeholder="${esc(L.country)}">
<textarea name="message" placeholder="${esc(L.message)}" required></textarea>
<button type="submit">${esc(L.submit)}</button>
<p class="muted inquiry-status" style="font-size:13px;color:#1769aa"></p>
</form>
<script>
document.querySelectorAll("[data-inquiry-form]").forEach(function(f){
  f.addEventListener("submit", async function(e){
    e.preventDefault();
    var data = Object.fromEntries(new FormData(f).entries());
    var st = f.querySelector(".inquiry-status");
    var btn = f.querySelector("button[type=submit]");
    if (btn) btn.disabled = true;
    try {
      var r = await fetch("/api/inquiry", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(data) });
      var j = await r.json().catch(function(){ return {}; });
      st.textContent = r.ok ? ${JSON.stringify(L.thanks)} : (j.error || "Submit failed");
      if (r.ok) f.reset();
    } catch (err) {
      st.textContent = "Network error, please try again later";
    } finally {
      if (btn) btn.disabled = false;
    }
  });
});
</script>`;
}


function categorySlug(category) {
  if (category.slug) return String(category.slug);
  const name = String(category.name || "");
  const known = [
    [/和面机|搅拌机|mixer/i, "dough-mixers"],
    [/烤箱|oven/i, "bakery-ovens"],
    [/分割滚圆|divider|rounder/i, "dough-divider-rounders"],
    [/压片机|sheeter/i, "dough-sheeters"],
    [/醒发|proofer/i, "dough-proofers"],
    [/成型机|moulder|molder/i, "dough-moulders"],
    [/烘焙生产线|production line/i, "bakery-production-lines"],
    [/冷藏|refrigeration/i, "food-refrigeration"],
    [/蛋糕|饼干|cake|cookie/i, "cake-cookie-machines"],
    [/工具|tools/i, "bakery-tools"]
  ];
  for (const [pattern, slug] of known) if (pattern.test(name)) return slug;
  return name.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || ("category-" + String(category.id || "item"));
}

function categoryEnglishName(category) {
  if (category.nameEnglish) return category.nameEnglish;
  const name = String(category.name || "");
  const known = [
    [/和面机|搅拌机/, "Dough Mixer Machines"],
    [/烤箱/, "Bakery Ovens"],
    [/分割滚圆/, "Dough Divider & Rounder Machines"],
    [/压片机/, "Dough Sheeter Machines"],
    [/醒发/, "Dough Proofers"],
    [/成型机/, "Dough Moulder Machines"],
    [/烘焙生产线/, "Bakery Production Lines"],
    [/冷藏/, "Food Refrigeration Machines"],
    [/蛋糕|饼干/, "Cake & Cookie Machines"],
    [/工具/, "Bakery Tools"]
  ];
  for (const [pattern, label] of known) if (pattern.test(name)) return label;
  return name;
}

function categoryName(category, lang) {
  const translated = category?.translations?.[lang]?.name;
  if (translated) return translated;
  if (lang === "en") return category.nameEnglish || categoryEnglishName(category);
  return category.name || category.nameEnglish || "";
}function productCategoryId(product, categories) {
  if (product.categoryId && categories.some(c => String(c.id) === String(product.categoryId))) {
    return String(product.categoryId);
  }
  const old = String(product.category || "").toLowerCase();
  const title = String(product.title || "").toLowerCase();
  const text = old + " " + title;
  const tests = [
    { re: /planetary|tilting|spiral|dough mixer|和面|搅拌/, match: /和面机|搅拌机|mixer/i },
    { re: /oven|烤箱/, match: /烤箱|oven/i },
    { re: /sheeter|压片|压面/, match: /压片机|sheeter/i },
    { re: /divider|rounder|分割|滚圆|搓圆/, match: /分割滚圆|divider|rounder/i },
    { re: /proofer|醒发/, match: /醒发|proofer/i },
    { re: /moulder|molder|成型/, match: /成型机|moulder|molder/i },
    { re: /cake|cookie|饼干|蛋糕/, match: /蛋糕|饼干|cake|cookie/i }
  ];
  for (const rule of tests) {
    if (!rule.re.test(text)) continue;
    const found = categories.find(c => rule.match.test(String(c.name || "") + " " + String(c.nameEnglish || "") + " " + String(c.slug || "")));
    if (found) return String(found.id);
  }
  if (old) {
    const found = categories.find(c => old === String(c.id).toLowerCase() ||
      old === String(c.name || "").toLowerCase() ||
      old === categoryEnglishName(c).toLowerCase() ||
      old === categorySlug(c).toLowerCase());
    if (found) return String(found.id);
  }
  return "";
}

async function ensureProductCategories(env) {
  const [products, categories] = await Promise.all([
    read(env, "products", []), read(env, "categories", [])
  ]);
  if (!categories.length || !products.length) return { products, categories };
  let changed = false;
  let categoriesChanged = false;
  for (const category of categories) {
    if (!category.slug) {
      category.slug = categorySlug(category);
      categoriesChanged = true;
    }
  }
  for (const product of products) {
    const categoryId = productCategoryId(product, categories);
    if (categoryId && String(product.categoryId || "") !== categoryId) {
      const category = categories.find(c => String(c.id) === categoryId);
      product.categoryId = categoryId;
      product.category = category?.name || product.category || "";
      changed = true;
    }
  }
  if (changed) await save(env, "products", products);
  if (categoriesChanged) await save(env, "categories", categories);
  return { products, categories };
}

async function publicPage(env, url) {
  const { products, categories } = await ensureProductCategories(env);
  const config = { ...DEFAULT_CONFIG, ...await read(env, "config", {}) };
  const lang = langFrom(url.pathname);
  const parts = url.pathname.split("/").filter(Boolean);
  const origin = url.origin;

  if (parts[1] === "product" && parts[2]) {
    const id = decodeURIComponent(parts[2]);
    const product = products.find(p => String(p.id) === id);
    if (!product) return html("Product not found", 404);

    const title = pick(product, lang, "title") || "Product";
    const seoTitle = product.seoTitle || (title + " | " + config.company);
    const seoDescription = product.seoDescription || pick(product, lang, "description") || config.about;
    const images = Array.isArray(product.images) ? product.images : [];
    const gallery = images.map(src =>
      `<img src="${esc(src)}" alt="${esc(title)}">`
    ).join("");
    const category = categories.find(c => String(c.id) === String(product.categoryId));
    const categoryLink = category
      ? `<p><a href="/${lang}/category/${encodeURIComponent(categorySlug(category))}">${esc(categoryName(category, lang))}</a></p>`
      : "";

    const content = `<main class="wrap">
<div class="detail">
<div>
${images[0] ? `<img src="${esc(images[0])}" alt="${esc(title)}">` : ""}
<div class="gallery">${gallery}</div>
</div>
<div>
<h1>${esc(title)}</h1>
${categoryLink}
<h3>${esc(product.price || "Contact for price")}</h3>
<p>${esc(pick(product, lang, "description"))}</p>
<h3>${lang === "zh" ? "技术参数" : "Specifications"}</h3>
<div>${esc(product.specs || "").replace(/\n/g,"<br>")}</div>
<p>
<a class="btn" href="https://wa.me/${esc(waNumber(config))}?text=${encodeURIComponent("I am interested in " + title)}">
${lang === "zh" ? "询问价格" : "Send Inquiry"}
</a>
</p>
${inquiryForm(lang, title)}
${product.video ? `<p><a href="${esc(product.video)}" target="_blank" rel="noopener">Watch Product Video</a></p>` : ""}
</div>
</div>
</main>`;
    return html(pageLayout(lang, seoTitle, content, config, seoDescription, `${origin}/${lang}/product/${encodeURIComponent(product.id)}`));
  }

  if (parts[1] === "category" && parts[2]) {
    const slug = decodeURIComponent(parts[2]);
    const category = categories.find(c => categorySlug(c) === slug || String(c.id) === slug);
    if (!category) return html("Category not found", 404);
    const items = products.filter(p => String(p.categoryId || "") === String(category.id));
    const name = categoryName(category, lang) || "Products";
    const seoTitle = category.seoTitle || `${name} | ${config.company}`;
    const seoDescription = category.seoDescription || `Browse ${name.toLowerCase()} from ${config.company}, a factory-direct commercial bakery equipment manufacturer in Guangzhou, China. Contact us for prices and details.`;
    const content = `<main class="wrap">
<p><a href="/${lang}/">${lang === "zh" ? "首页" : "Home"}</a> / ${esc(name)}</p>
<h1 class="section-title">${esc(name)}</h1>
${category.description ? `<p>${esc(pick(category, lang, "description") || category.description)}</p>` : ""}
<p class="muted">${items.length} ${lang === "zh" ? "款产品" : "products"}</p>
<div class="cards">${items.map(p => productCard(p, lang, categories)).join("") || `<p>${lang === "zh" ? "该分类暂时没有产品。" : "No products in this category yet."}</p>`}</div>
</main>`;
    return html(pageLayout(lang, seoTitle, content, config, seoDescription, `${origin}/${lang}/category/${encodeURIComponent(categorySlug(category))}`));
  }

  const heroStyle = config.heroImage
    ? ` style="background-image:linear-gradient(rgba(0,0,0,.42),rgba(0,0,0,.42)),url('${esc(config.heroImage)}')"`
    : "";
  const hero = `<section class="hero${config.heroImage ? " has-image" : ""}"${heroStyle}>
<h1>${esc(config.heroTitle || (lang === "zh" ? "商用烘焙及食品加工设备" : "Commercial Bakery & Food Processing Equipment"))}</h1>
<p>${esc(config.about)}</p>
<a class="btn" href="#products">${esc(config.heroButton || (lang === "zh" ? "浏览产品" : "Explore Products"))}</a>
</section>`;

  const categoryBlock = categories.length
    ? `<section class="wrap">
<h2 class="section-title">${lang === "zh" ? "产品分类" : "Product Categories"}</h2>
<div class="cards">
${categories.map(c => {
  const count = products.filter(p => String(p.categoryId || "") === String(c.id)).length;
  const name = categoryName(c, lang);
  return `<a class="card" href="/${lang}/category/${encodeURIComponent(categorySlug(c))}"><div class="cardbody"><h3>${esc(name)}</h3><p class="muted">${count} ${lang === "zh" ? "款产品" : "products"}</p></div></a>`;
}).join("")}
</div>
</section>`
    : "";

  const content = `${hero}${categoryBlock}
<section class="wrap" id="products">
<h2 class="section-title">${lang === "zh" ? "产品中心" : "Our Products"}</h2>
<div class="cards">
${products.map(p => productCard(p,lang,categories)).join("") || `<p>${lang === "zh" ? "产品正在整理中，欢迎通过 WhatsApp 联系我们。" : "Products are being updated. Please contact us on WhatsApp."}</p>`}
</div>
</section>
<section class="wrap" id="about">
<h2 class="section-title">${lang === "zh" ? "关于我们" : "About Our Factory"}</h2>
<p>${esc(config.about)}</p>
${config.factoryVideo ? `<p><a class="btn" href="${esc(config.factoryVideo)}" target="_blank" rel="noopener">Watch Factory Video</a></p>` : ""}
</section>
<section class="wrap" id="contact">
<h2 class="section-title">${lang === "zh" ? "联系我们" : "Contact Us"}</h2>
<p>${esc(config.company)}</p>
<p>${esc(config.email)}</p>
<a class="btn" href="https://wa.me/${esc(waNumber(config))}">WhatsApp</a>
${inquiryForm(lang, "")}
</section>`;
return html(pageLayout(lang, config.heroTitle || config.company, content, config, config.about, `${origin}/${lang}/`));
}

function adminPage() {
  return html(`<!doctype html>
<html>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Depauw Admin</title>
<style>
body{font:15px Arial;background:#f2f4f7;margin:0;color:#243244}
header{background:#172b43;color:white;padding:16px 4%;display:flex;justify-content:space-between;align-items:center}
main{max-width:1000px;margin:22px auto;padding:0 14px}
.box{background:white;padding:18px;margin:14px 0;border-radius:8px;box-shadow:0 1px 5px #ddd}
input,textarea,select{width:100%;padding:10px;margin:6px 0 12px;border:1px solid #ccd3da;border-radius:4px;box-sizing:border-box}
textarea{min-height:75px}
button{background:#1769aa;color:white;border:0;padding:10px 15px;border-radius:4px;cursor:pointer;margin:4px}
button.red{background:#b83232}
.item{border-bottom:1px solid #ddd;padding:10px 0}
.muted{font-size:12px;color:#667}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.preview{display:flex;flex-wrap:wrap;gap:10px;margin:8px 0 14px}
.preview-item{position:relative;width:120px}
.preview-item img{width:120px;height:90px;object-fit:cover;border:1px solid #ddd;border-radius:5px}
.preview-item button{display:block;width:100%;margin:3px 0;padding:6px}
.upload-status{font-size:13px;color:#1769aa;margin:5px 0 10px}
#app{display:none}
@media(max-width:650px){.grid{grid-template-columns:1fr}}
</style>
</head>
<body>
<header><b>Guangzhou Depauw Machinery - Admin</b><button id="logoutBtn">Log out</button></header>
<main>
<div id="login" class="box">
<h2>Admin Login</h2><input id="pw" type="password" placeholder="Admin password">
<button id="loginBtn">Log in</button><p id="err"></p>
</div>
<div id="app">
<section class="box">
<h2>Products</h2><div id="products"></div>
<h3 id="formTitle">Add / Edit Product</h3>
<input id="pid" type="hidden">
<label>Product title</label><input id="ptitle" placeholder="Product title">
<label>Price</label><input id="price" placeholder="Contact for price">
<label>Category</label><select id="cat"><option value="">Choose a category</option></select>
<label>Description</label><textarea id="desc"></textarea>
<label>Specifications</label><textarea id="specs"></textarea>
<label>Product images (upload from your computer or paste image URLs, one per line)</label>
<input id="productFiles" type="file" accept="image/*" multiple>
<button type="button" id="uploadProductBtn">Upload selected images</button>
<div id="productUploadStatus" class="upload-status"></div>
<div id="productPreview" class="preview"></div>
<textarea id="images" placeholder="Image URLs will appear here, one URL per line"></textarea>
<label>Video URL</label><input id="video">
<button id="saveProductBtn">Save Product</button><button id="newProductBtn">New Product</button>
<p class="muted">Images are stored in Cloudinary. Maximum 10 MB per image; JPG, PNG, WEBP and GIF are supported.</p>
</section>
<section class="box">
<h2>Categories</h2>
<p class="muted">Each category has its own public page. Products are connected through the category selector above.</p>
<div id="categories"></div>
<input id="categoryId" type="hidden">
<label>Category name</label><input id="catname" placeholder="Example: Dough Mixer Machines">
<label>English display name (optional)</label><input id="catEnglish" placeholder="Dough Mixer Machines">
<label>URL slug (English letters, numbers and hyphens)</label><input id="catSlug" placeholder="dough-mixers">
<label>SEO title</label><input id="catSeoTitle" placeholder="Dough Mixer Machines Manufacturer | Depauw">
<label>SEO description</label><textarea id="catSeoDescription" placeholder="Describe this category for Google search results"></textarea>
<button id="saveCategoryBtn">Save Category</button><button id="newCategoryBtn" type="button">New Category</button>
</section>
<section class="box">
<h2>Website Settings</h2>
<label>Company name</label><input id="company">
<label>Company introduction</label><textarea id="about"></textarea>
<div class="grid">
<div><label>WhatsApp number (international format, digits only)</label><input id="whatsapp"></div>
<div><label>Email</label><input id="email"></div>
</div>
<label>Factory video URL</label><input id="factoryVideo">
<hr><h3>Homepage content</h3>
<label>Homepage main title</label><input id="heroTitle" placeholder="Commercial Bakery & Food Processing Equipment">
<label>Homepage button text</label><input id="heroButton" placeholder="Explore Products">
<label>Homepage banner image</label><input id="heroFile" type="file" accept="image/*">
<button type="button" id="uploadHeroBtn">Upload homepage banner</button>
<div id="heroUploadStatus" class="upload-status"></div><div id="heroPreview" class="preview"></div>
<input id="heroImage" type="hidden">
<button id="saveConfigBtn">Save Settings</button>
</section>
</div>
</main>
<script>
const $=id=>document.getElementById(id);
let data={products:[],categories:[],config:{}};

async function api(path,method="GET",payload){
  const options={method,headers:{"content-type":"application/json"}};
  if(payload!==undefined)options.body=JSON.stringify(payload);
  const response=await fetch(path,options);
  const result=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(result.error||"Request failed");
  return result;
}
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function imageUrls(){return $("images").value.split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean);}
function renderProductPreview(){
  const urls=imageUrls();
  $("productPreview").innerHTML=urls.map((url,i)=>'<div class="preview-item"><img src="'+safe(url)+'" alt="Product image '+(i+1)+'"><button type="button" class="red" data-remove-image="'+i+'">Remove</button></div>').join("");
  $("productPreview").querySelectorAll("[data-remove-image]").forEach(b=>b.addEventListener("click",()=>{
    const next=imageUrls();next.splice(Number(b.dataset.removeImage),1);$("images").value=next.join("\\n");renderProductPreview();
  }));
}
async function uploadCloudinary(file){
  if(!file.type.startsWith("image/"))throw new Error("Please select image files only.");
  if(file.size>10*1024*1024)throw new Error(file.name+" is larger than 10 MB.");
  const body=new FormData();body.append("file",file);body.append("upload_preset","debao_upload");
  const response=await fetch("https://api.cloudinary.com/v1_1/rgofqqrk/image/upload",{method:"POST",body});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.secure_url)throw new Error(result.error?.message||"Image upload failed.");
  return result.secure_url;
}
async function uploadProductImages(){
  const files=Array.from($("productFiles").files||[]);
  if(!files.length){alert("Please choose image files first.");return;}
  if(files.length+imageUrls().length>20){alert("A product can have up to 20 images.");return;}
  const status=$("productUploadStatus");status.textContent="Uploading...";
  try{
    const urls=imageUrls();
    for(let i=0;i<files.length;i++){
      status.textContent="Uploading image "+(i+1)+" of "+files.length+"...";
      urls.push(await uploadCloudinary(files[i]));$("images").value=urls.join("\\n");renderProductPreview();
    }
    $("productFiles").value="";status.textContent="Upload complete. Remember to click Save Product.";
  }catch(error){status.textContent=error.message;}
}
function renderHeroPreview(){
  const url=$("heroImage").value.trim();
  $("heroPreview").innerHTML=url?'<div class="preview-item"><img src="'+safe(url)+'" alt="Homepage banner"></div>':"";
}
async function uploadHeroImage(){
  const file=$("heroFile").files?.[0];if(!file){alert("Please choose a banner image first.");return;}
  const status=$("heroUploadStatus");status.textContent="Uploading banner...";
  try{$("heroImage").value=await uploadCloudinary(file);$("heroFile").value="";renderHeroPreview();status.textContent="Upload complete. Remember to click Save Settings.";}
  catch(error){status.textContent=error.message;}
}
function renderCategoryOptions(selected=""){
  $("cat").innerHTML='<option value="">Choose a category</option>'+data.categories.map(c=>'<option value="'+safe(c.id)+'">'+safe(c.name||"")+'</option>').join("");
  $("cat").value=selected||"";
}
function clearProduct(){
  ["pid","ptitle","price","desc","specs","images","video"].forEach(id=>$(id).value="");
  $("productFiles").value="";$("productUploadStatus").textContent="";
  renderProductPreview();renderCategoryOptions("");$("formTitle").textContent="Add Product";
}
function clearCategory(){
  ["categoryId","catname","catEnglish","catSlug","catSeoTitle","catSeoDescription"].forEach(id=>$(id).value="");
}
function render(){
  $("products").innerHTML=data.products.map(p=>{
    const c=data.categories.find(x=>String(x.id)===String(p.categoryId));
    return '<div class="item"><b>'+safe(p.title||"Untitled")+'</b> <span class="muted">'+safe(p.price||"")+' · '+safe(c?.name||"Uncategorized")+'</span> <button data-edit="'+safe(p.id)+'">Edit</button> <button class="red" data-delete-product="'+safe(p.id)+'">Delete</button></div>';
  }).join("")||"No products yet.";
  $("categories").innerHTML=data.categories.map(c=>{
    const count=data.products.filter(p=>String(p.categoryId||"")===String(c.id)).length;
    return '<div class="item"><b>'+safe(c.name||"")+'</b> <span class="muted">'+count+' products · /category/'+safe(c.slug||"")+'</span> <button data-edit-category="'+safe(c.id)+'">Edit</button> <button class="red" data-delete-category="'+safe(c.id)+'">Delete</button></div>';
  }).join("")||"No categories yet.";
  $("products").querySelectorAll("[data-edit]").forEach(b=>b.addEventListener("click",()=>editProduct(b.dataset.edit)));
  $("products").querySelectorAll("[data-delete-product]").forEach(b=>b.addEventListener("click",()=>deleteProduct(b.dataset.deleteProduct)));
  $("categories").querySelectorAll("[data-edit-category]").forEach(b=>b.addEventListener("click",()=>editCategory(b.dataset.editCategory)));
  $("categories").querySelectorAll("[data-delete-category]").forEach(b=>b.addEventListener("click",()=>deleteCategory(b.dataset.deleteCategory)));
  renderCategoryOptions($("cat").value);
}
async function load(){
  data=await api("/api/admin/bootstrap");render();
  $("company").value=data.config.company||"";$("about").value=data.config.about||"";
  $("whatsapp").value=data.config.whatsapp||"";$("email").value=data.config.email||"";
  $("factoryVideo").value=data.config.factoryVideo||"";
  $("heroTitle").value=data.config.heroTitle||"Commercial Bakery & Food Processing Equipment";
  $("heroButton").value=data.config.heroButton||"Explore Products";
  $("heroImage").value=data.config.heroImage||"";renderHeroPreview();renderProductPreview();
}
function editProduct(id){
  const p=data.products.find(x=>String(x.id)===String(id));if(!p)return;
  $("pid").value=p.id;$("ptitle").value=p.title||"";$("price").value=p.price||"";
  $("desc").value=p.description||"";$("specs").value=p.specs||"";
  $("images").value=Array.isArray(p.images)?p.images.join("\\n"):"";
  $("video").value=p.video||"";$("formTitle").textContent="Edit Product";
  renderCategoryOptions(p.categoryId||"");renderProductPreview();$("productUploadStatus").textContent="";
  window.scrollTo({top:0,behavior:"smooth"});
}
async function saveProduct(){
  const old=data.products.find(x=>String(x.id)===String($("pid").value));
  const id=$("pid").value||crypto.randomUUID();
  const selected=data.categories.find(c=>String(c.id)===String($("cat").value));
  const product={...(old||{}),id,title:$("ptitle").value.trim(),price:$("price").value.trim(),
    categoryId:selected?String(selected.id):"",category:selected?.name||"",
    description:$("desc").value.trim(),specs:$("specs").value.trim(),
    images:imageUrls(),video:$("video").value.trim()};
  if(!product.title){alert("Please enter a product title.");return;}
  if(!product.categoryId){alert("Please choose a product category.");return;}
  await api("/api/admin/products","POST",product);await load();clearProduct();alert("Product saved.");
}
async function deleteProduct(id){
  if(!confirm("Delete this product?"))return;
  await api("/api/admin/products/"+encodeURIComponent(id),"DELETE");await load();
}
function editCategory(id){
  const c=data.categories.find(x=>String(x.id)===String(id));if(!c)return;
  $("categoryId").value=c.id;$("catname").value=c.name||"";
  $("catEnglish").value=c.nameEnglish||"";$("catSlug").value=c.slug||"";
  $("catSeoTitle").value=c.seoTitle||"";$("catSeoDescription").value=c.seoDescription||"";
  window.scrollTo({top:$("categories").parentElement.offsetTop,behavior:"smooth"});
}
async function saveCategory(){
  const name=$("catname").value.trim();if(!name){alert("Please enter a category name.");return;}
  const category={id:$("categoryId").value||crypto.randomUUID(),name,
    nameEnglish:$("catEnglish").value.trim(),slug:$("catSlug").value.trim(),
    seoTitle:$("catSeoTitle").value.trim(),seoDescription:$("catSeoDescription").value.trim()};
  await api("/api/admin/categories","POST",category);clearCategory();await load();alert("Category saved.");
}
async function deleteCategory(id){
  const count=data.products.filter(p=>String(p.categoryId||"")===String(id)).length;
  if(count){alert("This category contains "+count+" products. Move those products to another category before deleting it.");return;}
  if(!confirm("Delete this category?"))return;
  await api("/api/admin/categories/"+encodeURIComponent(id),"DELETE");await load();
}
async function saveConfig(){
  const config={...data.config,company:$("company").value.trim(),about:$("about").value.trim(),
    whatsapp:$("whatsapp").value.trim(),email:$("email").value.trim(),factoryVideo:$("factoryVideo").value.trim(),
    heroTitle:$("heroTitle").value.trim(),heroButton:$("heroButton").value.trim(),heroImage:$("heroImage").value.trim()};
  await api("/api/admin/config","POST",config);await load();alert("Settings saved.");
}
async function login(){
  try{await api("/api/login","POST",{password:$("pw").value});$("login").style.display="none";$("app").style.display="block";await load();}
  catch(e){$("err").textContent=e.message;}
}
async function logout(){await api("/api/logout","POST",{}).catch(()=>{});location.reload();}
$("loginBtn").addEventListener("click",login);$("pw").addEventListener("keydown",e=>{if(e.key==="Enter")login();});
$("logoutBtn").addEventListener("click",logout);
$("saveProductBtn").addEventListener("click",()=>saveProduct().catch(e=>alert(e.message)));
$("uploadProductBtn").addEventListener("click",uploadProductImages);$("images").addEventListener("input",renderProductPreview);
$("uploadHeroBtn").addEventListener("click",uploadHeroImage);$("newProductBtn").addEventListener("click",clearProduct);
$("saveCategoryBtn").addEventListener("click",()=>saveCategory().catch(e=>alert(e.message)));
$("newCategoryBtn").addEventListener("click",clearCategory);
$("saveConfigBtn").addEventListener("click",()=>saveConfig().catch(e=>alert(e.message)));
(async()=>{try{await load();$("login").style.display="none";$("app").style.display="block";}
catch(e){if(e.message!=="Unauthorized")console.log(e.message);}})();
</script>
</body>
</html>`);
}

function base64url(bytes){
  let binary="";
  for(const b of bytes)binary+=String.fromCharCode(b);
  return btoa(binary).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
}

async function sign(value,secret){
  const key=await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    {name:"HMAC",hash:"SHA-256"},
    false,
    ["sign"]
  );
  return base64url(new Uint8Array(
    await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(value))
  ));
}

async function makeToken(secret){
  const payload=base64url(new TextEncoder().encode(
    JSON.stringify({exp:Date.now()+86400000})
  ));
  return payload+"."+await sign(payload,secret);
}

async function authorized(request,env){
  if(!env.ADMIN_PASSWORD)return false;
  const cookie=request.headers.get("Cookie")||"";
const match=cookie.match(/(?:^|;\s*)debao_admin=([^;]+)/);
  if(!match)return false;
  const [payload,signature]=match[1].split(".");
  if(!payload||!signature||signature!==await sign(payload,env.ADMIN_PASSWORD))return false;

  try{
    const decoded=atob(
      payload.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-payload.length%4)%4)
    );
    return JSON.parse(decoded).exp>Date.now();
  }catch{
    return false;
  }
}

async function requestBody(request){
  const contentType = request.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    try { return await request.json(); } catch { return {}; }
  }
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const text = await request.text();
    const out = {};
    new URLSearchParams(text).forEach((value, key) => { out[key] = value; });
    return out;
  }
  return {};
}

function validateInquiry(body) {
  const name = String(body?.name ?? "").trim();
  const email = String(body?.email ?? "").trim();
  const phone = String(body?.phone ?? "").trim();
  const whatsapp = String(body?.whatsapp ?? "").trim();
  const country = String(body?.country ?? "").trim();
  const product = String(body?.product ?? "").trim();
  const message = String(body?.message ?? "").trim();
  const contact = email || phone || whatsapp;
  if (!name) return { error: "Name is required" };
  if (!contact) return { error: "Please provide email, phone or WhatsApp" };
  if (!product && !message) return { error: "Please provide product or message" };
  if (name.length > 200 || email.length > 200 || phone.length > 60 || whatsapp.length > 60 || country.length > 100 || product.length > 300 || message.length > 5000) {
    return { error: "Input is too long" };
  }
  return { value: { name, email, phone, whatsapp, country, product, message } };
}

// 基础防滥用限流：KV 无原子自增，属于“软限流”，
// 高并发下可能略超限额；正式防护需 Durable Object / 网关级限流。
async function rateLimit(env, key, limit, ttlSeconds) {
  const k = "rate:" + key;
  const current = await env.DB.get(k);
  const count = current ? Number(current) : 0;
  if (count >= limit) return false;
  await env.DB.put(k, String(count + 1), { expirationTtl: ttlSeconds });
  return true;
}

function inquiryKey(id, createdAt) {
  return "inquiry:" + createdAt + ":" + id;
}

async function saveInquiry(env, record) {
  await env.DB.put(inquiryKey(record.id, record.createdAt), JSON.stringify(record));
}

async function apiHandler(request,env,url){
  const path=url.pathname;
  const method=request.method;

  if(path==="/api/login"&&method==="POST"){
    const body=await requestBody(request);
    if(!env.ADMIN_PASSWORD)return json({error:"ADMIN_PASSWORD secret is not configured"},500);
    if(body.password!==env.ADMIN_PASSWORD)return json({error:"Incorrect password"},401);

    const token=await makeToken(env.ADMIN_PASSWORD);
    return json({ok:true},200,{
      "set-cookie":"debao_admin="+token+"; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=86400"
    });
  }

  if(path==="/api/logout"){
    return json({ok:true},200,{
      "set-cookie":"debao_admin=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0"
    });
  }

  if (path === "/api/inquiry" && method === "POST") {
    const body = await requestBody(request);
    const result = validateInquiry(body);
    if (result.error) return json({ error: result.error }, 400);
    const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("x-forwarded-for") || "unknown";
    if (!(await rateLimit(env, "inquiry:" + ip, 5, 600))) {
      return json({ error: "Too many inquiries, please try again later" }, 429);
    }
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    const record = { id, createdAt, source: "website", ...result.value };
    await saveInquiry(env, record);
    return json({ ok: true, id }, 201);
  }

  if (path === "/api/inquiries" && method === "GET") {
    const token = env.WEBSITE_API_TOKEN;
    if (!token) return json({ error: "WEBSITE_API_TOKEN secret is not configured" }, 500);
    const auth = request.headers.get("Authorization") || "";
    if (auth !== "Bearer " + token) return json({ error: "Unauthorized" }, 401);
    const cursor = url.searchParams.get("cursor") || undefined;
    const limit = Math.min(Number(url.searchParams.get("limit") || "50") || 50, 100);
    const list = await env.DB.list({ prefix: "inquiry:", cursor, limit });
    const inquiries = [];
    for (const k of list.keys) {
      const raw = await env.DB.get(k.name);
      if (!raw) continue;
      try { inquiries.push(JSON.parse(raw)); } catch {}
    }
    inquiries.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
    return json({ inquiries, nextCursor: list.list_complete ? null : (list.cursor || null) });
  }

  if(!await authorized(request,env))return json({error:"Unauthorized"},401);

  if(path==="/api/admin/bootstrap"){
    const migrated=await ensureProductCategories(env);
    return json({
      products:migrated.products,
      categories:migrated.categories,
      config:{...DEFAULT_CONFIG,...await read(env,"config",{})}
    });
  }

  if(path==="/api/admin/products"&&method==="POST"){
    const product=await requestBody(request);
    if(!product.title)return json({error:"Product title is required"},400);

    const products=await read(env,"products",[]);
    const index=products.findIndex(p=>String(p.id)===String(product.id));

    if(index>=0)products[index]={...products[index],...product};
    else products.unshift(product);

    await save(env,"products",products);
    return json({ok:true});
  }

  if(path.startsWith("/api/admin/products/")&&method==="DELETE"){
    const id=decodeURIComponent(path.split("/").pop());
    const products=await read(env,"products",[]);
    await save(env,"products",products.filter(p=>String(p.id)!==id));
    return json({ok:true});
  }

  if(path==="/api/admin/categories"&&method==="POST"){
    const category=await requestBody(request);
    if(!category.name)return json({error:"Category name is required"},400);
    const categories=await read(env,"categories",[]);
    category.id=String(category.id||crypto.randomUUID());
    category.slug=String(category.slug||"").trim()||categorySlug(category);
    category.slug=category.slug.toLowerCase().replace(/[^a-z0-9-]+/g,"-").replace(/^-|-$/g,"");
    if(!category.slug)category.slug="category-"+category.id;
    const duplicate=categories.find(c=>String(c.id)!==category.id&&categorySlug(c)===category.slug);
    if(duplicate)return json({error:"This category URL slug is already used. Please choose another one."},409);
    const index=categories.findIndex(c=>String(c.id)===category.id);
    if(index>=0)categories[index]={...categories[index],...category};
    else categories.push(category);
    await save(env,"categories",categories);
    return json({ok:true});
  }

  if(path.startsWith("/api/admin/categories/")&&method==="DELETE"){
    const id=decodeURIComponent(path.split("/").pop());
    const products=await read(env,"products",[]);
    if(products.some(p=>String(p.categoryId||"")===id)){
      return json({error:"This category still has products. Reassign them before deleting it."},409);
    }
    const categories=await read(env,"categories",[]);
    await save(env,"categories",categories.filter(c=>String(c.id)!==id));
    return json({ok:true});
  }

  if(path==="/api/admin/config"&&method==="POST"){
    const incoming=await requestBody(request);
    const current=await read(env,"config",{});
    await save(env,"config",{...current,...incoming});
    return json({ok:true});
  }

  return json({error:"API endpoint not found"},404);
}

export default {
  async fetch(request,env){
    try{
      const url=new URL(request.url);

      if(url.pathname.startsWith("/api/")){
        return await apiHandler(request,env,url);
      }

      if(url.pathname==="/admin"||url.pathname==="/admin/"){
        return adminPage();
      }

      if(url.pathname==="/robots.txt"){
        return new Response(
          "User-agent: *\\nAllow: /\\nSitemap: "+url.origin+"/sitemap.xml",
          {headers:{"content-type":"text/plain; charset=utf-8"}}
        );
      }

      if(url.pathname==="/sitemap.xml"){
        const migrated=await ensureProductCategories(env);
        const products=migrated.products;
        const categories=migrated.categories;
        const urls=LANGS.flatMap(l=>[
          `<url><loc>${url.origin}/${l}/</loc></url>`,
          ...categories.map(c=>`<url><loc>${url.origin}/${l}/category/${encodeURIComponent(categorySlug(c))}</loc></url>`),
          ...products.map(p=>`<url><loc>${url.origin}/${l}/product/${encodeURIComponent(p.id)}</loc></url>`)
        ]).join("");

        return new Response(
          `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
          {headers:{"content-type":"application/xml; charset=utf-8"}}
        );
      }

      if(url.pathname==="/"){
        return Response.redirect(url.origin+"/en/",302);
      }

      if(url.pathname==="/oauth/meta/callback"){
        if(request.method!=="GET"){
          return new Response("Method Not Allowed",{
            status:405,
            headers:{
              "content-type":"text/plain; charset=utf-8",
              "cache-control":"no-store",
              "allow":"GET"
            }
          });
        }
        const q=new URLSearchParams();
        for(const k of ["code","state","error","error_description","error_reason"]){
          const v=url.searchParams.get(k);
          if(v!==null)q.set(k,v);
        }
        return new Response("",{
          status:302,
          headers:{
            "Location":"http://127.0.0.1:47839/callback?"+q.toString(),
            "Cache-Control":"no-store",
            "Pragma":"no-cache"
          }
        });
      }

      return await publicPage(env,url);

    }catch(error){
      return new Response(
        "Server error: "+(error?.message||"Unknown error"),
        {status:500,headers:{"content-type":"text/plain; charset=utf-8"}}
      );
    }
  }
};
