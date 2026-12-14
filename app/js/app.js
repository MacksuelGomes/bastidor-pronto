(function(){
"use strict";
const D=window.BP_DADOS, KEY="bastidor-pronto-v3";
const clone=o=>JSON.parse(JSON.stringify(o));
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?"":s).replace(/[&<>\"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const DIAS=["domingo","segunda","terça","quarta","quinta","sexta","sábado"];
const DIAS_CURTO=["dom","seg","ter","qua","qui","sex","sáb"];
const NIVEIS=["Iniciante","Em treinamento","Experiente","Líder"];
const nivelPeso=n=>({Líder:4,Experiente:3,"Em treinamento":2,Iniciante:1}[n]||1);

function estadoPadrao(){
  return {
    versao:3, igreja:D.igreja, cidade:D.cidade, cor:D.cor, logo:"",
    culto:clone(D.culto), dataCulto:"", ministerios:clone(D.ministerios),
    voluntarios:clone(D.voluntarios),
    escala:D.escalaSeed.map(s=>({ministerio:s[0],funcao:s[1],voluntarioId:s[2],status:s[3],presenca:""})),
    feitos:{}, checklistExtra:[], roteiro:clone(D.roteiro),
    roteiroEstado:{blocoAtual:0,iniciadoEm:0,pausadoEm:0,acumuladoMs:0,reais:{}},
    equipamentos:clone(D.equipamentos), ocorrencias:clone(D.ocorrencias),
    mensagens:clone(D.mensagens), implantacaoFeitos:{}, historico:[], exemplo:true
  };
}
let S;
try{ S=JSON.parse(localStorage.getItem(KEY))||null; }catch(e){ S=null; }
if(!S||S.versao!==3){
  S=estadoPadrao();
  // Migração: personalização antiga (config v1) e demo v2, sem perder o que a igreja já ajustou.
  try{
    const cfg=JSON.parse(localStorage.getItem("bastidor-pronto-config-v1"));
    if(cfg){
      if(cfg.igrejaNome) S.igreja=cfg.igrejaNome;
      if(cfg.cidade) S.cidade=cfg.cidade;
      if(/^#[0-9a-fA-F]{6}$/.test(cfg.cor||"")) S.cor=cfg.cor;
      if(cfg.logo&&String(cfg.logo).startsWith("data:image/")) S.logo=cfg.logo;
      if(/^\d{2}:\d{2}$/.test(cfg.horarioCulto||"")) S.culto.horario=cfg.horarioCulto;
      if(Array.isArray(cfg.ministerios)) cfg.ministerios.forEach(cm=>{
        const m=S.ministerios.find(x=>x.id===cm.id); if(!m) return;
        if(cm.nome) m.nome=cm.nome; m.ativo=cm.ativo!==false;
        if(Array.isArray(cm.funcoes)&&cm.funcoes.length)
          m.funcoes=cm.funcoes.map(f=>{ const ex=m.funcoes.find(x=>x.nome===f); return ex||{nome:f,critica:false,chegadaMin:30}; });
      });
    }
    const demo=JSON.parse(localStorage.getItem("bastidor-pronto-demo-v2"));
    if(demo&&demo.feitos) Object.keys(demo.feitos).forEach(k=>{ if(demo.feitos[k]) S.feitos[k]=true; });
    if(demo&&Array.isArray(demo.ocorrencias)&&demo.ocorrencias.length)
      S.ocorrencias=demo.ocorrencias.map((o,i)=>({id:"om"+i,quando:o.quando||"",ministerio:"",texto:o.texto||"",gravidade:o.gravidade||"Média",status:"Aberta",acao:""}));
  }catch(e){}
  salvar();
}
function salvar(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){ toast("Não consegui salvar neste aparelho (espaço cheio?). Faça backup na aba Guia."); } }

/* ---------- utilidades de culto/escala ---------- */
const minsAtivos=()=>S.ministerios.filter(m=>m.ativo);
const minPorId=id=>S.ministerios.find(m=>m.id===id);
const nomeMin=id=>(minPorId(id)||{}).nome||id||"Geral";
const volPorId=id=>S.voluntarios.find(v=>v.id===id);
const funcaoDe=(mid,nome)=>{ const m=minPorId(mid); return m?m.funcoes.find(f=>f.nome===nome):null; };
function sincronizarEscala(){
  const validas=new Set();
  minsAtivos().forEach(m=>m.funcoes.forEach(f=>validas.add(m.id+"|"+f.nome)));
  S.escala=(S.escala||[]).filter(e=>validas.has(e.ministerio+"|"+e.funcao));
  minsAtivos().forEach(m=>m.funcoes.forEach(f=>{
    if(!S.escala.some(e=>e.ministerio===m.id&&e.funcao===f.nome))
      S.escala.push({ministerio:m.id,funcao:f.nome,voluntarioId:"",status:"vaga",presenca:""});
  }));
  S.escala.forEach(e=>{ if(!e.voluntarioId||!volPorId(e.voluntarioId)){ e.voluntarioId=""; if(e.status!=="vaga") e.status="vaga"; } });
}
function proximaDataCulto(){
  if(S.dataCulto){ const d=new Date(S.dataCulto+"T12:00:00"); if(!isNaN(d)) return d; }
  const hoje=new Date(); const d=new Date(hoje.getFullYear(),hoje.getMonth(),hoje.getDate(),12);
  let delta=(S.culto.diaSemana-d.getDay()+7)%7;
  const [h,m]=S.culto.horario.split(":").map(Number);
  if(delta===0 && (hoje.getHours()*60+hoje.getMinutes())>h*60+m+120) delta=7;
  d.setDate(d.getDate()+delta); return d;
}
const dataFmt=d=>d.toLocaleDateString("pt-BR",{weekday:"long",day:"numeric",month:"long"});
const dataCurta=d=>d.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric"});
function horaDeslocada(hhmm,minutos){
  const [h,m]=hhmm.split(":").map(Number); let t=((h*60+m+minutos)%1440+1440)%1440;
  return String(Math.floor(t/60)).padStart(2,"0")+"h"+String(t%60).padStart(2,"0");
}
const chegadaDe=e=>{ const f=funcaoDe(e.ministerio,e.funcao); return horaDeslocada(S.culto.horario,-(f?f.chegadaMin:S.culto.chegadaMin)); };
function conflitos(){
  const porVol={};
  S.escala.forEach(e=>{ if(e.voluntarioId&&e.status!=="recusou") (porVol[e.voluntarioId]=porVol[e.voluntarioId]||[]).push(e); });
  return Object.entries(porVol).filter(([,l])=>l.length>1)
    .map(([id,l])=>({voluntario:volPorId(id),itens:l}));
}
function problemasEscala(){
  const out=[]; const dia=proximaDataCulto().getDay();
  conflitos().forEach(c=>out.push({tipo:"conflito",texto:c.voluntario.nome+" está em "+c.itens.length+" funções no mesmo culto: "+c.itens.map(e=>e.funcao).join(" + ")+"."}));
  S.escala.forEach(e=>{
    const f=funcaoDe(e.ministerio,e.funcao), v=volPorId(e.voluntarioId);
    if(e.status==="vaga") out.push({tipo:f&&f.critica?"critica":"vaga",texto:(f&&f.critica?"Função crítica vazia: ":"Vaga aberta: ")+e.funcao+" ("+nomeMin(e.ministerio)+")."});
    if(e.status==="recusou"&&v) out.push({tipo:"recusou",texto:v.nome+" recusou "+e.funcao+" — precisa de substituto."});
    if(v&&e.status!=="recusou"){
      if(Array.isArray(v.dias)&&v.dias.length&&!v.dias.includes(dia))
        out.push({tipo:"indisponivel",texto:v.nome+" não marcou disponibilidade para "+DIAS[dia]+" ("+e.funcao+")."});
      if(v.seguidos>=3) out.push({tipo:"sobrecarga",texto:v.nome+" vem de "+v.seguidos+" cultos seguidos — risco de cansaço ("+e.funcao+")."});
      if(!v.funcoes.includes(e.funcao)) out.push({tipo:"fora-da-funcao",texto:v.nome+" está em "+e.funcao+", fora das funções cadastradas dele(a)."});
    }
  });
  return out;
}
function candidatos(e){
  const dia=proximaDataCulto().getDay();
  const ocupados=new Set(S.escala.filter(x=>x!==e&&x.voluntarioId&&x.status!=="recusou").map(x=>x.voluntarioId));
  return S.voluntarios
    .filter(v=>v.ministerio===e.ministerio||v.funcoes.includes(e.funcao))
    .map(v=>{
      let nota=0; const motivos=[];
      if(v.funcoes.includes(e.funcao)){ nota+=40; motivos.push("sabe a função"); }
      if(v.ministerio===e.ministerio){ nota+=15; motivos.push("é do ministério"); }
      if(!v.dias||!v.dias.length||v.dias.includes(dia)){ nota+=20; motivos.push("disponível no dia"); } else nota-=60;
      if(ocupados.has(v.id)) nota-=80; else { nota+=10; motivos.push("livre neste culto"); }
      nota+=nivelPeso(v.nivel)*4; nota-=Math.min(v.seguidos,5)*6;
      if(v.seguidos>=3) motivos.push("atenção: "+v.seguidos+" seguidos");
      return {v,nota,motivos};
    }).sort((a,b)=>b.nota-a.nota);
}
function checklistCompleto(){
  const base=D.checklist.filter(g=>minsAtivos().some(m=>m.id===g.ministerio))
    .map(g=>({ministerio:g.ministerio,grupo:g.grupo,itens:g.itens.map(i=>({...i}))}));
  (S.checklistExtra||[]).forEach(x=>{
    let g=base.find(b=>b.ministerio===x.ministerio&&b.grupo===x.grupo);
    if(!g){ g={ministerio:x.ministerio,grupo:x.grupo,itens:[]}; base.push(g); }
    g.itens.push({t:x.t,fase:x.fase||"pre",antesMin:x.antesMin==null?30:x.antesMin,pronto:x.pronto||"",extraId:x.id});
  });
  return base;
}
const chaveCheck=(g,i)=>g.ministerio+"|"+g.grupo+"|"+i.t;
function progressoChecklist(){
  const grupos=checklistCompleto(); let total=0,feitos=0;
  grupos.forEach(g=>g.itens.forEach(i=>{ total++; if(S.feitos[chaveCheck(g,i)]) feitos++; }));
  return {total,feitos,pct:total?Math.round(feitos/total*100):0};
}
function prontidao(){
  const total=S.escala.length||1;
  const confirmados=S.escala.filter(e=>e.status==="confirmado").length;
  const criticas=S.escala.filter(e=>{const f=funcaoDe(e.ministerio,e.funcao);return f&&f.critica;});
  const critOk=criticas.filter(e=>e.status==="confirmado").length;
  const chk=progressoChecklist();
  const confConflitos=conflitos().length;
  let p=Math.round((confirmados/total)*55 + (criticas.length?critOk/criticas.length:1)*25 + (chk.pct/100)*20);
  p-=confConflitos*8;
  return Math.max(0,Math.min(100,p));
}
function pill(status){
  return {confirmado:'<span class="pill p-ok">Confirmado</span>',aguardando:'<span class="pill p-wait">Aguardando</span>',
    recusou:'<span class="pill p-vaga">Recusou · substituto</span>',vaga:'<span class="pill p-vaga">Vaga aberta</span>'}[status]||status;
}
function toast(msg){
  const t=document.createElement("div"); t.className="toast"; t.textContent=msg; document.body.appendChild(t);
  setTimeout(()=>t.remove(),3200);
}
async function copiar(texto,okMsg){
  try{ await navigator.clipboard.writeText(texto); toast(okMsg||"Copiado. É só colar no WhatsApp."); }
  catch(e){
    const ta=document.createElement("textarea"); ta.value=texto; document.body.appendChild(ta);
    ta.select(); try{document.execCommand("copy"); toast(okMsg||"Copiado.");}catch(_){ toast("Não consegui copiar automaticamente."); }
    ta.remove();
  }
}
function baixar(nome,conteudo,tipo){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([conteudo],{type:tipo||"application/json"}));
  a.download=nome; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
const filtro={escala:"todos",checklist:"todos",voluntarios:"todos",confirmacoes:"todos"};
let buscaVol="";
function chips(view){
  const btn=(id,nome)=>`<button type="button" class="chip ${filtro[view]===id?"on":""}" data-filtro="${view}|${id}">${esc(nome)}</button>`;
  return `<div class="chips">${btn("todos","Todos")}${minsAtivos().map(m=>btn(m.id,m.nome)).join("")}</div>`;
}
function aplicarIdentidade(){
  const r=document.documentElement.style;
  r.setProperty("--navy",S.cor);
  const n=parseInt(S.cor.slice(1),16);
  const claro=[n>>16,n>>8&255,n&255].map(v=>Math.round(v+(255-v)*.22));
  r.setProperty("--navy2","#"+claro.map(v=>v.toString(16).padStart(2,"0")).join(""));
  $("#igrejaNome").textContent=S.igreja+(S.cidade?" · "+S.cidade:"");
  const ini=S.igreja.replace(/^(Igreja|Comunidade|Ministério)\s+/i,"").split(/\s+/).filter(Boolean).slice(0,2).map(p=>p[0].toUpperCase()).join("")||"BP";
  $("#iniciaisIgreja").textContent=ini;
  $("#seloProntidao").textContent="Prontidão "+prontidao()+"%";
  document.title=S.igreja+" — Bastidor Pronto";
}

/* ---------- HOJE ---------- */
function viewHoje(){
  sincronizarEscala();
  const data=proximaDataCulto(), p=prontidao(), chk=progressoChecklist();
  const conf=S.escala.filter(e=>e.status==="confirmado").length;
  const aguard=S.escala.filter(e=>e.status==="aguardando").length;
  const vagas=S.escala.filter(e=>e.status==="vaga"||e.status==="recusou").length;
  const critVagas=S.escala.filter(e=>{const f=funcaoDe(e.ministerio,e.funcao);return f&&f.critica&&(e.status==="vaga"||e.status==="recusou");}).length;
  const probs=problemasEscala();
  const equipAlerta=S.equipamentos.filter(eq=>eq.estado!=="Funcionando"||manutencaoVencendo(eq));
  const ocAbertas=S.ocorrencias.filter(o=>o.status==="Aberta");
  const prioridades=[];
  probs.filter(x=>x.tipo==="critica"||x.tipo==="conflito"||x.tipo==="recusou").forEach(x=>prioridades.push({t:x.texto,link:"#escala",acao:"Resolver na escala"}));
  if(aguard) prioridades.push({t:aguard+" confirmação(ões) aguardando resposta.",link:"#confirmacoes",acao:"Cobrar quem não respondeu"});
  probs.filter(x=>x.tipo==="sobrecarga"||x.tipo==="indisponivel").forEach(x=>prioridades.push({t:x.texto,link:"#escala",acao:"Avaliar troca"}));
  if(chk.pct<100) prioridades.push({t:"Checklist em "+chk.pct+"% ("+chk.feitos+"/"+chk.total+" itens).",link:"#checklist",acao:"Continuar checklist"});
  equipAlerta.forEach(eq=>prioridades.push({t:"Equipamento em atenção: "+eq.nome+(eq.obs?" — "+eq.obs:""),link:"#ocorrencias",acao:"Ver equipamentos"}));
  if(ocAbertas.length) prioridades.push({t:ocAbertas.length+" ocorrência(s) aberta(s) de cultos anteriores.",link:"#ocorrencias",acao:"Tratar ocorrências"});
  const ordemDia=[
    ["1 · Fechar a escala","Sem vaga crítica, sem conflito, sem sobrecarregar os mesmos.","#escala"],
    ["2 · Confirmar todo mundo","Mensagem pronta no WhatsApp; cobrar só quem não respondeu.","#confirmacoes"],
    ["3 · Rodar o checklist","Cada ministério na ordem, com horário e critério de pronto.","#checklist"],
    ["4 · Conduzir o roteiro ao vivo","Bloco atual, tempo restante e previsão de término.","#roteiro"],
    ["5 · Registrar e arquivar","Ocorrências, presença e histórico para o próximo culto ser melhor.","#relatorios"]
  ];
  return `
  <section class="hero">
    <p class="quando">${esc(dataFmt(data))} · início ${horaDeslocada(S.culto.horario,0)} · equipes a partir de ${horaDeslocada(S.culto.horario,-60)}</p>
    <h1>${esc(S.culto.nome)}</h1>
    <p>${esc(S.culto.local)}${S.culto.tema?" · "+esc(S.culto.tema):""}</p>
    <div class="prontidao">
      <div class="anel" style="--p:${p}"><i>${p}%</i></div>
      <div><strong>Prontidão do culto</strong><p style="margin:.2rem 0">${p>=90?"Quase tudo fechado. Confira as prioridades abaixo e bom culto!":p>=70?"Bem encaminhado — faltam confirmações e/ou checklist.":p>=45?"Ainda há vagas e confirmações pendentes. Comece pelas prioridades.":"Escala ainda aberta. Feche as funções críticas primeiro."}</p>
      <p style="margin:.2rem 0;font-size:.85rem">Conta confirmações, funções críticas e checklist; conflito derruba a nota.</p></div>
    </div>
  </section>
  ${S.exemplo?`<div class="card aviso-card"><strong>Você está vendo dados de exemplo.</strong> Personalize a igreja, apague os exemplos e cadastre sua equipe na aba <a href="#guia">Guia</a> — leva uma semana de implantação guiada, 10 minutos por dia.</div>`:""}
  <div class="grade">
    <div class="kpi ${conf===S.escala.length?"bom":""}"><b>${conf}/${S.escala.length}</b><span>confirmados na escala</span></div>
    <div class="kpi ${aguard?"alerta":"bom"}"><b>${aguard}</b><span>aguardando resposta</span></div>
    <div class="kpi ${critVagas?"ruim":vagas?"alerta":"bom"}"><b>${vagas}</b><span>vagas/recusas (${critVagas} crítica${critVagas===1?"":"s"})</span></div>
    <div class="kpi ${chk.pct===100?"bom":""}"><b>${chk.pct}%</b><span>checklist (${chk.feitos}/${chk.total})</span></div>
    <div class="kpi ${ocAbertas.length?"alerta":"bom"}"><b>${ocAbertas.length}</b><span>ocorrências abertas</span></div>
    <div class="kpi"><b>${S.voluntarios.length}</b><span>voluntários cadastrados</span></div>
  </div>
  <h2>Prioridades agora</h2>
  ${prioridades.length?prioridades.slice(0,8).map(x=>`<div class="card"><div class="linha" style="border:0;padding:0"><div>${esc(x.t)}</div><a class="btn mini sec" href="${x.link}">${esc(x.acao)}</a></div></div>`).join(""):'<div class="card"><strong>Tudo fechado.</strong> Escala confirmada, checklist completo e nenhuma ocorrência aberta. Bom culto!</div>'}
  <h2>A ordem que funciona</h2>
  <div class="card">${ordemDia.map(o=>`<div class="linha"><div><strong>${o[0]}</strong><small>${o[1]}</small></div><a class="btn mini" href="${o[2]}">Abrir</a></div>`).join("")}</div>
  <h2>Dados do próximo culto</h2>
  <form class="card grade-form" id="formCulto">
    <label class="campo"><span>Nome do culto</span><input type="text" name="nome" value="${esc(S.culto.nome)}" required></label>
    <label class="campo"><span>Data (vazio = próximo ${DIAS[S.culto.diaSemana]})</span><input type="date" name="data" value="${esc(S.dataCulto||"")}"></label>
    <label class="campo"><span>Horário de início</span><input type="time" name="horario" value="${esc(S.culto.horario)}" required></label>
    <label class="campo"><span>Dia da semana padrão</span><select name="diaSemana">${DIAS.map((d,i)=>`<option value="${i}" ${S.culto.diaSemana===i?"selected":""}>${d}</option>`).join("")}</select></label>
    <label class="campo"><span>Local</span><input type="text" name="local" value="${esc(S.culto.local)}"></label>
    <label class="campo"><span>Tema / pregador (opcional)</span><input type="text" name="tema" value="${esc(S.culto.tema||"")}"></label>
    <div><button class="btn" type="submit">Salvar culto</button></div>
  </form>`;
}
function manutencaoVencendo(eq){
  if(!eq.manutencao) return false;
  const d=new Date(eq.manutencao+"T12:00:00"); if(isNaN(d)) return false;
  return (d-new Date())/864e5<=14;
}

/* ---------- ESCALA ---------- */
function textoEscala(){
  const data=proximaDataCulto();
  let t="*"+S.culto.nome+"* — "+dataFmt(data)+", início "+horaDeslocada(S.culto.horario,0)+"\n"+S.igreja+"\n";
  minsAtivos().forEach(m=>{
    const itens=S.escala.filter(e=>e.ministerio===m.id); if(!itens.length) return;
    t+="\n*"+m.nome+"*\n";
    itens.forEach(e=>{ const v=volPorId(e.voluntarioId);
      t+="• "+e.funcao+": "+(v?v.nome:"VAGA ABERTA")+" (chegada "+chegadaDe(e)+")"+(e.status==="confirmado"?" ✓":e.status==="aguardando"?" — aguardando confirmação":"")+"\n"; });
  });
  t+="\nQuem não puder, avise hoje para acharmos substituto. Deus abençoe!";
  return t;
}
function viewEscala(){
  sincronizarEscala();
  const probs=problemasEscala();
  const grupos=minsAtivos().filter(m=>filtro.escala==="todos"||filtro.escala===m.id);
  return `
  <h1>Escala inteligente</h1>
  <p class="sub">${esc(S.culto.nome)} · ${esc(dataFmt(proximaDataCulto()))}. O app avisa conflito, vaga crítica, indisponibilidade e sobrecarga — e sugere o melhor substituto.</p>
  <div class="acoes">
    <button class="btn ouro" id="btnAutoEscala" type="button">Montar escala automaticamente</button>
    <button class="btn sec" id="btnCopiarEscala" type="button">Copiar escala p/ WhatsApp</button>
    <button class="btn sec" id="btnCsvEscala" type="button">Exportar CSV</button>
    <button class="btn sec" onclick="window.print()" type="button">Imprimir</button>
    <a class="btn sec" href="#confirmacoes">Ir para confirmações</a>
  </div>
  ${probs.length?`<div class="card alerta-card"><strong>${probs.length} ponto(s) de atenção</strong>${probs.map(p=>`<div class="linha"><div>${esc(p.texto)}</div><span class="pill ${p.tipo==="critica"||p.tipo==="conflito"?"p-vaga":"p-wait"}">${esc(p.tipo)}</span></div>`).join("")}</div>`:'<div class="card"><strong>Escala sem conflitos.</strong> Nenhuma vaga, ninguém duplicado, ninguém sobrecarregado.</div>'}
  ${chips("escala")}
  ${grupos.map(m=>{
    const itens=S.escala.filter(e=>e.ministerio===m.id);
    const conf=itens.filter(e=>e.status==="confirmado").length;
    return `<h2 class="min">${esc(m.nome)} <span class="contagem">${conf}/${itens.length} confirmados</span></h2>
    <div class="card">${itens.map(e=>{
      const idx=S.escala.indexOf(e), f=funcaoDe(e.ministerio,e.funcao), v=volPorId(e.voluntarioId);
      const cands=candidatos(e).filter(c=>c.nota>0).slice(0,3);
      const opcoes=S.voluntarios.filter(x=>x.ministerio===e.ministerio||x.funcoes.includes(e.funcao))
        .sort((a,b)=>a.nome.localeCompare(b.nome));
      return `<div class="linha">
        <div style="min-width:210px;flex:1"><strong>${esc(e.funcao)}</strong> ${f&&f.critica?'<span class="pill p-gold">crítica</span>':""}
          <small>Chegada ${chegadaDe(e)}${v?" · "+esc(v.nivel)+" · "+v.seguidos+" culto(s) seguido(s)":""}</small>
          ${(!v||e.status==="recusou")&&cands.length?`<small>Sugestões: ${cands.map(c=>`<button type="button" class="btn mini sec" data-sugerir="${idx}|${c.v.id}" title="${esc(c.motivos.join(", "))}">${esc(c.v.nome)}</button>`).join(" ")}</small>`:""}
        </div>
        <select class="escala-sel" data-escala-vol="${idx}" aria-label="Voluntário para ${esc(e.funcao)}">
          <option value="">— vaga aberta —</option>
          ${opcoes.map(x=>`<option value="${x.id}" ${e.voluntarioId===x.id?"selected":""}>${esc(x.nome)}</option>`).join("")}
        </select>
        <select class="escala-sel" data-escala-status="${idx}" aria-label="Status de ${esc(e.funcao)}" ${v?"":"disabled"}>
          ${["aguardando","confirmado","recusou"].map(s=>`<option value="${s}" ${e.status===s?"selected":""}>${{aguardando:"Aguardando",confirmado:"Confirmado",recusou:"Recusou"}[s]}</option>`).join("")}
        </select>
        ${pill(e.status)}
      </div>`;
    }).join("")}</div>`;
  }).join("")}
  <p class="sub">Funções e ministérios se ajustam na aba Guia. Voluntário fora da lista? Cadastre em Voluntários com a função certa.</p>`;
}

/* ---------- CONFIRMAÇÕES ---------- */
function mensagem(tipo,e){
  const v=volPorId(e.voluntarioId); if(!v) return "";
  return (S.mensagens[tipo]||"")
    .replaceAll("{nome}",v.nome.split(" ")[0]).replaceAll("{funcao}",e.funcao)
    .replaceAll("{ministerio}",nomeMin(e.ministerio)).replaceAll("{culto}",S.culto.nome)
    .replaceAll("{data}",dataFmt(proximaDataCulto())).replaceAll("{chegada}",chegadaDe(e));
}
function linkWhats(v,texto){
  const tel=String(v.telefone||"").replace(/\D/g,"");
  if(tel.length<10) return "";
  const num=tel.startsWith("55")?tel:"55"+tel;
  return "https://wa.me/"+num+"?text="+encodeURIComponent(texto);
}
function viewConfirmacoes(){
  sincronizarEscala();
  const lista=S.escala.filter(e=>filtro.confirmacoes==="todos"||e.ministerio===filtro.confirmacoes);
  const ordem={recusou:0,vaga:1,aguardando:2,confirmado:3};
  const ordenada=[...lista].sort((a,b)=>ordem[a.status]-ordem[b.status]);
  const aguard=S.escala.filter(e=>e.status==="aguardando");
  return `
  <h1>Confirmação guiada</h1>
  <p class="sub">Mensagem pronta para cada pessoa. O app prepara, você envia — nada é disparado automaticamente. Cadastre o telefone do voluntário para abrir direto no WhatsApp dele.</p>
  <div class="grade">
    <div class="kpi bom"><b>${S.escala.filter(e=>e.status==="confirmado").length}</b><span>confirmaram</span></div>
    <div class="kpi alerta"><b>${aguard.length}</b><span>aguardando resposta</span></div>
    <div class="kpi ruim"><b>${S.escala.filter(e=>e.status==="recusou").length}</b><span>recusaram (substituto)</span></div>
    <div class="kpi ruim"><b>${S.escala.filter(e=>e.status==="vaga").length}</b><span>vagas abertas</span></div>
  </div>
  ${chips("confirmacoes")}
  ${ordenada.map(e=>{
    const idx=S.escala.indexOf(e), v=volPorId(e.voluntarioId);
    if(!v){
      const cands=candidatos(e).filter(c=>c.nota>20).slice(0,3);
      return `<div class="card alerta-card"><div class="linha" style="border:0;padding:0">
        <div><strong>${esc(e.funcao)}</strong> · ${esc(nomeMin(e.ministerio))}<small>Vaga aberta · chegada ${chegadaDe(e)}</small>
        ${cands.length?`<small>Convidar: ${cands.map(c=>`<button type="button" class="btn mini sec" data-convidar="${idx}|${c.v.id}">${esc(c.v.nome)}</button>`).join(" ")}</small>`:'<small>Sem candidato cadastrado para esta função.</small>'}</div>
        ${pill(e.status)}</div></div>`;
    }
    const tipo=e.status==="confirmado"?"lembrete":e.status==="recusou"?"substituto":"cobranca";
    const msg=mensagem(e.status==="aguardando"?"convite":tipo,e);
    const wa=linkWhats(v,msg);
    return `<div class="card">
      <div class="linha" style="border:0;padding:0 0 .4rem">
        <div><strong>${esc(v.nome)}</strong> · ${esc(e.funcao)}<small>${esc(nomeMin(e.ministerio))} · chegada ${chegadaDe(e)}${v.telefone?" · "+esc(v.telefone):" · sem telefone cadastrado"}</small></div>
        ${pill(e.status)}
      </div>
      <div class="msg">${esc(msg)}</div>
      <div class="acoes">
        <button class="btn mini" type="button" data-copiar-msg="${idx}|${e.status==="aguardando"?"convite":tipo}">Copiar mensagem</button>
        ${wa?`<a class="btn mini ouro" href="${wa}" target="_blank" rel="noopener">Abrir no WhatsApp</a>`:""}
        ${e.status!=="confirmado"?`<button class="btn mini sec" type="button" data-marcar="${idx}|confirmado">Marcou que confirmou</button>`:""}
        ${e.status!=="recusou"?`<button class="btn mini sec" type="button" data-marcar="${idx}|recusou">Não pode / recusou</button>`:""}
        ${e.status==="confirmado"?`<button class="btn mini sec" type="button" data-copiar-msg="${idx}|agradecimento">Copiar agradecimento pós-culto</button>`:""}
      </div>
    </div>`;
  }).join("")}
  <h2>Editar mensagens prontas</h2>
  <form class="card" id="formMensagens">
    ${Object.entries({convite:"Convite / primeira confirmação",cobranca:"Cobrança de quem não respondeu",substituto:"Convite para cobrir vaga",lembrete:"Lembrete no dia",agradecimento:"Agradecimento pós-culto"}).map(([k,rot])=>`
      <label class="campo" style="margin-bottom:.8rem"><span>${rot}</span><textarea name="${k}">${esc(S.mensagens[k]||"")}</textarea></label>`).join("")}
    <p class="sub">Variáveis: {nome} {funcao} {ministerio} {culto} {data} {chegada}</p>
    <button class="btn" type="submit">Salvar mensagens</button>
  </form>`;
}

/* ---------- CHECKLIST ---------- */
const FASES={pre:"Antes do culto",durante:"Durante",pos:"Encerramento"};
function viewChecklist(){
  const grupos=checklistCompleto().filter(g=>filtro.checklist==="todos"||g.ministerio===filtro.checklist);
  const geral=progressoChecklist();
  return `
  <h1>Checklist por ministério</h1>
  <p class="sub">Na ordem de execução, com horário sugerido e critério de “pronto”. Início do culto: ${horaDeslocada(S.culto.horario,0)}.</p>
  <div class="card"><div class="linha" style="border:0;padding:0 0 .5rem"><strong>Progresso geral: ${geral.feitos}/${geral.total} (${geral.pct}%)</strong>
    <button class="btn mini sec" id="btnLimparCheck" type="button">Desmarcar tudo (novo culto)</button></div>
    <div class="barra ${geral.pct===100?"ok":""}"><i style="width:${geral.pct}%"></i></div></div>
  ${chips("checklist")}
  ${grupos.map(g=>{
    const feitos=g.itens.filter(i=>S.feitos[chaveCheck(g,i)]).length;
    const pct=g.itens.length?Math.round(feitos/g.itens.length*100):0;
    const itens=[...g.itens].sort((a,b)=>(b.antesMin||0)-(a.antesMin||0));
    return `<h2 class="min">${esc(nomeMin(g.ministerio))} · ${esc(g.grupo)} <span class="contagem">${feitos}/${g.itens.length}</span></h2>
    <div class="barra ${pct===100?"ok":""}" style="margin-bottom:.5rem"><i style="width:${pct}%"></i></div>
    <div class="card">${itens.map(i=>{
      const k=chaveCheck(g,i), feito=!!S.feitos[k];
      return `<label class="item ${feito?"feito":""}"><input type="checkbox" data-check="${esc(k)}" ${feito?"checked":""}>
        <span><span class="t">${esc(i.t)}</span>
        <small>${FASES[i.fase]||i.fase} · ${horaDeslocada(S.culto.horario,-(i.antesMin||0))}${i.pronto?" · Pronto quando: "+esc(i.pronto):""}</small></span>
        ${i.extraId?`<button type="button" class="btn mini perigo" data-del-check="${i.extraId}">Excluir</button>`:""}
      </label>`;
    }).join("")}</div>`;
  }).join("")}
  <h2>Adicionar item próprio</h2>
  <form class="card grade-form" id="formCheckExtra">
    <label class="campo"><span>Ministério</span><select name="ministerio">${minsAtivos().map(m=>`<option value="${m.id}">${esc(m.nome)}</option>`).join("")}</select></label>
    <label class="campo"><span>Grupo</span><input type="text" name="grupo" placeholder="Ex.: Transmissão (OBS)" required></label>
    <label class="campo"><span>Item</span><input type="text" name="t" placeholder="O que conferir" required></label>
    <label class="campo"><span>Fase</span><select name="fase"><option value="pre">Antes</option><option value="durante">Durante</option><option value="pos">Encerramento</option></select></label>
    <label class="campo"><span>Minutos antes do início</span><input type="number" name="antesMin" value="30" min="-60" max="240"></label>
    <label class="campo"><span>Critério de pronto</span><input type="text" name="pronto" placeholder="Como saber que ficou pronto"></label>
    <div><button class="btn" type="submit">Adicionar item</button></div>
  </form>`;
}

/* ---------- ROTEIRO AO VIVO ---------- */
let timerRoteiro=null;
function roteiroMs(){
  const r=S.roteiroEstado;
  return r.acumuladoMs + (r.iniciadoEm?Date.now()-r.iniciadoEm:0);
}
function fmtMs(ms){
  const neg=ms<0; ms=Math.abs(Math.round(ms/1000));
  const h=Math.floor(ms/3600),m=Math.floor(ms%3600/60),s=ms%60;
  return (neg?"-":"")+(h?h+":":"")+String(m).padStart(2,"0")+":"+String(s).padStart(2,"0");
}
function viewRoteiro(){
  const r=S.roteiroEstado;
  const totalPrev=S.roteiro.reduce((a,b)=>a+(+b.durMin||0),0);
  let acumulado=0;
  const linhas=S.roteiro.map((b,i)=>{
    const inicioPrev=acumulado; acumulado+=+b.durMin||0;
    const real=r.reais[i];
    return {b,i,inicioPrev,real};
  });
  const atual=S.roteiro[r.blocoAtual];
  const decorridoMin=roteiroMs()/60000;
  const inicioAtual=linhas[r.blocoAtual]?linhas[r.blocoAtual].inicioPrev:0;
  const restanteAtual=atual?inicioAtual+(+atual.durMin||0)-decorridoMin:0;
  const atrasoTotal=decorridoMin-(linhas[r.blocoAtual]?inicioAtual:totalPrev);
  const previsaoFim=horaDeslocada(S.culto.horario,totalPrev+Math.max(0,Math.round(atrasoTotal)));
  return `
  <h1>Roteiro ao vivo</h1>
  <p class="sub">Tempo previsto total: ${totalPrev} min · término previsto ${horaDeslocada(S.culto.horario,totalPrev)}${r.iniciadoEm||r.acumuladoMs?" · com o andamento atual: "+previsaoFim:""}.</p>
  <div class="card" style="text-align:center">
    <div class="relogio" id="relogioCulto">${fmtMs(roteiroMs())}</div>
    <p class="sub" style="margin:.2rem 0">${atual?"Agora: <strong>"+esc(atual.bloco)+"</strong> · "+(restanteAtual>=0?"restam "+Math.ceil(restanteAtual)+" min do bloco":"<strong style='color:var(--bad)'>"+Math.abs(Math.floor(restanteAtual))+" min além do previsto neste bloco</strong>"):"Roteiro concluído."}</p>
    <div class="acoes" style="justify-content:center">
      ${r.iniciadoEm?'<button class="btn sec" id="btnPausarRoteiro" type="button">Pausar relógio</button>':'<button class="btn ouro" id="btnIniciarRoteiro" type="button">'+(r.acumuladoMs?"Retomar relógio":"Iniciar culto (relógio)")+"</button>"}
      <button class="btn" id="btnAvancarBloco" type="button" ${r.blocoAtual>=S.roteiro.length-1?"disabled":""}>Avançar bloco →</button>
      <button class="btn sec" id="btnVoltarBloco" type="button" ${r.blocoAtual===0?"disabled":""}>← Voltar</button>
      <button class="btn sec" id="btnResetRoteiro" type="button">Zerar relógio e tempos</button>
    </div>
    <p class="sub">Ao avançar, o tempo real do bloco fica registrado para ajustar o próximo roteiro.</p>
  </div>
  <div class="roteiro">
  ${linhas.map(({b,i,inicioPrev,real})=>`
    <div class="bloco ${i===r.blocoAtual?"agora":i<r.blocoAtual?"passou":""}">
      <time>${horaDeslocada(S.culto.horario,inicioPrev)}</time>
      <div style="flex:1;min-width:200px"><strong>${esc(b.bloco)}</strong>
        <small>${esc(b.resp||"")} · previsto ${b.durMin} min${real!=null?" · real "+real+" min ("+(real-b.durMin>0?"+"+(real-b.durMin):real-b.durMin)+" min)":""}${b.nota?" · "+esc(b.nota):""}</small></div>
      <div class="acoes" style="margin:0">
        <button class="btn mini sec" type="button" data-bloco-mover="${i}|-1" ${i===0?"disabled":""}>↑</button>
        <button class="btn mini sec" type="button" data-bloco-mover="${i}|1" ${i===S.roteiro.length-1?"disabled":""}>↓</button>
        <button class="btn mini perigo" type="button" data-bloco-del="${i}">Excluir</button>
      </div>
    </div>`).join("")}
  </div>
  <h2>Adicionar bloco</h2>
  <form class="card grade-form" id="formBloco">
    <label class="campo"><span>Bloco</span><input type="text" name="bloco" required placeholder="Ex.: Oferta e avisos"></label>
    <label class="campo"><span>Responsáveis</span><input type="text" name="resp" placeholder="Quem conduz / apoia"></label>
    <label class="campo"><span>Duração prevista (min)</span><input type="number" name="durMin" value="10" min="1" max="180" required></label>
    <label class="campo"><span>Nota para a equipe</span><input type="text" name="nota" placeholder="Ex.: câmera 2 fechada"></label>
    <div><button class="btn" type="submit">Adicionar ao roteiro</button></div>
  </form>`;
}

/* ---------- OCORRÊNCIAS E EQUIPAMENTOS ---------- */
function viewOcorrencias(){
  const abertas=S.ocorrencias.filter(o=>o.status==="Aberta");
  const resolvidas=S.ocorrencias.filter(o=>o.status!=="Aberta");
  const linhaOc=o=>`<div class="card ${o.status==="Aberta"&&o.gravidade==="Alta"?"alerta-card":""}">
    <div class="linha" style="border:0;padding:0 0 .3rem"><div><strong>${esc(o.texto)}</strong>
      <small>${esc(o.quando||"")}${o.ministerio?" · "+esc(nomeMin(o.ministerio)):""}${o.acao?" · Ação: "+esc(o.acao):""}</small></div>
      <span class="pill ${o.gravidade==="Alta"?"p-vaga":o.gravidade==="Média"?"p-wait":"p-info"}">${esc(o.gravidade)}</span></div>
    <div class="acoes">
      ${o.status==="Aberta"?`<button class="btn mini" type="button" data-oc-resolver="${o.id}">Marcar resolvida</button>`:`<button class="btn mini sec" type="button" data-oc-reabrir="${o.id}">Reabrir</button>`}
      <button class="btn mini perigo" type="button" data-oc-del="${o.id}">Excluir</button>
    </div></div>`;
  return `
  <h1>Ocorrências e equipamentos</h1>
  <p class="sub">O que falhou vira registro com ação — não conversa perdida. Equipamento em atenção aparece nas prioridades da tela Hoje.</p>
  <h2>Registrar ocorrência</h2>
  <form class="card grade-form" id="formOcorrencia">
    <label class="campo"><span>O que aconteceu</span><input type="text" name="texto" required placeholder="Ex.: microfone 2 falhou às 18h12"></label>
    <label class="campo"><span>Ministério</span><select name="ministerio"><option value="">Geral</option>${minsAtivos().map(m=>`<option value="${m.id}">${esc(m.nome)}</option>`).join("")}</select></label>
    <label class="campo"><span>Gravidade</span><select name="gravidade"><option>Baixa</option><option selected>Média</option><option>Alta</option></select></label>
    <label class="campo"><span>Ação para não repetir</span><input type="text" name="acao" placeholder="Ex.: trocar cabo antes de domingo"></label>
    <div><button class="btn" type="submit">Registrar</button></div>
  </form>
  <h2>Abertas (${abertas.length})</h2>
  ${abertas.length?abertas.map(linhaOc).join(""):'<div class="card">Nenhuma ocorrência aberta. </div>'}
  ${resolvidas.length?`<h2>Resolvidas (${resolvidas.length})</h2>`+resolvidas.map(linhaOc).join(""):""}
  <h2>Equipamentos</h2>
  <div class="card">${S.equipamentos.map(eq=>`
    <div class="linha"><div><strong>${esc(eq.nome)}</strong>
      <small>${esc(nomeMin(eq.ministerio))}${eq.responsavel?" · responsável: "+esc(eq.responsavel):""}${eq.manutencao?" · manutenção: "+dataCurta(new Date(eq.manutencao+"T12:00:00"))+(manutencaoVencendo(eq)?" (vencendo!)":""):""}${eq.obs?" · "+esc(eq.obs):""}</small></div>
      <select class="escala-sel" data-equip-estado="${eq.id}">
        ${["Funcionando","Atenção","Quebrado","Em manutenção"].map(s=>`<option ${eq.estado===s?"selected":""}>${s}</option>`).join("")}
      </select>
      <button class="btn mini perigo" type="button" data-equip-del="${eq.id}">Excluir</button>
    </div>`).join("")||"<p>Nenhum equipamento cadastrado.</p>"}</div>
  <h2>Cadastrar equipamento</h2>
  <form class="card grade-form" id="formEquipamento">
    <label class="campo"><span>Equipamento</span><input type="text" name="nome" required placeholder="Ex.: Câmera PTZ do palco"></label>
    <label class="campo"><span>Ministério</span><select name="ministerio">${minsAtivos().map(m=>`<option value="${m.id}">${esc(m.nome)}</option>`).join("")}</select></label>
    <label class="campo"><span>Responsável</span><input type="text" name="responsavel"></label>
    <label class="campo"><span>Próxima manutenção</span><input type="date" name="manutencao"></label>
    <label class="campo"><span>Observação</span><input type="text" name="obs" placeholder="Ex.: fica no armário da mídia"></label>
    <div><button class="btn" type="submit">Cadastrar</button></div>
  </form>`;
}

/* ---------- VOLUNTÁRIOS ---------- */
let editandoVol=null;
function viewVoluntarios(){
  const lista=S.voluntarios
    .filter(v=>filtro.voluntarios==="todos"||v.ministerio===filtro.voluntarios)
    .filter(v=>!buscaVol||(v.nome+" "+v.funcoes.join(" ")).toLowerCase().includes(buscaVol.toLowerCase()))
    .sort((a,b)=>b.seguidos-a.seguidos||a.nome.localeCompare(b.nome));
  const sobre=S.voluntarios.filter(v=>v.seguidos>=3);
  const sumidos=S.voluntarios.filter(v=>v.seguidos===0&&(v.presencas||0)>0);
  const ev=editandoVol?volPorId(editandoVol):null;
  const todasFuncoes=[...new Set(S.ministerios.flatMap(m=>m.funcoes.map(f=>f.nome)))].sort();
  return `
  <h1>Voluntários</h1>
  <p class="sub">Quem serve, onde sabe servir, quando pode e há quantos cultos seguidos. Sobrecarga aparece antes de a pessoa desistir.</p>
  ${sobre.length?`<div class="card aviso-card"><strong>Sobrecarga:</strong> ${sobre.map(v=>esc(v.nome)+" ("+v.seguidos+" seguidos)").join(", ")}. Rode a escala e dê descanso.</div>`:""}
  ${sumidos.length?`<div class="card"><strong>Fora da escala recente:</strong> ${sumidos.map(v=>esc(v.nome)).join(", ")}. Vale um convite pessoal — quem some geralmente só precisava ser lembrado.</div>`:""}
  ${chips("voluntarios")}
  <div class="card"><label class="campo"><span>Buscar por nome ou função</span>
    <input type="text" id="buscaVol" value="${esc(buscaVol)}" placeholder="Ex.: câmera, Camila, recepção"></label></div>
  <div class="card">${lista.map(v=>{
    const total=(v.presencas||0)+(v.faltas||0);
    const taxa=total?Math.round((v.presencas||0)/total*100):null;
    const escalado=S.escala.some(e=>e.voluntarioId===v.id&&e.status!=="recusou");
    return `<div class="linha"><div style="flex:1;min-width:220px"><strong>${esc(v.nome)}</strong>
      <span class="pill p-info">${esc(v.nivel)}</span> ${escalado?'<span class="pill p-gold">neste culto</span>':""}
      ${v.seguidos>=3?'<span class="pill p-vaga">sobrecarga</span>':""}
      <small>${esc(nomeMin(v.ministerio))} · ${esc(v.funcoes.join(", ")||"sem função")}</small>
      <small>Disponível: ${(v.dias&&v.dias.length?v.dias.map(d=>DIAS_CURTO[d]).join(", "):"não informado")}${v.telefone?" · "+esc(v.telefone):" · sem telefone"}
      · ${v.seguidos} seguido(s)${taxa!=null?" · presença "+taxa+"% ("+v.presencas+"/"+total+")":""}${v.obs?" · "+esc(v.obs):""}</small></div>
      <div class="acoes" style="margin:0">
        <button class="btn mini sec" type="button" data-vol-editar="${v.id}">Editar</button>
        <button class="btn mini perigo" type="button" data-vol-del="${v.id}">Excluir</button>
      </div></div>`;
  }).join("")||"<p>Nenhum voluntário encontrado.</p>"}</div>
  <h2>${ev?"Editar voluntário":"Cadastrar voluntário"}</h2>
  <form class="card" id="formVoluntario">
    <div class="grade-form">
      <label class="campo"><span>Nome</span><input type="text" name="nome" required value="${esc(ev?ev.nome:"")}"></label>
      <label class="campo"><span>Ministério principal</span><select name="ministerio">${S.ministerios.map(m=>`<option value="${m.id}" ${ev&&ev.ministerio===m.id?"selected":""}>${esc(m.nome)}</option>`).join("")}</select></label>
      <label class="campo"><span>Nível</span><select name="nivel">${NIVEIS.map(n=>`<option ${ev&&ev.nivel===n?"selected":""}>${n}</option>`).join("")}</select></label>
      <label class="campo"><span>Telefone / WhatsApp</span><input type="tel" name="telefone" placeholder="81 99999-9999" value="${esc(ev?ev.telefone:"")}"></label>
      <label class="campo"><span>Cultos seguidos (atual)</span><input type="number" name="seguidos" min="0" max="52" value="${ev?ev.seguidos:0}"></label>
      <label class="campo"><span>Observação</span><input type="text" name="obs" value="${esc(ev?ev.obs:"")}" placeholder="Ex.: só domingo à noite"></label>
    </div>
    <h3>Funções que sabe fazer</h3>
    <div class="dias" id="funcoesVol">${todasFuncoes.map(f=>`<button type="button" data-funcao-vol="${esc(f)}" class="${ev&&ev.funcoes.includes(f)?"on":""}">${esc(f)}</button>`).join("")}</div>
    <h3>Dias de disponibilidade</h3>
    <div class="dias" id="diasVol">${DIAS_CURTO.map((d,i)=>`<button type="button" data-dia-vol="${i}" class="${ev&&ev.dias&&ev.dias.includes(i)?"on":""}">${d}</button>`).join("")}</div>
    <div class="acoes"><button class="btn" type="submit">${ev?"Salvar alterações":"Cadastrar voluntário"}</button>
    ${ev?'<button class="btn sec" type="button" id="btnCancelarEdicaoVol">Cancelar edição</button>':""}</div>
  </form>`;
}

/* ---------- RELATÓRIOS ---------- */
function grafBarras(itens,classe){
  const max=Math.max(1,...itens.map(i=>i.valor));
  return `<div class="graf">${itens.map(i=>`<div class="g-linha"><span>${esc(i.rotulo)}</span>
    <span class="g-barra"><i class="${classe||""}" style="width:${Math.round(i.valor/max*100)}%"></i></span>
    <strong>${esc(i.texto!=null?i.texto:i.valor)}</strong></div>`).join("")}</div>`;
}
function viewRelatorios(){
  sincronizarEscala();
  const porMin=minsAtivos().map(m=>{
    const itens=S.escala.filter(e=>e.ministerio===m.id);
    const conf=itens.filter(e=>e.status==="confirmado").length;
    return {rotulo:m.nome,valor:itens.length?conf/itens.length*100:0,texto:conf+"/"+itens.length};
  });
  const presenca=[...S.voluntarios].map(v=>{
    const t=(v.presencas||0)+(v.faltas||0);
    return {rotulo:v.nome,valor:t?(v.presencas||0)/t*100:0,texto:t?Math.round((v.presencas||0)/t*100)+"%":"—",t};
  }).filter(x=>x.t>0).sort((a,b)=>b.valor-a.valor).slice(0,10);
  const seguidos=[...S.voluntarios].sort((a,b)=>b.seguidos-a.seguidos).slice(0,8)
    .map(v=>({rotulo:v.nome,valor:v.seguidos,texto:v.seguidos+" seg."}));
  const ocPorMin=minsAtivos().map(m=>({rotulo:m.nome,valor:S.ocorrencias.filter(o=>o.ministerio===m.id).length}))
    .filter(x=>x.valor>0).sort((a,b)=>b.valor-a.valor);
  const chk=progressoChecklist();
  const leituras=[];
  const piorMin=[...porMin].sort((a,b)=>a.valor-b.valor)[0];
  if(piorMin&&piorMin.valor<100) leituras.push("Ministério mais descoberto neste culto: "+piorMin.rotulo+" ("+piorMin.texto+" confirmados).");
  const sobre=S.voluntarios.filter(v=>v.seguidos>=3);
  if(sobre.length) leituras.push(sobre.length+" voluntário(s) em sobrecarga (3+ cultos seguidos): "+sobre.map(v=>v.nome).join(", ")+".");
  const vagasCrit=S.escala.filter(e=>{const f=funcaoDe(e.ministerio,e.funcao);return f&&f.critica&&e.status!=="confirmado";});
  if(vagasCrit.length) leituras.push("Funções críticas ainda não confirmadas: "+vagasCrit.map(e=>e.funcao).join(", ")+".");
  const ocAlta=S.ocorrencias.filter(o=>o.status==="Aberta"&&o.gravidade==="Alta");
  if(ocAlta.length) leituras.push(ocAlta.length+" ocorrência(s) grave(s) aberta(s) — resolva antes do próximo culto.");
  if(!leituras.length) leituras.push("Nenhum alerta: escala confirmada, sem sobrecarga e sem ocorrência grave aberta.");
  return `
  <h1>Relatórios e gráficos</h1>
  <p class="sub">Leitura rápida para a reunião da equipe: onde falta gente, quem está cansando e o que mais falha.</p>
  <div class="grade">
    <div class="kpi"><b>${prontidao()}%</b><span>prontidão do próximo culto</span></div>
    <div class="kpi"><b>${chk.pct}%</b><span>checklist concluído</span></div>
    <div class="kpi"><b>${S.historico.length}</b><span>cultos arquivados</span></div>
    <div class="kpi"><b>${S.ocorrencias.filter(o=>o.status==="Aberta").length}</b><span>ocorrências abertas</span></div>
  </div>
  <div class="card"><strong>Leitura da semana</strong>${leituras.map(l=>`<div class="linha"><div>${esc(l)}</div></div>`).join("")}</div>
  <h2>Confirmação por ministério</h2><div class="card">${grafBarras(porMin,"verde")}</div>
  <h2>Presença histórica dos voluntários (top 10)</h2><div class="card">${presenca.length?grafBarras(presenca):"<p>Sem histórico ainda — arquive cultos para construir.</p>"}</div>
  <h2>Cultos seguidos (risco de cansaço)</h2><div class="card">${grafBarras(seguidos,"ouro")}</div>
  <h2>Ocorrências por ministério</h2><div class="card">${ocPorMin.length?grafBarras(ocPorMin,"verm"):"<p>Nenhuma ocorrência registrada.</p>"}</div>
  <h2>Fechar o culto</h2>
  <div class="card">
    <p>Depois do culto, marque a presença na escala abaixo e arquive: o app guarda o retrato, atualiza presenças/cultos seguidos e limpa confirmações, checklist e relógio para o próximo.</p>
    ${S.escala.filter(e=>e.voluntarioId).map(e=>{
      const idx=S.escala.indexOf(e), v=volPorId(e.voluntarioId);
      return `<div class="linha"><div><strong>${esc(v.nome)}</strong><small>${esc(e.funcao)} · ${esc(nomeMin(e.ministerio))}</small></div>
      <select class="escala-sel" data-presenca="${idx}">
        <option value="" ${!e.presenca?"selected":""}>Presença não marcada</option>
        <option value="presente" ${e.presenca==="presente"?"selected":""}>Presente</option>
        <option value="faltou" ${e.presenca==="faltou"?"selected":""}>Faltou</option>
        <option value="substituido" ${e.presenca==="substituido"?"selected":""}>Foi substituído</option>
      </select></div>`;
    }).join("")}
    <div class="acoes"><button class="btn ouro" id="btnArquivarCulto" type="button">Arquivar culto e preparar o próximo</button></div>
  </div>
  ${S.historico.length?`<h2>Cultos arquivados</h2><div class="card">${[...S.historico].reverse().map(h=>`
    <div class="linha"><div><strong>${esc(h.culto)}</strong><small>${esc(h.data)} · prontidão ${h.prontidao}% · ${h.confirmados}/${h.total} confirmados · checklist ${h.checklistPct}% · ${h.ocorrenciasAbertas} ocorrência(s) aberta(s) ao fechar</small></div></div>`).join("")}</div>`:""}`;
}

/* ---------- GUIA / CONFIG / BACKUP ---------- */
function viewGuia(){
  return `
  <h1>Guia, personalizar e backup</h1>
  <p class="sub">Deixe o Bastidor com a cara da sua igreja, implante em 7 dias e nunca perca os dados: tudo fica neste aparelho, então o backup é o seu seguro.</p>
  <h2>Implantação em 7 dias</h2>
  <div class="card">${D.implantacao.map((t,i)=>`
    <label class="item ${S.implantacaoFeitos[i]?"feito":""}"><input type="checkbox" data-implantacao="${i}" ${S.implantacaoFeitos[i]?"checked":""}>
    <span><span class="t">${esc(t)}</span></span></label>`).join("")}</div>
  <h2>Personalizar a igreja</h2>
  <form class="card grade-form" id="formIgreja">
    <label class="campo"><span>Nome da igreja</span><input type="text" name="igreja" value="${esc(S.igreja)}" required></label>
    <label class="campo"><span>Cidade</span><input type="text" name="cidade" value="${esc(S.cidade)}"></label>
    <label class="campo"><span>Cor principal</span><input type="color" name="cor" value="${esc(S.cor)}"></label>
    <div><button class="btn" type="submit">Salvar personalização</button></div>
  </form>
  <h2>Ministérios e funções</h2>
  ${S.ministerios.map(m=>`
  <details class="card" ${m.ativo?"":""}>
    <summary>${esc(m.nome)} ${m.ativo?'<span class="pill p-ok">ativo</span>':'<span class="pill p-info">desligado</span>'}</summary>
    <form class="grade-form" data-form-min="${m.id}" style="margin-top:.8rem">
      <label class="campo"><span>Nome do ministério</span><input type="text" name="nome" value="${esc(m.nome)}"></label>
      <label class="campo"><span>Ativo na escala?</span><select name="ativo"><option value="1" ${m.ativo?"selected":""}>Sim</option><option value="0" ${!m.ativo?"selected":""}>Não</option></select></label>
      <div><button class="btn mini" type="submit">Salvar</button></div>
    </form>
    <h3>Funções</h3>
    ${m.funcoes.map((f,i)=>`<div class="linha"><div><strong>${esc(f.nome)}</strong> ${f.critica?'<span class="pill p-gold">crítica</span>':""}<small>Chegada ${f.chegadaMin} min antes</small></div>
      <button class="btn mini perigo" type="button" data-del-funcao="${m.id}|${i}">Excluir função</button></div>`).join("")}
    <form class="grade-form" data-form-funcao="${m.id}" style="margin-top:.8rem">
      <label class="campo"><span>Nova função</span><input type="text" name="nome" required placeholder="Ex.: Mídias sociais"></label>
      <label class="campo"><span>Chegada (min antes)</span><input type="number" name="chegadaMin" value="30" min="0" max="240"></label>
      <label class="campo"><span>Crítica?</span><select name="critica"><option value="0">Não</option><option value="1">Sim — culto não começa sem</option></select></label>
      <div><button class="btn mini" type="submit">Adicionar função</button></div>
    </form>
  </details>`).join("")}
  <form class="card grade-form" id="formNovoMin">
    <label class="campo"><span>Novo ministério</span><input type="text" name="nome" required placeholder="Ex.: Diaconia"></label>
    <div><button class="btn" type="submit">Criar ministério</button></div>
  </form>
  <h2>Backup, exportação e recomeço</h2>
  <div class="card">
    <p><strong>Honestidade:</strong> nesta versão os dados ficam salvos neste aparelho/navegador, sem conta multiusuário nem sincronização automática. Exporte o backup toda semana e guarde com a liderança; para trocar de aparelho, importe o arquivo.</p>
    <div class="acoes">
      <button class="btn" id="btnBackup" type="button">Exportar backup (JSON)</button>
      <label class="btn sec" style="cursor:pointer">Importar backup<input type="file" id="inputBackup" accept=".json,application/json" style="display:none"></label>
      <button class="btn sec" id="btnCsvVols" type="button">CSV de voluntários</button>
      <button class="btn sec" id="btnCsvEscala2" type="button">CSV da escala</button>
    </div>
    <div class="acoes">
      <button class="btn sec" id="btnComecarZero" type="button">Apagar exemplos e começar do zero</button>
      <button class="btn perigo" id="btnApagarTudo" type="button">Apagar tudo e voltar ao exemplo</button>
    </div>
  </div>
  <h2>Como usar, tela por tela</h2>
  <div class="card">
    ${[["Hoje","Prontidão, prioridades e dados do próximo culto. É a primeira tela de domingo."],
       ["Escala inteligente","Monte sem conflito; use as sugestões e a montagem automática para vagas."],
       ["Confirmações","Mensagem pronta por pessoa; cobre só quem não respondeu."],
       ["Checklist","Cada ministério confere na ordem, com horário e critério de pronto."],
       ["Roteiro ao vivo","Relógio do culto, bloco atual e tempo real registrado."],
       ["Ocorrências e equipamentos","Falha registrada com ação; manutenção vencendo avisa antes."],
       ["Voluntários","Cadastro completo com disponibilidade, nível e sobrecarga."],
       ["Relatórios","Gráficos e leitura da semana; feche e arquive cada culto."],
       ["Guia","Personalização, implantação em 7 dias e backup."]]
       .map(x=>`<div class="linha"><div><strong>${x[0]}</strong><small>${x[1]}</small></div></div>`).join("")}
  </div>`;
}

/* ---------- ações ---------- */
function autoEscala(){
  sincronizarEscala();
  let preenchidas=0;
  // críticas primeiro
  const vagas=[...S.escala].filter(e=>e.status==="vaga"||e.status==="recusou")
    .sort((a,b)=>((funcaoDe(b.ministerio,b.funcao)||{}).critica?1:0)-((funcaoDe(a.ministerio,a.funcao)||{}).critica?1:0));
  vagas.forEach(e=>{
    const melhor=candidatos(e).find(c=>c.nota>=55);
    if(melhor){ e.voluntarioId=melhor.v.id; e.status="aguardando"; e.presenca=""; preenchidas++; }
  });
  salvar();
  toast(preenchidas?preenchidas+" vaga(s) preenchida(s) com a melhor sugestão. Agora confirme todo mundo.":"Nenhuma vaga com candidato seguro. Cadastre voluntários ou convide manualmente.");
}
function csvEscala(){
  const linhas=[["Ministerio","Funcao","Voluntario","Status","Chegada","Telefone"]];
  S.escala.forEach(e=>{ const v=volPorId(e.voluntarioId);
    linhas.push([nomeMin(e.ministerio),e.funcao,v?v.nome:"VAGA",e.status,chegadaDe(e),v?v.telefone:""]); });
  return linhas.map(l=>l.map(c=>'"'+String(c).replaceAll('"','""')+'"').join(";")).join("\n");
}
function arquivarCulto(){
  if(!confirm("Arquivar este culto? Presenças e cultos seguidos serão atualizados e a escala/checklist/relógio serão limpos para o próximo.")) return;
  const chk=progressoChecklist();
  S.historico.push({
    culto:S.culto.nome, data:dataFmt(proximaDataCulto())+" "+dataCurta(proximaDataCulto()),
    prontidao:prontidao(), confirmados:S.escala.filter(e=>e.status==="confirmado").length,
    total:S.escala.length, checklistPct:chk.pct,
    ocorrenciasAbertas:S.ocorrencias.filter(o=>o.status==="Aberta").length,
    escala:S.escala.map(e=>({ministerio:e.ministerio,funcao:e.funcao,voluntario:(volPorId(e.voluntarioId)||{}).nome||"",status:e.status,presenca:e.presenca})),
    roteiroReais:{...S.roteiroEstado.reais}
  });
  const presentes=new Set(), faltaram=new Set();
  S.escala.forEach(e=>{
    if(!e.voluntarioId) return;
    if(e.presenca==="presente") presentes.add(e.voluntarioId);
    else if(e.presenca==="faltou") faltaram.add(e.voluntarioId);
    else if(e.status==="confirmado") presentes.add(e.voluntarioId);
  });
  S.voluntarios.forEach(v=>{
    if(presentes.has(v.id)){ v.presencas=(v.presencas||0)+1; v.seguidos=(v.seguidos||0)+1; v.ultimo=dataCurta(new Date()); }
    else if(faltaram.has(v.id)){ v.faltas=(v.faltas||0)+1; v.seguidos=0; }
    else v.seguidos=0;
  });
  S.escala.forEach(e=>{ e.status=e.voluntarioId?"aguardando":"vaga"; e.presenca=""; });
  S.feitos={}; S.dataCulto="";
  S.roteiroEstado={blocoAtual:0,iniciadoEm:0,pausadoEm:0,acumuladoMs:0,reais:{}};
  salvar(); toast("Culto arquivado. Escala pronta para confirmar o próximo."); render();
}

const views={hoje:viewHoje,escala:viewEscala,confirmacoes:viewConfirmacoes,checklist:viewChecklist,
  roteiro:viewRoteiro,ocorrencias:viewOcorrencias,voluntarios:viewVoluntarios,
  relatorios:viewRelatorios,guia:viewGuia,
  // compatibilidade com links antigos
  painel:viewHoje,configuracoes:viewGuia};

function fecharMenu(){ $("#menu").classList.remove("aberto"); $("#veu").classList.remove("on"); $("#btnMenu").setAttribute("aria-expanded","false"); }
function render(){
  sincronizarEscala(); aplicarIdentidade();
  let view=(location.hash||"#hoje").slice(1);
  if(view==="painel") view="hoje"; if(view==="configuracoes") view="guia";
  if(!views[view]) view="hoje";
  $("#app").innerHTML=views[view]();
  document.querySelectorAll("#menu a").forEach(a=>a.classList.toggle("ativo",a.dataset.view===view));
  fecharMenu();
  if(timerRoteiro){ clearInterval(timerRoteiro); timerRoteiro=null; }
  if(view==="roteiro"&&S.roteiroEstado.iniciadoEm){
    timerRoteiro=setInterval(()=>{ const el=$("#relogioCulto"); if(el) el.textContent=fmtMs(roteiroMs()); },500);
  }
  ligarEventos(view);
  window.scrollTo(0,0);
}
function ligarEventos(view){
  document.querySelectorAll("[data-filtro]").forEach(b=>b.onclick=()=>{
    const [v,id]=b.dataset.filtro.split("|"); filtro[v]=id; render();
  });
  const fc=$("#formCulto");
  if(fc) fc.onsubmit=e=>{ e.preventDefault(); const f=new FormData(fc);
    S.culto.nome=f.get("nome").trim()||S.culto.nome; S.culto.horario=f.get("horario")||S.culto.horario;
    S.culto.diaSemana=+f.get("diaSemana"); S.culto.local=f.get("local").trim(); S.culto.tema=f.get("tema").trim();
    S.dataCulto=f.get("data")||""; salvar(); toast("Culto salvo."); render(); };
  const ba=$("#btnAutoEscala"); if(ba) ba.onclick=()=>{ autoEscala(); render(); };
  const bc=$("#btnCopiarEscala"); if(bc) bc.onclick=()=>copiar(textoEscala(),"Escala copiada para o WhatsApp.");
  const bx=$("#btnCsvEscala"); if(bx) bx.onclick=()=>baixar("escala-bastidor.csv",csvEscala(),"text/csv");
  document.querySelectorAll("[data-escala-vol]").forEach(sel=>sel.onchange=()=>{
    const e=S.escala[+sel.dataset.escalaVol];
    e.voluntarioId=sel.value; e.status=sel.value?"aguardando":"vaga"; e.presenca="";
    salvar(); render();
  });
  document.querySelectorAll("[data-escala-status]").forEach(sel=>sel.onchange=()=>{
    S.escala[+sel.dataset.escalaStatus].status=sel.value; salvar(); render();
  });
  document.querySelectorAll("[data-sugerir],[data-convidar]").forEach(b=>b.onclick=()=>{
    const [idx,vid]=(b.dataset.sugerir||b.dataset.convidar).split("|");
    const e=S.escala[+idx]; e.voluntarioId=vid; e.status="aguardando"; salvar();
    toast((volPorId(vid)||{}).nome+" entrou na escala. Envie a confirmação."); render();
  });
  document.querySelectorAll("[data-copiar-msg]").forEach(b=>b.onclick=()=>{
    const [idx,tipo]=b.dataset.copiarMsg.split("|"); copiar(mensagem(tipo,S.escala[+idx]));
  });
  document.querySelectorAll("[data-marcar]").forEach(b=>b.onclick=()=>{
    const [idx,status]=b.dataset.marcar.split("|"); S.escala[+idx].status=status; salvar(); render();
  });
  const fm=$("#formMensagens");
  if(fm) fm.onsubmit=e=>{ e.preventDefault(); const f=new FormData(fm);
    Object.keys(S.mensagens).forEach(k=>{ if(f.get(k)!=null) S.mensagens[k]=f.get(k).trim(); });
    salvar(); toast("Mensagens salvas."); render(); };
  document.querySelectorAll("[data-check]").forEach(c=>c.onchange=()=>{
    S.feitos[c.dataset.check]=c.checked; salvar(); render();
  });
  const bl=$("#btnLimparCheck"); if(bl) bl.onclick=()=>{ S.feitos={}; salvar(); render(); };
  document.querySelectorAll("[data-del-check]").forEach(b=>b.onclick=ev=>{
    ev.preventDefault(); S.checklistExtra=S.checklistExtra.filter(x=>x.id!==b.dataset.delCheck); salvar(); render();
  });
  const fce=$("#formCheckExtra");
  if(fce) fce.onsubmit=e=>{ e.preventDefault(); const f=new FormData(fce);
    S.checklistExtra.push({id:uid("c"),ministerio:f.get("ministerio"),grupo:f.get("grupo").trim(),
      t:f.get("t").trim(),fase:f.get("fase"),antesMin:+f.get("antesMin")||0,pronto:f.get("pronto").trim()});
    salvar(); toast("Item adicionado ao checklist."); render(); };
  // roteiro
  const bi=$("#btnIniciarRoteiro"); if(bi) bi.onclick=()=>{ S.roteiroEstado.iniciadoEm=Date.now(); salvar(); render(); };
  const bp=$("#btnPausarRoteiro"); if(bp) bp.onclick=()=>{
    const r=S.roteiroEstado; r.acumuladoMs=roteiroMs(); r.iniciadoEm=0; salvar(); render(); };
  const bav=$("#btnAvancarBloco"); if(bav) bav.onclick=()=>{
    const r=S.roteiroEstado;
    const inicioPrev=S.roteiro.slice(0,r.blocoAtual).reduce((a,b)=>a+(+b.durMin||0),0);
    r.reais[r.blocoAtual]=Math.max(0,Math.round(roteiroMs()/60000-inicioPrev));
    r.blocoAtual=Math.min(r.blocoAtual+1,S.roteiro.length-1); salvar(); render(); };
  const bvo=$("#btnVoltarBloco"); if(bvo) bvo.onclick=()=>{
    S.roteiroEstado.blocoAtual=Math.max(0,S.roteiroEstado.blocoAtual-1); salvar(); render(); };
  const br=$("#btnResetRoteiro"); if(br) br.onclick=()=>{
    S.roteiroEstado={blocoAtual:0,iniciadoEm:0,pausadoEm:0,acumuladoMs:0,reais:{}}; salvar(); render(); };
  document.querySelectorAll("[data-bloco-mover]").forEach(b=>b.onclick=()=>{
    const [i,d]=b.dataset.blocoMover.split("|").map(Number);
    const j=i+d; if(j<0||j>=S.roteiro.length) return;
    [S.roteiro[i],S.roteiro[j]]=[S.roteiro[j],S.roteiro[i]]; salvar(); render(); });
  document.querySelectorAll("[data-bloco-del]").forEach(b=>b.onclick=()=>{
    S.roteiro.splice(+b.dataset.blocoDel,1);
    S.roteiroEstado.blocoAtual=Math.min(S.roteiroEstado.blocoAtual,Math.max(0,S.roteiro.length-1));
    salvar(); render(); });
  const fb=$("#formBloco");
  if(fb) fb.onsubmit=e=>{ e.preventDefault(); const f=new FormData(fb);
    S.roteiro.push({bloco:f.get("bloco").trim(),resp:f.get("resp").trim(),durMin:+f.get("durMin")||10,nota:f.get("nota").trim()});
    salvar(); render(); };
  // ocorrências / equipamentos
  const fo=$("#formOcorrencia");
  if(fo) fo.onsubmit=e=>{ e.preventDefault(); const f=new FormData(fo);
    S.ocorrencias.unshift({id:uid("o"),quando:new Date().toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit"}),
      ministerio:f.get("ministerio"),texto:f.get("texto").trim(),gravidade:f.get("gravidade"),status:"Aberta",acao:f.get("acao").trim()});
    salvar(); toast("Ocorrência registrada."); render(); };
  document.querySelectorAll("[data-oc-resolver]").forEach(b=>b.onclick=()=>{
    const o=S.ocorrencias.find(x=>x.id===b.dataset.ocResolver); if(o)o.status="Resolvida"; salvar(); render(); });
  document.querySelectorAll("[data-oc-reabrir]").forEach(b=>b.onclick=()=>{
    const o=S.ocorrencias.find(x=>x.id===b.dataset.ocReabrir); if(o)o.status="Aberta"; salvar(); render(); });
  document.querySelectorAll("[data-oc-del]").forEach(b=>b.onclick=()=>{
    S.ocorrencias=S.ocorrencias.filter(x=>x.id!==b.dataset.ocDel); salvar(); render(); });
  document.querySelectorAll("[data-equip-estado]").forEach(sel=>sel.onchange=()=>{
    const eq=S.equipamentos.find(x=>x.id===sel.dataset.equipEstado); if(eq)eq.estado=sel.value; salvar(); render(); });
  document.querySelectorAll("[data-equip-del]").forEach(b=>b.onclick=()=>{
    S.equipamentos=S.equipamentos.filter(x=>x.id!==b.dataset.equipDel); salvar(); render(); });
  const fe=$("#formEquipamento");
  if(fe) fe.onsubmit=e=>{ e.preventDefault(); const f=new FormData(fe);
    S.equipamentos.push({id:uid("e"),nome:f.get("nome").trim(),ministerio:f.get("ministerio"),
      estado:"Funcionando",responsavel:f.get("responsavel").trim(),manutencao:f.get("manutencao")||"",obs:f.get("obs").trim()});
    salvar(); render(); };
  // voluntários
  const bv=$("#buscaVol");
  if(bv) bv.oninput=()=>{ buscaVol=bv.value; const pos=bv.selectionStart; render();
    const n=$("#buscaVol"); if(n){ n.focus(); n.setSelectionRange(pos,pos); } };
  document.querySelectorAll("#funcoesVol button,#diasVol button").forEach(b=>b.onclick=()=>b.classList.toggle("on"));
  document.querySelectorAll("[data-vol-editar]").forEach(b=>b.onclick=()=>{ editandoVol=b.dataset.volEditar; render();
    const f=$("#formVoluntario"); if(f) f.scrollIntoView({behavior:"smooth"}); });
  document.querySelectorAll("[data-vol-del]").forEach(b=>b.onclick=()=>{
    const v=volPorId(b.dataset.volDel);
    if(!confirm("Excluir "+(v?v.nome:"voluntário")+"? Ele(a) sai também da escala atual.")) return;
    S.voluntarios=S.voluntarios.filter(x=>x.id!==b.dataset.volDel);
    S.escala.forEach(e=>{ if(e.voluntarioId===b.dataset.volDel){ e.voluntarioId=""; e.status="vaga"; } });
    if(editandoVol===b.dataset.volDel) editandoVol=null;
    salvar(); render(); });
  const bce=$("#btnCancelarEdicaoVol"); if(bce) bce.onclick=()=>{ editandoVol=null; render(); };
  const fv=$("#formVoluntario");
  if(fv) fv.onsubmit=e=>{ e.preventDefault(); const f=new FormData(fv);
    const funcoes=[...document.querySelectorAll("#funcoesVol button.on")].map(b=>b.dataset.funcaoVol);
    const dias=[...document.querySelectorAll("#diasVol button.on")].map(b=>+b.dataset.diaVol);
    const dados={nome:f.get("nome").trim(),ministerio:f.get("ministerio"),nivel:f.get("nivel"),
      telefone:f.get("telefone").trim(),seguidos:+f.get("seguidos")||0,obs:f.get("obs").trim(),funcoes,dias};
    if(editandoVol){ Object.assign(volPorId(editandoVol),dados); toast("Voluntário atualizado."); }
    else { S.voluntarios.push({id:uid("v"),presencas:0,faltas:0,ultimo:"",...dados}); toast("Voluntário cadastrado."); }
    editandoVol=null; S.exemplo=false; salvar(); render(); };
  // relatórios
  document.querySelectorAll("[data-presenca]").forEach(sel=>sel.onchange=()=>{
    S.escala[+sel.dataset.presenca].presenca=sel.value; salvar(); });
  const bac=$("#btnArquivarCulto"); if(bac) bac.onclick=arquivarCulto;
  // guia
  document.querySelectorAll("[data-implantacao]").forEach(c=>c.onchange=()=>{
    S.implantacaoFeitos[c.dataset.implantacao]=c.checked; salvar(); render(); });
  const fi=$("#formIgreja");
  if(fi) fi.onsubmit=e=>{ e.preventDefault(); const f=new FormData(fi);
    S.igreja=f.get("igreja").trim()||S.igreja; S.cidade=f.get("cidade").trim(); S.cor=f.get("cor")||S.cor;
    S.exemplo=false; salvar(); toast("Igreja personalizada."); render(); };
  document.querySelectorAll("[data-form-min]").forEach(form=>form.onsubmit=e=>{
    e.preventDefault(); const m=minPorId(form.dataset.formMin); const f=new FormData(form);
    m.nome=f.get("nome").trim()||m.nome; m.ativo=f.get("ativo")==="1";
    if(!minsAtivos().length) m.ativo=true;
    salvar(); render(); });
  document.querySelectorAll("[data-form-funcao]").forEach(form=>form.onsubmit=e=>{
    e.preventDefault(); const m=minPorId(form.dataset.formFuncao); const f=new FormData(form);
    const nome=f.get("nome").trim();
    if(m.funcoes.some(x=>x.nome===nome)){ toast("Essa função já existe neste ministério."); return; }
    m.funcoes.push({nome,critica:f.get("critica")==="1",chegadaMin:+f.get("chegadaMin")||30});
    salvar(); render(); });
  document.querySelectorAll("[data-del-funcao]").forEach(b=>b.onclick=()=>{
    const [mid,i]=b.dataset.delFuncao.split("|"); const m=minPorId(mid);
    if(!confirm("Excluir a função "+m.funcoes[+i].nome+"? Ela sai da escala.")) return;
    m.funcoes.splice(+i,1); salvar(); render(); });
  const fnm=$("#formNovoMin");
  if(fnm) fnm.onsubmit=e=>{ e.preventDefault(); const nome=new FormData(fnm).get("nome").trim();
    S.ministerios.push({id:uid("min"),nome,ativo:true,funcoes:[{nome:"Responsável",critica:true,chegadaMin:30}]});
    salvar(); render(); };
  const bb=$("#btnBackup"); if(bb) bb.onclick=()=>{
    baixar("bastidor-pronto-backup-"+new Date().toISOString().slice(0,10)+".json",JSON.stringify(S,null,2));
    toast("Backup exportado. Guarde com a liderança."); };
  const ib=$("#inputBackup");
  if(ib) ib.onchange=()=>{
    const arq=ib.files[0]; if(!arq) return;
    arq.text().then(txt=>{
      try{
        const novo=JSON.parse(txt);
        if(!novo||novo.versao!==3||!Array.isArray(novo.voluntarios)) throw new Error("formato");
        S=novo; sincronizarEscala(); salvar(); toast("Backup importado com sucesso."); render();
      }catch(err){ toast("Arquivo inválido: não é um backup do Bastidor Pronto."); }
    });
  };
  const bcv=$("#btnCsvVols"); if(bcv) bcv.onclick=()=>{
    const linhas=[["Nome","Ministerio","Funcoes","Nivel","Telefone","Dias","Seguidos","Presencas","Faltas"]];
    S.voluntarios.forEach(v=>linhas.push([v.nome,nomeMin(v.ministerio),v.funcoes.join(", "),v.nivel,v.telefone,(v.dias||[]).map(d=>DIAS_CURTO[d]).join(" "),v.seguidos,v.presencas||0,v.faltas||0]));
    baixar("voluntarios-bastidor.csv",linhas.map(l=>l.map(c=>'"'+String(c).replaceAll('"','""')+'"').join(";")).join("\n"),"text/csv");
  };
  const bce2=$("#btnCsvEscala2"); if(bce2) bce2.onclick=()=>baixar("escala-bastidor.csv",csvEscala(),"text/csv");
  const bzero=$("#btnComecarZero");
  if(bzero) bzero.onclick=()=>{
    if(!confirm("Apagar voluntários, escala, equipamentos e ocorrências de exemplo e começar com a sua igreja do zero? Ministérios, funções, checklist e roteiro padrão são mantidos.")) return;
    S.voluntarios=[]; S.equipamentos=[]; S.ocorrencias=[]; S.historico=[]; S.feitos={};
    S.escala=[]; S.exemplo=false; sincronizarEscala(); salvar();
    toast("Pronto: cadastre sua equipe em Voluntários."); location.hash="#voluntarios"; render();
  };
  const bat=$("#btnApagarTudo");
  if(bat) bat.onclick=()=>{
    if(!confirm("Apagar TUDO deste aparelho e voltar aos dados de exemplo? Faça backup antes se precisar.")) return;
    localStorage.removeItem(KEY); location.hash="#hoje"; location.reload();
  };
}
$("#btnMenu").onclick=()=>{
  const m=$("#menu"); m.classList.toggle("aberto");
  $("#veu").classList.toggle("on",m.classList.contains("aberto"));
  $("#btnMenu").setAttribute("aria-expanded",m.classList.contains("aberto"));
};
$("#veu").onclick=fecharMenu;
$("#btnReset").onclick=()=>{
  if(!confirm("Reiniciar com os dados de exemplo? Os dados atuais deste aparelho serão apagados.")) return;
  localStorage.removeItem(KEY); location.hash="#hoje"; location.reload();
};
window.addEventListener("hashchange",render);
render();
})();
