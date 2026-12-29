// Cadê Meu Político? — telas do site.
// Dados automáticos: site/dados/ (gerados por scripts/atualizar.mjs)
// Conteúdo escrito: site/conteudo/noticias.json e site/conteudo/projetos.json (ver EDITORIAL.md)
{
const NOMES = {AC:"Acre",AL:"Alagoas",AP:"Amapá",AM:"Amazonas",BA:"Bahia",CE:"Ceará",DF:"Distrito Federal",ES:"Espírito Santo",GO:"Goiás",MA:"Maranhão",MT:"Mato Grosso",MS:"Mato Grosso do Sul",MG:"Minas Gerais",PA:"Pará",PB:"Paraíba",PR:"Paraná",PE:"Pernambuco",PI:"Piauí",RJ:"Rio de Janeiro",RN:"Rio Grande do Norte",RS:"Rio Grande do Sul",RO:"Rondônia",RR:"Roraima",SC:"Santa Catarina",SP:"São Paulo",SE:"Sergipe",TO:"Tocantins"};
const ABAS = [["noticias","Notícias"],["votacoes","Votações"],["politicos","Seus políticos"],["gastos","Gastos"],["eleicoes","Eleições"],["glossario","O que é isso?"]];
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const limpa = s => String(s ?? "").replace(/º\?/g, "º ").replace(/°\?/g, "° ").replace(/\?(?=\d)/g, " ");
const brl = v => (v ?? 0).toLocaleString("pt-BR", {style:"currency", currency:"BRL", maximumFractionDigits: 0});
const dataBR = s => s ? new Date(s).toLocaleDateString("pt-BR") : "";
const MESES = ["","jan","fev","mar","abr","mai","jun","jul","ago","set","out","nov","dez"];
const cache = {};
let VOT = null, NOT = {brasil: [], estados: {}}, PROJ = {}, GLOS = {}, busca = "", filtroVoto = "todos";
const meus = () => { try { return JSON.parse(localStorage.getItem("meusVotos") || "{}"); } catch (e) { return {}; } };
const salvarMeu = (id, v) => { try { const m = meus(); m[id] = v; localStorage.setItem("meusVotos", JSON.stringify(m)); } catch (e) {} };
const TIPOS = {PL:"PL", PLP:"PLP", PEC:"PEC", PDL:"PDL", MPV:"MP"};
const siglaDe = nome => TIPOS[(nome || "").split(" ")[0]];



async function json(url, opcional) {
  if (cache[url]) return cache[url];
  try {
    const r = await fetch(url, {cache: "no-cache"});
    if (!r.ok) throw new Error(url);
    return cache[url] = await r.json();
  } catch (e) { if (opcional) return null; throw e; }
}

const foto = (p, cls = "av") => p.foto ? `<img class="${cls}" src="${esc(p.foto)}" alt="" loading="lazy">` : `<span class="${cls}"></span>`;
const votoTag = t => t ? `<span class="v ${esc(t)}">${esc(t)}</span>` : `<span class="v tag">Não votou</span>`;
const lembrar = uf => { try { localStorage.setItem("uf", uf); } catch (e) {} };
const lembrado = () => { try { return localStorage.getItem("uf"); } catch (e) { return null; } };

// Junta as várias votações de um mesmo projeto e escolhe a principal (texto-base)
function projetos() {
  const g = new Map();
  for (const v of VOT) { if (!g.has(v.projeto)) g.set(v.projeto, []); g.get(v.projeto).push(v); }
  // a votação que decide o projeto: "Aprovado/Rejeitado (em 2º turno) o Projeto/a Proposta/a Medida Provisória/o Substitutivo..."
  const RE = /^(Aprovad|Rejeitad)[oa]s?(, em (primeiro|segundo) turno,)? (o|a) (Projeto|Proposta|Medida Provis|Substitutivo|Subemenda|texto|Emenda Substitutiva|Parecer)/i;
  return [...g.entries()].map(([nome, vs]) => {
    const info = PROJ[nome] || null, cands = vs.filter(v => RE.test(v.descricao || ""));
    const fixa = info?.votacao && vs.find(v => v.id === info.votacao);
    const principal = fixa || cands.find(v => /segundo turno/i.test(v.descricao)) || cands[0] || vs[vs.length - 1];
    return { nome, vs, principal, info, ok: !!(fixa || cands.length) };
  });
}
const slug = s => encodeURIComponent(s.replace(/\s+/g, "-"));
const unslug = s => decodeURIComponent(s).replace(/-/g, " ");

function placarUF(v, deps) {
  let s = 0, n = 0;
  for (const d of deps) { const t = d.votos[v.id]; if (t === "Sim") s++; else if (t === "Não") n++; }
  return {s, n, tot: deps.length};
}

const TITULOS = {noticias:"Início", votacoes:"Votações", politicos:"Seus políticos", gastos:"Gastos", eleicoes:"Eleições"};
function topo(uf, aba) {
  return `<h1>${TITULOS[aba] || ""}</h1>`;
}
const ICONES = {
  noticias: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/><path d="M10 19.5v-5h4v5"/>',
  votacoes: '<path d="m9 12 2 2 4-4"/><rect x="3" y="4" width="18" height="16" rx="3"/>',
  politicos: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 19"/>',
  gastos: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h3"/>',
  eleicoes: '<path d="M5 11h14l-1 9H6l-1-9Z"/><path d="M9 11V5h6v6"/><path d="M10 8h4"/>'
};
const IC = {
  estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3Z"/>',
  lista: '<path d="M8 6h12M8 12h12M8 18h12"/><path d="M4 6h.01M4 12h.01M4 18h.01"/>',
  relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  urna: '<path d="M5 11h14l-1 9H6l-1-9Z"/><path d="M9 11V5h6v6"/><path d="M10 8h4"/>',
  cidade: '<path d="M4 20V9l5-3v14M9 20V4l6 3v13M15 20v-9l5 2v7"/><path d="M3 20h18"/>',
  pessoa: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
  grupo: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.4"/><path d="M15.5 14.2A4.5 4.5 0 0 1 21 19"/>',
  predio: '<path d="M4 20h16M6 20V9h12v11M9 13h.01M12 13h.01M15 13h.01M9 16h.01M12 16h.01M15 16h.01"/><path d="M12 3 4 8h16l-8-5Z"/>',
  balanca: '<path d="M12 4v16M7 20h10M5 8h14"/><path d="m5 8-3 6a3 3 0 0 0 6 0L5 8ZM19 8l-3 6a3 3 0 0 0 6 0l-3-6Z"/>',
  doc: '<path d="M7 3h7l5 5v13H7V3Z"/><path d="M14 3v5h5M10 13h6M10 17h6"/>',
  bandeira: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>'
};
const svg = (k, w = 26) => `<svg viewBox="0 0 24 24" width="${w}" height="${w}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || ICONES[k] || ""}</svg>`;
const EMO = {"🔥": "estrela", "📚": "lista", "⏳": "relogio", "🗳️": "urna", "🏙️": "cidade", "🏛️": "predio", "👥": "grupo", "🇧🇷": "bandeira", "🏢": "predio", "⚖️": "balanca", "📋": "doc"};
// ---------- acompanhar e salvar (fica só no aparelho) ----------
const lerJ = k => { try { return JSON.parse(localStorage.getItem(k) || "{}"); } catch (e) { return {}; } };
const gravarJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const seguidos = () => lerJ("seguindo"), salvos = () => lerJ("salvos");
function avisar(t) { let a = $("aviso"); if (!a) { a = document.createElement("div"); a.id = "aviso"; a.setAttribute("role", "status"); document.body.appendChild(a); } a.textContent = t; a.classList.add("on"); clearTimeout(avisar.t); avisar.t = setTimeout(() => a.classList.remove("on"), 2600); }
const botaoSeguir = (chave, uf, nome) => { const on = !!seguidos()[chave]; return `<button class="btn2${on ? " on" : ""}" data-seguir="${esc(chave)}|${uf}|${esc(nome)}" aria-pressed="${on}">${on ? "Acompanhando" : "Acompanhar"}</button>`; };
const botaoSalvar = (nome, uf) => { const on = !!salvos()[nome]; return `<button class="btn2${on ? " on" : ""}" data-salvar="${esc(nome)}|${uf}" aria-pressed="${on}">${on ? "Projeto salvo" : "Salvar projeto"}</button>`; };
const botaoLink = (titulo) => `<button class="btn2" data-link="${esc(titulo)}">Compartilhar link</button>`;
async function compartilharLink(titulo) {
  const url = location.href;
  try { if (navigator.share) { await navigator.share({title: titulo, url}); return; } } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(url); avisar("Link copiado. É só colar onde quiser."); } catch (e) { prompt("Copie o link:", url); }
}
// seta de voltar fixa na faixa de cima (o "← voltar" da página some quando rola)
new MutationObserver(() => { const b = document.querySelector("#app .back"), h = $("hback"); if (!h) return; if (b) { h.href = b.getAttribute("href"); h.hidden = false; b.hidden = true; } else h.hidden = true; document.querySelector(".top")?.classList.toggle("sub", !!b); }).observe($("app"), {childList: true});
function menu(uf, aba) {
  const n = $("bnav"), pill = $("ufpill");
  if (!uf) { n.hidden = true; pill.hidden = true; return; }
  pill.hidden = false; pill.textContent = `${NOMES[uf]} ▾`;
  n.hidden = false;
  n.innerHTML = `<div class="in">${Object.keys(TITULOS).map(k => `<a href="#${uf}/${k}" class="${k === aba ? "on" : ""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONES[k]}</svg>${k === "politicos" ? "Políticos" : TITULOS[k]}</a>`).join("")}</div>`;
  n.querySelectorAll("a").forEach(a => { if (a.classList.contains("on")) a.setAttribute("aria-current", "page"); });
}

const semAcento = t => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
function home() {
  menu(null);
  const salvo = lembrado();
  const nota = (u, k) => !k ? 0 : semAcento(u) === k ? 1 : semAcento(NOMES[u]).startsWith(k) ? 2 : semAcento(NOMES[u]).split(" ").some(w => w.startsWith(k)) ? 3 : semAcento(u + " " + NOMES[u]).includes(k) ? 4 : 9;
  const botoes = k => Object.keys(NOMES).filter(u => nota(u, k) < 9).sort((x, y) => nota(x, k) - nota(y, k)).map(u => `<a class="uf${u === salvo ? " on" : ""}" href="#${u}/noticias" data-escolhe="${u}"><b>${u}</b><span>${NOMES[u]}</span></a>`).join("");
  $("app").innerHTML = `<div class="intro"><div class="ilogo">?</div><h1>Cadê Meu Político?</h1>
  <p class="lead" style="font-size:18px">Entenda o que muda na sua vida e acompanhe quem representa você. Veja como seu representante votou e o que estava em jogo.</p>
  <label class="lbl" for="quf">Escolha o seu estado</label>
  <input type="search" id="quf" placeholder="Nome ou sigla do estado" autocomplete="off" enterkeyhint="go">
  <div class="ufs" id="ufs">${botoes("")}</div>
  <p class="note" style="text-align:center">Dados oficiais da Câmara, do Senado e do TSE. Um projeto de Bruno Braz.</p></div>`;
  const q = $("quf");
  q.addEventListener("input", () => { const k = semAcento(q.value.trim()); $("ufs").innerHTML = botoes(k) || '<div class="vazio">Nenhum estado com esse nome.</div>'; });
  q.addEventListener("keydown", e => { if (e.key !== "Enter") return; const a = $("ufs").querySelector("a.uf"); if (a) { lembrar(a.dataset.escolhe); location.hash = a.getAttribute("href"); } });
  scrollTo(0, 0);
}

