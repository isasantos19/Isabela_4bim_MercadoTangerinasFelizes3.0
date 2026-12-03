(function () {
    const enderecoAPI = "http://localhost:3001";

    // Busca os elementos dentro do painel de senha (funciona tanto no perfil quanto na página isolada)
    const container = document.getElementById("painel_senha") || document;

    const formSenha = container.querySelector("#form_conta");
    const inputSenhaAtual = container.querySelector("#senha_atual");
    const inputNovaSenha = container.querySelector("#nova_senha");
    const inputConfirmarSenha = container.querySelector("#confirmar_senha");
    const btnLimpar = container.querySelector("#cancelar_edicao");
    const mensagemConta = container.querySelector("#mensagem_conta");
    const botoesMostrar = container.querySelectorAll(".btn-mostrar-senha");

    if (!formSenha) return;

    function exibirMensagem(texto, tipo = "erro") {
        if (!mensagemConta) return;
        mensagemConta.textContent = texto;
        mensagemConta.style.color = tipo === "sucesso" ? "#4ade80" : "#ed536b";
    }

    // Botões de mostrar/ocultar senha (olhinho)
    botoesMostrar.forEach(function (botao) {
        botao.addEventListener("click", function () {
            const idAlvo = botao.getAttribute("data-alvo");
            const campo = container.querySelector("#" + idAlvo);

            if (!campo) return;

            if (campo.type === "password") {
                campo.type = "text";
                botao.textContent = "🙈";
            } else {
                campo.type = "password";
                botao.textContent = "👁️";
            }
        });
    });

    // Botão limpar campos
    if (btnLimpar) {
        btnLimpar.addEventListener("click", function () {
            formSenha.reset();
            exibirMensagem("");
        });
    }

    // Envio do formulário
    formSenha.addEventListener("submit", async function (event) {
        event.preventDefault();

        const idPessoa = sessionStorage.getItem("id_pessoa");

        if (!idPessoa) {
            exibirMensagem("Você precisa estar logado para alterar a senha.");
            return;
        }

        const senhaAtual = inputSenhaAtual.value.trim();
        const novaSenha = inputNovaSenha.value.trim();
        const confirmarSenha = inputConfirmarSenha.value.trim();

        if (!senhaAtual || !novaSenha || !confirmarSenha) {
            exibirMensagem("Preencha todos os campos.");
            return;
        }

        if (novaSenha.length < 6) {
            exibirMensagem("A nova senha deve ter pelo menos 6 caracteres.");
            return;
        }

        if (novaSenha === senhaAtual) {
            exibirMensagem("A nova senha deve ser diferente da senha atual.");
            return;
        }

        if (novaSenha !== confirmarSenha) {
            exibirMensagem("A confirmação da senha não confere com a nova senha.");
            return;
        }

        try {
            exibirMensagem("Atualizando senha...", "sucesso");

            const resposta = await fetch(enderecoAPI + "/api/alterar-senha/" + idPessoa, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    senha_atual: senhaAtual,
                    nova_senha: novaSenha
                })
            });

            const dados = await resposta.json();

            if (!resposta.ok) {
                exibirMensagem(dados.mensagem || "Não foi possível alterar a senha.");
                return;
            }

            formSenha.reset();
            exibirMensagem(dados.mensagem || "Senha alterada com sucesso!", "sucesso");

        } catch (erro) {
            exibirMensagem("Não foi possível conectar ao servidor.");
        }
    });
})();