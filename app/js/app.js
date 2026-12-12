(function(){
"use strict";
const D = window.BP_DADOS, KEY = "bastidor-pronto-demo-v2", CFGKEY = "bastidor-pronto-config-v1";
const clone = o => JSON.parse(JSON.stringify(o));
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || null; } catch(e){ S = null; }
if(!S || !S.escala) S = clone({escala:D.escala, feitos:{}, blocoAtual:1, ocorrencias:D.ocorrencias});
const salvar = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Personalização por igreja ---------- */
function configPadrao(){
  return {
    igrejaNome: D.igreja.replace(" (fictícia)",""),
    cidade: "",
    logo: "",               // data URL da logo enviada, ou "" = iniciais
    cor: "#0b1f3a",
    horarioCulto: "18:00",
    ministerios: D.ministerios.map(m=>({
      id:m.id, nome:m.nome, ativo:true,
      funcoes:[...new Set(D.escala.filter(e=>e.ministerio===m.id).map(e=>e.funcao))]
    })),
    checklist: clone(D.checklist)
  };
}
function validarConfig(c){
  const p = configPadrao();
  if(!c || typeof c!=="object") return p;
  const out = {...p, ...c};
  if(typeof out.igrejaNome!=="string" || !out.igrejaNome.trim()) out.igrejaNome=p.igrejaNome;
  if(typeof out.cidade!=="string") out.cidade="";
  if(typeof out.logo!=="string" || (out.logo && !out.logo.startsWith("data:image/"))) out.logo="";
  if(!/^#[0-9a-fA-F]{6}$/.test(out.cor||"")) out.cor=p.cor;
  if(!/^\d{2}:\d{2}$/.test(out.horarioCulto||"")) out.horarioCulto=p.horarioCulto;
  if(!Array.isArray(out.ministerios) || !out.ministerios.length) out.ministerios=p.ministerios;
  out.ministerios = out.ministerios.filter(m=>m && m.id).map(m=>({
    id:String(m.id), nome:String(m.nome||m.id), ativo:m.ativo!==false,
    funcoes:Array.isArray(m.funcoes)?[...new Set(m.funcoes.map(String).filter(Boolean))]:[]
  }));
  if(!out.ministerios.some(m=>m.ativo)) out.ministerios[0].ativo=true;
  if(!Array.isArray(out.checklist)) out.checklist=p.checklist;
  out.checklist = out.checklist.filter(g=>g && g.ministerio && Array.isArray(g.itens))
    .map(g=>({ministerio:String(g.ministerio), grupo:String(g.grupo||"Checklist"), itens:g.itens.map(String).filter(Boolean)}))
    .filter(g=>g.itens.length);
  return out;
}
let CFG;
try { CFG = validarConfig(JSON.parse(localStorage.getItem(CFGKEY))); } catch(e){ CFG = configPadrao(); }
const salvarCfg = () => { try{ localStorage.setItem(CFGKEY, JSON.stringify(CFG)); }catch(e){ alert("Não foi possível salvar neste navegador (espaço cheio?). Tente uma logo menor."); } };

const minsAtivos = () => CFG.ministerios.filter(m=>m.ativo);
const nomeMin = id => (CFG.ministerios.find(m=>m.id===id)||{}).nome || id;
const iniciais = nome => nome.replace(/^(Igreja|Comunidade|Ministério)\s+/i,"").split(/\s+/).filter(Boolean).slice(0,2).map(p=>p[0].toUpperCase()).join("") || "BP";
function shade(hex, f){ // f>0 clareia, f<0 escurece
  const n = parseInt(hex.slice(1),16);
  const c = [n>>16, n>>8&255, n&255].map(v=>Math.max(0,Math.min(255,Math.round(f>0 ? v+(255-v)*f : v*(1+f)))));
  return "#"+c.map(v=>v.toString(16).padStart(2,"0")).join("");
}
function aplicarIdentidade(){
  const r = document.documentElement.style;
  r.setProperty("--navy", CFG.cor);
  r.setProperty("--navy2", shade(CFG.cor, .22));
  const logo = $("#logoIgreja"), ini = $("#iniciaisIgreja");
  if(CFG.logo){ logo.src = CFG.logo; logo.style.display=""; ini.style.display="none"; }
  else { logo.style.display="none"; ini.style.display="grid"; ini.textContent = iniciais(CFG.igrejaNome); }
  $("#igrejaNome").textContent = CFG.igrejaNome + (CFG.cidade ? " · " + CFG.cidade : "");
  document.title = CFG.igrejaNome + " — Bastidor Pronto";
}
// Garante que a escala acompanha ministérios/funções da configuração
function sincronizarEscala(){
  const validas = new Set();
  minsAtivos().forEach(m=>m.funcoes.forEach(f=>validas.add(m.id+"|"+f)));
  S.escala = S.escala.filter(e=>validas.has(e.ministerio+"|"+e.funcao));
  minsAtivos().forEach(m=>m.funcoes.forEach(f=>{
    if(!S.escala.some(e=>e.ministerio===m.id && e.funcao===f))
      S.escala.push({ministerio:m.id, funcao:f, nome:"— vaga aberta —", status:"vaga", chegada:"—"});
  }));
  salvar();
}
const filtro = { escala:"todos", checklist:"todos", voluntarios:"todos" };
function aplicarConfig(){ aplicarIdentidade(); sincronizarEscala();
  ["escala","checklist","voluntarios"].forEach(v=>{ if(filtro[v]!=="todos" && !minsAtivos().some(m=>m.id===filtro[v])) filtro[v]="todos"; });
}

function proximoDomingo(){
  const hoje = new Date(); const d = new Date(hoje);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  return d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
}
const fmtHora = hhmm => { const [h,m]=hhmm.split(":"); return h+"h"+(m==="00"?"00":m); };
function deslocar(hhmm, minutos){
  const [h,m] = hhmm.split(":").map(Number);
  let t = ((h*60+m+minutos)%1440+1440)%1440;
  return String(Math.floor(t/60)).padStart(2,"0")+"h"+String(t%60).padStart(2,"0");
}
const deltaCulto = () => { const [h,m]=CFG.horarioCulto.split(":").map(Number); return h*60+m-18*60; };
const checklistAtivo = () => CFG.checklist.filter(g=>minsAtivos().some(m=>m.id===g.ministerio));
const totalCheck = () => checklistAtivo().reduce((a,g)=>a+g.itens.length,0);
const feitosCheck = () => checklistAtivo().reduce((a,g)=>a+g.itens.filter(i=>S.feitos[g.ministerio+"|"+g.grupo+"|"+i]).length,0);
const voluntariosAtivos = () => D.voluntarios.filter(v=>minsAtivos().some(m=>m.id===v.ministerio));
const confirmados = () => S.escala.filter(e=>e.status==="confirmado").length;
const pendencias = () => S.escala.filter(e=>e.status!=="confirmado");

function pill(status){
  if(status==="confirmado") return '<span class="pill p-ok">Confirmado</span>';
  if(status==="vaga") return '<span class="pill p-vaga">Vaga aberta</span>';
  return '<span class="pill p-wait">Aguardando</span>';
}
function chips(view){
  const btn = (id,nome)=>`<button type="button" class="chip ${filtro[view]===id?"on":""}" data-filtro="${view}|${id}">${esc(nome)}</button>`;
  return `<div class="chips" role="group" aria-label="Filtrar por ministério">${btn("todos","Todos os ministérios")}${minsAtivos().map(m=>btn(m.id,m.nome)).join("")}</div>`;
}
function agrupar(itens, view){
  return minsAtivos()
    .filter(m=>filtro[view]==="todos" || filtro[view]===m.id)
    .map(m=>({ ministerio:m, itens:itens.filter(i=>i.ministerio===m.id) }))
    .filter(g=>g.itens.length);
}

const CORES = [["#0b1f3a","Azul-marinho"],["#5b1220","Vinho"],["#0f3d2e","Verde"],["#2e1a47","Roxo"],["#7a2e1d","Terracota"],["#22262b","Grafite"],["#7c4a03","Bronze"],["#123c4a","Petróleo"]];
let minAberto = null; // ministério expandido nas configurações

const views = {
  painel(){
    const p = pendencias(), tc = totalCheck(), pct = tc?Math.round(feitosCheck()/tc*100):100;
    const porMinisterio = minsAtivos().map(m=>{
      const escM = S.escala.filter(e=>e.ministerio===m.id);
      const conf = escM.filter(e=>e.status==="confirmado").length;
      return { m, conf, total:escM.length, pend:escM.length-conf };
    }).filter(x=>x.total);
    return `<section class="hero"><p class="quando">Próximo culto · ${esc(proximoDomingo())}</p>
      <h1>${esc(CFG.igrejaNome)}</h1>
      <p>${esc(D.evento.nome)}${CFG.cidade?" · "+esc(CFG.cidade):""} — equipes a partir das ${deslocar(CFG.horarioCulto,-60)} · culto às ${fmtHora(CFG.horarioCulto)} · ${esc(D.evento.local)}</p>
      <p>${minsAtivos().length} ministérios escalados: da recepção à transmissão.</p></section>
      <div class="grade">
        <div class="kpi"><b>${confirmados()}/${S.escala.length}</b><span>funções confirmadas na igreja toda</span></div>
        <div class="kpi ${pct<100?"alerta":""}"><b>${pct}%</b><span>checklists por área (${feitosCheck()}/${tc})</span></div>
        <div class="kpi ${p.length?"ruim":""}"><b>${p.length}</b><span>pendências na escala</span></div>
        <div class="kpi"><b>${voluntariosAtivos().length}</b><span>voluntários em ${minsAtivos().length} ministérios</span></div>
      </div>
      <h2>Como está cada ministério</h2><div class="card">${
        porMinisterio.map(x=>`<div class="linha"><div><strong>${esc(x.m.nome)}</strong><small>${x.conf} de ${x.total} confirmados</small></div>
          ${x.pend?`<span class="pill p-wait">${x.pend} pendência(s)</span>`:'<span class="pill p-ok">Completo</span>'}</div>`).join("")}
      </div>
      <h2>O que falta resolver</h2><div class="card">${
        p.length ? p.map(e=>`<div class="linha"><div><strong>${esc(e.funcao)}</strong><small>${esc(nomeMin(e.ministerio))} · ${esc(e.nome)} · chegada ${esc(e.chegada)}</small></div>${pill(e.status)}</div>`).join("")
        : "<p>Escala completa e confirmada em todos os ministérios. Bom culto!</p>"}
      </div>
      <p><a class="btn" href="#checklist" style="text-decoration:none;display:inline-block">Abrir checklists por área</a>
      <a class="btn sec" href="#escala" style="text-decoration:none;display:inline-block">Ver escala</a>
      <a class="btn sec" href="#configuracoes" style="text-decoration:none;display:inline-block">Personalizar para minha igreja</a></p>`;
  },
  escala(){
    const grupos = agrupar(S.escala.map((e,i)=>({...e,_i:i})), "escala");
    return `<h1>Escala da igreja toda</h1><p class="sub">${esc(CFG.igrejaNome)} · ${esc(D.evento.nome)} · ${esc(proximoDomingo())}, culto às ${fmtHora(CFG.horarioCulto)}. Toque para confirmar presença — na versão real, cada voluntário confirma pelo próprio celular.</p>
    ${chips("escala")}
    ${grupos.map(g=>`<h2 class="min">${esc(g.ministerio.nome)}</h2><div class="card">${g.itens.map(e=>`<div class="linha"><div><strong>${esc(e.funcao)}</strong><small>${esc(e.nome)} · chegada ${esc(e.chegada)}</small></div>
      <div style="display:flex;gap:.4rem;align-items:center">${pill(e.status)}
      ${e.status!=="vaga"?`<button class="btn ${e.status==="confirmado"?"sec":""}" data-confirmar="${e._i}">${e.status==="confirmado"?"Desfazer":"Confirmar"}</button>`:""}</div></div>`).join("")}</div>`).join("")}
    <p class="sub">Falta uma função na sua igreja? Adicione em <a href="#configuracoes">Configurações</a> e ela entra na escala como vaga aberta.</p>`;
  },
  checklist(){
    const grupos = agrupar(checklistAtivo(), "checklist");
    const visiveis = grupos.flatMap(g=>g.itens);
    const totalVis = visiveis.reduce((a,g)=>a+g.itens.length,0);
    const feitosVis = visiveis.reduce((a,g)=>a+g.itens.filter(item=>S.feitos[g.ministerio+"|"+g.grupo+"|"+item]).length,0);
    const pct = totalVis ? Math.round(feitosVis/totalVis*100) : 0;
    return `<h1>Checklists por área</h1><p class="sub">Cada ministério com o seu passo a passo antes do culto. Itens podem ser adicionados ou removidos em <a href="#configuracoes">Configurações</a>, do jeito da sua igreja.</p>
    ${chips("checklist")}
    <div class="card"><strong>${feitosVis} de ${totalVis} itens (${pct}%)${filtro.checklist!=="todos"?" · "+esc(nomeMin(filtro.checklist)):" na igreja toda"}</strong><div class="barra" style="margin-top:.5rem"><i style="width:${pct}%"></i></div>
    ${pct===100?'<p style="color:var(--ok);font-weight:700">Tudo conferido. Bom culto!</p>':""}</div>
    ${grupos.map(g=>`<h2 class="min">${esc(g.ministerio.nome)}</h2>${g.itens.map(gr=>`<h3 class="subgrupo">${esc(gr.grupo)}</h3><div class="card">${gr.itens.map(item=>{
      const id = gr.ministerio+"|"+gr.grupo+"|"+item, feito = !!S.feitos[id];
      return `<label class="item ${feito?"feito":""}"><input type="checkbox" data-check="${esc(id)}" ${feito?"checked":""}><span>${esc(item)}</span></label>`;
    }).join("")}</div>`).join("")}`).join("")}`;
  },
  roteiro(){
    const d = deltaCulto();
    return `<h1>Roteiro do culto</h1><p class="sub">Tempos e ministérios responsáveis por bloco, a partir do horário padrão da sua igreja (${fmtHora(CFG.horarioCulto)}). Avance o bloco atual durante o culto.</p>
    <div class="roteiro">${D.roteiro.map((b,i)=>`<div class="bloco ${i===S.blocoAtual?"agora":i<S.blocoAtual?"passou":""}">
      <time>${deslocar(b.hora.replace("h",":"), d)}</time><div style="flex:1"><strong>${esc(b.bloco)}</strong><small>${esc(b.resp)} · ${esc(b.dur)}${i===S.blocoAtual?" · AGORA":""}</small></div></div>`).join("")}</div>
    <p><button class="btn" id="btnAvancar" ${S.blocoAtual>=D.roteiro.length-1?"disabled":""}>Avançar bloco</button>
    <button class="btn sec" id="btnVoltar" ${S.blocoAtual<=0?"disabled":""}>Voltar</button></p>`;
  },
  ocorrencias(){
    return `<h1>Ocorrências</h1><p class="sub">Registre o que deu errado em qualquer área para não repetir no próximo domingo.</p>
    <div class="card">${S.ocorrencias.map(o=>`<div class="linha"><div><strong>${esc(o.quando)}</strong><small>${esc(o.texto)}</small></div>
      <span class="pill ${o.gravidade==="Alta"?"p-vaga":o.gravidade==="Média"?"p-wait":"p-ok"}">${esc(o.gravidade)}</span></div>`).join("")}</div>
    <form id="formOcorrencia" class="card"><h2 style="margin-top:0">Nova ocorrência</h2>
      <textarea id="txtOcorrencia" rows="3" required placeholder="Ex.: faltou gente na recepção na porta lateral, escalar 2 pessoas"></textarea>
      <p><button class="btn" type="submit">Registrar</button></p></form>`;
  },
  voluntarios(){
    const vols = voluntariosAtivos();
    const grupos = agrupar(vols, "voluntarios");
    const sobrecarregados = vols.filter(v=>v.domingos>=3);
    return `<h1>Voluntários da igreja toda</h1><p class="sub">Quem serve, em qual ministério, e quantos domingos seguidos — da mídia à recepção, para ninguém carregar o culto sozinho.</p>
    ${chips("voluntarios")}
    ${sobrecarregados.length?`<div class="card alerta-card"><strong>⚠ ${sobrecarregados.length} voluntário(s) há 3+ domingos seguidos:</strong> ${sobrecarregados.map(v=>esc(v.nome)+" ("+esc(nomeMin(v.ministerio))+")").join(", ")}. Hora de rodar a escala e cuidar de quem serve.</div>`:""}
    ${grupos.map(g=>`<h2 class="min">${esc(g.ministerio.nome)} <span class="contagem">${g.itens.length} voluntário(s)</span></h2><div class="card">${g.itens.map(v=>`<div class="linha"><div><strong>${esc(v.nome)}</strong><small>${esc(v.funcoes)} · ${esc(v.nivel)}</small></div>
      <span class="pill ${v.domingos>=3?"p-vaga":v.domingos===2?"p-wait":"p-ok"}">${v.domingos===0?"de folga":v.domingos+" domingo(s) seguidos"}</span></div>`).join("")}</div>`).join("")}`;
  },
  configuracoes(){
    const prevLogo = CFG.logo
      ? `<img class="cfg-logo" src="${CFG.logo}" alt="Logo da igreja">`
      : `<span class="cfg-iniciais">${esc(iniciais(CFG.igrejaNome))}</span>`;
    return `<h1>Configurações da igreja</h1>
    <p class="sub">Deixe o Bastidor Pronto com a cara e a estrutura da sua igreja. Tudo é salvo automaticamente neste navegador e aplicado na hora em todo o app.</p>
    <p class="cfg-salvo" id="cfgSalvo" role="status"></p>

    <div class="card"><h2 style="margin-top:0">Identidade</h2>
      <div class="cfg-grid">
        <label>Nome da igreja<input type="text" id="cfgNome" value="${esc(CFG.igrejaNome)}" placeholder="Ex.: Igreja Batista Central"></label>
        <label>Cidade<input type="text" id="cfgCidade" value="${esc(CFG.cidade)}" placeholder="Ex.: Recife — PE"></label>
        <label>Horário padrão do culto<input type="time" id="cfgHorario" value="${esc(CFG.horarioCulto)}"></label>
      </div>
      <div class="cfg-logo-linha">${prevLogo}
        <div><strong>Logo da igreja</strong><small>Envie a imagem ou use as iniciais do nome, geradas automaticamente.</small>
        <p><label class="btn sec cfg-arquivo">Enviar logo<input type="file" id="cfgLogo" accept="image/*" hidden></label>
        ${CFG.logo?'<button class="btn sec" type="button" id="cfgLogoRemover">Usar iniciais</button>':""}</p></div>
      </div>
      <strong>Cor principal</strong>
      <div class="cfg-cores">${CORES.map(([hex,nome])=>`<button type="button" class="cfg-cor ${CFG.cor.toLowerCase()===hex?"on":""}" data-cor="${hex}" title="${nome}" aria-label="Cor ${nome}" style="background:${hex}"></button>`).join("")}
        <label class="cfg-cor-custom">Outra cor<input type="color" id="cfgCor" value="${esc(CFG.cor)}"></label></div>
    </div>

    <h2>Ministérios, funções e checklists</h2>
    <p class="sub">Desative o que sua igreja não tem, renomeie do jeito que vocês chamam, e ajuste funções e itens de checklist. Mudanças entram na escala e nos checklists imediatamente.</p>
    ${CFG.ministerios.map(m=>{
      const itens = CFG.checklist.filter(g=>g.ministerio===m.id).flatMap(g=>g.itens.map(item=>({grupo:g.grupo,item})));
      return `<details class="card cfg-min" data-min="${m.id}" ${minAberto===m.id?"open":""}>
      <summary><span class="${m.ativo?"":"cfg-off"}">${esc(m.nome)}</span>
        <span class="pill ${m.ativo?"p-ok":"p-wait"}">${m.ativo?"Ativo":"Desativado"}</span></summary>
      <div class="cfg-grid">
        <label>Nome do ministério<input type="text" data-renomear="${m.id}" value="${esc(m.nome)}"></label>
        <label class="cfg-toggle"><input type="checkbox" data-ativo="${m.id}" ${m.ativo?"checked":""}> Ministério ativo nesta igreja</label>
      </div>
      <h3 class="subgrupo">Funções na escala</h3>
      <div class="cfg-tags">${m.funcoes.map(f=>`<span class="cfg-tag">${esc(f)}<button type="button" data-rm-funcao="${m.id}|${esc(f)}" aria-label="Remover função ${esc(f)}">×</button></span>`).join("") || '<span class="sub">Nenhuma função.</span>'}</div>
      <form class="cfg-add" data-add-funcao="${m.id}"><input type="text" required placeholder="Nova função — ex.: Porta lateral"><button class="btn" type="submit">Adicionar</button></form>
      <h3 class="subgrupo">Itens do checklist</h3>
      <div class="cfg-itens">${itens.map(x=>`<div class="linha"><div><strong>${esc(x.item)}</strong><small>${esc(x.grupo)}</small></div>
        <button class="btn sec" type="button" data-rm-item="${m.id}|${esc(x.grupo)}|${esc(x.item)}">Remover</button></div>`).join("") || '<p class="sub">Nenhum item.</p>'}</div>
      <form class="cfg-add" data-add-item="${m.id}"><input type="text" required placeholder="Novo item — ex.: Conferir pilhas do microfone"><button class="btn" type="submit">Adicionar</button></form>
      </details>`;
    }).join("")}

    <div class="card"><h2 style="margin-top:0">Levar para outro aparelho</h2>
      <p class="sub">Exporte a configuração em JSON para importar no computador da secretaria ou no celular de outro líder.</p>
      <p><button class="btn" type="button" id="cfgExportar">Exportar configuração (JSON)</button>
      <label class="btn sec cfg-arquivo">Importar configuração<input type="file" id="cfgImportar" accept="application/json,.json" hidden></label></p>
      <p><button class="btn sec cfg-perigo" type="button" id="cfgRestaurar">Restaurar padrão</button></p>
    </div>`;
  }
};

function avisoSalvo(){ const el=$("#cfgSalvo"); if(el){ el.textContent="✓ Salvo neste navegador · "+new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}); } }
function ligarConfiguracoes(){
  const nome=$("#cfgNome"), cidade=$("#cfgCidade"), horario=$("#cfgHorario"), cor=$("#cfgCor");
  if(!nome) return;
  nome.oninput=()=>{ CFG.igrejaNome=nome.value.trim()||configPadrao().igrejaNome; salvarCfg(); aplicarIdentidade(); avisoSalvo();
    const ini=$(".cfg-iniciais"); if(ini) ini.textContent=iniciais(CFG.igrejaNome); };
  cidade.oninput=()=>{ CFG.cidade=cidade.value.trim(); salvarCfg(); aplicarIdentidade(); avisoSalvo(); };
  horario.onchange=()=>{ if(horario.value){ CFG.horarioCulto=horario.value; salvarCfg(); avisoSalvo(); } };
  cor.oninput=()=>{ CFG.cor=cor.value; salvarCfg(); aplicarIdentidade(); avisoSalvo(); };
  document.querySelectorAll("[data-cor]").forEach(b=>b.onclick=()=>{ CFG.cor=b.dataset.cor; salvarCfg(); aplicarIdentidade(); render(); });
  const logoInput=$("#cfgLogo");
  logoInput.onchange=()=>{
    const arq=logoInput.files[0]; if(!arq) return;
    const img=new Image();
    img.onload=()=>{
      const max=256, esc2=Math.min(1,max/Math.max(img.width,img.height));
      const cv=document.createElement("canvas");
      cv.width=Math.max(1,Math.round(img.width*esc2)); cv.height=Math.max(1,Math.round(img.height*esc2));
      cv.getContext("2d").drawImage(img,0,0,cv.width,cv.height);
      CFG.logo=cv.toDataURL("image/png"); salvarCfg(); aplicarIdentidade(); URL.revokeObjectURL(img.src); render();
    };
    img.onerror=()=>alert("Não consegui ler essa imagem. Tente PNG ou JPG.");
    img.src=URL.createObjectURL(arq);
  };
  const rmLogo=$("#cfgLogoRemover");
  if(rmLogo) rmLogo.onclick=()=>{ CFG.logo=""; salvarCfg(); aplicarIdentidade(); render(); };

  document.querySelectorAll(".cfg-min").forEach(d=>d.addEventListener("toggle",()=>{ if(d.open) minAberto=d.dataset.min; }));
  document.querySelectorAll("[data-renomear]").forEach(inp=>inp.onchange=()=>{
    const m=CFG.ministerios.find(x=>x.id===inp.dataset.renomear);
    if(m && inp.value.trim()){ m.nome=inp.value.trim(); salvarCfg(); minAberto=m.id; render(); }
  });
  document.querySelectorAll("[data-ativo]").forEach(inp=>inp.onchange=()=>{
    const m=CFG.ministerios.find(x=>x.id===inp.dataset.ativo);
    if(m){ if(!inp.checked && minsAtivos().length===1){ alert("Pelo menos um ministério precisa ficar ativo."); inp.checked=true; return; }
      m.ativo=inp.checked; salvarCfg(); aplicarConfig(); minAberto=m.id; render(); }
  });
  document.querySelectorAll("[data-add-funcao]").forEach(f=>f.onsubmit=e=>{
    e.preventDefault(); const m=CFG.ministerios.find(x=>x.id===f.dataset.addFuncao);
    const v=f.querySelector("input").value.trim();
    if(m && v && !m.funcoes.includes(v)){ m.funcoes.push(v); salvarCfg(); aplicarConfig(); }
    minAberto=f.dataset.addFuncao; render();
  });
  document.querySelectorAll("[data-rm-funcao]").forEach(b=>b.onclick=()=>{
    const [id,...resto]=b.dataset.rmFuncao.split("|"); const funcao=resto.join("|");
    const m=CFG.ministerios.find(x=>x.id===id);
    if(m){ m.funcoes=m.funcoes.filter(f=>f!==funcao); salvarCfg(); aplicarConfig(); minAberto=id; render(); }
  });
  document.querySelectorAll("[data-add-item]").forEach(f=>f.onsubmit=e=>{
    e.preventDefault(); const id=f.dataset.addItem, v=f.querySelector("input").value.trim();
    if(v){ let g=CFG.checklist.find(x=>x.ministerio===id && x.grupo==="Itens da igreja")
        || CFG.checklist.find(x=>x.ministerio===id);
      if(!g){ g={ministerio:id,grupo:"Itens da igreja",itens:[]}; CFG.checklist.push(g); }
      if(!g.itens.includes(v)) g.itens.push(v);
      salvarCfg(); }
    minAberto=id; render();
  });
  document.querySelectorAll("[data-rm-item]").forEach(b=>b.onclick=()=>{
    const [id,grupo,...resto]=b.dataset.rmItem.split("|"); const item=resto.join("|");
    const g=CFG.checklist.find(x=>x.ministerio===id && x.grupo===grupo);
    if(g){ g.itens=g.itens.filter(i=>i!==item); if(!g.itens.length) CFG.checklist=CFG.checklist.filter(x=>x!==g); salvarCfg(); }
    minAberto=id; render();
  });

  $("#cfgExportar").onclick=()=>{
    const blob=new Blob([JSON.stringify(CFG,null,2)],{type:"application/json"});
    const a=document.createElement("a");
    a.href=URL.createObjectURL(blob);
    a.download="bastidor-pronto-"+CFG.igrejaNome.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-")+".json";
    a.click(); URL.revokeObjectURL(a.href);
  };
  $("#cfgImportar").onchange=e=>{
    const arq=e.target.files[0]; if(!arq) return;
    arq.text().then(txt=>{
      try{ CFG=validarConfig(JSON.parse(txt)); salvarCfg(); aplicarConfig(); render(); alert("Configuração importada e aplicada."); }
      catch(err){ alert("Arquivo inválido: não é uma configuração do Bastidor Pronto."); }
    });
  };
  $("#cfgRestaurar").onclick=()=>{
    if(confirm("Restaurar a configuração padrão? Nome, cor, logo, ministérios, funções e checklists voltam ao original da demonstração.")){
      CFG=configPadrao(); salvarCfg(); aplicarConfig(); minAberto=null; render();
    }
  };
}

