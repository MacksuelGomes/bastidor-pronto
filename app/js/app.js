(function(){
"use strict";
const D = window.BP_DADOS, KEY = "bastidor-pronto-demo-v2";
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || null; } catch(e){ S = null; }
if(!S || !S.escala) S = JSON.parse(JSON.stringify({escala:D.escala, feitos:{}, blocoAtual:1, ocorrencias:D.ocorrencias}));
const salvar = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nomeMin = id => (D.ministerios.find(m=>m.id===id)||{}).nome || id;
// Filtro por ministério, independente em cada tela
const filtro = { escala:"todos", checklist:"todos", voluntarios:"todos" };

function proximoDomingo(){
  const hoje = new Date(); const d = new Date(hoje);
  d.setDate(d.getDate() + ((7 - d.getDay()) % 7 || 7));
  return d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
}
const totalCheck = D.checklist.reduce((a,g)=>a+g.itens.length,0);
const feitosCheck = () => Object.values(S.feitos).filter(Boolean).length;
const confirmados = () => S.escala.filter(e=>e.status==="confirmado").length;
const pendencias = () => S.escala.filter(e=>e.status!=="confirmado");

function pill(status){
  if(status==="confirmado") return '<span class="pill p-ok">Confirmado</span>';
  if(status==="vaga") return '<span class="pill p-vaga">Vaga aberta</span>';
  return '<span class="pill p-wait">Aguardando</span>';
}
function chips(view){
  const btn = (id,nome)=>`<button type="button" class="chip ${filtro[view]===id?"on":""}" data-filtro="${view}|${id}">${esc(nome)}</button>`;
  return `<div class="chips" role="group" aria-label="Filtrar por ministério">${btn("todos","Todos os ministérios")}${D.ministerios.map(m=>btn(m.id,m.nome)).join("")}</div>`;
}
// Agrupa itens (com .ministerio) na ordem oficial dos ministérios, respeitando o filtro
function agrupar(itens, view){
  return D.ministerios
    .filter(m=>filtro[view]==="todos" || filtro[view]===m.id)
    .map(m=>({ ministerio:m, itens:itens.filter(i=>i.ministerio===m.id) }))
    .filter(g=>g.itens.length);
}

const views = {
  painel(){
    const p = pendencias(), pct = Math.round(feitosCheck()/totalCheck*100);
    const porMinisterio = D.ministerios.map(m=>{
      const escM = S.escala.filter(e=>e.ministerio===m.id);
      const conf = escM.filter(e=>e.status==="confirmado").length;
      return { m, conf, total:escM.length, pend:escM.length-conf };
    }).filter(x=>x.total);
    return `<section class="hero"><p class="quando">Próximo culto · ${esc(proximoDomingo())}</p>
      <h1>${esc(D.evento.nome)}</h1>
      <p>Equipes chegam a partir das 17h00 · culto às ${esc(D.evento.inicio)} · ${esc(D.evento.local)}</p>
      <p>${D.ministerios.length} ministérios escalados: da recepção à transmissão.</p></section>
      <div class="grade">
        <div class="kpi"><b>${confirmados()}/${S.escala.length}</b><span>funções confirmadas na igreja toda</span></div>
        <div class="kpi ${pct<100?"alerta":""}"><b>${pct}%</b><span>checklists por área (${feitosCheck()}/${totalCheck})</span></div>
        <div class="kpi ${p.length?"ruim":""}"><b>${p.length}</b><span>pendências na escala</span></div>
        <div class="kpi"><b>${D.voluntarios.length}</b><span>voluntários em ${D.ministerios.length} ministérios</span></div>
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
      <a class="btn sec" href="#escala" style="text-decoration:none;display:inline-block">Ver escala</a></p>`;
  },
  escala(){
    const grupos = agrupar(S.escala.map((e,i)=>({...e,_i:i})), "escala");
    return `<h1>Escala da igreja toda</h1><p class="sub">${esc(D.evento.nome)} · ${esc(proximoDomingo())}. Mídia, louvor, recepção, infantil e todos os ministérios no mesmo lugar. Toque para confirmar presença — na versão real, cada voluntário confirma pelo próprio celular.</p>
    ${chips("escala")}
    ${grupos.map(g=>`<h2 class="min">${esc(g.ministerio.nome)}</h2><div class="card">${g.itens.map(e=>`<div class="linha"><div><strong>${esc(e.funcao)}</strong><small>${esc(e.nome)} · chegada ${esc(e.chegada)}</small></div>
      <div style="display:flex;gap:.4rem;align-items:center">${pill(e.status)}
      ${e.status!=="vaga"?`<button class="btn ${e.status==="confirmado"?"sec":""}" data-confirmar="${e._i}">${e.status==="confirmado"?"Desfazer":"Confirmar"}</button>`:""}</div></div>`).join("")}</div>`).join("")}
    <p class="sub">Vaga aberta em qualquer ministério? Na versão real o líder convida o próximo voluntário da função com um toque, sem caçar gente no grupo.</p>`;
  },
  checklist(){
    const grupos = agrupar(D.checklist, "checklist");
    const visiveis = grupos.flatMap(g=>g.itens);
    const totalVis = visiveis.reduce((a,g)=>a+g.itens.length,0);
    const feitosVis = visiveis.reduce((a,g)=>a+g.itens.filter(item=>S.feitos[g.ministerio+"|"+g.grupo+"|"+item]).length,0);
    const pct = totalVis ? Math.round(feitosVis/totalVis*100) : 0;
    return `<h1>Checklists por área</h1><p class="sub">Cada ministério com o seu passo a passo antes do culto. O checklist técnico da mídia e do som continua detalhado — é ele que evita a live sem áudio.</p>
    ${chips("checklist")}
    <div class="card"><strong>${feitosVis} de ${totalVis} itens (${pct}%)${filtro.checklist!=="todos"?" · "+esc(nomeMin(filtro.checklist)):" na igreja toda"}</strong><div class="barra" style="margin-top:.5rem"><i style="width:${pct}%"></i></div>
    ${pct===100?'<p style="color:var(--ok);font-weight:700">Tudo conferido. Bom culto!</p>':""}</div>
    ${grupos.map(g=>`<h2 class="min">${esc(g.ministerio.nome)}</h2>${g.itens.map(gr=>`<h3 class="subgrupo">${esc(gr.grupo)}</h3><div class="card">${gr.itens.map(item=>{
      const id = gr.ministerio+"|"+gr.grupo+"|"+item, feito = !!S.feitos[id];
      return `<label class="item ${feito?"feito":""}"><input type="checkbox" data-check="${esc(id)}" ${feito?"checked":""}><span>${esc(item)}</span></label>`;
    }).join("")}</div>`).join("")}`).join("")}`;
  },
  roteiro(){
    return `<h1>Roteiro do culto</h1><p class="sub">Tempos e ministérios responsáveis por bloco. Avance o bloco atual durante o culto para a igreja inteira saber onde está.</p>
    <div class="roteiro">${D.roteiro.map((b,i)=>`<div class="bloco ${i===S.blocoAtual?"agora":i<S.blocoAtual?"passou":""}">
      <time>${esc(b.hora)}</time><div style="flex:1"><strong>${esc(b.bloco)}</strong><small>${esc(b.resp)} · ${esc(b.dur)}${i===S.blocoAtual?" · AGORA":""}</small></div></div>`).join("")}</div>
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
    const grupos = agrupar(D.voluntarios, "voluntarios");
    const sobrecarregados = D.voluntarios.filter(v=>v.domingos>=3);
    return `<h1>Voluntários da igreja toda</h1><p class="sub">Quem serve, em qual ministério, e quantos domingos seguidos — da mídia à recepção, para ninguém carregar o culto sozinho.</p>
    ${chips("voluntarios")}
    ${sobrecarregados.length?`<div class="card alerta-card"><strong>⚠ ${sobrecarregados.length} voluntário(s) há 3+ domingos seguidos:</strong> ${sobrecarregados.map(v=>esc(v.nome)+" ("+esc(nomeMin(v.ministerio))+")").join(", ")}. Hora de rodar a escala e cuidar de quem serve.</div>`:""}
    ${grupos.map(g=>`<h2 class="min">${esc(g.ministerio.nome)} <span class="contagem">${g.itens.length} voluntário(s)</span></h2><div class="card">${g.itens.map(v=>`<div class="linha"><div><strong>${esc(v.nome)}</strong><small>${esc(v.funcoes)} · ${esc(v.nivel)}</small></div>
      <span class="pill ${v.domingos>=3?"p-vaga":v.domingos===2?"p-wait":"p-ok"}">${v.domingos===0?"de folga":v.domingos+" domingo(s) seguidos"}</span></div>`).join("")}</div>`).join("")}`;
  }
};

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
}
function fecharMenu(){ $("#menu").classList.remove("aberto"); $("#veu").classList.remove("on"); $("#btnMenu").setAttribute("aria-expanded","false"); }
$("#igrejaNome").textContent = D.igreja;
$("#btnMenu").onclick=()=>{ const m=$("#menu"); m.classList.toggle("aberto"); $("#veu").classList.toggle("on",m.classList.contains("aberto")); $("#btnMenu").setAttribute("aria-expanded",m.classList.contains("aberto")); };
$("#veu").onclick=fecharMenu;
$("#btnReset").onclick=()=>{ localStorage.removeItem(KEY); location.hash="#painel"; location.reload(); };
window.addEventListener("hashchange", render);
render();
})();