const nid = n => semAcento(n.id || n.titulo).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 70);
function noticiasDe(uf, qual) {
  const br = (NOT.brasil || []).map(n => ({...n, origem: "br"})), est = (NOT.estados?.[uf] || []).map(n => ({...n, origem: "uf"}));
  const l = qual === "br" ? br : qual === "uf" ? est : [...br, ...est];
  return l.sort((a, b) => String(b.data).localeCompare(String(a.data)));
}
const origemDe = (uf, n) => n.origem === "uf" ? NOMES[uf] : "Brasil";
function cartaoNoticia(uf, n, qual) {
  const link = `#${uf}/n/${nid(n)}/${qual}`;
  return `<article class="news"><div class="kick">${n.tema ? esc(n.tema) + " · " : ""}${esc(origemDe(uf, n))} · ${dataBR(n.data)}</div>
  <h3><a href="${link}">${esc(n.titulo)}</a></h3>
  ${n.impacto ? `<p class="imp">${esc(n.impacto)}</p>` : ""}
  ${n.situacao ? `<p class="situ"><b>Situação:</b> ${esc(n.situacao)}</p>` : ""}
  <a class="lermais" href="${link}">Ler a matéria →</a></article>`;
}
function itensInicio(uf, qual) {
  const nts = noticiasDe(uf, qual).map(n => ({tipo: "n", data: n.data, n}));
  const prs = qual === "uf" ? [] : projetos().filter(p => p.info?.muda).map(p => ({tipo: "p", data: p.principal.data, p}));
  return [...nts, ...prs].sort((a, b) => String(b.data).localeCompare(String(a.data)));
}
const cartaoItem = (uf, it, qual) => it.tipo === "n" ? cartaoNoticia(uf, it.n, qual) : cartaoProjInicio(uf, it.p);
function cartaoProjInicio(uf, p) {
  const I = p.info || {};
  return `<article class="news"><div class="kick">${I.area ? esc(I.area) + " · " : ""}Brasil · Votação</div>
  <h3><a href="#${uf}/p/${slug(p.nome)}">${esc(I.apelido || p.nome)}</a></h3>
  <p class="imp">${esc(I.muda)}</p>
  <p class="situ"><b>Situação:</b> ${esc(situacaoProj(p))}</p>
  <a class="lermais" href="#${uf}/p/${slug(p.nome)}">Entender e ver os votos →</a></article>`;
}
function blocoAcompanhando(uf, D) {
  const sg = Object.entries(seguidos()), sv = Object.entries(salvos());
  if (!sg.length && !sv.length) return "";
  const ps = projetos();
  const linP = ([k, o]) => { const id = k.slice(1), deps = o.uf === uf ? D.deputados : null; const d = deps && k[0] === "d" ? deps.find(x => String(x.id) === id) : null;
    const ult = d ? ps.filter(p => ["Sim", "Não"].includes(d.votos[p.principal.id])).sort((a, b) => String(b.principal.data).localeCompare(String(a.principal.data)))[0] : null;
    return `<a class="row" href="#${o.uf}/${k[0]}/${id}" style="text-decoration:none"><span><b style="white-space:normal">${esc(o.nome)}</b><br><span class="pt">${ult ? `Último voto: ${esc(d.votos[ult.principal.id])} em “${esc(ult.info?.apelido || ult.nome)}” (${dataBR(ult.principal.data)})` : `${k[0] === "s" ? "Senador(a)" : "Deputado(a) federal"} · ${o.uf}`}</span></span><span class="v tag">Ver</span></a>`; };
  const linS = ([nome, o]) => { const p = ps.find(x => x.nome === nome); return `<a class="row" href="#${o.uf || uf}/p/${slug(nome)}" style="text-decoration:none"><span><b style="white-space:normal">${esc(p?.info?.apelido || nome)}</b><br><span class="pt">${p ? esc(situacaoProj(p)) : "Sem votação registrada neste ano"}</span></span><span class="v tag">Ver</span></a>`; };
  return `<section class="bloco"><h2>Você acompanha</h2><div class="card">${sg.map(linP).join("")}${sv.map(linS).join("")}</div>
  <p class="pt" style="margin:6px 2px 0">Fica guardado só neste celular. Se limpar os dados do navegador, a lista some.</p></section>`;
}
async function paginaNoticias(uf, qual) {
  qual = ["uf", "br"].includes(qual) ? qual : "todas";
  menu(uf, "noticias");
  const D = await json(`dados/uf/${uf}.json`);
  const todos = itensInicio(uf, qual);
  const semana = Date.now() - 7 * 864e5;
  const marcado = noticiasDe(uf, qual).find(n => n.destaque);
  const destaque = marcado ? todos.find(it => it.tipo === "n" && it.n.titulo === marcado.titulo) : todos.find(it => it.tipo === "n" || it.p.info?.veredito) || todos[0];
  const resto = todos.filter(it => it !== destaque);
  const novos = resto.filter(it => new Date(it.data).getTime() >= semana), antigos = resto.filter(it => new Date(it.data).getTime() < semana);
  const chip = (k, t) => `<a class="chip" aria-selected="${qual === k}" href="#${uf}/${k === "todas" ? "noticias" : "nt/" + k}">${t}</a>`;
  $("app").innerHTML = `<h1>Início</h1>
  <div class="chips" aria-label="Filtrar">${chip("todas", "Todos")}${chip("uf", esc(NOMES[uf]))}${chip("br", "Brasil")}</div>
  ${destaque ? `<div class="sec" style="margin-top:6px">Em destaque</div><div class="destaque">${cartaoItem(uf, destaque, qual)}</div>` : `<div class="vazio"><p style="margin:0 0 14px">Ainda não há notícias publicadas nesta seção.</p>${qual !== "br" ? `<a class="cta" href="#${uf}/nt/br">Ver notícias do Brasil</a>` : ""}</div>`}
  ${qual === "todas" ? blocoAcompanhando(uf, D) : ""}
  ${destaque ? `<div class="sec">O que mudou nesta semana</div>${novos.length ? novos.map(it => cartaoItem(uf, it, qual)).join("") : `<div class="vazio">Nada novo publicado nos últimos 7 dias. Veja abaixo as mudanças anteriores.</div>`}
  ${antigos.length ? `<div class="sec">Antes disso</div>${antigos.slice(0, 6).map(it => cartaoItem(uf, it, qual)).join("")}${antigos.length > 6 ? `<details><summary>Ver mais ${antigos.length - 6} mais antigos</summary>${antigos.slice(6).map(it => cartaoItem(uf, it, qual)).join("")}</details>` : ""}` : ""}` : ""}
  <p class="note">Notícias: resumos do Cadê Meu Político, com as fontes em cada matéria. Votações: registros oficiais da Câmara. A data de cada cartão é a do acontecimento (notícia ou votação), não a da atualização do app.</p>`;
  scrollTo(0, 0);
}
const ehOficial = u => /\.(gov|leg|jus|mp)\.br|dadosabertos/i.test(u || "");
function paginaNoticia(uf, id, qual) {
  menu(uf, "noticias");
  qual = ["uf", "br"].includes(qual) ? qual : "todas";
  const volta = qual === "todas" ? `#${uf}/noticias` : `#${uf}/nt/${qual}`;
  const n = noticiasDe(uf, "todas").find(x => nid(x) === id);
  if (!n) { $("app").innerHTML = `<a class="back" href="${volta}">← Início</a><h1>Matéria não encontrada</h1><div class="vazio"><p style="margin:0 0 14px">Essa matéria não está publicada na edição de ${esc(NOMES[uf])}. Ela pode ser de outro estado ou ter sido retirada.</p><a class="cta" href="#${uf}/noticias">Ir para o Início</a></div>`; scrollTo(0, 0); return; }
  const p = n.votacao && projetos().find(x => x.nome === n.votacao);
  const tv = p && tipoVot(p.principal);
  const botao = p ? `<a class="cta" href="#${uf}/p/${slug(p.nome)}" style="margin-top:16px">Ver como votaram os deputados federais de ${esc(NOMES[uf])}${p.ok ? "" : tv ? ` (${esc(tv.curto)})` : ""} →</a>
    <p class="pt" style="margin:8px 0 0">Votação na Câmara dos Deputados em ${dataBR(p.principal.data)}.</p>` : "";
  const fj = (n.fontes || []).filter(f => !ehOficial(f.url)), fo = (n.fontes || []).filter(f => ehOficial(f.url));
  const lk = fs => fs.map(f => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome)}</a>`).join(", ");
  $("app").innerHTML = `<a class="back" href="${volta}">← Início</a>
  <div class="kick" style="margin-top:10px">${n.tema ? esc(n.tema) + " · " : ""}${esc(origemDe(uf, n))} · Publicada em ${dataBR(n.data)}</div>
  <h1 style="font-size:clamp(26px,6vw,36px)">${esc(n.titulo)}</h1>
  ${n.situacao ? `<p class="situ"><b>Situação:</b> ${esc(n.situacao)}</p>` : ""}
  <div class="acoes">${botaoLink(n.titulo)}</div>
  ${n.impacto ? `<div class="impacto"><div><span class="lbl">O que muda pra você</span><p>${esc(n.impacto)}</p></div></div>` : ""}
  <h2>O que está acontecendo</h2><p class="texto">${esc(n.aconteceu)}</p>
  ${n.porque ? `<h2>Por que isso chega em você</h2><p class="texto">${esc(n.porque)}</p>` : ""}
  ${botao}
  ${fj.length || fo.length ? `<div class="fontes">${fj.length ? `<p class="fonte"><b>Fontes jornalísticas:</b> ${lk(fj)}</p>` : ""}${fo.length ? `<p class="fonte"><b>Fontes oficiais:</b> ${lk(fo)}</p>` : ""}</div>` : ""}
  <p class="note">Resumo do Cadê Meu Político. Na dúvida, vale o que dizem as fontes.</p>`;
  scrollTo(0, 0);
}

const caixaMuda = (info, oficial) => `<div class="impacto"><div><span class="lbl">O que muda na sua vida</span><p>${info?.muda ? esc(info.muda) : `Ainda não temos a explicação simples deste projeto. Texto oficial: ${esc(limpa(oficial).slice(0, 160))}…`}</p></div></div>`;
function tipoVot(v) {
  const d = v?.descricao || "", turno = /primeiro turno/i.test(d) ? " (1º turno)" : /segundo turno/i.test(d) ? " (2º turno)" : "";
  if (/Requerimento de Urg/i.test(d)) return {nome: "Pedido de urgência", curto: "na votação da urgência", sim: "acelerar o projeto, que pula etapas nas comissões e vai direto ao plenário", nao: "deixar o projeto seguir o caminho normal", nota: "Essa votação não aprova nem rejeita o projeto. Decide só se ele anda mais rápido."};
  if (/^(Mantido|Suprimido) o texto/i.test(d)) return {nome: "Destaque (um trecho votado separado)", curto: "na votação de um trecho", sim: "manter o trecho no texto", nao: "tirar o trecho do texto"};
  if (/Emenda/i.test(d) && !/Substitutiv/i.test(d)) return {nome: "Emenda (proposta de mudança no texto)", curto: "na votação de uma emenda", sim: "colocar a mudança no texto", nao: "deixar o texto sem essa mudança"};
  if (/Prefer[êe]ncia/i.test(d)) return {nome: "Preferência (ordem da votação)", curto: "na ordem da votação", sim: "votar este texto antes dos outros", nao: "manter a ordem normal"};
  if (/Requerimento/i.test(d)) return {nome: "Requerimento (um pedido feito no plenário)", curto: "na votação de um pedido", sim: "aprovar o pedido", nao: "recusar o pedido"};
  if (/Recurso/i.test(d)) return {nome: "Recurso", curto: "na votação de um recurso", sim: "aceitar o recurso", nao: "recusar o recurso"};
  if (/^(Aprovad|Rejeitad)/i.test(d)) return {nome: "Votação do projeto" + (/ressalvad/i.test(d) ? " (texto principal)" : "") + turno, curto: "na votação do projeto", sim: "aprovar o texto", nao: "rejeitar o texto"};
  return null;
}
function situacaoProj(p) {
  const v = p.principal, tv = tipoVot(v), rs = resultadoVot(v), d = dataBR(v.data);
  if (p.ok && rs === "Aprovado") return `A Câmara aprovou em ${d}`;
  if (p.ok && rs === "Rejeitado") return `A Câmara rejeitou em ${d}`;
  if (tv && /urg/i.test(tv.nome)) return `A Câmara ${rs === "Rejeitado" ? "recusou" : "aprovou"} a urgência em ${d}`;
  return `Votado na Câmara em ${d}`;
}
const resultadoVot = v => { const d = v?.descricao || ""; return /^Aprovad/i.test(d) ? "Aprovado" : /^Rejeitad/i.test(d) ? "Rejeitado" : /^Mantido/i.test(d) ? "Trecho mantido" : /^Suprimido/i.test(d) ? "Trecho retirado" : ""; };
const idProposicao = p => { const c = {}; for (const x of p.vs) { const k = String(x.id).split("-")[0]; c[k] = (c[k] || 0) + 1; } const fix = String(p.principal.id).split("-")[0]; return p.ok ? fix : Object.entries(c).sort((a, b) => b[1] - a[1])[0]?.[0] || fix; };
async function blocoPauta(cheio) {
  const P = await json("dados/pauta.json", true);
  const it = (P?.itens || []).filter(x => /^(PL|PLP|PEC|PDL|MPV) /.test(x.projeto));
  if (!it.length) return "";
  const cartao = x => `<div class="proj"><span class="v tag" style="display:inline-block;margin-bottom:10px;max-width:none">Ainda vai ser votado · na pauta de ${dataBR(x.data)}</span>${caixaMuda(PROJ[x.projeto], x.ementa)}
    <h3 style="margin-top:12px">${esc(PROJ[x.projeto]?.apelido || x.projeto)}</h3><div class="kick">${esc(x.projeto)}</div>${PROJ[x.projeto]?.oque ? `<p class="pt" style="margin:8px 0 0">${esc(PROJ[x.projeto].oque)}</p>` : ""}${PROJ[x.projeto]?.detalhe ? `<p class="pt" style="margin:6px 0 0">${esc(PROJ[x.projeto].detalhe)}</p>` : ""}
    ${PROJ[x.projeto] ? `<details class="mais"><summary>Texto oficial</summary><p class="pt">${esc(limpa(x.ementa))}</p></details>` : ""}</div>`;
  if (cheio) return `<p class="lead">Estão na pauta da Câmara. Estar na pauta não garante que vai ser votado. Quando forem votados, aparece quem votou a favor e contra.</p>${it.map(cartao).join("")}`;
  return `<div class="sec">Vai ser votado nesta semana <span>${it.length}</span></div>
  <p class="pt" style="margin-top:0">Estão na pauta da Câmara. Quando forem votados, aparece aqui quem votou a favor e contra.</p>
  ${it.slice(0, 3).map(cartao).join("")}
  ${it.length > 3 ? `<details><summary>Ver os outros ${it.length - 3} da pauta</summary>${it.slice(3).map(cartao).join("")}</details>` : ""}`;
}

const AREAS = {Bolso: "💰", Trabalho: "💼", "Saúde": "🏥", "Educação": "🎒", "Trânsito": "🚗", "Segurança": "🛡️", Moradia: "🏠", Aposentadoria: "👵", Direitos: "⚖️"};
let areaSel = "";
async function abaVotacoes(uf, D) {
  const ps = projetos(), vida = ps.filter(p => p.info?.veredito);
  const P = await json("dados/pauta.json", true);
  const pauta = (P?.itens || []).filter(x => /^(PL|PLP|PEC|PDL|MPV) /.test(x.projeto));
  return `<p class="lead">O que você quer ver?</p><div class="opc">
  ${opcao(`#${uf}/vt/vida`, "🔥", "Mexem com a sua vida", `${vida.length} projeto${vida.length === 1 ? "" : "s"} com explicação do que muda no bolso, trabalho, saúde, escola ou trânsito`)}
  ${opcao(`#${uf}/vt/todos`, "📚", "Todos os projetos votados", `${ps.length} votações em ${new Date().getFullYear()}`)}
  ${pauta.length ? opcao(`#${uf}/vt/pauta`, "⏳", "Vai ser votado esta semana", `${pauta.length} projetos na pauta da Câmara`) : ""}</div>`;
}
async function listaVotacoes(uf, qual) {
  menu(uf, "votacoes");
  const D = await json(`dados/uf/${uf}.json`);
  const ps = projetos();
  const cartaoV = p => {
    const v = p.principal, {s, n} = placarUF(v, D.deputados), S = v.placar.Sim ?? 0, N = v.placar["Não"] ?? 0;
    return `<a class="proj" href="#${uf}/p/${slug(p.nome)}"><div class="kick" style="margin-bottom:6px">${p.info?.area ? esc(p.info.area) + " · " : ""}Brasil · Câmara</div>
    <h3>${esc(p.info?.apelido || p.nome)}</h3>
    ${p.info?.muda ? `<p class="imp">${esc(p.info.muda)}</p>` : `<p class="imp">${esc(limpa(v.ementa || v.descricao).slice(0, 150))}…</p>`}
    <p class="situ"><b>Situação:</b> ${esc(situacaoProj(p))}</p>
    <div class="mini"><i style="width:${S / (S + N || 1) * 100}%;background:var(--ok)"></i><i style="width:${N / (S + N || 1) * 100}%;background:var(--nao)"></i></div>
    <div class="pt">Deputados de ${NOMES[uf]}: ${s} sim, ${n} não · Câmara inteira: ${S} sim, ${N} não</div>
    <span class="lermais">Entender e ver os votos →</span></a>`;
  };
  let tit = "", corpo = "";
  if (qual === "vida") {
    const vida = ps.filter(p => p.info?.veredito);
    const areas = [...new Set(vida.map(p => p.info.area).filter(Boolean))];
    const lista = vida.filter(p => !areaSel || p.info.area === areaSel);
    tit = "Mexem com a sua vida";
    corpo = `<p class="lead">Projetos já votados que mexem com o bolso ou o dia a dia, com a explicação do que muda e de quem é afetado.</p>
    ${areas.length > 1 ? `<div class="chips"><button class="chip" aria-selected="${!areaSel}" data-area="">Todos</button>${areas.map(a => `<button class="chip" aria-selected="${areaSel === a}" data-area="${esc(a)}">${esc(a)}</button>`).join("")}</div>` : ""}
    ${lista.map(cartaoV).join("") || '<div class="vazio">Nenhum projeto aqui ainda.</div>'}`;
  } else if (qual === "pauta") {
    tit = "Vai ser votado esta semana";
    corpo = await blocoPauta(true);
  } else {
    tit = "Todos os projetos votados";
    corpo = `<p class="lead">Todas as votações nominais da Câmara em ${new Date().getFullYear()}, da mais nova para a mais antiga.</p>` + (ps.slice(0, 10).map(cartaoV).join("") + (ps.length > 10 ? `<details><summary>Ver mais ${ps.length - 10} projetos</summary>${ps.slice(10).map(cartaoV).join("")}</details>` : "") || '<div class="vazio">Nenhuma votação neste ano.</div>');
  }
  $("app").innerHTML = `<a class="back" href="#${uf}/votacoes">← Votações</a><h1>${tit}</h1>${corpo}`;
  scrollTo(0, 0);
}

async function paginaProjeto(uf, nome, depId) {
  const D = await json(`dados/uf/${uf}.json`);
  const p = projetos().find(x => x.nome === nome);
  if (!p) { menu(uf, "votacoes"); $("app").innerHTML = `<a class="back" href="#${uf}/votacoes">← Votações</a><h1>Projeto não encontrado</h1><div class="vazio"><p style="margin:0 0 14px">Não achamos votação registrada para ${esc(nome)} neste ano.</p><a class="cta" href="#${uf}/votacoes">Ver as votações</a></div>`; return; }
  const dep = depId && D.deputados.find(x => String(x.id) === depId);
  const v = p.principal, {s, n, tot} = placarUF(v, D.deputados), S = v.placar.Sim ?? 0, N = v.placar["Não"] ?? 0;
  const grupo = t => D.deputados.filter(d => t === "outro" ? !["Sim", "Não"].includes(d.votos[v.id]) : d.votos[v.id] === t);
  const lista = (ds, tag) => `<div class="list">${ds.map(d => `<a class="dep" href="#${uf}/d/${d.id}">${foto(d)}<span><span class="nm">${esc(d.nome)}</span><br><span class="pt">${esc(d.partido)}</span></span>${tag(d)}</a>`).join("") || '<div class="pt" style="padding:14px 16px">Ninguém.</div>'}</div>`;
  const outros = grupo("outro");
  const vd = dep && dep.votos[v.id], gv = v.governo;
  const caixaDep = dep ? `<div class="hero" style="margin:12px 0 0"><div class="ph" style="margin:0">${foto(dep)}<div><div class="kick">Como ${esc(dep.nome.split(" ")[0])} votou</div><div style="margin-top:4px">${votoTag(vd)}${["Sim", "Não"].includes(gv) && ["Sim", "Não"].includes(vd) ? ` <span class="pt">· ${gv === vd ? "votou com o governo" : "votou contra o governo"} (o governo orientou ${esc(gv)})</span>` : ""}</div></div></div></div>` : "";
  const I = p.info || {}, tv = tipoVot(v), rs = resultadoVot(v);
  const bloco = (t, corpo) => corpo ? `<section class="bloco"><h2>${t}</h2>${corpo}</section>` : "";
  const itens = l => l?.length ? `<ul class="itens">${l.map(t => `<li>${esc(t)}</li>`).join("")}</ul>` : "";
  const valendo = I.valendo ? esc(I.valendo)
    : p.ok && rs === "Rejeitado" ? `Não. A Câmara rejeitou o texto em ${dataBR(v.data)}.`
    : p.ok && rs === "Aprovado" ? `A Câmara aprovou em ${dataBR(v.data)}. Depois da Câmara, um projeto pode ainda precisar passar pelo Senado e pela sanção do presidente para valer. O app ainda não acompanha essas etapas: confira a situação atual na página oficial, no fim desta tela.`
    : `Não dá para saber por aqui. A votação com registro foi ${esc((tv?.nome || "uma votação").toLowerCase())}, em ${dataBR(v.data)}. Confira a situação atual na página oficial, no fim desta tela.`;
  const linkOficial = `https://www.camara.leg.br/proposicoesWeb/fichadetramitacao?idProposicao=${esc(idProposicao(p))}`;
  const lin = (a, b) => `<div class="row" style="grid-template-columns:minmax(0,40%) minmax(0,1fr)"><span class="pt">${a}</span><span>${b}</span></div>`;
  const vt = voltaProj(uf);
  $("app").innerHTML = `<a class="back" href="${dep ? `#${uf}/d/${dep.id}` : vt[0]}">${dep ? "← " + esc(dep.nome.split(" ")[0]) : "← " + vt[1]}</a>
  <div class="kick" style="margin-top:10px">${I.area ? esc(I.area) + " · " : ""}Câmara dos Deputados · ${esc(p.nome)}</div>
  <h1 style="font-size:clamp(26px,6vw,36px)">${esc(I.apelido || p.nome)}</h1>
  <p class="situ"><b>Situação:</b> ${esc(situacaoProj(p))}</p>
  <div class="acoes">${botaoSalvar(p.nome, uf)}${botaoLink(I.apelido || p.nome)}</div>
  ${caixaDep}
  ${bloco("O que está acontecendo", `<p class="texto">${esc(I.oque || limpa(v.ementa || v.descricao))}</p>${I.detalhe ? `<p class="pt">${esc(I.detalhe)}</p>` : ""}`)}
  ${bloco("Quem é afetado", I.afetados ? (Array.isArray(I.afetados) ? itens(I.afetados) : `<p class="texto">${esc(I.afetados)}</p>`) : "")}
  ${bloco("O que o projeto diz", `<p class="texto">${I.muda ? esc(I.muda) : "Ainda não temos a explicação simples deste projeto. Veja o texto oficial em Fontes."}</p>`)}
  ${bloco("Na prática, o que pode acontecer", I.napratica ? itens(I.napratica) + `<p class="pt" style="margin:6px 2px 0">São efeitos possíveis no dia a dia, além do que está escrito no texto. Ninguém garante que todos vão acontecer.</p>` : "")}
  ${bloco("O que pode melhorar", itens(I.melhora))}
  ${bloco("O que pode piorar", itens(I.piora))}
  ${bloco("Já está valendo?", `<p class="texto">${valendo}</p>`)}
  <section class="bloco"><h2>Como votaram</h2>
  <div class="card votinfo">${lin("O que foi votado", esc(tv?.nome || (v.descricao || "").split(".")[0]))}${lin("Casa", "Câmara dos Deputados")}${lin("Data", dataBR(v.data))}${rs ? lin("Resultado na Câmara inteira", `${esc(rs)} · ${S} sim, ${N} não`) : lin("Placar na Câmara inteira", `${S} sim, ${N} não`)}${tv ? lin("Votar Sim era", esc(tv.sim)) + lin("Votar Não era", esc(tv.nao)) : ""}</div>
  ${tv?.nota ? `<p class="pt" style="margin:8px 2px 0">${esc(tv.nota)}</p>` : ""}
  ${p.ok ? "" : `<p class="pt" style="margin:8px 2px 0">A votação final deste projeto não teve o voto de cada deputado registrado (foi simbólica) ou ainda não aconteceu. Por isso, aqui aparece a votação com registro mais importante.</p>`}
  <h3 style="margin:18px 0 8px">Deputados federais de ${NOMES[uf]}</h3>
  <div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi"><b>${s}</b><span>votaram Sim</span></div><div class="kpi"><b>${n}</b><span>votaram Não</span></div><div class="kpi"><b>${tot - s - n}</b><span>ausentes ou outro registro</span></div></div>
  <div class="sec">Votaram Sim <span>${s}</span></div>${lista(grupo("Sim"), () => '<span class="v Sim">Sim</span>')}
  <div class="sec">Votaram Não <span>${n}</span></div>${lista(grupo("Não"), () => '<span class="v Não">Não</span>')}
  ${outros.length ? `<details><summary>Ausentes, abstenções e outros registros (${outros.length})</summary>${lista(outros, d => votoTag(d.votos[v.id]))}</details>` : ""}
  <p class="pt" style="margin:10px 2px 0">O partido mostrado é o atual de cada deputado; a fonte não informa o partido no dia da votação.</p>
  <div class="hero" style="margin-top:14px"><div class="kick">Resultado na Câmara inteira (todos os estados)</div>
  <div class="bar"><div class="s" style="width:${S / (S + N || 1) * 100}%;background:var(--ok)">${S} sim</div><div class="n" style="width:${N / (S + N || 1) * 100}%">${N} não</div></div></div></section>
  ${blocoMeuVoto(uf, v, D)}
  <button class="cta" data-share="${esc(p.nome)}" style="margin-top:14px">Compartilhar imagem do resultado</button>
  <section class="bloco"><h2>Fontes</h2>
  <p class="fonte"><b>Oficial:</b> <a href="${linkOficial}" target="_blank" rel="noopener">${esc(p.nome)} e suas votações no site da Câmara</a> · Votos: Dados Abertos da Câmara (votação ${esc(v.id)})</p>
  ${I.fontes ? `<p class="fonte"><b>Explicação baseada em:</b> ${I.fontes.map(f => `<a href="${esc(f.url)}" target="_blank" rel="noopener">${esc(f.nome)}</a>`).join(", ")}</p>` : ""}
  <details><summary>Texto oficial e outras votações deste projeto</summary><p class="oficial">${esc(limpa(v.ementa || v.descricao))}</p>${gdef(siglaDe(p.nome)) ? `<p class="pt"><b>O que é ${esc(siglaDe(p.nome))}?</b> ${esc(gdef(siglaDe(p.nome)))}</p>` : ""}${p.vs.filter(x => x !== v).map(x => `<div class="row"><span class="pt">${dataBR(x.data)} · ${esc(x.descricao)}</span></div>`).join("")}</details></section>
  <p class="note">A explicação é um resumo sem opinião. Na dúvida, vale o texto oficial.</p>`;
  scrollTo(0, 0);
}

function blocoMeuVoto(uf, v, D) {
  const eu = meus()[v.id];
  const iguais = eu ? D.deputados.filter(d => d.votos[v.id] === eu) : [];
  const dif = eu ? D.deputados.filter(d => ["Sim", "Não"].includes(d.votos[v.id]) && d.votos[v.id] !== eu) : [];
  const mini = ds => `<div class="list">${ds.map(d => `<a class="dep" href="#${uf}/d/${d.id}">${foto(d)}<span><span class="nm">${esc(d.nome)}</span><br><span class="pt">${esc(d.partido)}</span></span>${votoTag(d.votos[v.id])}</a>`).join("") || '<div class="pt" style="padding:12px 16px">Ninguém.</div>'}</div>`;
  return `<div class="hero" id="meuvoto" style="margin-top:16px"><div class="kick">E você?</div>
  <h3 style="margin:4px 0 10px">Se você fosse deputado, como votaria?</h3>
  <div class="chips">${["Sim", "Não"].map(o => `<button class="chip" aria-selected="${eu === o}" data-meu="${esc(v.id)}|${o}">Eu votaria ${o}</button>`).join("")}</div>
  ${eu ? `<div class="meures"><div style="font-size:19px;margin:10px 0 6px">Você votou <b>${esc(eu).toUpperCase()}</b></div>
    <div class="kpis" style="margin:8px 0"><div class="kpi"><b style="color:var(--ok)">${iguais.length}</b><span>deputados de ${uf} votaram igual a você</span></div><div class="kpi"><b style="color:var(--nao)">${dif.length}</b><span>votaram diferente</span></div></div>
    <details><summary>Votaram igual a você (${iguais.length})</summary>${mini(iguais)}</details>
    <details><summary>Votaram diferente (${dif.length})</summary>${mini(dif)}</details>
    <p class="pt" style="margin:10px 0 0">Seu voto fica guardado só no seu celular. Vote em outros projetos e, na página de cada deputado, veja em quantos vocês concordam.</p></div>`
  : `<p class="pt" style="margin:6px 0 0">Vote e veja na hora quais deputados de ${NOMES[uf]} pensam igual a você. Seu voto fica só no seu celular.</p>`}</div>`;
}

const gdef = k => typeof GLOS[k] === "string" ? GLOS[k] : GLOS[k]?.def;
let buscaDic = "";
function glossario(uf) {
  menu(NOMES[uf] ? uf : null, "");
  const itens = Object.entries(GLOS).map(([t, g]) => typeof g === "string" ? [t, {def: g}] : [t, g]).sort((a, b) => a[0].localeCompare(b[0], "pt-BR"));
  const cartao = ([t, g]) => `<div class="gcard"><div class="gt"><span class="gi">${g.icone || "📖"}</span><b>${esc(t)}</b></div><p>${esc(g.def)}</p>${g.pratica ? `<div class="gp"><span class="lbl">Na prática</span>${esc(g.pratica)}</div>` : ""}</div>`;
  const filtra = () => { const k = buscaDic.toLowerCase(); return itens.filter(([t, g]) => !k || (t + " " + g.def).toLowerCase().includes(k)); };
  $("app").innerHTML = `<a class="back" href="${NOMES[uf] ? `#${uf}/noticias` : "#inicio"}">← Voltar</a><h1>Dicionário da política</h1>
  <p class="lead" style="font-size:17px">As palavras difíceis da política, explicadas do jeito que a gente fala, com um exemplo do dia a dia.</p>
  <input type="search" id="qd" value="${esc(buscaDic)}" placeholder="Buscar uma palavra (ex.: PEC, veto, emenda)">
  <div id="gl">${filtra().map(cartao).join("")}</div>`;
  $("qd").addEventListener("input", e => { buscaDic = e.target.value; $("gl").innerHTML = filtra().map(cartao).join("") || '<div class="vazio">Não achei essa palavra. Manda uma sugestão que a gente coloca!</div>'; });
  scrollTo(0, 0);
}
async function compartilhar(uf, nome) {
  const D = await json(`dados/uf/${uf}.json`);
  const p = projetos().find(x => x.nome === nome); if (!p) return;
  const v = p.principal, {s, n, tot} = placarUF(v, D.deputados), S = v.placar.Sim ?? 0, N = v.placar["Não"] ?? 0;
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350;
  const g = c.getContext("2d");
  g.fillStyle = "#f6f4ef"; g.fillRect(0, 0, 1080, 1350);
  g.fillStyle = "#ffe14d"; g.fillRect(0, 0, 1080, 150);
  g.fillStyle = "#141414"; g.font = "900 54px Archivo, sans-serif"; g.fillText("Cadê Meu Político?", 70, 98);
  g.font = "600 34px Archivo, sans-serif"; g.fillStyle = "#66625a"; g.fillText(`${p.nome} · ${dataBR(v.data)}`, 70, 230);
  const quebra = (txt, x, y, larg, alt, max) => { const ps = txt.split(" "); let l = "", k = 0; for (const w of ps) { if (g.measureText(l + w).width > larg && l) { g.fillText(l.trim(), x, y + k * alt); l = ""; if (++k >= max) return y + k * alt; } l += w + " "; } g.fillText(l.trim(), x, y + k * alt); return y + (k + 1) * alt; };
  g.fillStyle = "#141414"; g.font = "900 72px Archivo, sans-serif";
  let y = quebra(p.info?.apelido || p.nome, 70, 320, 940, 82, 3);
  g.font = "400 34px Archivo, sans-serif"; g.fillStyle = "#333";
  y = quebra(p.info?.muda || "", 70, y + 20, 940, 46, 5);
  y = Math.max(y + 40, 860);
  g.fillStyle = "#141414"; g.font = "800 40px Archivo, sans-serif"; g.fillText(`Como votaram os deputados de ${NOMES[uf]}`, 70, y);
  const bw = 940, sx = s / (tot || 1) * bw, nx = n / (tot || 1) * bw;
  g.fillStyle = "#e2ded4"; g.fillRect(70, y + 30, bw, 110);
  g.fillStyle = "#1f56d6"; g.fillRect(70, y + 30, sx, 110);
  g.fillStyle = "#e0452b"; g.fillRect(70 + sx, y + 30, nx, 110);
  g.fillStyle = "#fff"; g.font = "900 52px Archivo, sans-serif";
  if (s) g.fillText(`${s} sim`, 95, y + 103);
  if (n && nx > 120) g.fillText(`${n}`, 70 + sx + 20, y + 103);
  g.fillStyle = "#66625a"; g.font = "600 32px Archivo, sans-serif";
  g.fillText(`${n} não · ${tot - s - n} não votaram · Câmara toda: ${S} sim, ${N} não`, 70, y + 200);
  g.fillStyle = "#141414"; g.font = "700 28px Archivo, sans-serif";
  g.fillText("Veja como votou o seu deputado:", 70, 1240);
  g.fillText(location.host + location.pathname.replace(/\/$/, ""), 70, 1290);
  try { await new Promise((ok, erro) => { if (window.qrcode) return ok(); const sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js"; sc.onload = ok; sc.onerror = erro; document.head.appendChild(sc); }); const q = qrcode(0, "M"); q.addData(location.href); q.make(); const nm = q.getModuleCount(), tam = 200, px = tam / nm, qx = 1080 - 70 - tam, qy = 1350 - 60 - tam; g.fillStyle = "#fff"; g.fillRect(qx - 10, qy - 10, tam + 20, tam + 20); g.fillStyle = "#141414"; for (let r = 0; r < nm; r++) for (let k = 0; k < nm; k++) if (q.isDark(r, k)) g.fillRect(qx + k * px, qy + r * px, Math.ceil(px), Math.ceil(px)); } catch (e) {} c.toBlob(async b => {
    const f = new File([b], `cade-meu-politico-${uf}-${p.nome.replace(/\W+/g, "-")}.png`, {type: "image/png"});
    try { if (navigator.canShare && navigator.canShare({files: [f]})) { await navigator.share({files: [f], title: p.info?.apelido || p.nome, text: `${p.info?.apelido || p.nome}: veja como votou o seu deputado: ${location.href}`}); return; } } catch (e) { if (e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = f.name; document.body.appendChild(a); a.click(); a.remove();
  }, "image/png");
}

async function abaPoliticos(uf, D) {
  const k = busca.toLowerCase(), r = D.deputados.filter(d => (d.nome + d.partido).toLowerCase().includes(k));
  return `<p class="pt" style="margin-top:8px">Os eleitos em 2026 tomam posse em 1º de fevereiro de 2027. Até lá, aparecem aqui os deputados federais e senadores do mandato atual.</p>
  <div class="sec">Senadores <span>${D.senadores.length}</span></div>
  <div class="list">${D.senadores.map(s => `<a class="dep" href="#${uf}/s/${s.id}">${foto(s)}<span><span class="nm">${esc(s.nome)}</span><br><span class="pt">${esc(s.partido)} · Senado</span></span><span class="v tag">Ver</span></a>`).join("")}</div>
  <div class="sec">Deputados federais <span>${D.deputados.length}</span></div>
  <input type="search" id="q" value="${esc(busca)}" placeholder="Buscar nome ou partido" aria-label="Buscar">
  <div class="list">${r.map(d => `<a class="dep" href="#${uf}/d/${d.id}">${foto(d)}<span><span class="nm">${esc(d.nome)}</span><br><span class="pt">${esc(d.partido)} · Câmara</span></span><span class="v tag">Ver</span></a>`).join("") || '<div class="vazio">Ninguém encontrado.</div>'}</div>
  <div class="sec">Deputados estaduais</div><div class="vazio">Os deputados estaduais de ${esc(NOMES[uf])} ainda não estão no app.</div>`;
}

const ateQuando = D => { const ms = new Set(); for (const x of D.deputados) Object.keys(x.gastos?.porMes || {}).forEach(m => ms.add(+m)); const u = Math.max(0, ...ms); return u ? `${MESES_L[u]} de ${D.ano}` : `${D.ano}`; };
const mesAberto = D => { const h = new Date(), ms = new Set(); for (const x of D.deputados) Object.keys(x.gastos?.porMes || {}).forEach(m => ms.add(+m)); return D.ano === h.getFullYear() && ms.has(h.getMonth() + 1) ? `${MESES_L[h.getMonth() + 1][0].toUpperCase() + MESES_L[h.getMonth() + 1].slice(1)} ainda não terminou, então o valor desse mês ainda pode subir. ` : ""; };
const MESES_L = ["", "janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
const periodoGastos = (D, d) => { const ms = new Set(); for (const x of d ? [d] : D.deputados) Object.keys(x.gastos?.porMes || {}).forEach(m => ms.add(+m)); const l = [...ms].filter(Boolean).sort((a, b) => a - b); return l.length ? (l[0] === l[l.length - 1] ? `${MESES_L[l[0]]} de ${D.ano}` : `${MESES_L[l[0]]} a ${MESES_L[l[l.length - 1]]} de ${D.ano}`) : `${D.ano}`; };
async function abaGastos(uf, D) {
  const r = [...D.deputados].sort((a, b) => b.gastos.total - a.gastos.total), max = r[0]?.gastos.total || 1;
  return `<p class="lead" style="margin-top:12px">Cada deputado federal recebe uma verba mensal para custos do trabalho: combustível, passagens, escritório, divulgação. Veja quanto cada um de ${NOMES[uf]} gastou, do maior para o menor.</p>
  <div class="sec">Total gasto de ${periodoGastos(D)}</div>
  <p class="pt" style="margin:-4px 2px 10px">Os registros vão até ${esc(ateQuando(D))}. ${mesAberto(D)}Todos aqui são do mesmo período, por isso dá pra comparar.</p>
  <div class="card">${r.map((d, i) => `<a class="rk" href="#${uf}/g/${d.id}"><b>${i + 1}º</b><span><span class="nm" style="font-size:15px">${esc(d.nome)}</span> <span class="pt">${esc(d.partido)}</span><div class="t"><i style="width:${d.gastos.total / max * 100}%"></i></div></span><span>${d.gastos?.porMes && Object.keys(d.gastos.porMes).length ? brl(d.gastos.total) : "sem registro"}</span></a>`).join("")}</div>
  <p class="note">Verba de custos do mandato (Cota Parlamentar): combustível, passagens, aluguel de escritório, divulgação e outros gastos do trabalho. Não é o salário. Fonte: Dados Abertos da Câmara.</p>`;
}

let eleAno = "2026", cidAba = null, buscaCand = "";
const fmtN = n => (n || 0).toLocaleString("pt-BR");
const titulo = s => String(s || "").toLowerCase().replace(/(^|\s|-|\()(\S)/g, (m, a, c) => a + c.toUpperCase()).replace(/\b(De|Da|Do|Dos|Das|E)\b/g, m => m.toLowerCase());
const ehBN = n => /^VOTO (BRANCO|NULO)|^BRANCO|^NULO/i.test(n || "");
const sitTag = s => /^ELEITO POR M/i.test(s) ? '<span class="v el">Eleito por média</span>' : /^ELEITO/i.test(s) ? '<span class="v el">Eleito</span>' : /SUPLENTE/i.test(s) ? '<span class="v tag">Suplente</span>' : /2º TURNO/i.test(s) ? '<span class="v tag">Foi ao 2º turno</span>' : '<span class="v tag">Não eleito</span>';
// Lista de candidatos com barra e porcentagem (branco e nulo ficam fora da conta)
function resultado(lista, max = 99, opts = {}) {
  if (!lista?.length) return '<div class="vazio">Sem dados.</div>';
  const nm = c => c.nome ?? c[0], vt = c => c.votos ?? c[1];
  const tot = opts.tot || lista.filter(c => !ehBN(nm(c))).reduce((t, c) => t + vt(c), 0) || 1;
  let rank = opts.ini || 0;
  return `<div class="card">${lista.slice(0, max).map((c, i) => {
    const nome = nm(c), v = vt(c), bn = ehBN(nome), pos = bn || opts.semRank ? "" : ++rank, el = /^ELEITO/.test(c.sit || "");
    const part = opts.mapa && !c.partido ? opts.mapa(nome) : c.partido;
    const ini = esc(titulo(nome).split(" ").filter(w => w.length > 2).slice(0, 2).map(w => w[0]).join("") || "?");
    const av = bn ? "" : c.foto ? `<img class="fc" src="eleicoes/fotos/${esc(c.foto)}" alt="" loading="lazy">` : opts.semFoto ? "" : `<span class="fc">${ini}</span>`;
    return `<div class="rk"><b>${pos}</b><span class="cand">${av}<span class="ci"><span class="nm" style="font-size:15px">${esc(titulo(nome))}</span> <span class="pt">${esc(part || "")}${c.numero ? " · " + esc(c.numero) : ""}</span>
    ${c.colig ? `<div class="pt" style="font-size:12.5px">Coligação: ${esc(c.colig)}</div>` : ""}
    ${!bn ? `<div class="t"><i style="width:${v / tot * 100}%;${el ? "background:var(--ok)" : ""}"></i></div>` : ""}
    ${c.sit && opts.sit !== false ? `<div style="margin-top:6px">${sitTag(c.sit)}</div>` : ""}</span></span>
    <span>${bn ? "" : (v / tot * 100).toFixed(1).replace(".", ",") + "%"}<br><span class="pt" style="font-weight:400">${fmtN(v)} votos</span></span></div>`;
  }).join("")}</div>`;
}
function blocoTurnos(t, nome) {
  if (!t || !Object.keys(t).length) return "";
  return Object.keys(t).sort().reverse().map(n => `<div class="sec">${esc(nome)} · ${n}º turno</div>${resultado(t[n])}`).join("");
}
// Partidos/federações com votos e cadeiras
function blocoPartidos(P, todos, comCadeiras = true) {
  const lista = Array.isArray(P) ? P : P?.lista;
  if (!lista?.length) return '<div class="vazio">Sem dados por partido.</div>';
  return lista.filter(p => p.total > 0 || p.cadeiras).map(p => {
    const cands = (todos || []).filter(c => p.partidos.includes(c.partido));
    return `<details><summary><span class="party" style="flex:1"><span><b>${esc(p.federacao ? p.sigla : p.sigla)}</b>${p.federacao ? ` <span class="pt">· federação (${esc(p.partidos.join(", "))})</span>` : ""}<br><span class="pt">${fmtN(p.total)} votos</span></span>${comCadeiras ? `<span class="seats ${p.cadeiras ? "" : "z"}">${p.cadeiras} ${p.cadeiras === 1 ? "cadeira" : "cadeiras"}</span>` : ""}</span></summary>
    ${p.federacao && p.nome !== p.sigla ? `<p class="pt" style="margin:0 0 8px">${esc(p.nome)}</p>` : ""}
    <p class="pt" style="margin:0 0 8px">${fmtN(p.nominais)} votos nos candidatos + ${fmtN(p.legenda)} votos só no número do partido (legenda)</p>
    ${cands.length ? `${cands.some(c => /^ELEITO/.test(c.sit || "")) ? `<div class="sec" style="margin-top:6px">Eleitos <span>${cands.filter(c => /^ELEITO/.test(c.sit || "")).length}</span></div>${resultado(cands.filter(c => /^ELEITO/.test(c.sit || "")), 999, {})}` : ""}${cands.some(c => !/^ELEITO/.test(c.sit || "")) ? `<div class="sec">Suplentes e não eleitos <span>${cands.filter(c => !/^ELEITO/.test(c.sit || "")).length}</span></div>${resultado(cands.filter(c => !/^ELEITO/.test(c.sit || "")), 9999, {ini: cands.filter(c => /^ELEITO/.test(c.sit || "")).length})}` : ""}` : ""}</details>`;
  }).join("");
}
function kpisProp(P, vagaTxt) {
  if (!P || Array.isArray(P) || !P.vagas) return "";
  return `<div class="kpis"><div class="kpi"><b>${P.vagas}</b><span>${vagaTxt}</span></div><div class="kpi"><b>${fmtN(P.quociente)}</b><span>votos para garantir 1 cadeira (quociente)</span></div><div class="kpi"><b>${fmtN(P.validos)}</b><span>votos válidos</span></div></div>
  <p class="pt">Na eleição de vereador e deputado, primeiro conta o total do partido ou federação. Cada vez que ele bate o quociente, ganha uma cadeira, que vai para os seus candidatos mais votados.</p>`;
}
const CARGO_NOME = {prefeito: "Prefeito", vereador: "Vereador", presidente: "Presidente", governador: "Governador", senador: "Senador", depFederal: "Deputado federal", depEstadual: "Deputado estadual"};
const PROP = ["vereador", "depFederal", "depEstadual"];
let propAba = "cand";
const lerCid = (uf, ano) => { try { return localStorage.getItem(`cid${ano}${uf}`) || ""; } catch (e) { return ""; } };
const salvarCid = (uf, ano, cd) => { try { localStorage.setItem(`cid${ano}${uf}`, cd || ""); } catch (e) {} };
const icOp = ic => EMO[ic] ? svg(EMO[ic]) : ic;
const opcao = (href, ic, tit, sub, off) => (ic = icOp(ic), off) ? `<div class="opcao off"><span class="ic">${ic}</span><b>${tit}</b><span>${sub}</span></div>` : `<a class="opcao" href="${href}"><span class="ic">${ic}</span><b>${tit}</b><span>${sub}</span></a>`;

async function abaEleicoes(uf) {
  return `<p class="pt" style="margin-top:8px">Os eleitos em 2026 tomam posse em 1º de fevereiro de 2027.</p><p class="lead">Qual eleição você quer ver?</p><div class="opc">
  ${opcao(`#${uf}/el/2026`, "🗳️", "2026", "Presidente, governador, senador e deputados")}
  ${opcao(`#${uf}/el/2024`, "🏙️", "2024", "Prefeito e vereadores da sua cidade")}</div>`;
}

function blocoLocal(C, chave, mapaNum) {
  const zonas = [...new Set((C.locais || []).filter(l => l.votos[chave]).map(l => l.zona))].sort((a, b) => a - b);
  if (!zonas.length) return "";
  return `<div class="sec">Por zona e colégio eleitoral</div>
  <select id="zsel" class="busca"><option value="">Escolha a zona eleitoral…</option>${zonas.map(z => `<option value="${esc(z)}">Zona ${esc(z)}</option>`).join("")}</select>
  <select id="lsel" class="busca" hidden></select><div id="resLocal"></div>`;
}
function ligarLocal(C, chave, mapaNum) {
  const z = $("zsel"), ls = $("lsel"); if (!z) return;
  const locs = (C.locais || []).filter(l => l.votos[chave]);
  z.addEventListener("change", () => {
    const daZona = locs.filter(l => l.zona === z.value);
    ls.hidden = !z.value; $("resLocal").innerHTML = "";
    ls.innerHTML = `<option value="">Escolha o colégio (local de votação)…</option>` + daZona.map(l => `<option value="${locs.indexOf(l)}">${esc(titulo(l.nome))}</option>`).join("");
  });
  ls.addEventListener("change", () => {
    const l = locs[ls.value]; if (!l) { $("resLocal").innerHTML = ""; return; }
    const pp = l.partidos?.[chave];
    $("resLocal").innerHTML = `<p class="pt">${esc(titulo(l.end))} · ${l.secoes} seções (urnas)</p>${resultado(l.votos[chave], 25, {semFoto: true})}
    ${pp ? `<div class="sec">Votos por partido neste colégio</div><div class="card">${pp.map(([n, v]) => `<div class="row"><span><b>${esc(mapaNum[n] || "Partido " + n)}</b> <span class="pt">· nº ${esc(n)}</span></span><b>${fmtN(v)}</b></div>`).join("")}</div>` : ""}`;
  });
}

async function eleicao(uf, partes) {
  menu(uf, "eleicoes");
  const [ano, turno, cargo] = partes;
  if (!["2024", "2026"].includes(ano)) return render(uf, "eleicoes");
  const idx = await json(`eleicoes/${ano}/${uf}/index.json`, true);
  const base = `#${uf}/el/${ano}`;
  const voltar = cargo ? [`${base}/${turno}`, `${turno}º turno`] : turno ? [base, `Eleição ${ano}`] : [`#${uf}/eleicoes`, "Eleições"];
  const cab = (tit) => `<a class="back" href="${voltar[0]}">← ${voltar[1]}</a><div class="kick" style="margin-top:10px">Eleição ${ano}${turno ? ` · ${turno}º turno` : ""}</div><h1>${tit}</h1>`;
  if (!idx) { $("app").innerHTML = cab(`Eleição ${ano}`) + `<div class="vazio">Os resultados desta eleição em ${NOMES[uf]} ainda não foram publicados no app.</div><a class="cta" href="#${uf}/noticias" style="margin-top:12px">Ver as notícias de ${NOMES[uf]}</a>`; return; }
  let cd = lerCid(uf, ano); if (cd && !idx.some(m => m.cd === cd)) cd = "";
  const C = cd ? await json(`eleicoes/${ano}/${uf}/m/${cd}.json`, true) : null;
  const E = ano === "2026" ? await json(`eleicoes/2026/${uf}/estado.json`, true) : null;
  const BR = ano === "2026" && cargo === "presidente" ? await json(`eleicoes/2026/brasil.json`, true) : null;
  const onde = C ? titulo(C.nome) : NOMES[uf];
  const nomeCd = cd ? titulo(idx.find(m => m.cd === cd)?.nome || "") : "";
  const selCid = `${cd ? `<div class="chips"><span class="chip" aria-selected="true">📍 ${esc(nomeCd)}</span>${ano === "2026" ? `<button class="chip" data-cid="">Ver todo o estado</button>` : ""}</div>` : ""}<input type="search" id="cq" class="busca" autocomplete="off" placeholder="${cd ? "🔎 Trocar de cidade: digite o nome" : ano === "2024" ? "🔎 Digite o nome da sua cidade" : `🔎 Todo o estado (${NOMES[uf]}) · ou digite uma cidade`}"><div id="cres" class="cres"></div>`;
  let html = "";
  if (!turno) {
    const tem2 = ano === "2024" ? !!C?.prefeito?.[2] : true;
    html = cab(`Eleição ${ano}`) + `<div class="sec">${ano === "2024" ? "Sua cidade" : "Ver resultado de"}</div>${selCid}` +
      (ano === "2024" && !C ? `<div class="vazio">Escolha sua cidade para ver o resultado.</div>` :
      `<div class="opc">${opcao(`${base}/1`, "1º", "1º turno", ano === "2024" ? "Prefeito e vereador" : "Presidente, governador, senador e deputados")}
      ${opcao(`${base}/2`, "2º", "2º turno", tem2 ? (ano === "2024" ? "Prefeito" : "Presidente e governador") : `Não teve 2º turno em ${onde}`, !tem2)}</div>`);
  } else if (!cargo) {
    let cargos = turno === "2" ? (ano === "2024" ? ["prefeito"] : ["presidente", ...((C || E)?.governador?.[2] ? ["governador"] : [])]) : (ano === "2024" ? ["prefeito", "vereador"] : ["presidente", "governador", "senador", "depFederal", "depEstadual"]);
    const icones = {prefeito: "🏛️", vereador: "👥", presidente: "🇧🇷", governador: "🏢", senador: "⚖️", depFederal: "🏛️", depEstadual: "📋"};
    html = cab(`${turno}º turno`) + (ano === "2026" ? `<div class="sec">Ver resultado de</div>${selCid}` : `<p class="lead">${esc(onde)}</p>`) +
      `<div class="opc">${cargos.map(k => opcao(`${base}/${turno}/${k}`, icones[k], CARGO_NOME[k], esc(onde))).join("")}</div>`;
  } else if (!PROP.includes(cargo)) {
    const fonte = C ? C[cargo] : E?.[cargo];
    html = cab(`${CARGO_NOME[cargo]}`) + (ano === "2026" ? selCid : "") +
      (cargo === "presidente" && BR && !C ? `<div class="sec">Brasil</div>${resultado(BR.presidente?.[turno])}` : "") +
      `<div class="sec">${esc(onde)}</div>${resultado(fonte?.[turno])}` +
      (C ? blocoLocal(C, `${cargo}|${turno}`) : `<p class="note">Escolha uma cidade acima para ver o resultado por zona e por colégio eleitoral.</p>`);
  } else {
    const D = C ? (cargo === "vereador" ? C.vereadores : (Array.isArray(C[cargo]) ? { todos: C[cargo] } : C[cargo])) : E?.[cargo];
    const todos = D?.todos || D?.maisVotados || [];
    const eleitos = C ? todos.filter(c => /^ELEITO/.test(c.sit || "")) : (D?.eleitos || []);
    const demais = todos.filter(c => !/^ELEITO/.test(c.sit || ""));
    const comCad = !(ano === "2026" && C);
    const totV = window.__tot = (!Array.isArray(D?.partidos) && D?.partidos?.validos) || todos.reduce((t, c) => t + c.votos, 0) || 1;
    html = cab(`${CARGO_NOME[cargo]}`) + (ano === "2026" ? selCid : "") +
      `<div class="seg"><button aria-selected="${propAba === "cand"}" data-pab="cand">Candidatos</button><button aria-selected="${propAba === "part"}" data-pab="part">Por partido</button></div>` +
      (propAba === "part"
        ? (comCad ? kpisProp(D?.partidos, `vagas de ${CARGO_NOME[cargo].toLowerCase()}`) : `<p class="pt">Votos que cada partido teve em ${esc(onde)}. As cadeiras são decididas com os votos do estado todo.</p>`) + blocoPartidos(D?.partidos, todos, comCad)
        : `<div class="sec">Eleitos${ano === "2026" && C ? " (no estado) que tiveram voto aqui" : ""} <span>${eleitos.length}</span></div>${resultado(eleitos, 999, {tot: totV})}
          ${demais.length ? `<div class="sec">Procurar outro candidato</div><p class="pt" style="margin-top:0">Quem não foi eleito aparece em <b>Por partido</b>, com todos os suplentes. Ou digite o nome aqui:</p><input type="search" id="qc" value="${esc(buscaCand)}" placeholder="Nome, partido ou número do candidato"><div id="lista"></div>` : ""}`) +
      (C ? blocoLocal(C, `${cargo}|1`) : `<p class="note">Escolha uma cidade acima para ver por zona e por colégio eleitoral.</p>`);
    window.__demais = demais;
  }
  $("app").innerHTML = html + `<p class="note">Fonte: Portal de Dados Abertos do TSE. Porcentagens sobre os votos válidos (sem brancos e nulos).</p>`;
  const sem = x => x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const cq = $("cq"); if (cq) cq.addEventListener("input", () => { const k = sem(cq.value.trim()); $("cres").innerHTML = !k ? "" : (idx.filter(m => sem(m.nome).includes(k)).slice(0, 8).map(m => `<button data-cid="${esc(m.cd)}">📍 ${esc(titulo(m.nome))}</button>`).join("") || '<div class="pt">Nenhuma cidade com esse nome.</div>'); });
  const q = $("qc"); if (q) { const busca = () => { buscaCand = q.value; const k = sem(buscaCand.trim()); if (k.length < 2) { $("lista").innerHTML = ""; return; } const r = window.__demais.filter(c => sem(c.nome + " " + c.partido + " " + c.numero).includes(k)); $("lista").innerHTML = r.length ? resultado(r.slice(0, 30), 30, {tot: window.__tot, semRank: true}) : '<div class="vazio">Ninguém encontrado.</div>'; }; q.addEventListener("input", busca); if (buscaCand) busca(); }
  if (C && cargo) { const mapaNum = {}; for (const c of [...(C.vereadores?.todos || []), ...(C.depFederal?.todos || []), ...(C.depEstadual?.todos || [])]) if (c.numero) mapaNum[String(c.numero).slice(0, 2)] = c.partido; ligarLocal(C, `${cargo}|${PROP.includes(cargo) ? 1 : turno}`, mapaNum); }
  scrollTo(0, 0);
}

