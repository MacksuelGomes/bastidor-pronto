// Bastidor Pronto — dados fictícios da demonstração (nenhum dado real)
window.BP_DADOS = {
  igreja: "Igreja Esperança Viva (fictícia)",
  evento: { nome: "Culto de Domingo — Noite", chegada: "17h30", inicio: "18h00", local: "Auditório principal + transmissão" },
  escala: [
    { funcao: "Som (mesa)", nome: "Rafael T.", status: "confirmado", chegada: "17h00" },
    { funcao: "Transmissão (OBS)", nome: "Camila R.", status: "confirmado", chegada: "17h15" },
    { funcao: "Câmera 1 (geral)", nome: "Diego M.", status: "aguardando", chegada: "17h30" },
    { funcao: "Câmera 2 (palco)", nome: "Larissa P.", status: "confirmado", chegada: "17h30" },
    { funcao: "Projeção / letras", nome: "Thiago A.", status: "aguardando", chegada: "17h30" },
    { funcao: "Fotografia", nome: "Beatriz S.", status: "confirmado", chegada: "17h45" },
    { funcao: "Reserva / apoio", nome: "— vaga aberta —", status: "vaga", chegada: "—" }
  ],
  checklist: [
    { grupo: "Áudio", itens: ["Mesa ligada e cena do culto carregada", "Microfones testados (pastor, louvor, reserva)", "Baterias dos microfones sem fio trocadas/carregadas", "Retorno do palco conferido", "Gravação de áudio reserva iniciada"] },
    { grupo: "Transmissão (OBS)", itens: ["Cenas conferidas: abertura, palco, letras, encerramento", "Chave de transmissão e título da live corretos", "Teste de live privada de 1 minuto", "Áudio da live conferido no celular", "Plano B: link de contingência anotado"] },
    { grupo: "Câmeras", itens: ["Câmera 1 enquadrada (plano geral)", "Câmera 2 enquadrada (palco/púlpito)", "Foco, exposição e balanço de branco ajustados", "Cartões de memória formatados / espaço livre", "Baterias cheias ou fontes ligadas"] },
    { grupo: "Projeção", itens: ["Letras do louvor carregadas na ordem", "Versículos e avisos conferidos", "Vídeo de abertura testado com som", "Fonte e contraste legíveis do fundo do salão"] },
    { grupo: "Internet e energia", itens: ["Teste de velocidade de upload feito", "Cabo de rede conectado (não só Wi-Fi)", "Nobreak ligado e com carga", "Celular reserva com dados móveis à mão"] }
  ],
  roteiro: [
    { hora: "17h30", bloco: "Chegada da equipe e passagem de som", resp: "Som + Transmissão", dur: "30 min" },
    { hora: "18h00", bloco: "Abertura e boas-vindas", resp: "Projeção + Câmera 1", dur: "5 min" },
    { hora: "18h05", bloco: "Louvor (4 músicas)", resp: "Som + Letras + Câmeras", dur: "25 min" },
    { hora: "18h30", bloco: "Avisos e vídeo institucional", resp: "Projeção + OBS", dur: "7 min" },
    { hora: "18h37", bloco: "Leitura bíblica e oração", resp: "Câmera 2 + Som", dur: "8 min" },
    { hora: "18h45", bloco: "Mensagem", resp: "Câmera 2 + Som + Foto", dur: "40 min" },
    { hora: "19h25", bloco: "Apelo e música de fundo", resp: "Som + Câmera 1", dur: "10 min" },
    { hora: "19h35", bloco: "Encerramento e vinheta da live", resp: "OBS + Projeção", dur: "5 min" }
  ],
  voluntarios: [
    { nome: "Rafael T.", funcoes: "Som", nivel: "Líder", domingos: 3 },
    { nome: "Camila R.", funcoes: "Transmissão, Projeção", nivel: "Experiente", domingos: 2 },
    { nome: "Diego M.", funcoes: "Câmeras", nivel: "Em treinamento", domingos: 1 },
    { nome: "Larissa P.", funcoes: "Câmeras, Foto", nivel: "Experiente", domingos: 2 },
    { nome: "Thiago A.", funcoes: "Projeção", nivel: "Iniciante", domingos: 1 },
    { nome: "Beatriz S.", funcoes: "Fotografia, Social", nivel: "Experiente", domingos: 2 },
    { nome: "Marcos V.", funcoes: "Som, Reserva", nivel: "Experiente", domingos: 0 },
    { nome: "Ana Clara F.", funcoes: "Transmissão", nivel: "Em treinamento", domingos: 0 }
  ],
  ocorrencias: [
    { quando: "Domingo passado, 18h12", texto: "Microfone sem fio 2 falhou — trocada a bateria no intervalo do louvor.", gravidade: "Média" },
    { quando: "Domingo passado, 19h40", texto: "Live caiu por 40s (upload). Voltou sozinha; anotado para testar cabo novo.", gravidade: "Alta" }
  ]
};
