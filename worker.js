const LANGS = ["en","zh","ms","id","th","vi","ar","es"];
const NAMES = {en:"English",zh:"简体中文",ms:"Bahasa Melayu",id:"Bahasa Indonesia",th:"ไทย",vi:"Tiếng Việt",ar:"العربية",es:"Español"};
const DEFAULTS = {
  products: [],
  categories: [],
  config: {
    company: "Guangzhou Depauw Machinery Co., Ltd.",
    about: "We are a factory-direct manufacturer of commercial bakery equipment and food processing machinery in Guangzhou, China.",
    whatsapp: "8618124272578",
    email: "tangyinjun518@gmail.com",
    factoryVideo: "",
    banners: [],
    certificates: []
  }
};
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const json = (data,status=200) => new Response(JSON.stringify(data),{status,headers:{"content-type":"application/json;charset=utf-8","cache-control":"no-store"}});
const html = (s,status=200) => new Response(s,{status,headers:{"content-type":"text/html;charset=utf-8","x-content-type-options":"nosniff","cache-control":"no-cache"}});
const read = async (env,key,fallback) => {
  if (!env.DB) throw new Error("KV binding DB is missing");
  const v=await env.DB.get(key);
  return v===null ? fallback : JSON.parse(v);
};
const save = async (env,key,value) => {
  if (!env.DB) throw new Error("KV binding DB is missing");
  return env.DB.put(key,JSON.stringify(value));
};
const cookieName = "debao_admin";
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"=".repeat((4-s.length%4)%4)),c=>c.charCodeAt(0));
async function sign(payload,secret) {
  const key=await crypto.subtle.importKey("raw",new TextEncoder().encode(secret),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return b64(await crypto.subtle.sign("HMAC",key,new TextEncoder().encode(payload)));
}
async function token(secret) {
  const p=b64(new TextEncoder().encode(JSON.stringify({exp:Date.now()+86400000})));
  return p+"."+await sign(p,secret);
}
async function authorized(req,env) {
  const c=req.headers.get("Cookie")||"";
  const m=c.match(new RegExp("(?:^|;\\s*)"+cookieName+"=([^;]+)"));
  if(!m||!env.ADMIN_PASSWORD)return false;
  const [p,s]=m[1].split(".");
  if(!p||!s||s!==await sign(p,env.ADMIN_PASSWORD))return false;
  try { return JSON.parse(new TextDecoder().decode(unb64(p))).exp>Date.now(); } catch { return false; }
}
async function body(req) { try{return await req.json();}catch{return {};} }
function langFrom(path) {
  const l=path.split("/")[1];
  return LANGS.includes(l)?l:"en";
}
function pick(obj,lang,field) {
  return obj?.translations?.[lang]?.[field] || obj?.[field] || "";
}
function productImages(p) {
  if (Array.isArray(p?.images)) return p.images.filter(Boolean);
  if (typeof p?.images==="string" && p.images.trim()) return [p.images.trim()];
  return [];
}
function waNumber(config) { return String(config.whatsapp||DEFAULTS.config.whatsapp).replace(/\D/g,""); }
function style() {
return `
:root{--navy:#101f33;--navy2:#172d49;--ink:#182638;--muted:#68788b;--line:#e3e8ee;--gold:#c59a58;--pale:#f4f6f8;--white:#fff;--max:1240px}
*{box-sizing:border-box}html{scroll-behavior:smooth}body{margin:0;font:16px/1.65 Inter,Arial,sans-serif;color:var(--ink);background:#fff}a{color:inherit;text-decoration:none}img{max-width:100%;display:block}
.container{width:min(var(--max),92%);margin:auto}.topbar{background:#0b1727;color:#dce4ed;font-size:12px;letter-spacing:.04em}.topinner{display:flex;justify-content:space-between;gap:15px;padding:9px 0;flex-wrap:wrap}.topbar a{color:#fff;margin-left:18px}
.sitehead{background:#fff;border-bottom:1px solid var(--line);position:relative;z-index:3}.headinner{min-height:82px;display:flex;align-items:center;justify-content:space-between;gap:24px}.brand{font-weight:800;letter-spacing:.02em;color:var(--navy);font-size:20px;line-height:1.2}.brand small{display:block;font-size:10px;letter-spacing:.2em;color:var(--gold);font-weight:700;margin-top:5px}.navlinks{display:flex;align-items:center;gap:27px;font-size:13px;font-weight:700;color:#425166}.navlinks a:hover,.langbar a:hover{color:var(--gold)}.navcta,.btn{display:inline-flex;align-items:center;justify-content:center;background:var(--gold);color:#101f33;padding:12px 20px;font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;border:1px solid var(--gold);transition:.2s}.navcta:hover,.btn:hover{background:#d7b47e;border-color:#d7b47e;transform:translateY(-1px)}.btn.outline{background:transparent;color:#fff;border-color:#ffffff70}.btn.dark{background:var(--navy);border-color:var(--navy);color:#fff}
.langbar{background:#f7f8fa;border-bottom:1px solid var(--line)}.langinner{display:flex;gap:17px;flex-wrap:wrap;padding:9px 0;font-size:11px;color:#667488}.langbar a{white-space:nowrap}
.hero{position:relative;overflow:hidden;background:linear-gradient(115deg,#0b192b 0%,#1a3452 60%,#263d57 100%);color:#fff;padding:92px 0 86px;min-height:440px}.hero:after{content:"";position:absolute;right:-10%;top:-45%;width:60%;height:180%;border:1px solid #ffffff12;transform:rotate(24deg);pointer-events:none}.hero-grid{display:grid;grid-template-columns:1.15fr .85fr;gap:55px;align-items:center;position:relative;z-index:1}.eyebrow{font-size:11px;font-weight:800;letter-spacing:.24em;text-transform:uppercase;color:var(--gold);margin:0 0 18px}.hero h1{font-size:clamp(38px,5vw,62px);line-height:1.08;letter-spacing:-.035em;margin:0 0 22px;max-width:760px}.hero p{color:#d1d9e3;max-width:620px;font-size:17px;margin:0 0 30px}.hero-actions{display:flex;gap:12px;flex-wrap:wrap}.hero-panel{border:1px solid #ffffff2c;background:#ffffff0b;padding:28px;backdrop-filter:blur(4px)}.hero-panel .panel-kicker{color:var(--gold);font-size:10px;letter-spacing:.2em;font-weight:800}.hero-panel h3{font-size:22px;margin:12px 0}.hero-panel p{font-size:13px;margin:0;color:#d1d9e3}.hero-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:28px}.hero-stat{border-top:1px solid #ffffff35;padding-top:13px}.hero-stat b{display:block;color:#fff;font-size:19px}.hero-stat span{color:#aebdcd;font-size:10px;text-transform:uppercase;letter-spacing:.08em}
.section{padding:76px 0}.section.soft{background:var(--pale)}.section-head{display:flex;justify-content:space-between;align-items:end;gap:20px;margin-bottom:30px}.section-head h2{font-size:clamp(27px,3vw,38px);line-height:1.15;margin:0;color:var(--navy);letter-spacing:-.025em}.section-head p{max-width:470px;margin:0;color:var(--muted);font-size:14px}.eyebrow.dark{color:#9b7440}
.product-tools{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin:0 0 22px}.product-tools input,.product-tools select{min-height:44px;border:1px solid var(--line);padding:0 14px;background:#fff;color:var(--ink);min-width:220px;outline:none}.product-tools input:focus,.product-tools select:focus{border-color:var(--gold)}
.cards{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}.product-card{background:#fff;border:1px solid var(--line);transition:.25s;min-width:0}.product-card:hover{transform:translateY(-5px);box-shadow:0 16px 36px #14263c12;border-color:#c9b18d}.product-media{height:235px;background:linear-gradient(145deg,#eef1f4,#dfe5eb);overflow:hidden;display:flex;align-items:center;justify-content:center}.product-media img{width:100%;height:100%;object-fit:cover}.media-empty{color:#7d8b9b;text-align:center;font-size:11px;letter-spacing:.16em;text-transform:uppercase}.product-info{padding:21px}.product-tag{font-size:10px;text-transform:uppercase;letter-spacing:.14em;color:#9a7748;font-weight:800}.product-info h3{font-size:18px;line-height:1.35;margin:8px 0;color:var(--navy)}.product-info p{font-size:13px;color:var(--muted);min-height:43px;margin:0 0 17px}.text-link{font-size:11px;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:#8b673b;border-bottom:1px solid #c6a879;padding-bottom:4px}
.category-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.category-tile{background:#fff;border:1px solid var(--line);padding:19px 18px;font-size:13px;font-weight:700;color:var(--navy)}
.about-grid{display:grid;grid-template-columns:.85fr 1.15fr;gap:60px;align-items:center}.about-visual{background:linear-gradient(145deg,#142942,#263f5c);min-height:320px;padding:34px;color:#fff;display:flex;flex-direction:column;justify-content:end}.about-visual span{color:var(--gold);font-size:11px;letter-spacing:.2em;font-weight:800}.about-visual strong{font-size:30px;line-height:1.15;margin-top:12px}.about-copy h2{font-size:36px;line-height:1.15;color:var(--navy);margin:0 0 20px}.about-copy p{color:var(--muted);font-size:14px}.contact-band{background:var(--navy);color:#fff;padding:48px 0}.contact-inner{display:flex;align-items:center;justify-content:space-between;gap:24px}.contact-inner h2{font-size:28px;margin:0 0 7px}.contact-inner p{color:#c0cbd7;margin:0;font-size:13px}
.detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:55px;align-items:start}.detail-main-image{background:#f1f3f6;min-height:400px;display:flex;align-items:center;justify-content:center}.detail-main-image img{width:100%;height:440px;object-fit:contain}.gallery{display:flex;gap:10px;flex-wrap:wrap;margin-top:12px}.gallery img{width:86px;height:75px;object-fit:cover;border:1px solid var(--line);cursor:pointer}.detail-copy h1{font-size:38px;line-height:1.15;color:var(--navy);margin:0 0 15px}.detail-price{font-size:18px;color:#9b7440;font-weight:800}.detail-copy p{color:var(--muted);font-size:14px}.specs{border-top:1px solid var(--line);margin-top:24px;padding-top:18px}.specs h3{font-size:15px;color:var(--navy)}.specs-content{font-size:13px;color:#586779;white-space:pre-wrap}
.sitefooter{background:#0b1727;color:#d3dce6;padding:50px 0 22px}.footer-grid{display:grid;grid-template-columns:1.2fr 1fr 1fr;gap:35px}.sitefooter h3{color:#fff;margin:0 0 12px}.sitefooter p,.sitefooter a{font-size:12px;color:#aab7c5}.footer-bottom{border-top:1px solid #ffffff20;margin-top:35px;padding-top:18px;font-size:10px;color:#7e8d9d}
.breadcrumb{font-size:11px;color:#8190a1;padding:20px 0}.empty-state{padding:40px;text-align:center;color:var(--muted);border:1px dashed #cbd3dc}
.admin-body{background:#f1f4f7;color:#1d2a3b;font:14px/1.5 Arial,sans-serif}.admin-head{background:#101f33;color:white;padding:17px 4%;display:flex;align-items:center;justify-content:space-between}.admin-main{max-width:1160px;margin:28px auto;padding:0 18px}.admin-box{background:#fff;border:1px solid #e1e6ec;padding:23px;margin:17px 0;box-shadow:0 4px 16px #12263b08}.admin-box h2{font-size:19px;margin:0 0 16px;color:#142942}.admin-box label{display:block;font-size:12px;font-weight:700;color:#526173;margin:10px 0 5px}.admin-box input,.admin-box textarea,.admin-box select{width:100%;padding:11px;border:1px solid #ccd5df;background:white;box-sizing:border-box;font:14px Arial}.admin-box textarea{min-height:85px}.admin-box button{background:#172d49;color:white;border:0;padding:10px 15px;margin:5px 5px 5px 0;cursor:pointer;font-weight:700}.admin-box button.alt{background:#b78c50;color:#111}.admin-box button.danger{background:#a33b3b}.admin-row{display:grid;grid-template-columns:1fr 1fr;gap:14px}.admin-item{padding:12px 0;border-bottom:1px solid #e6ebf0;display:flex;align-items:center;justify-content:space-between;gap:10px}.admin-small{color:#718093;font-size:12px}.admin-status{padding:9px 12px;background:#eef3f7;color:#40536a;margin:10px 0}.admin-login{max-width:420px;margin:55px auto}
@media(max-width:900px){.cards{grid-template-columns:repeat(2,minmax(0,1fr))}.hero-grid,.about-grid{grid-template-columns:1fr}.hero{padding:70px 0}.hero-panel{max-width:560px}.category-grid{grid-template-columns:repeat(2,1fr)}}
@media(max-width:650px){.headinner{padding:15px 0;align-items:flex-start;flex-direction:column}.navlinks{gap:14px;flex-wrap:wrap}.navcta{display:none}.topinner{font-size:10px}.hero h1{font-size:39px}.hero p{font-size:15px}.hero-stats{grid-template-columns:1fr 1fr 1fr}.section{padding:52px 0}.section-head{display:block}.section-head p{margin-top:12px}.cards{grid-template-columns:1fr}.category-grid{grid-template-columns:1fr 1fr}.detail-grid{grid-template-columns:1fr;gap:28px}.detail-copy h1{font-size:30px}.contact-inner{align-items:flex-start;flex-direction:column}.footer-grid{grid-template-columns:1fr}.admin-row{grid-template-columns:1fr}}
`;
function layout(lang,title,content,config,url,description="") {
  const rtl=lang==="ar";
  const canonical=url.origin+url.pathname;
  const alternates=LANGS.map(l=>`<link rel="alternate" hreflang="${l}" href="${esc(url.origin+"/"+l+url.pathname.replace(/^\/[a-z]{2}(?=\/|$)/,""))}">`).join("");
  const wa=waNumber(config);
  return `<!doctype html><html lang="${lang}" dir="${rtl?"rtl":"ltr"}"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(description||config.about)}"><meta name="robots" content="index,follow">
<link rel="canonical" href="${esc(canonical)}">${alternates}<link rel="alternate" hreflang="x-default" href="${esc(url.origin+url.pathname.replace(/^\/(zh|ms|id|th|vi|ar|es)(?=\/|$)/,"/en"))}">
<meta property="og:type" content="website"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description||config.about)}"><meta property="og:url" content="${esc(canonical)}">
<style>${style()}</style></head><body>
<div class="topbar"><div class="container topinner"><span>${esc(config.company)} · Guangzhou, China</span><span><a href="mailto:${esc(config.email)}">${esc(config.email)}</a><a href="https://wa.me/${esc(wa)}">WhatsApp +${esc(wa)}</a></span></div></div>
<header class="sitehead"><div class="container headinner"><a class="brand" href="/${lang}/">${esc(config.company)}<small>BAKERY & FOOD PROCESSING MACHINERY</small></a><nav class="navlinks"><a href="/${lang}/">${lang==="zh"?"首页":"HOME"}</a><a href="/${lang}/#products">${lang==="zh"?"产品中心":"PRODUCTS"}</a><a href="/${lang}/#about">${lang==="zh"?"工厂介绍":"FACTORY"}</a><a href="/${lang}/#contact">${lang==="zh"?"联系我们":"CONTACT"}</a></nav><a class="navcta" href="https://wa.me/${esc(wa)}">${lang==="zh"?"获取报价":"GET A QUOTE"}</a></div></header>
<div class="langbar"><div class="container langinner">${LANGS.map(l=>`<a href="/${l}${url.pathname.replace(/^\/[a-z]{2}(?=\/|$)/,"")}">${NAMES[l]}</a>`).join("")}</div></div>
${content}
<footer class="sitefooter"><div class="container"><div class="footer-grid"><div><h3>${esc(config.company)}</h3><p>${esc(config.about)}</p></div><div><h3>${lang==="zh"?"产品与服务":"Products & Services"}</h3><p>Bakery Equipment</p><p>Dough Processing Machinery</p><p>Food Processing Equipment</p></div><div><h3>${lang==="zh"?"联系我们":"Contact"}</h3><p>${esc(config.email)}</p><p>WhatsApp: +${esc(wa)}</p><a class="btn" href="https://wa.me/${esc(wa)}">${lang==="zh"?"WhatsApp 联系":"CONTACT ON WHATSAPP"}</a></div></div><div class="footer-bottom">© ${new Date().getUTCFullYear()} ${esc(config.company)}. All rights reserved.</div></div></footer>
</body></html>`;
}
function productCard(p,lang) {
  const title=pick(p,lang,"title"),desc=pick(p,lang,"description"),images=productImages(p);
  const category=typeof p.category==="string"?p.category:"";
  const media=images[0]?`<img src="${esc(images[0])}" alt="${esc(title)}" loading="lazy">`:`<div class="media-empty">PRODUCT IMAGE<br>AVAILABLE ON REQUEST</div>`;
  return `<article class="product-card" data-category="${esc(category.toLowerCase())}" data-search="${esc((title+" "+desc+" "+category).toLowerCase())}"><a href="/${lang}/product/${encodeURIComponent(p.id)}"><div class="product-media">${media}</div></a><div class="product-info"><div class="product-tag">${esc(category||"Bakery Machinery")}</div><h3>${esc(title)}</h3><p>${esc(desc).slice(0,155)}</p><a class="text-link" href="/${lang}/product/${encodeURIComponent(p.id)}">${lang==="zh"?"查看产品详情":"VIEW PRODUCT DETAILS"} →</a></div></article>`;
}
async function publicPage(req,env,url) {
  const products=await read(env,"products",[]);
  const cfg={...DEFAULTS.config,...await read(env,"config",DEFAULTS.config)};
  const lang=langFrom(url.pathname);
  const parts=url.pathname.split("/").filter(Boolean);
  if(parts[1]==="product"&&parts[2]) {
    const id=decodeURIComponent(parts[2]);
    const p=products.find(x=>String(x.id)===id);
    if(!p)return html("Product not found",404);
    const title=pick(p,lang,"title")||"Bakery Machinery";
    const images=productImages(p);
    const first=images[0]?`<img id="mainProductImage" src="${esc(images[0])}" alt="${esc(title)}">`:`<div class="media-empty">PRODUCT IMAGE<br>AVAILABLE ON REQUEST</div>`;
    const gallery=images.length>1?`<div class="gallery">${images.map(i=>`<img src="${esc(i)}" alt="${esc(title)}" onclick="document.getElementById('mainProductImage').src=this.src">`).join("")}</div>`:"";
    const specs=Array.isArray(p.specs)?p.specs.join("\n"):String(p.specs||"");
    const inquiry="https://wa.me/"+waNumber(cfg)+"?text="+encodeURIComponent("Hello, I am interested in "+title+". Please send me more details.");
    const content=`<main class="container"><div class="breadcrumb"><a href="/${lang}/">${lang==="zh"?"首页":"HOME"}</a> / <a href="/${lang}/#products">${lang==="zh"?"产品":"PRODUCTS"}</a> / ${esc(title)}</div><section class="section" style="padding-top:18px"><div class="detail-grid"><div><div class="detail-main-image">${first}</div>${gallery}</div><div class="detail-copy"><div class="eyebrow dark">${esc(p.category||"COMMERCIAL BAKERY EQUIPMENT")}</div><h1>${esc(title)}</h1><div class="detail-price">${esc(p.price|| (lang==="zh"?"价格请咨询":"Contact for price"))}</div><p>${esc(pick(p,lang,"description"))}</p><div class="specs"><h3>${lang==="zh"?"技术参数":"TECHNICAL SPECIFICATIONS"}</h3><div class="specs-content">${esc(specs||"Please contact us for detailed specifications.")}</div></div><p style="margin-top:28px"><a class="btn dark" href="${esc(inquiry)}">${lang==="zh"?"WhatsApp 询价":"SEND AN INQUIRY VIA WHATSAPP"}</a></p>${p.video?`<p><a class="text-link" href="${esc(p.video)}" target="_blank" rel="noopener">WATCH PRODUCT VIDEO ↗</a></p>`:""}</div></div></section></main>`;
    return html(layout(lang,title,content,cfg,url,pick(p,lang,"description")));
  }
  const cats=await read(env,"categories",[]);
  const banner=(cfg.banners||[])[0];
  const heroTitle=pick(banner,lang,"title")||"Commercial Bakery & Food Processing Equipment";
  const heroDesc=pick(banner,lang,"description")||cfg.about;
  const heroImage=banner?.image;
  const hero=`<section class="hero" ${heroImage?`style="background:linear-gradient(105deg,#0b192beF,#1a3452c9),url('${esc(heroImage)}') center/cover"`:""}><div class="container hero-grid"><div><div class="eyebrow">FACTORY DIRECT · GUANGZHOU, CHINA</div><h1>${esc(heroTitle)}</h1><p>${esc(heroDesc)}</p><div class="hero-actions"><a class="btn" href="#products">${lang==="zh"?"浏览产品":"EXPLORE OUR MACHINES"}</a><a class="btn outline" href="https://wa.me/${esc(waNumber(cfg))}">${lang==="zh"?"联系工厂":"CONTACT THE FACTORY"}</a></div></div><aside class="hero-panel"><div class="panel-kicker">ENGINEERED FOR PRODUCTION</div><h3>${lang==="zh"?"面包烘焙与食品加工设备":"Reliable Machinery for Your Production Line"}</h3><p>${lang==="zh"?"从面团处理到烘焙加工，提供实用的设备解决方案。":"Practical machinery solutions for bakeries, food manufacturers and distributors."}</p><div class="hero-stats"><div class="hero-stat"><b>01</b><span>Factory Direct</span></div><div class="hero-stat"><b>02</b><span>Custom Matching</span></div><div class="hero-stat"><b>03</b><span>Global Supply</span></div></div></aside></div></section>`;
  const categoryHtml=cats.length?`<section class="section soft"><div class="container"><div class="section-head"><div><div class="eyebrow dark">MACHINE RANGE</div><h2>${lang==="zh"?"设备分类":"Explore Equipment Categories"}</h2></div></div><div class="category-grid">${cats.map(c=>`<div class="category-tile">${esc(pick(c,lang,"name")||c.name||"Equipment")}</div>`).join("")}</div></div></section>`:"";
  const productContent=products.map(p=>productCard(p,lang)).join("")||`<div class="empty-state">${lang==="zh"?"产品正在整理中，欢迎通过 WhatsApp 联系我们。":"Our product range is being updated. Contact us for current equipment options."}</div>`;
  const content=`${hero}${categoryHtml}<section class="section" id="products"><div class="container"><div class="section-head"><div><div class="eyebrow dark">OUR MACHINERY</div><h2>${lang==="zh"?"产品中心":"Equipment Built for Your Business"}</h2></div><p>${lang==="zh"?"浏览我们的烘焙设备和食品加工机械，告诉我们您的产量与需求。":"Browse our bakery and food-processing machinery. Tell us your production needs and we can help match suitable equipment."}</p></div><div class="product-tools"><input id="productSearch" type="search" placeholder="${lang==="zh"?"搜索产品名称…":"Search equipment…"}"><select id="categoryFilter"><option value="">${lang==="zh"?"所有分类":"All categories"}</option>${cats.map(c=>`<option value="${esc(String(c.name||"").toLowerCase())}">${esc(c.name||"")}</option>`).join("")}</select></div><div class="cards" id="productGrid">${productContent}</div><p id="noMatches" class="empty-state" hidden>${lang==="zh"?"没有找到匹配产品":"No matching products found."}</p></div></section><section class="section soft" id="about"><div class="container about-grid"><div class="about-visual"><span>GUANGZHOU · CHINA</span><strong>Machinery for Better Food Production</strong></div><div class="about-copy"><div class="eyebrow dark">${lang==="zh"?"关于工厂":"ABOUT OUR FACTORY"}</div><h2>${lang==="zh"?"专注烘焙与食品加工设备":"Factory-Direct Bakery Machinery"}</h2><p>${esc(cfg.about)}</p>${cfg.factoryVideo?`<p><a class="text-link" href="${esc(cfg.factoryVideo)}" target="_blank" rel="noopener">VIEW FACTORY VIDEO ↗</a></p>`:""}</div></div></section><section class="contact-band" id="contact"><div class="container contact-inner"><div><h2>${lang==="zh"?"正在寻找合适的生产设备？":"Looking for the Right Production Equipment?"}</h2><p>${lang==="zh"?"告诉我们您的产品、产量和预算，我们帮您匹配设备。":"Share your product, required output and budget. We will help you find a suitable machine."}</p></div><a class="btn" href="https://wa.me/${esc(waNumber(cfg))}">${lang==="zh"?"WhatsApp 联系我们":"TALK TO OUR TEAM"}</a></div></section><script>
(function(){const s=document.getElementById('productSearch'),c=document.getElementById('categoryFilter'),cards=[...document.querySelectorAll('.product-card')],empty=document.getElementById('noMatches');function filter(){let q=(s.value||'').toLowerCase().trim(),cat=(c.value||'').toLowerCase(),n=0;cards.forEach(x=>{let ok=(!q||x.dataset.search.includes(q))&&(!cat||x.dataset.category===cat);x.hidden=!ok;if(ok)n++});empty.hidden=n>0}if(s)s.addEventListener('input',filter);if(c)c.addEventListener('change',filter)})();
</script>`;
  return html(layout(lang,cfg.company,content,cfg,url));
}
function adminPage() {
const langOptions=LANGS.filter(l=>l!=="en").map(l=>`<option value="${l}">${NAMES[l]}</option>`).join("");
return html(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Depauw Website Admin</title><style>${style()}</style></head><body class="admin-body">
<header class="admin-head"><b>GUANGZHOU DEPAUW · WEBSITE ADMIN</b><button onclick="logout()">Log out</button></header><main class="admin-main">
<div id="login" class="admin-box admin-login"><h2>Administrator Login</h2><label>Admin password</label><input id="pw" type="password" autocomplete="current-password"><button onclick="login()">Log in</button><p id="err" class="admin-small"></p></div>
<div id="app" hidden>
<div class="admin-status">Your existing products and website settings are loaded from the current KV storage. Saving changes updates those existing records; no database reset is performed.</div>
<section class="admin-box"><h2>Products</h2><div id="products"></div><h3 id="formtitle">Add / Edit Product</h3><input id="pid" type="hidden"><div class="admin-row"><div><label>Product title (English)</label><input id="ptitle"></div><div><label>Price / quotation text</label><input id="price" placeholder="Contact for price"></div></div><div class="admin-row"><div><label>Category</label><input id="cat"></div><div><label>Video URL</label><input id="video"></div></div><label>Description (English)</label><textarea id="desc"></textarea><label>Specifications (keep existing format; one item per line)</label><textarea id="specs"></textarea><label>Product image URLs (one URL per line; existing images are retained when not changed)</label><textarea id="images"></textarea><label>Upload new product images (R2 storage must be configured in Cloudflare)</label><input id="files" type="file" accept="image/*" multiple><label>Translations JSON (optional; preserves all 8 language entries)</label><textarea id="translations" placeholder='{"zh":{"title":"...","description":"..."}}'></textarea><button class="alt" onclick="saveProduct()">Save Product</button><button onclick="clearProduct()">New Product</button><p id="productmsg" class="admin-small"></p></section>
<section class="admin-box"><h2>Categories</h2><div id="categories"></div><div class="admin-row"><div><label>Category name</label><input id="catname"></div><div style="align-self:end"><button onclick="addCategory()">Add Category</button></div></div></section>
<section class="admin-box"><h2>Website Settings</h2><label>Company name</label><input id="company"><label>Company introduction</label><textarea id="about"></textarea><div class="admin-row"><div><label>WhatsApp number (international format, digits only)</label><input id="whatsapp"></div><div><label>Email</label><input id="email"></div></div><label>Factory video URL</label><input id="factoryVideo"><button class="alt" onclick="saveConfig()">Save Settings</button></section>
<section class="admin-box"><h2>Homepage Banner</h2><div id="banners"></div><label>Banner title</label><input id="btitle"><label>Banner description</label><textarea id="bdesc"></textarea><label>Banner image URL (use your real factory / machine photo)</label><input id="bimage"><button onclick="addBanner()">Add Banner</button></section>
<section class="admin-box"><h2>Certificates</h2><div id="certs"></div><label>Certificate title</label><input id="ctitle"><label>Certificate image URL</label><input id="cimage"><button onclick="addCert()">Add Certificate</button></section>
<section class="admin-box"><h2>AI Translation</h2><p class="admin-small">Translate product titles and descriptions from English. Review machine translations before publishing. Requires the existing Workers AI binding named AI.</p><select id="target">${langOptions}</select><button onclick="translateAll()">Translate all products</button><p id="transmsg" class="admin-small"></p></section>
</div></main><script>
const $=id=>document.getElementById(id);
let data=null;
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function api(path,method='GET',payload){const opts={method,credentials:'same-origin'};if(payload instanceof FormData){opts.body=payload}else if(payload!==undefined){opts.headers={'content-type':'application/json'};opts.body=JSON.stringify(payload)}const r=await fetch(path,opts);const j=await r.json().catch(()=>({}));if(!r.ok)throw Error(j.error||('Request failed ('+r.status+')'));return j}
async function login(){try{await api('/api/login','POST',{password:$('pw').value});$('login').hidden=true;$('app').hidden=false;await load()}catch(e){$('err').textContent=e.message}}
async function logout(){await api('/api/logout','POST',{}).catch(()=>{});location.reload()}
async function load(){data=await api('/api/admin/bootstrap');render();$('company').value=data.config.company||'';$('about').value=data.config.about||'';$('whatsapp').value=data.config.whatsapp||'';$('email').value=data.config.email||'';$('factoryVideo').value=data.config.factoryVideo||''}
function render(){
 $('products').innerHTML=data.products.map((p,i)=>'<div class="admin-item"><span><b>'+safe(p.title||'(Untitled)')+'</b> <span class="admin-small">'+safe(p.price||'')+'</span></span><span><button data-edit="'+i+'">Edit</button><button class="danger" data-delete-product="'+i+'">Delete</button></span></div>').join('')||'<p class="admin-small">No products have been added yet.</p>';
 $('categories').innerHTML=data.categories.map((c,i)=>'<div class="admin-item"><span>'+safe(c.name||'')+'</span><button class="danger" data-delete-category="'+i+'">Delete</button></div>').join('');
 $('banners').innerHTML=(data.config.banners||[]).map((b,i)=>'<div class="admin-item"><span>'+safe(b.title||'Banner')+'</span><button class="danger" data-delete-banner="'+i+'">Delete</button></div>').join('');
 $('certs').innerHTML=(data.config.certificates||[]).map((b,i)=>'<div class="admin-item"><span>'+safe(b.title||'Certificate')+'</span><button class="danger" data-delete-cert="'+i+'">Delete</button></div>').join('');
}
function clearProduct(){['pid','ptitle','price','cat','video','desc','specs','images','translations'].forEach(id=>$(id).value='');$('files').value='';$('formtitle').textContent='Add Product';$('productmsg').textContent=''}
function editProduct(i){const p=data.products[i];$('pid').value=p.id??'';$('ptitle').value=p.title||'';$('price').value=p.price||'';$('cat').value=typeof p.category==='string'?p.category:'';$('video').value=p.video||'';$('desc').value=p.description||'';$('specs').value=Array.isArray(p.specs)?p.specs.join('\\n'):p.specs||'';$('images').value=(Array.isArray(p.images)?p.images:(p.images?[p.images]:[])).join('\\n');$('translations').value=JSON.stringify(p.translations||{},null,2);$('files').value='';$('formtitle').textContent='Edit Product';window.scrollTo({top:0,behavior:'smooth'})}
async function uploadImages(){const files=[...$('files').files],urls=[];for(const file of files){const f=new FormData();f.append('file',file);const r=await api('/api/admin/upload','POST',f);urls.push(r.url)}return urls}
async function saveProduct(){try{let imgs=$('images').value.split('\\n').map(x=>x.trim()).filter(Boolean);imgs=imgs.concat(await uploadImages());let translations={};const raw=$('translations').value.trim();if(raw)translations=JSON.parse(raw);const p={id:$('pid').value||('p-'+crypto.randomUUID()),title:$('ptitle').value.trim(),price:$('price').value.trim(),category:$('cat').value.trim(),video:$('video').value.trim(),description:$('desc').value.trim(),specs:$('specs').value,images:imgs,translations};if(!p.title)throw Error('Please enter a product title.');await api('/api/admin/products','POST',p);$('productmsg').textContent='Saved successfully.';await load();clearProduct()}catch(e){$('productmsg').textContent=e.message}}
async function delProduct(i){if(!confirm('Delete this product? This removes its KV product record, not its stored image files.'))return;try{await api('/api/admin/products/'+encodeURIComponent(data.products[i].id),'DELETE');await load()}catch(e){alert(e.message)}}
async function addCategory(){const name=$('catname').value.trim();if(!name)return;try{await api('/api/admin/categories','POST',{id:'c-'+crypto.randomUUID(),name});$('catname').value='';await load()}catch(e){alert(e.message)}}
async function delCategory(i){if(!confirm('Delete this category?'))return;try{await api('/api/admin/categories/'+encodeURIComponent(data.categories[i].id),'DELETE');await load()}catch(e){alert(e.message)}}
async function saveConfig(){try{const cfg={...data.config,company:$('company').value,about:$('about').value,whatsapp:$('whatsapp').value,email:$('email').value,factoryVideo:$('factoryVideo').value};await api('/api/admin/config','POST',cfg);await load();alert('Settings saved.')}catch(e){alert(e.message)}}
async function addBanner(){const b={id:'b-'+crypto.randomUUID(),title:$('btitle').value,description:$('bdesc').value,image:$('bimage').value};try{await api('/api/admin/config','POST',{...data.config,banners:[...(data.config.banners||[]),b]});$('btitle').value='';$('bdesc').value='';$('bimage').value='';await load()}catch(e){alert(e.message)}}
async function delBanner(i){const a=[...(data.config.banners||[])];a.splice(i,1);try{await api('/api/admin/config','POST',{...data.config,banners:a});await load()}catch(e){alert(e.message)}}
async function addCert(){const a=[...(data.config.certificates||[]),{id:'cert-'+crypto.randomUUID(),title:$('ctitle').value,image:$('cimage').value}];try{await api('/api/admin/config','POST',{...data.config,certificates:a});$('ctitle').value='';$('cimage').value='';await load()}catch(e){alert(e.message)}}
async function delCert(i){const a=[...(data.config.certificates||[])];a.splice(i,1);try{await api('/api/admin/config','POST',{...data.config,certificates:a});await load()}catch(e){alert(e.message)}}
async function translateAll(){try{$('transmsg').textContent='Translating…';const r=await api('/api/admin/translate','POST',{lang:$('target').value});$('transmsg').textContent=r.message||'Done';await load()}catch(e){$('transmsg').textContent=e.message}}
document.addEventListener('click',e=>{const t=e.target;if(t.dataset.edit!==undefined)editProduct(Number(t.dataset.edit));if(t.dataset.deleteProduct!==undefined)delProduct(Number(t.dataset.deleteProduct));if(t.dataset.deleteCategory!==undefined)delCategory(Number(t.dataset.deleteCategory));if(t.dataset.deleteBanner!==undefined)delBanner(Number(t.dataset.deleteBanner));if(t.dataset.deleteCert!==undefined)delCert(Number(t.dataset.deleteCert))});
$('pw').addEventListener('keydown',e=>{if(e.key==='Enter')login()});
</script></body></html>`);
}
async function apiHandler(req,env,url) {
  const path=url.pathname,method=req.method;
  if(path==="/api/login"&&method==="POST"){
    const b=await body(req);
    if(!env.ADMIN_PASSWORD)return json({error:"ADMIN_PASSWORD secret is not configured"},500);
    if(b.password!==env.ADMIN_PASSWORD)return json({error:"Incorrect password"},401);
    const tok=await token(env.ADMIN_PASSWORD);
    return new Response(JSON.stringify({ok:true}),{headers:{"content-type":"application/json","cache-control":"no-store","set-cookie":cookieName+"="+tok+"; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=86400"}});
  }
  if(path==="/api/logout")return new Response("{}",{headers:{"content-type":"application/json","set-cookie":cookieName+"=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0"}});
  if(!await authorized(req,env))return json({error:"Unauthorized"},401);
  if(path==="/api/admin/bootstrap")return json({products:await read(env,"products",[]),categories:await read(env,"categories",[]),config:{...DEFAULTS.config,...await read(env,"config",DEFAULTS.config)}});
  if(path==="/api/admin/products"&&method==="POST"){
    const p=await body(req);if(!p.title)return json({error:"Product title is required"},400);
    let a=await read(env,"products",[]),i=a.findIndex(x=>String(x.id)===String(p.id));
    if(i>=0)a[i]={...a[i],...p,id:a[i].id};else a.unshift({...p,id:p.id||("p-"+crypto.randomUUID())});
    await save(env,"products",a);return json({ok:true});
  }
  if(path.startsWith("/api/admin/products/")&&method==="DELETE"){
    const id=decodeURIComponent(path.split("/").pop());let a=await read(env,"products",[]);
    a=a.filter(p=>String(p.id)!==id);await save(env,"products",a);return json({ok:true});
  }
  if(path==="/api/admin/categories"&&method==="POST"){
    const b=await body(req);let a=await read(env,"categories",[]);
    if(!b.name)return json({error:"Category name is required"},400);
    a.push({...b,id:b.id||("c-"+crypto.randomUUID())});await save(env,"categories",a);return json({ok:true});
  }
  if(path.startsWith("/api/admin/categories/")&&method==="DELETE"){
    const id=decodeURIComponent(path.split("/").pop());let a=await read(env,"categories",[]);
    await save(env,"categories",a.filter(x=>String(x.id)!==id));return json({ok:true});
  }
  if(path==="/api/admin/config"&&method==="POST"){
    const c=await body(req),existing=await read(env,"config",DEFAULTS.config);
    await save(env,"config",{...DEFAULTS.config,...existing,...c});return json({ok:true});
  }
  if(path==="/api/admin/upload"&&method==="POST"){
    if(!env.PRODUCT_IMAGES)return json({error:"R2 binding PRODUCT_IMAGES is missing. Image upload is unavailable until the existing R2 binding is connected."},500);
    const form=await req.formData(),file=form.get("file");
    if(!file||!file.size)return json({error:"Please choose an image"},400);
    if(!file.type.startsWith("image/"))return json({error:"Only image files are allowed"},400);
    if(file.size>8*1024*1024)return json({error:"Image must be smaller than 8 MB"},400);
    const ext=(file.type.split("/")[1]||"jpg").replace(/[^a-z0-9]/gi,"");
    const key="uploads/"+crypto.randomUUID()+"."+ext;
    await env.PRODUCT_IMAGES.put(key,file.stream(),{httpMetadata:{contentType:file.type}});
    return json({ok:true,url:"/media/"+key});
  }
  if(path==="/api/admin/translate"&&method==="POST"){
    if(!env.AI)return json({error:"Workers AI binding AI is missing"},500);
    const {lang}=await body(req);if(!LANGS.includes(lang)||lang==="en")return json({error:"Unsupported language"},400);
    const a=await read(env,"products",[]);
    for(const p of a){
      p.translations=p.translations||{};
      const tr={};
      for(const field of ["title","description"]){
        const source=p[field]||"";if(!source)continue;
        const out=await env.AI.run("@cf/meta/m2m100-1.2b",{text:source,source_lang:"en",target_lang:lang});
        tr[field]=out.translated_text||source;
      }
      p.translations[lang]={...(p.translations[lang]||{}),...tr};
    }
    await save(env,"products",a);
    return json({ok:true,message:"Translation completed. Please review and edit the translations before publishing."});
  }
  return json({error:"API endpoint not found"},404);
}
export default {
 async fetch(req,env) {
  try {
    const url=new URL(req.url);
    if(url.pathname.startsWith("/api/"))return await apiHandler(req,env,url);
    if(url.pathname==="/admin"||url.pathname==="/admin/")return adminPage();
    if(url.pathname.startsWith("/media/")){
      if(!env.PRODUCT_IMAGES)return new Response("R2 not configured",{status:500});
      const key=url.pathname.slice(7),obj=await env.PRODUCT_IMAGES.get(key);
      if(!obj)return new Response("Not found",{status:404});
      const h=new Headers();obj.writeHttpMetadata(h);h.set("etag",obj.httpEtag);h.set("cache-control","public, max-age=31536000, immutable");h.set("x-content-type-options","nosniff");
      return new Response(obj.body,{headers:h});
    }
    if(url.pathname==="/robots.txt")return new Response("User-agent: *\nAllow: /\nSitemap: "+url.origin+"/sitemap.xml",{headers:{"content-type":"text/plain;charset=utf-8"}});
    if(url.pathname==="/sitemap.xml"){
      const products=await read(env,"products",[]);
      const xmlEsc=s=>String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");
      const urls=LANGS.flatMap(l=>[
        "<url><loc>"+xmlEsc(url.origin+"/"+l+"/")+"</loc></url>",
        ...products.map(p=>"<url><loc>"+xmlEsc(url.origin+"/"+l+"/product/"+encodeURIComponent(p.id))+"</loc></url>")
      ]).join("");
      return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls+'</urlset>',{headers:{"content-type":"application/xml;charset=utf-8"}});
    }
    if(url.pathname==="/")return Response.redirect(url.origin+"/en/",302);
    if(!/^\/(en|zh|ms|id|th|vi|ar|es)(\/|$)/.test(url.pathname))return Response.redirect(url.origin+"/en/",302);
    return await publicPage(req,env,url);
  } catch(e) {
    return new Response("Server error: "+(e?.message||"Unknown error"),{status:500,headers:{"content-type":"text/plain;charset=utf-8"}});
  }
 }
};