function listaBusca(todos) {
  const k = buscaCand.toLowerCase();
  const r = todos.filter(c => !k || (c.nome + " " + c.partido + " " + c.numero).toLowerCase().includes(k));
  return r.length ? resultado(r, 999) : '<div class="vazio">Ninguém encontrado.</div>';
}

async function render(uf, aba) {
  if (!NOMES[lembrado()]) lembrar(uf);
  if (aba === "noticias" || !TITULOS[aba]) return paginaNoticias(uf, "todas");
  const D = await json(`dados/uf/${uf}.json`);
  const corpo = { votacoes: abaVotacoes, politicos: abaPoliticos, gastos: abaGastos, eleicoes: abaEleicoes }[aba];
  menu(uf, aba);
  $("app").innerHTML = topo(uf, aba) + await corpo(uf, D);
  const q = $("q");
  if (q) q.addEventListener("input", e => { busca = e.target.value; const p = e.target.selectionStart; render(uf, aba).then(() => { const n = $("q"); n.focus(); n.setSelectionRange(p, p); }); });
}

let buscaGasto = "";
async function paginaGastos(uf, id) {
  const D = await json(`dados/uf/${uf}.json`);
  const d = D.deputados.find(x => String(x.id) === id);
  if (!d) return render(uf, "gastos");
  const g = d.gastos, G = await json(`dados/gastos/${id}.json`, true);
  const itens = G?.itens || g.maiores.map(m => ({ ...m, data: "" }));
  const maxT = Math.max(1, ...Object.values(g.porTipo)), meses = Object.entries(g.porMes).sort((a, b) => a[0] - b[0]), maxM = Math.max(1, ...meses.map(m => m[1]));
  const media = D.deputados.reduce((t, x) => t + x.gastos.total, 0) / (D.deputados.length || 1);
  const linha = m => `<div class="row"><span><b style="white-space:normal">${esc(titulo(m.forn || "Sem nome"))}</b><br><span class="pt">${esc(m.tipo.toLowerCase())}${m.data ? " · " + dataBR(m.data) : ""}${m.doc ? ` · <a href="${esc(m.doc)}" target="_blank" rel="noopener">ver nota</a>` : ""}</span></span><b>${brl(m.v)}</b></div>`;
  const filtra = () => { const k = buscaGasto.toLowerCase(); return itens.filter(m => !k || (m.forn + " " + m.tipo).toLowerCase().includes(k)); };
  $("app").innerHTML = `<a class="back" href="#${uf}/gastos">← Gastos</a>
  <div class="ph">${foto(d)}<div><div class="nm" style="font-size:22px">${esc(d.nome)}</div><div class="pt">Deputado(a) federal · ${esc(d.partido)} · ${uf}</div></div></div>
  <div class="hero"><div class="kick">Gastou de ${periodoGastos(D, d)}</div><div class="big" style="margin-top:6px">${brl(g.total)}</div>
  <p class="pt" style="margin:8px 0 0">da verba para custos do mandato. A média dos deputados de ${NOMES[uf]} é ${brl(media)}. <a href="#${uf}/glossario">O que é essa verba?</a></p></div>
  <h2>Com o que gastou</h2>
  <div class="card">${Object.entries(g.porTipo).map(([t, v]) => `<div class="rk"><span></span><span><span style="font-size:14px">${esc(t.charAt(0) + t.slice(1).toLowerCase())}</span><div class="t"><i style="width:${v / maxT * 100}%"></i></div></span><span>${brl(v)}</span></div>`).join("") || '<div class="pt" style="padding:14px 0">Nenhum gasto ainda.</div>'}</div>
  ${meses.length ? `<h2>Mês a mês</h2><div class="card">${meses.map(([m, v]) => `<div class="rk"><b>${MESES[m] || m}</b><span><div class="t" style="margin:0"><i style="width:${v / maxM * 100}%"></i></div></span><span>${brl(v)}</span></div>`).join("")}</div>` : ""}
  <h2>Cada gasto <span class="pt" style="font-family:Inter">(${itens.length})</span></h2>
  <input type="search" id="qg" value="${esc(buscaGasto)}" placeholder="Buscar empresa ou tipo de gasto">
  <div class="card" id="lg">${filtra().map(linha).join("") || '<div class="pt" style="padding:14px 0">Nada encontrado.</div>'}</div>
  ${G ? "" : '<p class="note">Por enquanto aparecem só os maiores gastos. A lista completa entra na próxima atualização diária.</p>'}
  <p class="note">Fonte: Dados Abertos da Câmara dos Deputados. A nota fiscal abre no site da Câmara.</p>
  <a class="cta" href="#${uf}/d/${d.id}" style="margin-top:16px;background:var(--card);color:var(--ink);border:1px solid var(--line);box-shadow:var(--sh)">Ver como ${esc(d.nome.split(" ")[0])} votou →</a>`;
  $("qg").addEventListener("input", e => { buscaGasto = e.target.value; $("lg").innerHTML = filtra().map(linha).join("") || '<div class="pt" style="padding:14px 0">Nada encontrado.</div>'; });
  scrollTo(0, 0);
}

