const path = require('path');
const fs = require('fs');

// Abre o menu administrativo
exports.abrirMenu = (req, res) => {

    const caminhoMenu = path.resolve(
        __dirname,
        '../../../frontend/Area_administrativa/Menu/menu.html'
    );

    // Verifica se o arquivo existe
    if (!fs.existsSync(caminhoMenu)) {
        console.error('Arquivo do menu não encontrado:');
        console.error(caminhoMenu);

        return res.status(404).send(
            'Não foi possível encontrar o menu administrativo.'
        );
    }

    // Envia o arquivo HTML
    res.sendFile(caminhoMenu, (error) => {

        if (error) {
            console.error('Erro ao abrir o menu administrativo:');
            console.error(error);

            if (!res.headersSent) {
                res.status(error.statusCode || 500).send(
                    'Erro ao abrir o menu administrativo.'
                );
            }
        }

    });

};
