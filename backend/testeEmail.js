
require('dotenv').config();

const nodemailer = require('nodemailer');

async function testarEmail() {

    try {

        // Configuração do Gmail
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

        console.log('Verificando conexão com Gmail...');

        // Verifica a conexão
        await transporter.verify();

        console.log('Conexão com Gmail estabelecida!');

        // Envia um e-mail de teste
        const resultado = await transporter.sendMail({

            from: process.env.EMAIL_USER,

            to: process.env.EMAIL_USER,

            subject: 'Teste - Mercado Tangerinas Felizes',

            text: 'Se você recebeu esta mensagem, o envio de e-mails está funcionando!'
        });

        console.log('E-mail enviado com sucesso!');

        console.log('Identificação:', resultado.messageId);

    } catch (erro) {

        console.error('ERRO NO TESTE:');

        console.error(erro);

    }
}

testarEmail();