async function deputado(uf, id) {
  const D = await json(`dados/uf/${uf}.json`);
  const d = D.deputados.find(x => String(x.id) === id);
  if (!d) return render(uf, "politicos");
  const g = d.gastos, maxT = Math.max(1, ...Object.values(g.porTipo));
  const ps = projetos(), pj = d.projetos || {total: 0, porTipo: {}, ultimos: []};
  const votou = VOT.filter(v => d.votos[v.id]).length;
  const comGov = VOT.filter(v => ["Sim", "Não"].includes(v.governo) && ["Sim", "Não"].includes(d.votos[v.id]));
  const igualGov = comGov.filter(v => v.governo === d.votos[v.id]).length;
  const eu = meus(), emComum = ps.filter(p => eu[p.principal.id] && ["Sim", "Não"].includes(d.votos[p.principal.id]));
  const concorda = emComum.filter(p => eu[p.principal.id] === d.votos[p.principal.id]).length;
  const pct = (a, b) => b ? Math.round(a / b * 100) + "%" : "—";
  const comOri = VOT.filter(v => ["Sim", "Não"].includes(v.governo));
  const votouG = comOri.filter(v => ["Sim", "Não"].includes(d.votos[v.id]));
  const comG = votouG.filter(v => v.governo === d.votos[v.id]).length, contraG = votouG.length - comG, faltG = comOri.length - votouG.length;
  const pG = votouG.length ? Math.round(comG / votouG.length * 100) : null;
  const termo = `<div class="hero"><div class="kick">Termômetro: com ou contra o governo</div>${pG == null ? `<p style="margin:8px 0 0">Ainda não há votações com orientação do governo.</p>` : `
    <div class="big" style="margin-top:6px">${pG}% <span style="font-size:18px">das vezes votou com o governo</span></div>
    <div class="kpis" style="margin:12px 0"><div class="kpi"><b>${comG}</b><span>votou com o governo</span></div><div class="kpi"><b>${contraG}</b><span>votou contra o governo</span></div><div class="kpi"><b>${faltG}</b><span>faltou ou não votou</span></div></div>
    <div class="termo neutro"><i style="left:${100 - pG}%"></i></div><div class="legend"><span>Com o governo</span><span>Contra o governo</span></div>
    <p class="pt" style="margin:10px 0 0">Em cada votação, o líder do governo diz se é pra votar Sim ou Não. Aqui você vê se ${esc(d.nome.split(" ")[0])} costuma seguir ou não. Não diz se isso é bom ou ruim: é pra você saber de que lado ele costuma ficar. Conta ${comOri.length} votações de ${new Date().getFullYear()}.</p>`}</div>`;
  const card = (num, txt) => `<div class="stat"><div class="big" style="font-size:32px">${num}</div><div class="pt">${txt}</div></div>`;
  $("app").innerHTML = `<a class="back" href="#${uf}/politicos">← Seus políticos</a>
  <div class="ph">${foto(d)}<div><div class="nm" style="font-size:24px">${esc(d.nome)}</div><div class="pt">Deputado(a) federal · ${esc(d.partido)} · ${uf}</div></div></div>
  <div class="acoes" style="margin-bottom:12px">${botaoSeguir("d" + d.id, uf, d.nome)}${botaoLink(d.nome)}</div>
  ${termo}
  <div class="stats" style="margin-top:12px">
    ${card(pct(votou, VOT.length), `votou em ${votou} das ${VOT.length} últimas votações nominais`)}
    ${card(pj.total, `projetos de lei e PECs assinados no mandato (como autor ou coautor)`)}
  </div>
  <div class="hero" style="margin-top:14px"><div class="kick">Você e ${esc(d.nome.split(" ")[0])}</div>
  ${emComum.length ? `<p style="margin:6px 0 0;font-size:18px">Vocês concordaram em <b>${concorda} de ${emComum.length}</b> projetos.</p>` : `<p style="margin:6px 0 0">Diga como você votaria nos projetos da aba Votações e veja aqui se você concorda com este deputado.</p>`}</div>
  <details class="aba"><summary><span>Como votou nos projetos <span class="pt">(${ps.filter(p => d.votos[p.principal.id]).length})</span></span></summary>
  <p class="pt" style="margin:0 0 6px">Toque num projeto para ver o que muda, se já está valendo e quem votou Sim e Não.</p>
  <div class="card" style="box-shadow:none">${ps.map(p => { const vd = d.votos[p.principal.id], gv = p.principal.governo, ladoG = ["Sim", "Não"].includes(gv) && ["Sim", "Não"].includes(vd) ? (gv === vd ? "com o governo" : "contra o governo") : "";
    return `<a class="row" href="#${uf}/p/${slug(p.nome)}/${d.id}" style="text-decoration:none"><span>${p.info?.area ? `<span class="pt">${esc(p.info.area)}</span><br>` : ""}<b style="white-space:normal">${esc(p.info?.apelido || p.nome)}</b><br><span class="pt">${dataBR(p.principal.data)} · ${esc(p.nome)}${ladoG ? ` · votou ${ladoG}` : ""}${eu[p.principal.id] ? ` · você: ${esc(eu[p.principal.id])}` : ""}</span></span>${votoTag(vd)}</a>`; }).join("") || '<div class="pt" style="padding:14px 0">Sem votações recentes.</div>'}</div></details>
  <details class="aba"><summary><span>Emendas para as cidades</span></summary><div id="emendas" data-tipo="d" data-id="${d.id}" data-nome="${esc(d.nome)}"><p class="pt">Carregando…</p></div></details>
  <details class="aba"><summary><span>Projetos que assinou <span class="pt">(${pj.total})</span></span></summary>
  <p class="pt">${Object.entries(pj.porTipo).map(([t, q]) => `${q} ${esc(t)}`).join(" · ") || "Nenhum"}. Conta também os projetos que ele só assinou junto com outros deputados (PEC precisa de muitas assinaturas).</p>
  <div class="card" style="box-shadow:none">${pj.ultimos.map(x => `<a class="row" style="display:block" href="https://www.camara.leg.br/propostas-legislativas/${esc(x.id)}" target="_blank" rel="noopener"><b>${esc(x.nome)}</b> <span class="pt">· ${dataBR(x.data)}</span><br><span class="pt">${esc(limpa(x.ementa).slice(0, 180))}</span></a>`).join("") || '<div class="pt" style="padding:14px 0">Nenhum projeto.</div>'}</div></details>
  <a class="cta" href="#${uf}/g/${d.id}" style="margin-top:22px">Ver os gastos de ${esc(d.nome.split(" ")[0])} (${brl(g.total)} de ${periodoGastos(D, d)})</a>`;
  ligarEmendas(uf);
  scrollTo(0, 0);
}

