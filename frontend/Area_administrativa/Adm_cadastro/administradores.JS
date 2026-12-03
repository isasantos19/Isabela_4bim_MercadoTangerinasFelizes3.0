
let formulario = document.getElementById("form_administrador");
let mensagem = document.getElementById("mensagem");
let lista = document.getElementById("lista_administradores");
let botao_listar = document.getElementById("listar_administradores");

// Exibe mensagens na página
function mostrarMensagem(texto, tipo) {
    mensagem.innerHTML = texto;
    mensagem.className = tipo;
}

// Cadastra um administrador
formulario.onsubmit = async function(event) {
    event.preventDefault();

    let email_adm = document.getElementById("email_adm").value.trim();
    let senha_adm = document.getElementById("senha_adm").value;

    let nome_pessoa = document.getElementById("nome_pessoa").value.trim();
    let email_pessoa = document.getElementById("email_pessoa").value.trim();
    let senha_pessoa = document.getElementById("senha_pessoa").value;

    if (email_adm == "" || senha_adm == "" ||
        nome_pessoa == "" || email_pessoa == "" ||
        senha_pessoa == "") {

        mostrarMensagem("Preencha todos os campos.", "mensagem-erro");
        return;
    }

    try {
        let resposta = await fetch("http://localhost:3001/administradores/cadastrar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email_adm: email_adm,
                senha_adm: senha_adm,
                nome_pessoa: nome_pessoa,
                email_pessoa: email_pessoa,
                senha_pessoa: senha_pessoa
            })
        });

        let dados = await resposta.json();

        if (resposta.ok) {

            mostrarMensagem(dados.mensagem, "mensagem-sucesso");

            formulario.reset();

            // Mantém os dados de autorização para permitir a consulta
            lista.innerHTML = "";

        } else {
            mostrarMensagem(dados.mensagem, "mensagem-erro");
        }

    } catch (erro) {
        mostrarMensagem(
            "Erro ao conectar com o servidor.",
            "mensagem-erro"
        );
    }
};

// Consulta os administradores
botao_listar.onclick = async function() {

    let email_adm = document.getElementById("email_adm").value.trim();
    let senha_adm = document.getElementById("senha_adm").value;

    if (email_adm == "" || senha_adm == "") {

        mostrarMensagem(
            "Informe seu e-mail e senha de administrador.",
            "mensagem-erro"
        );

        return;
    }

    try {
        let resposta = await fetch("http://localhost:3001/administradores/listar", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email_adm: email_adm,
                senha_adm: senha_adm
            })
        });

        let dados = await resposta.json();

        if (resposta.ok) {

            lista.innerHTML = "";

            if (dados.administradores.length == 0) {

                lista.innerHTML = `
                    <div class="lista-vazia">
                        Nenhum administrador cadastrado.
                    </div>
                `;

                mostrarMensagem(
                    "Consulta realizada com sucesso.",
                    "mensagem-sucesso"
                );

                return;
            }

            for (let i = 0; i < dados.administradores.length; i++) {

                let administrador = document.createElement("div");
                administrador.className = "administrador";

                let nome = document.createElement("strong");
                nome.textContent = dados.administradores[i].nome_pessoa;

                let email = document.createElement("p");
                email.textContent = dados.administradores[i].email_pessoa;

                administrador.appendChild(nome);
                administrador.appendChild(email);

                lista.appendChild(administrador);
            }

            mostrarMensagem(
                "Administradores consultados com sucesso.",
                "mensagem-sucesso"
            );

        } else {

            lista.innerHTML = "";

            mostrarMensagem(
                dados.mensagem,
                "mensagem-erro"
            );
        }

    } catch (erro) {

        lista.innerHTML = "";

        mostrarMensagem(
            "Erro ao consultar os administradores.",
            "mensagem-erro"
        );
    }
};
