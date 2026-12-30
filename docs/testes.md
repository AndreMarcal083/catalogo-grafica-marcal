# Catálogo Marçal · Registro de aceitação

Base 47c585438bb9113e81ac12bc16874dae693bc941. Chrome 159.0.8154.113 em Windows com Playwright e servidor HTTP local. [Comparação das capturas de 390 × 844](comparar.html).

Na versão 28, percorri início, sacolas, rótulos, talões e revisão. Confirmei R$ 1.385,00 e o destino de Tabira. O atalho do orçamento quebrava em três linhas. A barra fixa abria uma conversa com um único produto. A revisão não mostrava as tarifas. A nova versão agrupa o contador no cabeçalho, reserva o envio para a revisão e apresenta os preços junto às quantidades.

## Resultados no navegador

- Sacolas M2 e PP1 com 150 cada e M2 com 299 foram bloqueadas. M2 duplex com 300 passou por R$ 990,00 e colorida por R$ 1.080,00. A sessão com mínimo 30 preservou a quantidade de 30. O link ficou sem destino até a correção para 300.
- Rótulos com 999 foram bloqueados. A entrada 1.000 no formato 20 × 10 resultou em R$ 80,00. 1.500 de 26 × 8 deram R$ 135,00 e 2.000 de 36 × 8 deram R$ 190,00.
- Talões com 99 foram bloqueados. Cem unidades de 20 × 7 e de 20 × 9,5 deram R$ 260,00 e R$ 360,00.
- M2 duplex até duas cores, rótulos 26 × 8 e talões 20 × 7 nas quantidades de 300, 1.500 e 100 totalizaram R$ 1.385,00 antes e depois da recarga. Sem talões, R$ 1.125,00. Editar a impressão para colorida atualizou o total para R$ 1.215,00.
- Destinos conferidos em wa.me/5583996115805 e wa.me/5587996489324. A mensagem decodificada de Tabira coincidiu com a revisão e incluiu cidade, configuração, quantidade, tarifa, subtotal e total. Nenhuma mensagem enviada.
- Em sacolas e rótulos, conferi a referência à logo original, a troca por JPG horizontal e PNG vertical, a restauração e a recusa de arquivo com 5 MB mais um byte.
- Nas cinco páginas em 360, 390 e 1280 px, conferi a largura do documento, navegação por Tab, indicador inicial de foco, acesso ao link final do rodapé, atributos de links externos e presença dos dois mapas. As requisições externas ficaram bloqueadas nos testes. Não validei o carregamento dos mapas.
- Verifiquei os limites dos desenhos nos 24 formatos em 360 px. Contrastes calculados sobre branco de 17,62 para 1 no texto principal, 7,42 para 1 no secundário e 6,96 para 1 no botão verde. A barra retornou ao fluxo normal com foco na quantidade e altura reduzida para 410 px. WebKit indisponível. Não testei teclado virtual em aparelho físico.

## Hospedagem

Publique os arquivos HTML, JS, CSS e PNG da raiz juntos, mantendo index.html na entrada. A pasta docs é opcional. Para testar a persistência, use HTTP ou HTTPS e mantenha a mesma aba. A logo do cliente fica apenas na prévia local. Nenhum arquivo é anexado à mensagem.

O modelo G4 mantém os preços da versão 28, incluindo R$ 4,60 no duplex e R$ 4,40 no triplex antes do adicional de cor.