async function ligarEmendas(uf) {
  const box = $("emendas"); if (!box) return;
  const det = box.closest("details");
  const carregar = async () => {
    if (box.dataset.ok) return; box.dataset.ok = 1;
    const nome = esc(box.dataset.nome.split(" ")[0]);
    const E = await json(`dados/emendas/${box.dataset.tipo}${box.dataset.id}.json`, true);
    if (!E || !E.cidades?.length) { box.innerHTML = `<p class="pt" style="margin:0 0 10px">Não encontramos emendas de ${nome} no Portal da Transparência neste mandato.</p>`; return; }
    const mi = v => v >= 1e6 ? "R$ " + (v / 1e6).toLocaleString("pt-BR", {maximumFractionDigits: 1}) + " mi" : v >= 1e3 ? "R$ " + Math.round(v / 1e3) + " mil" : brl(v);
    const sem = x => String(x).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    // o que o Portal chama de "Múltiplo", "Nacional" etc., explicado na língua do povo
    const EXPLICA = {
      varias: "O dinheiro foi dividido entre mais de uma cidade, mas a emenda não diz quais.",
      nao: "O dinheiro foi enviado, mas o governo não informou para qual cidade.",
      estado: "O dinheiro foi para o estado inteiro (por exemplo, para o governo do estado), sem uma cidade certa.",
      regiao: "O dinheiro foi para uma região inteira do país, sem uma cidade certa.",
      brasil: "O dinheiro foi para uma ação que vale para o país todo, sem uma cidade certa.",
      exterior: "O dinheiro foi usado fora do Brasil."
    };
    // "Município" com o nome de verdade (o Portal escreve tudo em maiúsculo)
    const cidades = E.cidades.filter(c => !c.g && !/^(m[uú]ltiplo|nacional|sem local|sem cidade)/i.test(c.m));
    const outros = E.cidades.filter(c => !cidades.includes(c));
    const nomeCid = c => `${esc(titulo(c.m))}${c.uf && c.uf !== uf ? " - " + esc(c.uf) : ""}`;
    const lin = c => `<div class="row"><span><b style="white-space:normal">${nomeCid(c)}</b><br><span class="pt">${esc((c.quem || []).map(titulo).join(" · ") || (c.areas || []).join(", "))}</span></span><span style="text-align:right">${brl(c.p)}<br><span class="pt" style="font-weight:400">já recebeu</span></span></div>`;
    const linOutro = c => {
      const tipo = c.g || (/m[uú]ltiplo/i.test(c.m) ? "varias" : /nacional/i.test(c.m) ? "brasil" : "nao");
      const rot = c.g ? c.m : { varias: "Várias cidades", brasil: "Para o Brasil todo", nao: "Cidade não informada" }[tipo];
      const sub = (c.sub || []).length ? `<details style="margin-top:6px"><summary class="pt" style="cursor:pointer">Ver para quais cidades já dá para saber (${c.sub.length})</summary>${c.sub.map(x => `<div class="row" style="padding:6px 0"><span>${nomeCid(x)}</span><span>${brl(x.v)}</span></div>`).join("")}<p class="pt" style="margin:4px 0 0">Esses valores são o que cada cidade já recebeu de fato.</p></details>` : "";
      return `<div class="row" style="display:block"><div style="display:flex;justify-content:space-between;gap:10px"><span><b>${esc(rot)}</b><br><span class="pt">${esc(EXPLICA[tipo] || EXPLICA.nao)}</span></span><span style="text-align:right">${brl(c.p)}<br><span class="pt" style="font-weight:400">já saiu</span></span></div>${sub}</div>`;
    };
    const busca = cidades.length > 10;
    const LIM = 15;
    box.innerHTML = `<div class="kpis" style="margin:0 0 10px"><div class="kpi"><b>${mi(E.empenhado)}</b><span>dinheiro reservado</span></div><div class="kpi"><b>${mi(E.pago)}</b><span>dinheiro que já saiu</span></div><div class="kpi"><b>${cidades.length}</b><span>${cidades.length === 1 ? "cidade" : "cidades"} com nome</span></div></div>
    <p class="pt" style="margin:0 0 8px">Emenda é um dinheiro do governo federal que ${nome} escolhe para onde vai. "Reservado" é o valor prometido; "já saiu" é o que foi pago de verdade. ${E.areas?.length ? `Mais usado em: ${esc(E.areas.join(", "))}. ` : ""}Período: ${esc(E.periodo || "")}.</p>
    ${cidades.length ? `<div class="sec" style="margin-top:6px">Quanto cada cidade recebeu</div>${busca ? `<input type="search" id="qe" placeholder="Digite o nome da sua cidade">` : ""}
    <div id="le" class="card" style="box-shadow:none">${cidades.slice(0, busca ? LIM : cidades.length).map(lin).join("")}</div>
    ${busca && cidades.length > LIM ? `<p class="pt" id="lemais">Mostrando as ${LIM} cidades que mais receberam. Digite acima o nome da sua cidade.</p>` : ""}` : ""}
    ${outros.length ? `<h4 style="margin:14px 0 6px">Dinheiro sem uma cidade certa</h4><div class="card" style="box-shadow:none">${outros.map(linOutro).join("")}</div>` : ""}
    <p class="pt" style="margin:10px 0 0">"Já recebeu" e "já saiu" mostram dinheiro pago. Isso não prova que a obra ou o serviço foi entregue. A fonte não traz o valor que foi só indicado pelo parlamentar.</p>
    <p class="fonte">Fonte: Portal da Transparência (CGU). Só as emendas que ${nome} fez sozinho. As emendas feitas em grupo, junto com outros políticos, não entram aqui.</p>`;
    if (busca) $("qe").addEventListener("input", e => { const k = sem(e.target.value.trim()); const achou = c => sem(c.m).includes(k) || (c.sub || []).some(x => sem(x.m).includes(k)); const r = k ? cidades.filter(achou) : cidades.slice(0, LIM); const extra = k ? outros.filter(c => (c.sub || []).some(x => sem(x.m).includes(k))) : []; $("le").innerHTML = r.map(lin).join("") + extra.map(c => c.sub.filter(x => sem(x.m).includes(k)).map(x => `<div class="row"><span><b>${nomeCid(x)}</b><br><span class="pt">recebeu de uma emenda para várias cidades</span></span><span>${brl(x.v)}</span></div>`).join("")).join("") || `<div class="pt" style="padding:12px 0">${nome} não mandou emenda para essa cidade neste mandato.</div>`; const m = $("lemais"); if (m) m.hidden = !!k; });
  };
  det?.addEventListener("toggle", () => det.open && carregar());
}

