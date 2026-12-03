require('dotenv').config();

const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    family: 4,

    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_APP_PASSWORD
    }
});

function escaparHTML(texto) {
    return String(texto ?? '').replace(/[&<>"']/g, caractere => {
        const caracteres = {
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#039;'
        };

        return caracteres[caractere];
    });
}

async function enviarEmailConfirmacao(email, nome, linkConfirmacao) {

    const nomeSeguro = escaparHTML(nome);
    const linkSeguro = escaparHTML(linkConfirmacao);

    const opcoesEmail = {
        from: `"Mercado Tangerinas Felizes" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Confirme seu cadastro - Mercado Tangerinas Felizes',

        text: `Olá, ${nome}!

Recebemos seu cadastro no Mercado Tangerinas Felizes.

Para confirmar seu e-mail, acesse o link abaixo:

${linkConfirmacao}

Se você não realizou esse cadastro, ignore esta mensagem.

Mercado Tangerinas Felizes`,

        html: `
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <title>Confirmação de cadastro</title>
            </head>

            <body style="font-family: Arial, sans-serif; background-color: #101014; padding: 20px; color: #f5f5f5;">

                <div style="max-width: 600px; margin: auto; background-color: #1b1b22; padding: 32px; border-radius: 14px; border: 1px solid #303038;">

                    <h2 style="color: #ed536b; text-align: center; margin-bottom: 20px;">
                        Mercado Tangerinas Felizes
                    </h2>

                    <h3 style="color: #ffffff;">Olá, ${nomeSeguro}!</h3>

                    <p style="color: #d2d2da; line-height: 1.6;">
                        Recebemos seu cadastro no nosso mercado.
                    </p>

                    <p style="color: #d2d2da; line-height: 1.6;">
                        Para concluir seu cadastro e liberar seu acesso, clique no botão abaixo para confirmar seu endereço de e-mail:
                    </p>

                    <div style="text-align: center; margin: 32px 0;">
                        <a href="${linkSeguro}"
                           style="background-color: #c91936; color: #ffffff; padding: 14px 26px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                            Confirmar meu e-mail
                        </a>
                    </div>

                    <p style="color: #a4a4ae; font-size: 13px;">
                        Se você não realizou esse cadastro, basta ignorar esta mensagem.
                    </p>

                    <hr style="border: none; border-top: 1px solid #2e2e36; margin: 24px 0;">

                    <p style="font-size: 12px; color: #8a8a93; text-align: center;">
                        Mercado Tangerinas Felizes
                    </p>

                </div>

            </body>
            </html>
        `
    };

    const resultado = await transporter.sendMail(opcoesEmail);

    console.log('E-mail de confirmação enviado:', resultado.messageId);

    return resultado;
}

async function enviarEmailRecuperacaoSenha(email, nome, linkRecuperacao) {

    const nomeSeguro = escaparHTML(nome);
    const linkSeguro = escaparHTML(linkRecuperacao);

    const opcoesEmail = {
        from: `"Mercado Tangerinas Felizes" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: 'Redefinição de senha - Mercado Tangerinas Felizes',

        text: `Olá, ${nome}!

Recebemos uma solicitação para redefinir a senha da sua conta no Mercado Tangerinas Felizes.

Para criar uma nova senha, acesse o link abaixo (válido por 1 hora):

${linkRecuperacao}

Se você não solicitou a troca de senha, ignore esta mensagem.

Mercado Tangerinas Felizes`,

        html: `
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <title>Redefinição de senha</title>
            </head>

            <body style="font-family: Arial, sans-serif; background-color: #101014; padding: 20px; color: #f5f5f5;">

                <div style="max-width: 600px; margin: auto; background-color: #1b1b22; padding: 32px; border-radius: 14px; border: 1px solid #303038;">

                    <h2 style="color: #ed536b; text-align: center; margin-bottom: 20px;">
                        Mercado Tangerinas Felizes
                    </h2>

                    <h3 style="color: #ffffff;">Olá, ${nomeSeguro}!</h3>

                    <p style="color: #d2d2da; line-height: 1.6;">
                        Recebemos uma solicitação para redefinir a senha da sua conta.
                    </p>

                    <p style="color: #d2d2da; line-height: 1.6;">
                        Clique no botão abaixo para cadastrar uma nova senha (o link é válido por <strong>1 hora</strong>):
                    </p>

                    <div style="text-align: center; margin: 32px 0;">
                        <a href="${linkSeguro}"
                           style="background-color: #c91936; color: #ffffff; padding: 14px 26px; text-decoration: none; border-radius: 8px; font-weight: bold; display: inline-block;">
                            Redefinir minha senha
                        </a>
                    </div>

                    <p style="color: #a4a4ae; font-size: 13px;">
                        Se você não solicitou essa alteração, basta ignorar este e-mail. Sua senha atual continuará funcionando normalmente.
                    </p>

                    <hr style="border: none; border-top: 1px solid #2e2e36; margin: 24px 0;">

                    <p style="font-size: 12px; color: #8a8a93; text-align: center;">
                        Mercado Tangerinas Felizes
                    </p>

                </div>

            </body>
            </html>
        `
    };

    const resultado = await transporter.sendMail(opcoesEmail);

    console.log('E-mail de recuperação enviado:', resultado.messageId);

    return resultado;
}