function render(){
  const view = (location.hash||"#painel").slice(1);
  const fn = views[view] || views.painel;
  $("#app").innerHTML = fn();
  document.querySelectorAll("#menu a").forEach(a=>a.classList.toggle("ativo", a.dataset.view===view));
  fecharMenu();
  document.querySelectorAll("[data-filtro]").forEach(b=>b.onclick=()=>{
    const [view2,id] = b.dataset.filtro.split("|"); filtro[view2]=id; render();
  });
  document.querySelectorAll("[data-confirmar]").forEach(b=>b.onclick=()=>{
    const e = S.escala[+b.dataset.confirmar];
    e.status = e.status==="confirmado" ? "aguardando" : "confirmado"; salvar(); render();
  });
  document.querySelectorAll("[data-check]").forEach(c=>c.onchange=()=>{ S.feitos[c.dataset.check]=c.checked; salvar(); render(); });
  const av=$("#btnAvancar"), vo=$("#btnVoltar");
  if(av) av.onclick=()=>{ S.blocoAtual=Math.min(S.blocoAtual+1,D.roteiro.length-1); salvar(); render(); };
  if(vo) vo.onclick=()=>{ S.blocoAtual=Math.max(S.blocoAtual-1,0); salvar(); render(); };
  const f=$("#formOcorrencia");
  if(f) f.onsubmit=e=>{ e.preventDefault();
    S.ocorrencias.unshift({quando:"Agora, na demonstração", texto:$("#txtOcorrencia").value.trim(), gravidade:"Média"});
    salvar(); render(); };
  if(view==="configuracoes") ligarConfiguracoes();
}
function fecharMenu(){ $("#menu").classList.remove("aberto"); $("#veu").classList.remove("on"); $("#btnMenu").setAttribute("aria-expanded","false"); }
aplicarConfig();
$("#btnMenu").onclick=()=>{ const m=$("#menu"); m.classList.toggle("aberto"); $("#veu").classList.toggle("on",m.classList.contains("aberto")); $("#btnMenu").setAttribute("aria-expanded",m.classList.contains("aberto")); };
$("#veu").onclick=fecharMenu;
$("#btnReset").onclick=()=>{ localStorage.removeItem(KEY); localStorage.removeItem(CFGKEY); location.hash="#painel"; location.reload(); };
window.addEventListener("hashchange", render);
render();
})();