function termoSen(s) {
  const g = s.governo; if (!g || !g.total) return "";
  const vot = g.com + g.contra, pG = vot ? Math.round(g.com / vot * 100) : null;
  return `<div class="hero"><div class="kick">Termômetro: com ou contra o governo</div>${pG == null ? `<p style="margin:8px 0 0">Ainda não votou em nenhuma votação com orientação do governo.</p>` : `
    <div class="big" style="margin-top:6px">${pG}% <span style="font-size:18px">das vezes votou com o governo</span></div>
    <div class="kpis" style="margin:12px 0"><div class="kpi"><b>${g.com}</b><span>votou com o governo</span></div><div class="kpi"><b>${g.contra}</b><span>votou contra o governo</span></div><div class="kpi"><b>${g.faltou}</b><span>faltou ou não votou</span></div></div>
    <div class="termo neutro"><i style="left:${100 - pG}%"></i></div><div class="legend"><span>Com o governo</span><span>Contra o governo</span></div>
    <p class="pt" style="margin:10px 0 0">Em cada votação, o líder do governo diz se é pra votar Sim ou Não. Aqui você vê se ${esc(s.nome.split(" ")[0])} costuma seguir ou não. Não diz se isso é bom ou ruim: é pra você saber de que lado ele costuma ficar. Conta ${g.total} votações do Senado de ${new Date().getFullYear()}.</p>`}</div>`;
}

