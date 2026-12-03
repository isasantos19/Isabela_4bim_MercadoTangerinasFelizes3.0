const { query, pool } = require('./database');

// Fotos reais curadas da Unsplash por tipo de produto (alta disponibilidade e sem chave de API)
const FOTOS_CURADAS = {
    tangerina: [
        'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=500&q=80',
        'https://images.unsplash.com/photo-1611080626919-7cf5a9dbab5b?auto=format&fit=crop&w=500&q=80',
        'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?auto=format&fit=crop&w=500&q=80',
        'https://images.unsplash.com/photo-1557800636-894a64c1696f?auto=format&fit=crop&w=500&q=80',
        'https://images.unsplash.com/photo-1591206369811-4eeb2f03bc95?auto=format&fit=crop&w=500&q=80'
    ],
    banana: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=500&q=80',
    maca: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?auto=format&fit=crop&w=500&q=80',
    laranja: 'https://images.unsplash.com/photo-1547514701-42782101795e?auto=format&fit=crop&w=500&q=80',
    mamao: 'https://images.unsplash.com/photo-1517282009859-f000ec3b26fe?auto=format&fit=crop&w=500&q=80',
    abacaxi: 'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?auto=format&fit=crop&w=500&q=80',
    melancia: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?auto=format&fit=crop&w=500&q=80',
    uva: 'https://images.unsplash.com/photo-1537640538966-79f369143f8f?auto=format&fit=crop&w=500&q=80',
    manga: 'https://images.unsplash.com/photo-1553279768-865429fa0078?auto=format&fit=crop&w=500&q=80',
    morango: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=500&q=80',
    alface: 'https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=500&q=80',
    rucula: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80',
    couve: 'https://images.unsplash.com/photo-1524179091875-bf99a9a6af57?auto=format&fit=crop&w=500&q=80',
    espinafre: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80',
    brocolis: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?auto=format&fit=crop&w=500&q=80',
    couve_flor: 'https://images.unsplash.com/photo-1568584711075-3d021a7c3ca3?auto=format&fit=crop&w=500&q=80',
    repolho: 'https://images.unsplash.com/photo-1594282486552-05b4d80fbb9f?auto=format&fit=crop&w=500&q=80',
    cheiro_verde: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=500&q=80',
    agriao: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=500&q=80',
    pao: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80',
    pao_queijo: 'https://images.unsplash.com/photo-1598142982901-df6cec10ae35?auto=format&fit=crop&w=500&q=80',
    bolo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=500&q=80',
    torrada: 'https://images.unsplash.com/photo-1525351484163-7529414342d8?auto=format&fit=crop&w=500&q=80',
    queijo: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?auto=format&fit=crop&w=500&q=80',
    leite: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=500&q=80',
    iogurte: 'https://images.unsplash.com/photo-1488477181946-6428a0291777?auto=format&fit=crop&w=500&q=80',
    manteiga: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=500&q=80',
    chocolate: 'https://images.unsplash.com/photo-1549007994-cb92caebd54b?auto=format&fit=crop&w=500&q=80',
    doce: 'https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=500&q=80',
    macarrao: 'https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=500&q=80',
    arroz: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=80',
    feijao: 'https://images.unsplash.com/photo-1551462147-37885acc36f1?auto=format&fit=crop&w=500&q=80',
    cafe: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=500&q=80',
    azeite: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=500&q=80',
    agua: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?auto=format&fit=crop&w=500&q=80',
    refrigerante: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80',
    suco: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?auto=format&fit=crop&w=500&q=80',
    sabonete: 'https://images.unsplash.com/photo-1600857544200-b2f666a9a2ec?auto=format&fit=crop&w=500&q=80',
    shampoo: 'https://images.unsplash.com/photo-1535585209827-a15fcbc4c7a0?auto=format&fit=crop&w=500&q=80',
    limpeza: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=500&q=80',
    enlatado: 'https://images.unsplash.com/photo-1534483509719-3feaee7c30da?auto=format&fit=crop&w=500&q=80',
    mercearia: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=500&q=80'
};

