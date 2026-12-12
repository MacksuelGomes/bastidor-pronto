(function(){
"use strict";
const D = window.BP_DADOS, KEY = "bastidor-pronto-demo-v1";
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || null; } catch(e){ S = null; }
if(!S || !S.escala) S = JSON.parse(JSON.stringify({escala:D.escala, feitos:{}, blocoAtual:1, ocorrencias:D.ocorrencias}));
const salvar = () => { try{ localStorage.setItem(KEY, JSON.stringify(S)); }catch(e){} };
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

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

const views = {
  painel(){
    const p = pendencias(), pct = Math.round(feitosCheck()/totalCheck*100);
    return `<section class="hero"><p class="quando">Próximo culto · ${esc(proximoDomingo())}</p>
      <h1>${esc(D.evento.nome)}</h1>
      <p>Equipe chega às ${esc(D.evento.chegada)} · culto às ${esc(D.evento.inicio)} · ${esc(D.evento.local)}</p></section>
      <div class="grade">
        <div class="kpi"><b>${confirmados()}/${S.escala.length}</b><span>funções confirmadas</span></div>
        <div class="kpi ${pct<100?"alerta":""}"><b>${pct}%</b><span>checklist pré-live (${feitosCheck()}/${totalCheck})</span></div>
        <div class="kpi ${p.length?"ruim":""}"><b>${p.length}</b><span>pendências na escala</span></div>
        <div class="kpi"><b>${D.roteiro.length}</b><span>blocos no roteiro</span></div>
      </div>
      <h2>O que falta resolver</h2><div class="card">${
        p.length ? p.map(e=>`<div class="linha"><div><strong>${esc(e.funcao)}</strong><small>${esc(e.nome)} · chegada ${esc(e.chegada)}</small></div>${pill(e.status)}</div>`).join("")
        : "<p>Escala completa e confirmada. Bom culto!</p>"}
      </div>
      <p><a class="btn" href="#checklist" style="text-decoration:none;display:inline-block">Abrir checklist pré-live</a>
      <a class="btn sec" href="#roteiro" style="text-decoration:none;display:inline-block">Ver roteiro</a></p>`;
  },
  escala(){
    return `<h1>Escala da equipe</h1><p class="sub">${esc(D.evento.nome)} · ${esc(proximoDomingo())}. Toque para confirmar presença — na versão real, cada voluntário confirma pelo próprio celular.</p>
    <div class="card">${S.escala.map((e,i)=>`<div class="linha"><div><strong>${esc(e.funcao)}</strong><small>${esc(e.nome)} · chegada ${esc(e.chegada)}</small></div>
      <div style="display:flex;gap:.4rem;align-items:center">${pill(e.status)}
      ${e.status!=="vaga"?`<button class="btn ${e.status==="confirmado"?"sec":""}" data-confirmar="${i}">${e.status==="confirmado"?"Desfazer":"Confirmar"}</button>`:""}</div></div>`).join("")}</div>
    <p class="sub">Vaga aberta? Na versão real o líder convida o próximo voluntário da função com um toque, sem caçar gente no grupo.</p>`;
  },
  checklist(){
    const pct = Math.round(feitosCheck()/totalCheck*100);
    return `<h1>Checklist pré-live</h1><p class="sub">O que derruba live quase sempre é item esquecido, não equipamento caro.</p>
    <div class="card"><strong>${feitosCheck()} de ${totalCheck} itens (${pct}%)</strong><div class="barra" style="margin-top:.5rem"><i style="width:${pct}%"></i></div>
    ${pct===100?'<p style="color:var(--ok);font-weight:700">Tudo conferido. Pode entrar no ar.</p>':""}</div>
    ${D.checklist.map(g=>`<h2>${esc(g.grupo)}</h2><div class="card">${g.itens.map(item=>{
      const id = g.grupo+"|"+item, feito = !!S.feitos[id];
      return `<label class="item ${feito?"feito":""}"><input type="checkbox" data-check="${esc(id)}" ${feito?"checked":""}><span>${esc(item)}</span></label>`;
    }).join("")}</div>`).join("")}`;
  },
  roteiro(){
    return `<h1>Roteiro do culto</h1><p class="sub">Tempos e responsáveis por bloco. Avance o bloco atual durante o culto para a equipe inteira saber onde está.</p>
    <div class="roteiro">${D.roteiro.map((b,i)=>`<div class="bloco ${i===S.blocoAtual?"agora":i<S.blocoAtual?"passou":""}">
      <time>${esc(b.hora)}</time><div style="flex:1"><strong>${esc(b.bloco)}</strong><small>${esc(b.resp)} · ${esc(b.dur)}${i===S.blocoAtual?" · AGORA":""}</small></div></div>`).join("")}</div>
    <p><button class="btn" id="btnAvancar" ${S.blocoAtual>=D.roteiro.length-1?"disabled":""}>Avançar bloco</button>
    <button class="btn sec" id="btnVoltar" ${S.blocoAtual<=0?"disabled":""}>Voltar</button></p>`;
  },
  ocorrencias(){
    return `<h1>Ocorrências</h1><p class="sub">Registre o que deu errado para não repetir no próximo domingo.</p>
    <div class="card">${S.ocorrencias.map(o=>`<div class="linha"><div><strong>${esc(o.quando)}</strong><small>${esc(o.texto)}</small></div>
      <span class="pill ${o.gravidade==="Alta"?"p-vaga":o.gravidade==="Média"?"p-wait":"p-ok"}">${esc(o.gravidade)}</span></div>`).join("")}</div>
    <form id="formOcorrencia" class="card"><h2 style="margin-top:0">Nova ocorrência</h2>
      <textarea id="txtOcorrencia" rows="3" required placeholder="Ex.: cabo HDMI da câmera 2 falhando, trocar antes do próximo culto"></textarea>
      <p><button class="btn" type="submit">Registrar</button></p></form>`;
  },
  voluntarios(){
    return `<h1>Voluntários</h1><p class="sub">Quem serve, em quê, e quantos domingos seguidos — para ninguém carregar a mídia sozinho.</p>
    <div class="card">${D.voluntarios.map(v=>`<div class="linha"><div><strong>${esc(v.nome)}</strong><small>${esc(v.funcoes)} · ${esc(v.nivel)}</small></div>
      <span class="pill ${v.domingos>=3?"p-vaga":v.domingos===2?"p-wait":"p-ok"}">${v.domingos===0?"de folga":v.domingos+" domingo(s) seguidos"}</span></div>`).join("")}</div>
    <p class="sub">Quem está há 3 domingos seguidos aparece em vermelho: hora de rodar a escala e cuidar de quem serve.</p>`;
  }
};

function render(){
  const view = (location.hash||"#painel").slice(1);
  const fn = views[view] || views.painel;
  $("#app").innerHTML = fn();
  document.querySelectorAll("#menu a").forEach(a=>a.classList.toggle("ativo", a.dataset.view===view));
  fecharMenu();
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