async function senador(uf, id) {
  const D = await json(`dados/uf/${uf}.json`);
  const s = D.senadores.find(x => String(x.id) === id);
  if (!s) return render(uf, "politicos");
  const vs = s.votos || [];
  const tag = v => /^Sim$/i.test(v) ? '<span class="v Sim">Sim</span>' : /^N(ã|a)o$/i.test(v) ? '<span class="v Não">Não</span>' : /^Presente/i.test(v) ? '<span class="v tag">Presente</span>' : /Abst/i.test(v) ? '<span class="v tag">Absteve</span>' : /^Votou$/i.test(v) ? '<span class="v tag">Votou (secreto)</span>' : `<span class="v tag">${esc(String(v || "—").slice(0, 22))}</span>`;
  $("app").innerHTML = `<a class="back" href="#${uf}/politicos">← Seus políticos</a>
  <div class="ph">${foto(s)}<div><div class="nm" style="font-size:24px">${esc(s.nome)}</div><div class="pt">Senador(a) · ${esc(s.partido)} · ${uf}</div></div></div>
  <div class="acoes" style="margin-bottom:12px">${botaoSeguir("s" + s.id, uf, s.nome)}${botaoLink(s.nome)}</div>
  ${s.totalVotacoes ? `<div class="stats"><div class="stat"><div class="big" style="font-size:32px">${Math.round((s.participou || 0) / s.totalVotacoes * 100)}%</div><div class="pt">votou em ${s.participou} das ${s.totalVotacoes} votações nominais do Senado em ${D.ano}</div></div></div>` : ""}
  ${termoSen(s)}
  <details class="aba" style="margin-top:18px"><summary><span>Como votou no Senado <span class="pt">(${vs.length})</span></span></summary>
  <div class="card" style="box-shadow:none">${vs.map(v => `<div class="row"><span><b style="white-space:normal">${esc(v.materia || "Votação")}</b> <span class="pt">· ${dataBR(v.data)}${v.resultado ? " · " + esc(v.resultado.toLowerCase()) : ""}${v.secreta ? " · votação secreta" : ""}</span><br><span class="pt">${esc(limpa(v.ementa).slice(0, 160))}</span></span>${tag(v.voto)}</div>`).join("") || '<div class="pt" style="padding:14px 0">As votações deste senador aparecem na próxima atualização diária.</div>'}</div></details>
  <details class="aba"><summary><span>Emendas para as cidades</span></summary><div id="emendas" data-tipo="s" data-id="${s.id}" data-nome="${esc(s.nome)}"><p class="pt">Carregando…</p></div></details>
  <p class="note">Fonte: Dados Abertos do Senado Federal. "Votou" aparece em votações secretas, quando o voto não é divulgado.</p>`;
  ligarEmendas(uf);
  scrollTo(0, 0);
}