function normalizar(texto) {
    return String(texto || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

// Busca foto real de embalagem brasileira na base pública Open Food Facts
async function buscarOpenFoodFacts(nomeProduto, marcaProduto) {
    try {
        const termoBase = nomeProduto
            .replace(/\d+(\,\d+)?\s*(kg|g|ml|l|unidades|rolos|m)/gi, '')
            .trim();
        const consulta = `${termoBase} ${marcaProduto || ''}`.trim();

        const url = `https://br.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(consulta)}&search_simple=1&action=process&json=1&page_size=5`;

        const controlador = new AbortController();
        const timeout = setTimeout(() => controlador.abort(), 5000);

        const resp = await fetch(url, {
            signal: controlador.signal,
            headers: { 'User-Agent': 'MercadoTangerinasFelizes/1.0' }
        });
        clearTimeout(timeout);

        if (!resp.ok) return null;

        const dados = await resp.json();
        const produtos = dados.products || [];

        for (const p of produtos) {
            const img = p.image_front_small_url || p.image_front_url || p.image_url;
            if (img && img.startsWith('http') && !img.includes('invalid')) {
                return img;
            }
        }
        return null;
    } catch {
        return null;
    }
}

function escolherFotoCurada(produto) {
    const nome = normalizar(produto.nome_produto);
    const id = Number(produto.id_produto);

    // Categoria 12 (Tangerinas): alterna entre 5 fotos diferentes de tangerinas frescas
    if (produto.id_categoria === 12 || nome.includes('tangerina') || nome.includes('mexerica') || nome.includes('bergamota') || nome.includes('mimosa') || nome.includes('tangelo') || nome.includes('tangor')) {
        const lista = FOTOS_CURADAS.tangerina;
        return lista[id % lista.length];
    }

    if (nome.includes('banana')) return FOTOS_CURADAS.banana;
    if (nome.includes('maca')) return FOTOS_CURADAS.maca;
    if (nome.includes('laranja')) return FOTOS_CURADAS.laranja;
    if (nome.includes('mamao')) return FOTOS_CURADAS.mamao;
    if (nome.includes('abacaxi')) return FOTOS_CURADAS.abacaxi;
    if (nome.includes('melancia')) return FOTOS_CURADAS.melancia;
    if (nome.includes('uva')) return FOTOS_CURADAS.uva;
    if (nome.includes('manga')) return FOTOS_CURADAS.manga;
    if (nome.includes('morango')) return FOTOS_CURADAS.morango;

    if (nome.includes('alface')) return FOTOS_CURADAS.alface;
    if (nome.includes('rucula')) return FOTOS_CURADAS.rucula;
    if (nome.includes('couve-flor')) return FOTOS_CURADAS.couve_flor;
    if (nome.includes('couve')) return FOTOS_CURADAS.couve;
    if (nome.includes('espinafre')) return FOTOS_CURADAS.espinafre;
    if (nome.includes('brocolis')) return FOTOS_CURADAS.brocolis;
    if (nome.includes('repolho')) return FOTOS_CURADAS.repolho;
    if (nome.includes('cheiro-verde')) return FOTOS_CURADAS.cheiro_verde;
    if (nome.includes('agriao')) return FOTOS_CURADAS.agriao;

    if (nome.includes('pao de queijo')) return FOTOS_CURADAS.pao_queijo;
    if (nome.includes('pao') || nome.includes('bisnaguinha')) return FOTOS_CURADAS.pao;
    if (nome.includes('bolo')) return FOTOS_CURADAS.bolo;
    if (nome.includes('torrada')) return FOTOS_CURADAS.torrada;

    if (nome.includes('queijo') || nome.includes('requeijao')) return FOTOS_CURADAS.queijo;
    if (nome.includes('leite') || nome.includes('creme de leite')) return FOTOS_CURADAS.leite;
    if (nome.includes('iogurte')) return FOTOS_CURADAS.iogurte;
    if (nome.includes('manteiga')) return FOTOS_CURADAS.manteiga;

    if (nome.includes('chocolate') || nome.includes('bombom')) return FOTOS_CURADAS.chocolate;
    if (produto.id_categoria === 5) return FOTOS_CURADAS.doce;

    if (produto.id_categoria === 8) return FOTOS_CURADAS.macarrao;
    if (nome.includes('arroz')) return FOTOS_CURADAS.arroz;
    if (nome.includes('feijao')) return FOTOS_CURADAS.feijao;
    if (nome.includes('cafe')) return FOTOS_CURADAS.cafe;
    if (nome.includes('azeite') || nome.includes('oleo')) return FOTOS_CURADAS.azeite;

    if (nome.includes('agua')) return FOTOS_CURADAS.agua;
    if (nome.includes('refrigerante')) return FOTOS_CURADAS.refrigerante;
    if (nome.includes('suco') || nome.includes('cha') || nome.includes('isotonica')) return FOTOS_CURADAS.suco;

    if (nome.includes('shampoo') || nome.includes('condicionador')) return FOTOS_CURADAS.shampoo;
    if (produto.id_categoria === 6) return FOTOS_CURADAS.sabonete;
    if (produto.id_categoria === 7) return FOTOS_CURADAS.limpeza;
    if (produto.id_categoria === 9) return FOTOS_CURADAS.enlatado;

    return FOTOS_CURADAS.mercearia;
}

async function popularImagens() {
    console.log('🍊 Iniciando preenchimento automático de imagens...\n');

    try {
        const resultado = await query(
            'SELECT id_produto, nome_produto, marca_produto, imagem_produto, id_categoria FROM PRODUTOS ORDER BY id_produto'
        );

        const produtos = resultado.rows;
        let atualizados = 0;

        for (const prod of produtos) {
            // Categorias 2 (Frutas), 3 (Verduras), 10 (Padaria) e 12 (Tangerinas) usam direto fotos frescas da Unsplash
            const usarDiretoCurada = [2, 3, 10, 12].includes(prod.id_categoria);

            let urlImagem = null;

            if (!usarDiretoCurada) {
                urlImagem = await buscarOpenFoodFacts(prod.nome_produto, prod.marca_produto);
            }

            if (!urlImagem) {
                urlImagem = escolherFotoCurada(prod);
            }

            await query(
                'UPDATE PRODUTOS SET imagem_produto = $1 WHERE id_produto = $2',
                [urlImagem, prod.id_produto]
            );

            atualizados++;
            console.log(`[${atualizados}/${produtos.length}] #${prod.id_produto} ${prod.nome_produto} -> OK`);
        }

        console.log(`\n✅ Concluído! ${atualizados} produtos atualizados com sucesso.`);
    } catch (erro) {
        console.error('❌ Erro ao atualizar imagens:', erro);
    } finally {
        await pool.end();
    }
}

popularImagens();