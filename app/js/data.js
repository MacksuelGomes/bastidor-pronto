// Bastidor Pronto — dados de exemplo (fictícios). Apague e cadastre a sua igreja em Guia.
window.BP_DADOS = {
  igreja: "Igreja Esperança Viva",
  cidade: "",
  cor: "#0b1f3a",
  culto: { nome: "Culto de Domingo — Noite", diaSemana: 0, horario: "18:00", chegadaMin: 30, local: "Auditório principal + transmissão", tema: "" },
  ministerios: [
    { id:"midia", nome:"Mídia / Transmissão", ativo:true, funcoes:[
      {nome:"Transmissão (OBS)", critica:true, chegadaMin:45},
      {nome:"Câmera 1 (geral)", critica:true, chegadaMin:30},
      {nome:"Câmera 2 (palco)", critica:false, chegadaMin:30},
      {nome:"Projeção / letras", critica:true, chegadaMin:30},
      {nome:"Fotografia", critica:false, chegadaMin:15} ]},
    { id:"som", nome:"Som", ativo:true, funcoes:[
      {nome:"Mesa de som", critica:true, chegadaMin:60},
      {nome:"Auxiliar de palco / microfones", critica:true, chegadaMin:45} ]},
    { id:"louvor", nome:"Louvor", ativo:true, funcoes:[
      {nome:"Ministro de louvor", critica:true, chegadaMin:60},
      {nome:"Vocal / backing", critica:false, chegadaMin:60},
      {nome:"Teclado", critica:false, chegadaMin:60},
      {nome:"Bateria", critica:false, chegadaMin:60} ]},
    { id:"recepcao", nome:"Recepção", ativo:true, funcoes:[
      {nome:"Porta principal", critica:true, chegadaMin:30},
      {nome:"Acolhimento de visitantes", critica:true, chegadaMin:30},
      {nome:"Entrega de material / visitantes", critica:false, chegadaMin:30} ]},
    { id:"infantil", nome:"Infantil", ativo:true, funcoes:[
      {nome:"Sala 4–6 anos", critica:true, chegadaMin:30},
      {nome:"Sala 7–10 anos", critica:true, chegadaMin:30},
      {nome:"Berçário / apoio", critica:false, chegadaMin:30} ]},
    { id:"intercessao", nome:"Intercessão", ativo:true, funcoes:[
      {nome:"Oração antes do culto", critica:false, chegadaMin:45},
      {nome:"Atendimento no apelo", critica:false, chegadaMin:15} ]},
    { id:"limpeza", nome:"Limpeza / Organização", ativo:true, funcoes:[
      {nome:"Banheiros e salão (antes)", critica:true, chegadaMin:60},
      {nome:"Organização pós-culto", critica:false, chegadaMin:0} ]},
    { id:"estacionamento", nome:"Estacionamento / Segurança", ativo:true, funcoes:[
      {nome:"Entrada de veículos", critica:false, chegadaMin:30},
      {nome:"Ronda / segurança do prédio", critica:true, chegadaMin:30} ]},
    { id:"secretaria", nome:"Secretaria", ativo:true, funcoes:[
      {nome:"Cadastro de visitantes", critica:false, chegadaMin:15},
      {nome:"Avisos e agenda da semana", critica:false, chegadaMin:15} ]}
  ],
  // disponibilidade: 0=domingo ... 6=sábado. telefone vazio = preencher o real da sua equipe.
  voluntarios: [
    {id:"v1", nome:"Camila R.", ministerio:"midia", funcoes:["Transmissão (OBS)","Projeção / letras"], nivel:"Líder", telefone:"", dias:[0,3], seguidos:3, presencas:11, faltas:0, ultimo:"", obs:"Sabe o plano B da live."},
    {id:"v2", nome:"Diego M.", ministerio:"midia", funcoes:["Câmera 1 (geral)","Câmera 2 (palco)"], nivel:"Em treinamento", telefone:"", dias:[0], seguidos:1, presencas:4, faltas:1, ultimo:"", obs:""},
    {id:"v3", nome:"Larissa P.", ministerio:"midia", funcoes:["Câmera 2 (palco)","Fotografia"], nivel:"Experiente", telefone:"", dias:[0,6], seguidos:2, presencas:9, faltas:0, ultimo:"", obs:""},
    {id:"v4", nome:"Thiago A.", ministerio:"midia", funcoes:["Projeção / letras"], nivel:"Iniciante", telefone:"", dias:[0], seguidos:1, presencas:2, faltas:0, ultimo:"", obs:"Precisa acompanhar alguém experiente."},
    {id:"v5", nome:"Beatriz S.", ministerio:"midia", funcoes:["Fotografia"], nivel:"Experiente", telefone:"", dias:[0], seguidos:2, presencas:8, faltas:1, ultimo:"", obs:""},
    {id:"v6", nome:"Ana Clara F.", ministerio:"midia", funcoes:["Transmissão (OBS)","Câmera 1 (geral)"], nivel:"Em treinamento", telefone:"", dias:[0,3], seguidos:0, presencas:3, faltas:0, ultimo:"", obs:"Reserva da transmissão."},
    {id:"v7", nome:"Rafael T.", ministerio:"som", funcoes:["Mesa de som","Auxiliar de palco / microfones"], nivel:"Líder", telefone:"", dias:[0,3], seguidos:3, presencas:12, faltas:0, ultimo:"", obs:""},
    {id:"v8", nome:"Marcos V.", ministerio:"som", funcoes:["Mesa de som","Auxiliar de palco / microfones"], nivel:"Experiente", telefone:"", dias:[0], seguidos:0, presencas:6, faltas:1, ultimo:"", obs:"Reserva do som."},
    {id:"v9", nome:"João Pedro L.", ministerio:"louvor", funcoes:["Ministro de louvor"], nivel:"Líder", telefone:"", dias:[0,3], seguidos:2, presencas:10, faltas:0, ultimo:"", obs:""},
    {id:"v10", nome:"Mariana C.", ministerio:"louvor", funcoes:["Vocal / backing"], nivel:"Experiente", telefone:"", dias:[0], seguidos:2, presencas:9, faltas:0, ultimo:"", obs:""},
    {id:"v11", nome:"Samuel O.", ministerio:"louvor", funcoes:["Teclado"], nivel:"Experiente", telefone:"", dias:[0,6], seguidos:1, presencas:7, faltas:1, ultimo:"", obs:""},
    {id:"v12", nome:"Ester K.", ministerio:"louvor", funcoes:["Bateria"], nivel:"Em treinamento", telefone:"", dias:[0], seguidos:0, presencas:2, faltas:0, ultimo:"", obs:""},
    {id:"v13", nome:"Débora F.", ministerio:"recepcao", funcoes:["Porta principal","Acolhimento de visitantes"], nivel:"Líder", telefone:"", dias:[0], seguidos:2, presencas:10, faltas:0, ultimo:"", obs:""},
    {id:"v14", nome:"Paulo H.", ministerio:"recepcao", funcoes:["Acolhimento de visitantes","Porta principal"], nivel:"Experiente", telefone:"", dias:[0,3], seguidos:1, presencas:6, faltas:0, ultimo:"", obs:""},
    {id:"v15", nome:"Lívia T.", ministerio:"recepcao", funcoes:["Entrega de material / visitantes","Acolhimento de visitantes"], nivel:"Iniciante", telefone:"", dias:[0], seguidos:0, presencas:1, faltas:0, ultimo:"", obs:""},
    {id:"v16", nome:"Fernanda M.", ministerio:"infantil", funcoes:["Sala 4–6 anos","Berçário / apoio"], nivel:"Líder", telefone:"", dias:[0], seguidos:3, presencas:11, faltas:0, ultimo:"", obs:""},
    {id:"v17", nome:"Lucas B.", ministerio:"infantil", funcoes:["Sala 7–10 anos"], nivel:"Experiente", telefone:"", dias:[0,6], seguidos:1, presencas:5, faltas:1, ultimo:"", obs:""},
    {id:"v18", nome:"Rute A.", ministerio:"infantil", funcoes:["Berçário / apoio","Sala 4–6 anos"], nivel:"Experiente", telefone:"", dias:[0], seguidos:2, presencas:8, faltas:0, ultimo:"", obs:""},
    {id:"v19", nome:"Elias N.", ministerio:"intercessao", funcoes:["Oração antes do culto"], nivel:"Líder", telefone:"", dias:[0,3], seguidos:2, presencas:9, faltas:0, ultimo:"", obs:""},
    {id:"v20", nome:"Sara V.", ministerio:"intercessao", funcoes:["Atendimento no apelo"], nivel:"Experiente", telefone:"", dias:[0], seguidos:1, presencas:6, faltas:0, ultimo:"", obs:""},
    {id:"v21", nome:"Cleusa D.", ministerio:"limpeza", funcoes:["Banheiros e salão (antes)","Organização pós-culto"], nivel:"Experiente", telefone:"", dias:[0], seguidos:2, presencas:9, faltas:0, ultimo:"", obs:""},
    {id:"v22", nome:"Roberto J.", ministerio:"limpeza", funcoes:["Organização pós-culto"], nivel:"Iniciante", telefone:"", dias:[0,6], seguidos:0, presencas:1, faltas:0, ultimo:"", obs:""},
    {id:"v23", nome:"André G.", ministerio:"estacionamento", funcoes:["Entrada de veículos"], nivel:"Experiente", telefone:"", dias:[0], seguidos:1, presencas:5, faltas:0, ultimo:"", obs:""},
    {id:"v24", nome:"Moisés P.", ministerio:"estacionamento", funcoes:["Ronda / segurança do prédio","Entrada de veículos"], nivel:"Experiente", telefone:"", dias:[0,3], seguidos:2, presencas:8, faltas:0, ultimo:"", obs:""},
    {id:"v25", nome:"Juliana R.", ministerio:"secretaria", funcoes:["Cadastro de visitantes","Avisos e agenda da semana"], nivel:"Líder", telefone:"", dias:[0], seguidos:1, presencas:7, faltas:0, ultimo:"", obs:""},
    {id:"v26", nome:"Felipe S.", ministerio:"secretaria", funcoes:["Avisos e agenda da semana","Cadastro de visitantes"], nivel:"Experiente", telefone:"", dias:[0,6], seguidos:1, presencas:5, faltas:1, ultimo:"", obs:""}
  ],
  escalaSeed: [
    ["midia","Transmissão (OBS)","v1","confirmado"],["midia","Câmera 1 (geral)","v2","aguardando"],
    ["midia","Câmera 2 (palco)","v3","confirmado"],["midia","Projeção / letras","v4","aguardando"],
    ["midia","Fotografia","v5","confirmado"],["som","Mesa de som","v7","confirmado"],
    ["som","Auxiliar de palco / microfones","","vaga"],["louvor","Ministro de louvor","v9","confirmado"],
    ["louvor","Vocal / backing","v10","confirmado"],["louvor","Teclado","v11","aguardando"],
    ["louvor","Bateria","","vaga"],["recepcao","Porta principal","v13","confirmado"],
    ["recepcao","Acolhimento de visitantes","v14","confirmado"],["recepcao","Entrega de material / visitantes","","vaga"],
    ["infantil","Sala 4–6 anos","v16","confirmado"],["infantil","Sala 7–10 anos","v17","aguardando"],
    ["infantil","Berçário / apoio","v18","confirmado"],["intercessao","Oração antes do culto","v19","confirmado"],
    ["intercessao","Atendimento no apelo","v20","confirmado"],["limpeza","Banheiros e salão (antes)","v21","confirmado"],
    ["limpeza","Organização pós-culto","","vaga"],["estacionamento","Entrada de veículos","v23","confirmado"],
    ["estacionamento","Ronda / segurança do prédio","v24","aguardando"],["secretaria","Cadastro de visitantes","v25","confirmado"],
    ["secretaria","Avisos e agenda da semana","v26","confirmado"]
  ],
  // fase: pre | durante | pos ; antesMin = minutos antes do início (negativo = depois)
  checklist: [
    {ministerio:"midia",grupo:"Transmissão (OBS)",itens:[
      {t:"Cenas conferidas: abertura, palco, letras, encerramento",fase:"pre",antesMin:45,pronto:"Passar por cada cena sem tela preta"},
      {t:"Chave de transmissão, título e descrição da live corretos",fase:"pre",antesMin:40,pronto:"Título com data e nome do culto"},
      {t:"Teste de live privada de 1 minuto",fase:"pre",antesMin:35,pronto:"Vídeo e áudio chegando sem travar"},
      {t:"Áudio da live conferido no celular, com fone",fase:"pre",antesMin:30,pronto:"Voz clara, sem eco nem estouro"},
      {t:"Plano B anotado: link de contingência e dados móveis",fase:"pre",antesMin:30,pronto:"Plano B escrito e acessível à equipe"},
      {t:"Monitorar comentários e qualidade da live",fase:"durante",antesMin:0,pronto:"Alguém olhando a live o culto todo"},
      {t:"Encerrar live, salvar gravação e conferir arquivo",fase:"pos",antesMin:-10,pronto:"Gravação salva com nome e data"}]},
    {ministerio:"midia",grupo:"Câmeras",itens:[
      {t:"Câmera 1 enquadrada (plano geral)",fase:"pre",antesMin:40,pronto:"Palco inteiro no quadro, sem cortar laterais"},
      {t:"Câmera 2 enquadrada (palco/púlpito)",fase:"pre",antesMin:40,pronto:"Pregador no centro, foco cravado"},
      {t:"Foco, exposição e balanço de branco ajustados",fase:"pre",antesMin:35,pronto:"Pele natural, sem imagem lavada"},
      {t:"Cartões com espaço livre e baterias/fontes ligadas",fase:"pre",antesMin:35,pronto:"Nenhuma câmera só na bateria fraca"}]},
    {ministerio:"midia",grupo:"Projeção",itens:[
      {t:"Letras do louvor carregadas na ordem do repertório",fase:"pre",antesMin:45,pronto:"Ordem igual à do ministro de louvor"},
      {t:"Versículos, avisos e vídeo de abertura testados com som",fase:"pre",antesMin:30,pronto:"Vídeo abre e toca até o fim"},
      {t:"Fonte e contraste legíveis do fundo do salão",fase:"pre",antesMin:25,pronto:"Ler do último banco sem esforço"}]},
    {ministerio:"midia",grupo:"Internet e energia",itens:[
      {t:"Teste de velocidade de upload feito",fase:"pre",antesMin:50,pronto:"Upload acima do dobro da taxa da live"},
      {t:"Cabo de rede conectado (não só Wi-Fi)",fase:"pre",antesMin:50,pronto:"Cabo encaixado e link ativo"},
      {t:"Nobreak ligado e com carga",fase:"pre",antesMin:45,pronto:"Nobreak sem alarme e com carga"}]},
    {ministerio:"som",grupo:"Áudio",itens:[
      {t:"Mesa ligada e cena do culto carregada",fase:"pre",antesMin:60,pronto:"Cena certa, sem canal mudo esquecido"},
      {t:"Microfones testados: pregador, louvor e reserva",fase:"pre",antesMin:50,pronto:"Cada microfone ouvido no salão e na live"},
      {t:"Baterias dos sem fio trocadas/carregadas",fase:"pre",antesMin:50,pronto:"Bateria cheia em todos, reserva na mão"},
      {t:"Retorno do palco conferido com a banda",fase:"pre",antesMin:40,pronto:"Banda se ouvindo sem microfonia"},
      {t:"Gravação de áudio reserva iniciada",fase:"durante",antesMin:5,pronto:"Gravador rodando antes da abertura"},
      {t:"Guardar microfones e pôr baterias para carregar",fase:"pos",antesMin:-10,pronto:"Nada solto no palco"}]},
    {ministerio:"louvor",grupo:"Louvor",itens:[
      {t:"Repertório e tons confirmados com a projeção",fase:"pre",antesMin:60,pronto:"Mesma lista nas duas equipes"},
      {t:"Passagem de som com a banda completa",fase:"pre",antesMin:45,pronto:"Todas as vozes e instrumentos ouvidos"},
      {t:"Cifras/partituras no palco e água para vocalistas e pregador",fase:"pre",antesMin:20,pronto:"Palco pronto sem ninguém sair correndo"}]},
    {ministerio:"recepcao",grupo:"Recepção",itens:[
      {t:"Portas abertas e iluminação da entrada ligada",fase:"pre",antesMin:40,pronto:"Entrada acolhedora e visível da rua"},
      {t:"Equipe posicionada e identificada 30 min antes",fase:"pre",antesMin:30,pronto:"Ninguém entra sem ser recebido"},
      {t:"Material de visitante e fichas de cadastro na mão",fase:"pre",antesMin:30,pronto:"Ficha, caneta e material contados"},
      {t:"Apoio para idosos/PCD e guarda-chuvas a postos",fase:"pre",antesMin:25,pronto:"Alguém designado só para isso"},
      {t:"Despedida na porta e convite para o próximo culto",fase:"pos",antesMin:-5,pronto:"Visitante sai sabendo quando voltar"}]},
    {ministerio:"infantil",grupo:"Infantil",itens:[
      {t:"Salas abertas, limpas e ventiladas",fase:"pre",antesMin:40,pronto:"Sala cheirando bem e sem bagunça"},
      {t:"Material da lição separado por idade",fase:"pre",antesMin:35,pronto:"Lição, atividade e lanche por sala"},
      {t:"Lanche conferido: validade e alergias anotadas",fase:"pre",antesMin:30,pronto:"Nenhuma criança come o que não pode"},
      {t:"Pulseiras/lista de responsáveis prontas",fase:"pre",antesMin:25,pronto:"Criança só sai com quem a trouxe"},
      {t:"Entrega das crianças conferida com a lista",fase:"pos",antesMin:-5,pronto:"Lista zerada, sala vazia"}]},
    {ministerio:"intercessao",grupo:"Intercessão",itens:[
      {t:"Sala de oração aberta antes do culto",fase:"pre",antesMin:45,pronto:"Equipe orando antes da abertura"},
      {t:"Pedidos da semana separados para oração",fase:"pre",antesMin:40,pronto:"Pedidos lidos e distribuídos"},
      {t:"Equipe do apelo posicionada e identificada",fase:"durante",antesMin:-30,pronto:"Quem responder sabe para onde ir"}]},
    {ministerio:"limpeza",grupo:"Limpeza / Organização",itens:[
      {t:"Salão varrido e cadeiras alinhadas",fase:"pre",antesMin:60,pronto:"Fileiras retas e corredores livres"},
      {t:"Banheiros limpos, com papel e sabonete",fase:"pre",antesMin:50,pronto:"Conferir de novo 15 min antes"},
      {t:"Lixeiras com saco novo",fase:"pre",antesMin:45,pronto:"Nenhuma lixeira cheia no início"},
      {t:"Organização pós-culto: salão, banheiros e copa",fase:"pos",antesMin:-10,pronto:"Igreja pronta para o próximo uso"}]},
    {ministerio:"estacionamento",grupo:"Estacionamento / Segurança",itens:[
      {t:"Cones e sinalização posicionados",fase:"pre",antesMin:40,pronto:"Entrada e saída sem confusão"},
      {t:"Vagas de idosos/PCD livres e sinalizadas",fase:"pre",antesMin:35,pronto:"Vaga livre até o culto começar"},
      {t:"Lanterna e colete refletivo com a equipe",fase:"pre",antesMin:30,pronto:"Equipe visível no escuro"},
      {t:"Ronda nas laterais do prédio feita",fase:"durante",antesMin:-20,pronto:"Nada estranho sem ser visto"},
      {t:"Saída dos veículos acompanhada",fase:"pos",antesMin:-5,pronto:"Último carro saiu com segurança"}]},
    {ministerio:"secretaria",grupo:"Secretaria",itens:[
      {t:"Fichas de visitante e canetas na recepção",fase:"pre",antesMin:40,pronto:"Recepção não fica sem ficha"},
      {t:"Avisos da semana conferidos com a liderança",fase:"pre",antesMin:35,pronto:"Aviso certo, data certa"},
      {t:"Ofertas/dízimos com dois responsáveis designados",fase:"pre",antesMin:25,pronto:"Nunca uma pessoa só com a oferta"},
      {t:"Visitantes cadastrados e lista entregue à liderança",fase:"pos",antesMin:-15,pronto:"Visitante não se perde no papel"}]}
  ],
  roteiro: [
    {bloco:"Chegada das equipes e passagem de som", resp:"Todos os ministérios", durMin:30, nota:"Checklists rodando em paralelo."},
    {bloco:"Abertura e boas-vindas", resp:"Recepção + Projeção + Câmera 1", durMin:5, nota:"Live já no ar 2 min antes."},
    {bloco:"Louvor (4 músicas)", resp:"Louvor + Som + Letras + Câmeras", durMin:25, nota:""},
    {bloco:"Avisos e vídeo institucional", resp:"Secretaria + Projeção + OBS", durMin:7, nota:""},
    {bloco:"Leitura bíblica e oração", resp:"Intercessão + Câmera 2 + Som", durMin:8, nota:""},
    {bloco:"Mensagem (crianças nas salas)", resp:"Infantil + Câmera 2 + Som + Foto", durMin:40, nota:""},
    {bloco:"Apelo e música de fundo", resp:"Intercessão + Som + Câmera 1", durMin:10, nota:""},
    {bloco:"Encerramento e vinheta da live", resp:"Recepção + OBS + Projeção", durMin:5, nota:""}
  ],
  equipamentos: [
    {id:"e1", nome:"Mesa de som digital", ministerio:"som", estado:"Funcionando", responsavel:"Rafael T.", manutencao:"", obs:"Cena do culto salva no slot 1."},
    {id:"e2", nome:"Microfone sem fio 1 (pregador)", ministerio:"som", estado:"Funcionando", responsavel:"Rafael T.", manutencao:"", obs:""},
    {id:"e3", nome:"Microfone sem fio 2", ministerio:"som", estado:"Atenção", responsavel:"Marcos V.", manutencao:"", obs:"Falhou no domingo passado; testar bateria e frequência."},
    {id:"e4", nome:"Computador da transmissão (OBS)", ministerio:"midia", estado:"Funcionando", responsavel:"Camila R.", manutencao:"", obs:""},
    {id:"e5", nome:"Câmera 1 (geral)", ministerio:"midia", estado:"Funcionando", responsavel:"Diego M.", manutencao:"", obs:""},
    {id:"e6", nome:"Câmera 2 (palco)", ministerio:"midia", estado:"Funcionando", responsavel:"Larissa P.", manutencao:"", obs:""},
    {id:"e7", nome:"Projetor do salão", ministerio:"midia", estado:"Atenção", responsavel:"Thiago A.", manutencao:"", obs:"Imagem lavada; verificar lâmpada/filtro."},
    {id:"e8", nome:"Nobreak da mídia", ministerio:"midia", estado:"Funcionando", responsavel:"Camila R.", manutencao:"", obs:""},
    {id:"e9", nome:"Kit de primeiros socorros (infantil)", ministerio:"infantil", estado:"Funcionando", responsavel:"Fernanda M.", manutencao:"", obs:"Conferir validade mensalmente."}
  ],
  ocorrencias: [
    {id:"o1", quando:"Domingo passado, 18h12", ministerio:"som", texto:"Microfone sem fio 2 falhou — bateria trocada no intervalo do louvor.", gravidade:"Média", status:"Aberta", acao:"Testar frequência e comprar baterias recarregáveis."},
    {id:"o2", quando:"Domingo passado, 18h05", ministerio:"recepcao", texto:"Recepção ficou com uma pessoa só na porta; visitante entrou sem ser acolhido.", gravidade:"Média", status:"Aberta", acao:"Preencher a vaga de material/visitantes."},
    {id:"o3", quando:"Domingo passado, 19h40", ministerio:"midia", texto:"Live caiu por 40s (upload). Voltou sozinha.", gravidade:"Alta", status:"Aberta", acao:"Testar cabo de rede novo e medir upload antes do culto."}
  ],
  mensagens: {
    convite:"Olá, {nome}! Você está na escala de {funcao} ({ministerio}) no {culto}, {data}. Chegada às {chegada}. Pode confirmar sua presença? Se não puder, me avisa hoje para eu achar um substituto. Deus abençoe!",
    cobranca:"Oi, {nome}, tudo bem? Passando só para confirmar: você consegue servir em {funcao} no {culto}, {data}, chegando às {chegada}? Um “confirmo” já me ajuda muito a fechar a escala.",
    substituto:"Oi, {nome}! Surgiu uma vaga em {funcao} ({ministerio}) no {culto}, {data}, chegada às {chegada}. Você consegue cobrir dessa vez? Se não der, sem problema — só me avisa.",
    lembrete:"{nome}, lembrando: hoje você serve em {funcao} ({ministerio}). Chegada às {chegada} para o checklist. Qualquer imprevisto, me chama aqui. Bom culto!",
    agradecimento:"{nome}, obrigado por servir em {funcao} no {culto}. Sua presença fez diferença para a igreja inteira. Descansa — na próxima escala eu te aviso com antecedência."
  },
  implantacao: [
    "Dia 1 — Personalize a igreja: nome, cidade, cor e horário do culto (aba Guia).",
    "Dia 2 — Ative só os ministérios que vocês têm e ajuste as funções de cada um.",
    "Dia 3 — Cadastre os voluntários com telefone e dias de disponibilidade.",
    "Dia 4 — Monte a escala do próximo culto e resolva conflitos e vagas críticas.",
    "Dia 5 — Envie as confirmações pelo WhatsApp usando as mensagens prontas.",
    "Dia 6 — Rode o checklist por ministério e o roteiro cronometrado no culto.",
    "Dia 7 — Registre ocorrências, arquive o culto e olhe os relatórios: quem está sobrecarregado?"
  ]
};