let buscaG = "";
async function paginaBusca(uf) {
  menu(uf, "");
  const D = await json(`dados/uf/${uf}.json`), ps = projetos();
  $("app").innerHTML = `<a class="back" href="#${uf}/noticias">← Início</a><h1>Buscar</h1>
  <label class="lbl" for="qb">Nome do político, assunto ou número do projeto</label>
  <input type="search" id="qb" value="${esc(buscaG)}" placeholder="Ex.: Gayer, MEI, PL 2942" autocomplete="off">
  <div id="rb"></div>`;
  const mostra = () => {
    const k = semAcento(buscaG.trim()); if (k.length < 2) { $("rb").innerHTML = `<p class="pt">Digite pelo menos 2 letras. A busca olha os políticos de ${esc(NOMES[uf])}, os projetos votados e as notícias.</p>`; return; }
    const num = k.replace(/\D/g, "");
    const pol = [...D.senadores.map(x => ({...x, t: "s", cargo: "Senado"})), ...D.deputados.map(x => ({...x, t: "d", cargo: "Câmara"}))].filter(x => semAcento(x.nome + " " + x.partido).includes(k));
    const prj = ps.filter(p => semAcento([p.nome, p.info?.apelido, p.info?.area, p.info?.muda, p.info?.oque, p.principal.ementa].join(" ")).includes(k) || (num.length >= 2 && p.nome.replace(/\D/g, "").startsWith(num))).slice(0, 30);
    const nts = noticiasDe(uf, "todas").filter(n => semAcento([n.titulo, n.impacto, n.tema, n.aconteceu].join(" ")).includes(k));
    $("rb").innerHTML = (pol.length ? `<div class="sec">Políticos <span>${pol.length}</span></div><div class="list">${pol.map(x => `<a class="dep" href="#${uf}/${x.t}/${x.id}">${foto(x)}<span><span class="nm">${esc(x.nome)}</span><br><span class="pt">${esc(x.partido)} · ${x.cargo}</span></span><span class="v tag">Ver</span></a>`).join("")}</div>` : "")
      + (prj.length ? `<div class="sec">Projetos votados <span>${prj.length}</span></div><div class="card">${prj.map(p => `<a class="row" href="#${uf}/p/${slug(p.nome)}" style="text-decoration:none"><span><b style="white-space:normal">${esc(p.info?.apelido || p.nome)}</b><br><span class="pt">${esc(p.nome)} · ${esc(situacaoProj(p))}</span></span><span class="v tag">Ver</span></a>`).join("")}</div>` : "")
      + (nts.length ? `<div class="sec">Notícias <span>${nts.length}</span></div>${nts.map(n => cartaoNoticia(uf, n, "todas")).join("")}` : "")
      || `<div class="vazio">Nada encontrado para “${esc(buscaG)}”. Tente outra palavra, o sobrenome do político ou só o número do projeto.</div>`;
  };
  $("qb").addEventListener("input", e => { buscaG = e.target.value; mostra(); });
  mostra(); $("qb").focus();
  scrollTo(0, 0);
}

function sugestao() {
  const uf = lembrado(); menu(NOMES[uf] ? uf : null, "");
  $("app").innerHTML = `<a class="back" href="${NOMES[uf] ? `#${uf}/noticias` : "#inicio"}">← Voltar</a>
  <h1>Mande sua sugestão</h1>
  <p class="lead">O app está sendo feito pensando em você. Achou algo confuso, faltando ou com erro? Tem uma ideia? Conta pra gente.</p>
  <form id="fsug" class="card" style="padding:16px">
    <label class="lbl" for="sEmail">Seu e-mail (opcional, só se quiser resposta)</label>
    <input type="email" id="sEmail" name="email" placeholder="seuemail@exemplo.com" autocomplete="email">
    <label class="lbl" for="sMsg">Sua sugestão</label>
    <textarea id="sMsg" name="mensagem" required maxlength="2000" placeholder="Escreva aqui…"></textarea>
    <input type="text" name="_honey" style="display:none" tabindex="-1" autocomplete="off">
    <button class="cta" type="submit">Enviar sugestão</button>
    <p id="sStatus" class="pt" style="margin:12px 0 0"></p>
  </form>`;
  $("fsug").addEventListener("submit", async e => {
    e.preventDefault();
    const f = e.target, st = $("sStatus"), bt = f.querySelector("button");
    if (f._honey.value) return;
    const msg = f.mensagem.value.trim(); if (!msg) return;
    bt.disabled = true; st.textContent = "Enviando…";
    try {
      const r = await fetch("https://formsubmit.co/ajax/brunobrazgo@gmail.com", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ _subject: "Sugestão no Cadê Meu Político", _template: "table", _captcha: "false", email: f.email.value.trim() || "(não informou)", estado: NOMES[uf] || "", mensagem: msg, pagina: location.href }) });
      if (!r.ok) throw new Error(r.status);
      f.innerHTML = `<p style="margin:0;font-size:18px"><b>Valeu! 🙌</b> Sua sugestão chegou pra gente.</p>`;
    } catch (err) { bt.disabled = false; st.textContent = "Não consegui enviar agora. Confere sua internet e tenta de novo."; }
  });
  scrollTo(0, 0);
}

async function rota() {
  try {
    VOT ??= await json("dados/votacoes.json");
    NOT = (await json("conteudo/noticias.json", true)) || NOT;
    PROJ = (await json("conteudo/projetos.json", true)) || PROJ;
    GLOS = (await json("conteudo/glossario.json", true)) || GLOS;
    const h = location.hash.slice(1);
    if (h === "sugestao") return sugestao();
    if (h === "dic") return glossario(lembrado());
    if (h === "busca") { const u = lembrado(); if (NOMES[u]) { location.replace(`#${u}/busca`); return; } return home(); }
    if (!h) { const u = lembrado(); if (NOMES[u]) { location.replace(`#${u}/noticias`); return; } return home(); }
    const [uf, tipo, id] = h.split("/");
    if (!NOMES[uf]) return home();
    menu(uf, tipo === "g" ? "gastos" : tipo === "d" || tipo === "s" ? "politicos" : tipo === "p" || tipo === "vt" ? "votacoes" : tipo === "nt" || tipo === "n" ? "noticias" : tipo === "el" ? "eleicoes" : tipo);
    if (tipo === "vt") return listaVotacoes(uf, id);
    if (tipo === "nt") return paginaNoticias(uf, id);
    if (tipo === "n") return paginaNoticia(uf, id, h.split("/")[3]);
    if (tipo === "d") return deputado(uf, id);
    if (tipo === "g") return paginaGastos(uf, id);
    if (tipo === "s") return senador(uf, id);
    if (tipo === "p") return paginaProjeto(uf, unslug(id), h.split("/")[3]);
    if (tipo === "glossario") return glossario(uf);
    if (tipo === "busca") return paginaBusca(uf);
    if (tipo === "el") return eleicao(uf, h.split("/").slice(2));
    if (tipo === "cidade") { const [, , ano, cd] = h.split("/"); salvarCid(uf, ano, cd); location.replace(`#${uf}/el/${ano}`); return; }
    await render(uf, tipo || "noticias");
    scrollTo(0, 0);
  } catch (e) {
    console.error(e);
    $("app").innerHTML = `<div class="err"><p style="margin:0 0 12px">Não consegui carregar os dados agora. Pode ser a sua internet ou uma falha momentânea no site.</p><button class="cta" onclick="location.reload()">Tentar de novo</button></div>`;
  }
}

document.addEventListener("click", e => {
  const b = e.target.closest("[data-voto]");
  if (b) { const y = scrollY; filtroVoto = b.dataset.voto; rota().then(() => scrollTo(0, y)); return; }
  const m = e.target.closest("[data-meu]");
  if (m) { const [id, v] = m.dataset.meu.split("|"); salvarMeu(id, v); rota().then(() => { const el = $("meuvoto"); if (el) { el.scrollIntoView({block: "start"}); el.classList.add("pisca"); } }); return; }
  const an = e.target.closest("[data-ano]");
  if (an) { eleAno = an.dataset.ano; rota(); return; }
  const cb = e.target.closest("[data-cab]");
  if (cb) { cidAba = cb.dataset.cab; buscaCand = ""; rota(); return; }
  const sg = e.target.closest("[data-seguir]");
  if (sg) { const [k, u, nome] = sg.dataset.seguir.split("|"), l = seguidos(); if (l[k]) { delete l[k]; avisar("Você deixou de acompanhar " + nome + "."); } else { l[k] = {uf: u, nome}; avisar("Pronto! " + nome + " aparece no Início, em “Você acompanha”."); } gravarJ("seguindo", l); sg.outerHTML = botaoSeguir(k, u, nome); return; }
  const sv = e.target.closest("[data-salvar]");
  if (sv) { const [nome, u] = sv.dataset.salvar.split("|"), l = salvos(); if (l[nome]) { delete l[nome]; avisar("Projeto removido dos salvos."); } else { l[nome] = {uf: u}; avisar("Projeto salvo. Ele aparece no Início, em “Você acompanha”."); } gravarJ("salvos", l); sv.outerHTML = botaoSalvar(nome, u); return; }
  const lk = e.target.closest("[data-link]");
  if (lk) { compartilharLink(lk.dataset.link); return; }
  const es = e.target.closest("[data-escolhe]");
  if (es) lembrar(es.dataset.escolhe);
  const ci = e.target.closest("[data-cid]");
  if (ci) { const [u, , a] = location.hash.slice(1).split("/"); salvarCid(u, a, ci.dataset.cid); rota(); return; }
  const ar = e.target.closest("[data-area]");
  if (ar) { areaSel = ar.dataset.area; rota(); return; }
  const pb = e.target.closest("[data-pab]");
  if (pb) { propAba = pb.dataset.pab; buscaCand = ""; rota(); return; }
  const sh = e.target.closest("[data-share]");
  if (sh) { compartilhar(location.hash.slice(1).split("/")[0], sh.dataset.share); }
});
document.addEventListener("change", e => { if (e.target.matches("[data-ir]") && e.target.value) location.hash = e.target.value; });
let deOnde = "";
function voltaProj(uf) {
  const m = deOnde.match(/^#([A-Z]{2})\/(noticias|nt|n|busca|votacoes|vt)(\/|$)/);
  if (!m || m[1] !== uf) return [`#${uf}/votacoes`, "Votações"];
  return [deOnde, {noticias: "Início", nt: "Início", n: "Notícia", busca: "Busca", votacoes: "Votações", vt: "Votações"}[m[2]]];
}
addEventListener("hashchange", e => { const ant = new URL(e.oldURL).hash; if (!/^#[A-Z]{2}\/p\//.test(ant)) deOnde = ant; buscaG = location.hash.endsWith("/busca") ? buscaG : ""; busca = ""; buscaGasto = ""; buscaDic = ""; filtroVoto = "todos"; cidAba = null; propAba = "cand"; areaSel = ""; buscaCand = ""; rota(); });
json("dados/resumo.json").then(r => { $("upd").textContent = "Dados atualizados em " + new Date(r.atualizado).toLocaleString("pt-BR") + "."; }).catch(() => {});
rota();
}
