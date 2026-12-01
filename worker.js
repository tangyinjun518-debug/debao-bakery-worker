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

function pageLayout(lang, title, content, config) {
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
<meta name="description" content="${esc(config.about)}">
<meta name="robots" content="index,follow">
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
.hero{text-align:center;padding:85px 6%;background:#edf2f7 center/cover no-repeat;color:#172b43;min-height:280px;display:flex;flex-direction:column;justify-content:center;align-items:center}
.hero.has-image{color:#fff;text-shadow:0 1px 4px #000}
.hero.has-image p{color:#fff}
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

async function publicPage(env, url) {
  const products = await read(env, "products", []);
  const categories = await read(env, "categories", []);
  const config = { ...DEFAULT_CONFIG, ...await read(env, "config", {}) };
  const lang = langFrom(url.pathname);
  const parts = url.pathname.split("/").filter(Boolean);

  if (parts[1] === "product" && parts[2]) {
    const id = decodeURIComponent(parts[2]);
    const product = products.find(p => String(p.id) === id);

    if (!product) return html("Product not found", 404);

    const title = pick(product, lang, "title") || "Product";
    const images = Array.isArray(product.images) ? product.images : [];
    const gallery = images.map(src =>
      `<img src="${esc(src)}" alt="${esc(title)}">`
    ).join("");

    const content = `<main class="wrap">
<div class="detail">
<div>
${images[0] ? `<img src="${esc(images[0])}" alt="${esc(title)}">` : ""}
<div class="gallery">${gallery}</div>
</div>
<div>
<h1>${esc(title)}</h1>
<h3>${esc(product.price || "Contact for price")}</h3>
<p>${esc(pick(product, lang, "description"))}</p>
<h3>${lang === "zh" ? "技术参数" : "Specifications"}</h3>
<div>${esc(product.specs || "").replace(/\n/g,"<br>")}</div>
<p>
<a class="btn" href="https://wa.me/${esc(waNumber(config))}?text=${encodeURIComponent("I am interested in " + title)}">
${lang === "zh" ? "询问价格" : "Send Inquiry"}
</a>
</p>
${product.video ? `<p><a href="${esc(product.video)}" target="_blank" rel="noopener">Watch Product Video</a></p>` : ""}
</div>
</div>
</main>`;

    return html(pageLayout(lang, title, content, config));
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
${categories.map(c => `<div class="card"><div class="cardbody"><b>${esc(pick(c,lang,"name") || c.name || "")}</b></div></div>`).join("")}
</div>
</section>`
    : "";

  const content = `${hero}${categoryBlock}
<section class="wrap" id="products">
<h2 class="section-title">${lang === "zh" ? "产品中心" : "Our Products"}</h2>
<div class="cards">
${products.map(p => productCard(p,lang)).join("") || `<p>${lang === "zh" ? "产品正在整理中，欢迎通过 WhatsApp 联系我们。" : "Products are being updated. Please contact us on WhatsApp."}</p>`}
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
</section>`;

  return html(pageLayout(lang, config.company, content, config));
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
input,textarea{width:100%;padding:10px;margin:6px 0 12px;border:1px solid #ccd3da;border-radius:4px;box-sizing:border-box}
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
<h2>Admin Login</h2>
<input id="pw" type="password" placeholder="Admin password">
<button id="loginBtn">Log in</button>
<p id="err"></p>
</div>
<div id="app">
<section class="box">
<h2>Products</h2>
<div id="products"></div>
<h3 id="formTitle">Add / Edit Product</h3>
<input id="pid" type="hidden">
<label>Product title</label><input id="ptitle" placeholder="Product title">
<label>Price</label><input id="price" placeholder="Contact for price">
<label>Category</label><input id="cat" placeholder="Category">
<label>Description</label><textarea id="desc"></textarea>
<label>Specifications</label><textarea id="specs"></textarea>
<label>Product images (you can upload from your computer or paste image URLs, one per line)</label>
<input id="productFiles" type="file" accept="image/*" multiple>
<button type="button" id="uploadProductBtn">Upload selected images</button>
<div id="productUploadStatus" class="upload-status"></div>
<div id="productPreview" class="preview"></div>
<textarea id="images" placeholder="Image URLs will appear here, one URL per line"></textarea>
<label>Video URL</label><input id="video">
<button id="saveProductBtn">Save Product</button>
<button id="newProductBtn">New Product</button>
<p class="muted">Images are stored in Cloudinary. Maximum 10 MB per image; JPG, PNG, WEBP and GIF are supported.</p>
</section>
<section class="box">
<h2>Categories</h2>
<div id="categories"></div>
<input id="catname" placeholder="Category name">
<button id="addCategoryBtn">Add Category</button>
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
<hr>
<h3>Homepage content</h3>
<label>Homepage main title</label><input id="heroTitle" placeholder="Commercial Bakery & Food Processing Equipment">
<label>Homepage button text</label><input id="heroButton" placeholder="Explore Products">
<label>Homepage banner image</label><input id="heroFile" type="file" accept="image/*">
<button type="button" id="uploadHeroBtn">Upload homepage banner</button>
<div id="heroUploadStatus" class="upload-status"></div>
<div id="heroPreview" class="preview"></div>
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

function safe(v){
  return String(v??"").replace(/[&<>"']/g,c=>({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[c]));
}

function clearProduct(){
  ["pid","ptitle","price","cat","desc","specs","images","video"].forEach(id=>$(id).value="");
  $("productFiles").value="";
  $("productUploadStatus").textContent="";
  renderProductPreview();
  $("formTitle").textContent="Add Product";
}

function imageUrls(){
  return $("images").value.split(/\\r?\\n/).map(x=>x.trim()).filter(Boolean);
}

function renderProductPreview(){
  const urls=imageUrls();
  $("productPreview").innerHTML=urls.map((url,i)=>
    '<div class="preview-item"><img src="'+safe(url)+'" alt="Product image '+(i+1)+'"><button type="button" class="red" data-remove-image="'+i+'">Remove</button></div>'
  ).join("");
  $("productPreview").querySelectorAll("[data-remove-image]").forEach(button=>button.addEventListener("click",()=>{
    const next=imageUrls();next.splice(Number(button.dataset.removeImage),1);
    $("images").value=next.join("\\n");renderProductPreview();
  }));
}

async function uploadCloudinary(file){
  if(!file.type.startsWith("image/"))throw new Error("Please select image files only.");
  if(file.size>10*1024*1024)throw new Error(file.name+" is larger than 10 MB.");
  const body=new FormData();
  body.append("file",file);
  body.append("upload_preset","debao_upload");
  const response=await fetch("https://api.cloudinary.com/v1_1/rgofqqrk/image/upload",{method:"POST",body});
  const result=await response.json().catch(()=>({}));
  if(!response.ok||!result.secure_url)throw new Error(result.error?.message||"Image upload failed.");
  return result.secure_url;
}

async function uploadProductImages(){
  const files=Array.from($("productFiles").files||[]);
  if(!files.length){alert("Please choose image files first.");return;}
  if(files.length+imageUrls().length>20){alert("A product can have up to 20 images.");return;}
  const status=$("productUploadStatus");
  status.textContent="Uploading...";
  try{
    const urls=imageUrls();
    for(let i=0;i<files.length;i++){
      status.textContent="Uploading image "+(i+1)+" of "+files.length+"...";
      urls.push(await uploadCloudinary(files[i]));
      $("images").value=urls.join("\\n");
      renderProductPreview();
    }
    $("productFiles").value="";
    status.textContent="Upload complete. Remember to click Save Product.";
  }catch(error){status.textContent=error.message;}
}

function render(){
  $("products").innerHTML=data.products.map(p=>
    '<div class="item"><b>'+safe(p.title||"Untitled")+'</b> '+
    '<span class="muted">'+safe(p.price||"")+'</span> '+
    '<button data-edit="'+safe(p.id)+'">Edit</button> '+
    '<button class="red" data-delete-product="'+safe(p.id)+'">Delete</button></div>'
  ).join("")||"No products yet.";

  $("categories").innerHTML=data.categories.map(c=>
    '<div class="item">'+safe(c.name||"")+
    ' <button class="red" data-delete-category="'+safe(c.id)+'">Delete</button></div>'
  ).join("")||"No categories yet.";

  $("products").querySelectorAll("[data-edit]").forEach(b=>
    b.addEventListener("click",()=>editProduct(b.dataset.edit))
  );

  $("products").querySelectorAll("[data-delete-product]").forEach(b=>
    b.addEventListener("click",()=>deleteProduct(b.dataset.deleteProduct))
  );

  $("categories").querySelectorAll("[data-delete-category]").forEach(b=>
    b.addEventListener("click",()=>deleteCategory(b.dataset.deleteCategory))
  );
}

async function load(){
  data=await api("/api/admin/bootstrap");
  render();
  $("company").value=data.config.company||"";
  $("about").value=data.config.about||"";
  $("whatsapp").value=data.config.whatsapp||"";
  $("email").value=data.config.email||"";
  $("factoryVideo").value=data.config.factoryVideo||"";
  $("heroTitle").value=data.config.heroTitle||"Commercial Bakery & Food Processing Equipment";
  $("heroButton").value=data.config.heroButton||"Explore Products";
  $("heroImage").value=data.config.heroImage||"";
  renderHeroPreview();
  renderProductPreview();
}

function renderHeroPreview(){
  const url=$("heroImage").value.trim();
  $("heroPreview").innerHTML=url?'<div class="preview-item"><img src="'+safe(url)+'" alt="Homepage banner"></div>':"";
}

async function uploadHeroImage(){
  const file=$("heroFile").files?.[0];
  if(!file){alert("Please choose a banner image first.");return;}
  const status=$("heroUploadStatus");status.textContent="Uploading banner...";
  try{
    $("heroImage").value=await uploadCloudinary(file);
    $("heroFile").value="";
    renderHeroPreview();
    status.textContent="Upload complete. Remember to click Save Settings.";
  }catch(error){status.textContent=error.message;}
}

function editProduct(id){
  const p=data.products.find(x=>String(x.id)===String(id));
  if(!p)return;
  $("pid").value=p.id;
  $("ptitle").value=p.title||"";
  $("price").value=p.price||"";
  $("cat").value=p.category||"";
  $("desc").value=p.description||"";
  $("specs").value=p.specs||"";
  $("images").value=Array.isArray(p.images)?p.images.join("\\n"):"";
  renderProductPreview();
  $("productUploadStatus").textContent="";
  $("video").value=p.video||"";
  $("formTitle").textContent="Edit Product";
  window.scrollTo({top:0,behavior:"smooth"});
}

async function saveProduct(){
  const old=data.products.find(x=>String(x.id)===String($("pid").value));
  const id=$("pid").value||crypto.randomUUID();

  const product={
    ...(old||{}),
    id,
    title:$("ptitle").value.trim(),
    price:$("price").value.trim(),
    category:$("cat").value.trim(),
    description:$("desc").value.trim(),
    specs:$("specs").value.trim(),
    images:imageUrls(),
    video:$("video").value.trim()
  };

  if(!product.title){
    alert("Please enter a product title.");
    return;
  }

  await api("/api/admin/products","POST",product);
  await load();
  clearProduct();
  alert("Product saved.");
}

async function deleteProduct(id){
  if(!confirm("Delete this product?"))return;
  await api("/api/admin/products/"+encodeURIComponent(id),"DELETE");
  await load();
}

async function addCategory(){
  const name=$("catname").value.trim();
  if(!name)return;
  await api("/api/admin/categories","POST",{id:crypto.randomUUID(),name});
  $("catname").value="";
  await load();
}

async function deleteCategory(id){
  if(!confirm("Delete this category?"))return;
  await api("/api/admin/categories/"+encodeURIComponent(id),"DELETE");
  await load();
}

async function saveConfig(){
  const config={
    ...data.config,
    company:$("company").value.trim(),
    about:$("about").value.trim(),
    whatsapp:$("whatsapp").value.trim(),
    email:$("email").value.trim(),
    factoryVideo:$("factoryVideo").value.trim(),
    heroTitle:$("heroTitle").value.trim(),
    heroButton:$("heroButton").value.trim(),
    heroImage:$("heroImage").value.trim()
  };
  await api("/api/admin/config","POST",config);
  await load();
  alert("Settings saved.");
}

async function login(){
  try{
    await api("/api/login","POST",{password:$("pw").value});
    $("login").style.display="none";
    $("app").style.display="block";
    await load();
  }catch(e){
    $("err").textContent=e.message;
  }
}

async function logout(){
  await api("/api/logout","POST",{}).catch(()=>{});
  location.reload();
}

$("loginBtn").addEventListener("click",login);
$("pw").addEventListener("keydown",e=>{if(e.key==="Enter")login();});
$("logoutBtn").addEventListener("click",logout);
$("saveProductBtn").addEventListener("click",()=>saveProduct().catch(e=>alert(e.message)));
$("uploadProductBtn").addEventListener("click",uploadProductImages);
$("images").addEventListener("input",renderProductPreview);
$("uploadHeroBtn").addEventListener("click",uploadHeroImage);
$("newProductBtn").addEventListener("click",clearProduct);
$("addCategoryBtn").addEventListener("click",()=>addCategory().catch(e=>alert(e.message)));
$("saveConfigBtn").addEventListener("click",()=>saveConfig().catch(e=>alert(e.message)));

(async()=>{
  try{
    await load();
    $("login").style.display="none";
    $("app").style.display="block";
  }catch(e){
    if(e.message!=="Unauthorized")console.log(e.message);
  }
})();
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
  try{return await request.json();}
  catch{return {};}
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

  if(!await authorized(request,env))return json({error:"Unauthorized"},401);

  if(path==="/api/admin/bootstrap"){
    return json({
      products:await read(env,"products",[]),
      categories:await read(env,"categories",[]),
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
    categories.push(category);
    await save(env,"categories",categories);
    return json({ok:true});
  }

  if(path.startsWith("/api/admin/categories/")&&method==="DELETE"){
    const id=decodeURIComponent(path.split("/").pop());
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
        const products=await read(env,"products",[]);
        const urls=LANGS.flatMap(l=>[
          `<url><loc>${url.origin}/${l}/</loc></url>`,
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

      return await publicPage(env,url);

    }catch(error){
      return new Response(
        "Server error: "+(error?.message||"Unknown error"),
        {status:500,headers:{"content-type":"text/plain; charset=utf-8"}}
      );
    }
  }
};