async function enviarEmailStatusPedido(email, nome, idPedido, novoStatus, formaRecebimento, totalPedido) {
    const nomeSeguro = escaparHTML(nome);
    const statusSeguro = escaparHTML(novoStatus);
    const recebimentoSeguro = escaparHTML(formaRecebimento);
    const totalFormatado = Number(totalPedido || 0).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    const mensagensStatus = {
        'Pendente': 'Seu pedido foi recebido e está aguardando início da separação.',
        'Em preparação': 'Nossa equipe já está separando e embalando os seus produtos com todo cuidado.',
        'Saiu para entrega': 'Seu pedido já saiu para entrega e logo chegará ao endereço informado!',
        'Entregue': 'Seu pedido foi entregue. Obrigado por comprar no Mercado Tangerinas Felizes!',
        'Pronto para retirada': 'Boa notícia! Seu pedido já está separado e pronto para retirada na nossa loja.',
        'Retirado': 'Seu pedido foi retirado na loja. Obrigado pela preferência!',
        'Cancelado': 'Seu pedido foi cancelado. Caso tenha dúvidas, entre em contato com a nossa equipe.'
    };

    const descricaoStatus = mensagensStatus[novoStatus] || `O status do seu pedido foi atualizado para: ${statusSeguro}.`;

    const opcoesEmail = {
        from: `"Mercado Tangerinas Felizes" <${process.env.EMAIL_USER}>`,
        to: email,
        subject: `Pedido #${idPedido} - ${novoStatus} | Mercado Tangerinas Felizes`,

        text: `Olá, ${nome}!

O status do seu Pedido #${idPedido} foi atualizado para: ${novoStatus}.

${descricaoStatus}

Forma de recebimento: ${formaRecebimento}
Valor total: ${totalFormatado}

Mercado Tangerinas Felizes`,

        html: `
            <!DOCTYPE html>
            <html lang="pt-BR">
            <head>
                <meta charset="UTF-8">
                <title>Atualização do Pedido #${idPedido}</title>
            </head>

            <body style="font-family: Arial, sans-serif; background-color: #101014; padding: 20px; color: #f5f5f5;">

                <div style="max-width: 600px; margin: auto; background-color: #1b1b22; padding: 32px; border-radius: 14px; border: 1px solid #303038;">

                    <h2 style="color: #ed536b; text-align: center; margin-bottom: 20px;">
                        Mercado Tangerinas Felizes
                    </h2>

                    <h3 style="color: #ffffff;">Olá, ${nomeSeguro}!</h3>

                    <p style="color: #d2d2da; line-height: 1.6;">
                        Temos uma atualização sobre o seu <strong>Pedido #${idPedido}</strong>:
                    </p>

                    <div style="background-color: #141419; border: 1px solid #303038; border-left: 4px solid #c91936; padding: 18px; border-radius: 10px; margin: 22px 0;">
                        <p style="margin: 0 0 8px 0; color: #a4a4ae; font-size: 12px; text-transform: uppercase;">
                            Novo Status
                        </p>
                        <p style="margin: 0 0 12px 0; color: #ffffff; font-size: 20px; font-weight: bold;">
                            ${statusSeguro}
                        </p>
                        <p style="margin: 0; color: #d2d2da; font-size: 14px; line-height: 1.5;">
                            ${escaparHTML(descricaoStatus)}
                        </p>
                    </div>

                    <p style="color: #d2d2da; font-size: 14px; line-height: 1.6;">
                        <strong>Recebimento:</strong> ${recebimentoSeguro}<br>
                        <strong>Total do pedido:</strong> ${totalFormatado}
                    </p>

                    <hr style="border: none; border-top: 1px solid #2e2e36; margin: 24px 0;">

                    <p style="font-size: 12px; color: #8a8a93; text-align: center;">
                        Mercado Tangerinas Felizes
                    </p>

                </div>

            </body>
            </html>
        `
    };

    const resultado = await transporter.sendMail(opcoesEmail);
    console.log('E-mail de status do pedido enviado:', resultado.messageId);
    return resultado;
}

module.exports = {
    enviarEmailConfirmacao,
    enviarEmailRecuperacaoSenha,
    enviarEmailStatusPedido
};