const { query } = require('../database');
const { gerarHashToken } = require('../tokenConfirmacao');

function renderizarPaginaConfirmacao({ titulo, subtitulo, mensagem, sucesso }) {
    const corDestaque = sucesso ? '#86efac' : '#ed536b';
    const icone = sucesso ? '✓' : '!';
    const linkLogin = 'http://127.0.0.1:5501/frontend/Cliente/Acesso%20e%20Cadastro/login/login.HTML';

    return `
        <!DOCTYPE html>
        <html lang="pt-BR">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>${titulo} - Mercado Tangerinas Felizes</title>
            <style>
                * {
                    margin: 0;
                    padding: 0;
                    box-sizing: border-box;
                    font-family: Arial, Helvetica, sans-serif;
                }

                body {
                    background: radial-gradient(circle at top, #1d1720 0%, #101014 55%);
                    color: #f5f5f5;
                    min-height: 100vh;
                    display: flex;
                    flex-direction: column;
                }

                header {
                    background-color: rgba(22, 22, 24, 0.9);
                    border-bottom: 1px solid #292930;
                    padding: 18px 6%;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                }

                header h1 {
                    font-size: 20px;
                    color: #ffffff;
                }

                header a {
                    color: #d2d2da;
                    text-decoration: none;
                    font-size: 14px;
                    font-weight: bold;
                }

                header a:hover {
                    color: #ed536b;
                }

                main {
                    flex: 1;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 30px 18px;
                }

                .card {
                    width: 100%;
                    max-width: 460px;
                    background: linear-gradient(145deg, #1d1d26, #1b1b22);
                    border: 1px solid #303038;
                    border-radius: 16px;
                    padding: 38px 32px;
                    box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45);
                    position: relative;
                    overflow: hidden;
                    text-align: center;
                }

                .card::before {
                    content: "";
                    position: absolute;
                    top: 0;
                    left: 0;
                    width: 100%;
                    height: 4px;
                    background: linear-gradient(90deg, #c91936, #ed536b);
                }

                .badge {
                    width: 56px;
                    height: 56px;
                    margin: 0 auto 20px;
                    border-radius: 50%;
                    background-color: rgba(255, 255, 255, 0.05);
                    border: 2px solid ${corDestaque};
                    color: ${corDestaque};
                    font-size: 26px;
                    font-weight: bold;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                h2 {
                    font-size: 23px;
                    color: #ffffff;
                    margin-bottom: 10px;
                }

                p.sub {
                    color: ${corDestaque};
                    font-size: 14.5px;
                    font-weight: bold;
                    margin-bottom: 12px;
                }

                p.texto {
                    color: #a4a4ae;
                    font-size: 14px;
                    line-height: 1.6;
                    margin-bottom: 26px;
                }

                .botao {
                    display: inline-block;
                    width: 100%;
                    padding: 14px;
                    background-color: #c91936;
                    color: #ffffff;
                    text-decoration: none;
                    border-radius: 8px;
                    font-size: 15px;
                    font-weight: bold;
                    box-shadow: 0 6px 18px rgba(201, 25, 54, 0.3);
                    transition: background-color 0.2s;
                }

                .botao:hover {
                    background-color: #a5122a;
                }

                footer {
                    background-color: #161618;
                    border-top: 1px solid #292930;
                    text-align: center;
                    padding: 18px;
                    color: #8a8a93;
                    font-size: 13px;
                }
            </style>
        </head>
        <body>
            <header>
                <h1>Mercado Tangerinas Felizes</h1>
                <a href="${linkLogin}">Ir para o login</a>
            </header>

            <main>
                <div class="card">
                    <div class="badge">${icone}</div>
                    <h2>${titulo}</h2>
                    <p class="sub">${subtitulo}</p>
                    <p class="texto">${mensagem}</p>
                    <a href="${linkLogin}" class="botao">Ir para o login</a>
                </div>
            </main>

            <footer>
                <p>Mercado Tangerinas Felizes</p>
            </footer>
        </body>
        </html>
    `;
}

// Confirma o endereço de e-mail
exports.confirmarEmail = async (req, res) => {
    const { token } = req.params;

    if (!token) {
        return res.status(400).send(
            renderizarPaginaConfirmacao({
                titulo: 'Link inválido',
                subtitulo: 'Não foi possível validar sua solicitação.',
                mensagem: 'O link de confirmação está incompleto. Solicite um novo e-mail na tela de login.',
                sucesso: false
            })
        );
    }

    try {
        // Gera o hash do token recebido
        const hashToken = gerarHashToken(token);

        // Procura o token e verifica sua validade
        const resultado = await query(
            `SELECT id_pessoa
             FROM PESSOA
             WHERE token_confirmacao = $1
             AND token_confirmacao_expira > NOW()
             AND email_confirmado = FALSE`,
            [hashToken]
        );

        if (resultado.rows.length === 0) {
            return res.status(400).send(
                renderizarPaginaConfirmacao({
                    titulo: 'Link inválido ou expirado',
                    subtitulo: 'Este link não pode mais ser utilizado.',
                    mensagem: 'Ele pode já ter sido usado ou passado do prazo de validade. Solicite um novo e-mail de confirmação.',
                    sucesso: false
                })
            );
        }

        const idPessoa = resultado.rows[0].id_pessoa;

        // Confirma o e-mail e inutiliza o token
        await query(
            `UPDATE PESSOA
             SET email_confirmado = TRUE,
                 token_confirmacao = NULL,
                 token_confirmacao_expira = NULL
             WHERE id_pessoa = $1`,
            [idPessoa]
        );

        return res.status(200).send(
            renderizarPaginaConfirmacao({
                titulo: 'E-mail confirmado com sucesso!',
                subtitulo: 'Seu endereço foi validado.',
                mensagem: 'Agora sua conta está ativa e você já pode entrar no Mercado Tangerinas Felizes.',
                sucesso: true
            })
        );

    } catch (error) {
        console.error('Erro ao confirmar e-mail:', error);

        return res.status(500).send(
            renderizarPaginaConfirmacao({
                titulo: 'Erro ao confirmar e-mail',
                subtitulo: 'Ocorreu uma falha interna no servidor.',
                mensagem: 'Tente abrir o link novamente em alguns instantes.',
                sucesso: false
            })
        );
    }
};