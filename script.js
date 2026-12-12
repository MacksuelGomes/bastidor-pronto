// Lista de espera — placeholder honesto de validação.
// NÃO envia dados: ao publicar, ligar ao formulário oficial (ex.: Google Forms)
// e só então remover o aviso da página.
document.getElementById("listaEspera").addEventListener("submit", function (e) {
  e.preventDefault();
  document.getElementById("formNota").textContent =
    "Obrigado pelo interesse! Nesta página de demonstração o formulário ainda não está ligado a um servidor, então nada foi enviado nem guardado. Na publicação oficial, este botão registrará sua entrada na lista fundadora.";
});
