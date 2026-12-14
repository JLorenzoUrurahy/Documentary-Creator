# Capítulo 101: Entenda C-UAS

Gerado por `scripts/roteiro.mjs`. Para mudar o texto, edite `src/capitulos/capitulo-101.json` e rode o script de novo.

*Detecção, mitigação e energia dirigida*

## Narração, cena por cena

### 1-1-gancho (esquema · 25 s)

Tem um drone parado sobre a sua equipe. Você não sabe de quem é, não sabe o que carrega e não vê quem pilota. A pergunta que todo mundo faz é: como eu derrubo? Só que essa é a última pergunta. Antes dela vêm outras quatro. Tem mesmo um drone ali? Onde ele está? De quem é? E quem decide o que fazer? C-UAS é o nome do conjunto de respostas a essas perguntas.

### 1-0-titulo (titulo · 5 s)

*Sem narração.*

### 1-2-definicao (etapas · 32 s)

C-UAS quer dizer contra-sistemas de aeronaves não tripuladas. É o conjunto de capacidades para detectar, acompanhar, identificar e, quando autorizado, lidar com um drone que gera risco. Repare na ordem. Detectar é saber que existe algo no ar. Rastrear é acompanhar para onde vai. Identificar é saber o que é e, se possível, onde está o piloto. Decidir é da cadeia de comando. Mitigar vem por último.

### 1-3-mapa (quadros · 23 s)

Vamos por partes. Primeiro, os métodos de detecção: como se enxerga um drone. Depois, os métodos de mitigação: como se interrompe a missão dele. E, no fim, o que há de mais novo no mercado: o laser e o pulso de micro-ondas. Uma regra vale para tudo o que vem a seguir: nenhuma tecnologia resolve sozinha.

### 2-1-elementos (esquema · 26 s)

Para entender os sensores, pense no drone como três coisas. A aeronave, que é o corpo que voa: deixa imagem, calor, som e eco de radar. O enlace, que é o rádio entre o controle e o drone. E o piloto, que em geral precisa enxergar a área. Cada sensor olha para uma dessas três coisas. Nenhum olha para as três.

### 2-2-rf (esquema · 28 s)

O sensor de radiofrequência, ou RF, escuta os sinais de controle, telemetria e vídeo. É passivo: não emite nada. Quando capta o sinal, pode dizer a marca, o modelo e a posição do drone e do piloto. É a única família que chega ao operador. O limite é simples: drone em voo pré-programado, com o rádio desligado, não emite nada. E drone guiado por fibra óptica também não.

### 2-3-remote-id (esquema · 31 s)

Remote ID é uma identificação que o próprio drone transmite: número de série, posição, altitude e a posição da estação de controle. É regra nos Estados Unidos. O receptor é barato. Mas ele só vê quem transmite, e quem transmite certo. Drone montado ou modificado muitas vezes não transmite nada. E no Brasil o RBAC-E 100 não exige Remote ID. Não presuma que o drone ao seu lado é identificável.

### 2-4-radar (esquema · 27 s)

O radar emite ondas de rádio e mede o que volta. Acompanha tamanho, velocidade e trajeto, inclusive de drone que não emite sinal nenhum. Em troca, não diz qual drone é nem onde está o piloto. E na cidade, aves e prédios geram alarme falso. Os sistemas atuais usam inteligência artificial para ler o micro-Doppler, que é a assinatura das hélices girando, e separar drone de pássaro.

### 2-5-cameras-microfones (esquema · 30 s)

A câmera eletro-óptica e infravermelha, EO/IR, dá a confirmação visual e grava o que o drone faz. Precisa de visada, tem alcance curto e sofre com neblina, chuva e fumaça. Em geral é apontada por outro sensor. O sensor acústico ouve a assinatura dos motores e das hélices. É barato e útil em área pequena e silenciosa. No ruído de cidade, estádio ou indústria, perde o drone.

### 2-6-comparativo (tabela · 13 s)

Por isso os sistemas sérios trabalham com fusão de sensores. O RF acha, o radar acompanha, a câmera confirma. Um software cruza tudo e entrega uma trilha só.

### 2-7-alerta (quadros · 28 s)

Todo sensor erra de dois jeitos. O falso positivo é o alarme sem drone: ave, roteador, câmera de ré. Cansa a equipe e faz o alerta real ser ignorado. O falso negativo é o drone que passa sem alerta. É o erro que custa a ocorrência. Os dois se combatem com teste em campo, não com catálogo. E lembre: detectar não é identificar, e identificar não é saber a intenção.

### 3-1-familias (quadros · 28 s)

Mitigar é impedir que o drone cumpra a missão. Há dois caminhos. O soft kill impede a missão sem ter a destruição física como objetivo: mexe no rádio, na navegação ou no protocolo. O hard kill incapacita ou destrói a aeronave. E existe a proteção passiva: redes, coberturas e barreiras, que não fazem nada contra o drone, mas protegem quem está embaixo.

### 3-2-jamming (esquema · 38 s)

O jammer, ou bloqueador, emite energia de rádio para elevar o ruído até o drone perder o enlace de controle, de vídeo ou a navegação por satélite. O que acontece depois não é escolha de quem bloqueia. Depende do que o drone foi programado para fazer na perda de sinal: pousar, pairar ou voltar para casa. O jammer não funciona contra drone autônomo nem contra drone de fibra óptica, porque não há rádio para bloquear. E tem risco colateral alto: o mesmo ruído atinge rádio, celular, GPS e o próprio drone policial.

### 3-3-spoofing (esquema · 19 s)

O spoofing não bloqueia: engana. Ele substitui a informação do satélite por coordenadas e horário falsos. O drone acredita que está em outro lugar e desvia. Receptores mais novos, que cruzam várias constelações de satélites com os sensores de bordo, detectam a mentira.

### 3-4-tomada (esquema · 27 s)

A tomada de controle, ou cyber takeover, explora o protocolo digital do drone para injetar comandos e conduzir a aeronave a um pouso. É a mais cirúrgica das três: afeta só o alvo e entrega o drone inteiro, com os registros e o vídeo preservados para a perícia. O limite é que só funciona nos protocolos que o sistema conhece, e uma atualização de firmware do fabricante pode fechar a porta.

### 3-5-hard-kill (esquema · 30 s)

No hard kill, o caminho mais usado em área urbana é a captura: redes lançadas do solo ou por um drone interceptador, que persegue e captura o alvo no ar. Há também a destruição por munição ou por colisão. O hard kill funciona contra drone autônomo, o que o soft kill não faz. O preço é outro: o que sobe, cai. Os destroços, e a carga, caem sobre alguém. E a prova chega em pedaços.

### 3-6-comparativo (tabela · 16 s)

Guarde a frase: o soft kill atua sobre a decisão da aeronave; o hard kill, sobre a estrutura. Nenhum dos dois é limpo. Um suja o espectro, o outro suja o chão.

### 3-7-enxame (esquema · 32 s)

Tudo isso fica mais difícil com enxame. Dezenas de drones ao mesmo tempo saturam o sensor, sobrecarregam o operador e esgotam a munição. Parte do grupo pode ser isca, enviada só para expor onde está a defesa. E enxames modernos conversam em malha, sem controle central: se um cai, os outros se reorganizam. Contra isso, engajar um alvo por vez não basta. É preciso arma de efeito de área. É aqui que entra a energia dirigida.

### 4-1-energia-dirigida (linhagem · 30 s)

Energia dirigida é a família das armas que não disparam projétil: disparam energia. São dois ramos. O HEL, laser de alta energia, usa luz. O HPM, micro-ondas de alta potência, usa ondas eletromagnéticas. As duas atacam o corpo do drone, não o rádio. Por isso funcionam também contra o drone autônomo e o de fibra óptica, que escapam do jammer.

### 4-2-laser (esquema · 35 s)

O laser concentra energia em um ponto do drone até a estrutura falhar: derrete um braço, queima um motor, cega a câmera. A vantagem é o custo por disparo, muito menor que o de um míssil, e a munição que não acaba enquanto houver eletricidade. Os limites são físicos. O feixe precisa ficar parado sobre o mesmo ponto por um tempo, o que exige rastreio preciso. Ele engaja um alvo de cada vez. Perde força em chuva, neblina, fumaça e poeira. E a geração de energia e o resfriamento limitam a cadência.

### 4-3-laser-2026 (linha · 2026 · 40 s)

Em 2026, o laser saiu do laboratório. Em julho, o Exército dos Estados Unidos confirmou que negocia um programa permanente de laser antidrone, o E-HEL. O sistema associado à negociação é escalável de cerca de 20 a mais de 35 quilowatts. Em novembro, o Pentágono escolheu sete sistemas, entre treze propostas, para uma competição de tiro real em Utah, marcada para meados de dezembro. Um deles é um laser montado em drone. A regra do concurso diz muito: quem tiver bom desempenho pode receber pedido de compra na hora.

### 4-4-hpm (esquema · 36 s)

O HPM é o que muita gente chama de pulso eletromagnético. Ele emite pulsos de micro-ondas que induzem tensões dentro dos circuitos do drone e travam ou queimam a eletrônica. A diferença para o laser é o formato: em vez de um feixe fino, um cone largo. Tudo o que estiver dentro do cone é atingido. É por isso que o HPM é a resposta natural ao enxame. O limite é o mesmo motivo: o cone não escolhe. Qualquer eletrônica na direção do disparo pode ser afetada, e o alcance é curto.

### 4-5-hpm-2026 (cartao · 2026 · 34 s)

Em agosto de 2026, os Fuzileiros Navais dos Estados Unidos contrataram, por 11 milhões de dólares, um sistema de micro-ondas montado em veículo, com entrega prevista para o início de 2027. O fabricante afirma ter derrubado 49 drones com um único pulso em demonstração. É dado do fabricante, não de teste independente. E o próprio presidente da empresa disse que nenhum sistema é solução para tudo: o HPM serve melhor para defender pontos fixos ou formações em movimento.

### 4-6-lado-a-lado (tabela · 23 s)

Para a polícia, o recado é de expectativa. Hoje, laser e micro-onda são equipamento militar, pensado para base e campo aberto. Em área urbana, um feixe que passa do alvo e um cone que atinge o que estiver atrás são problemas sérios. Conhecer a tecnologia serve para fazer a pergunta certa ao fornecedor, não para esperar por ela na viatura.

### 5-1-olheiro (esquema · 36 s)

Antes de se esconder, entenda o que ele vê. De dia, a câmera comum com zoom enxerga forma, cor e, acima de tudo, movimento. À noite, a câmera térmica enxerga calor: corpo, motor quente, escapamento. Sombra não esconde do térmico. O que esconde é o que bloqueia o calor: laje, parede, telhado, copa fechada de árvore. Vidro também barra o térmico. E o drone tem limites: a bateria dura algumas dezenas de minutos, e o piloto precisa de visada e de enlace de rádio.

### 5-2-sendo-visto (cartao · 26 s)

A primeira medida é mental. Em área conflagrada, planeje como se houvesse um drone no ar. O olheiro aéreo aparece na saída da base, na troca de turno e no ponto de reunião. Por isso: briefing em local coberto, não no pátio. Viaturas e equipamento fora da vista de cima até a hora de sair. E um policial designado só para vigiar o céu e ouvir. Drone baixo faz barulho.

### 5-3-rota-coberta (esquema · 28 s)

Contra o drone, o que vale é a cobertura por cima, não a lateral. Escolha a rota pela sombra aérea: marquise, beco coberto, galeria, copa de árvore. Evite laje, praça, quadra e cruzamento largo. Se o drone aparecer, pare embaixo de cobertura. Parado e coberto, você some. Correndo em área aberta, você é o ponto mais fácil de acompanhar.

### 5-4-dispersar (esquema · 22 s)

Grupo parado e viaturas em comboio contam ao observador quantos são e para onde vão. Espaçe a equipe e não se reúna em área aberta. À noite, apague o que brilha: lanterna, tela de celular, luz interna da viatura. Cubra o que reflete. E lembre que motor ligado é um farol para o térmico.

### 5-5-rotina (comparacao · 22 s)

O drone não precisa ver tudo. Precisa ver o que se repete. Mesmo horário de saída, mesma rota, mesmo ponto de reunião: isso é o que o crime mapeia. Varie horário, itinerário e local de concentração. Se o drone reaparece sempre no mesmo momento, registre. Esse padrão também aponta para quem está pilotando.

### 5-6-piloto-policial (cartao · 19 s)

O seu rádio, o seu celular e o seu próprio drone também deixam assinatura. O sinal do drone policial pode mostrar ao adversário onde está o piloto. Decole de posição coberta, afastada da equipe, e não permaneça no mesmo ponto durante toda a operação.

### 5-7-operador (esquema · 20 s)

Esconder-se compra tempo. O que encerra a vigilância é achar o operador. Ele precisa de visada: laje, janela alta, carro parado. Observe, comunique e registre. E o que não fazer continua valendo: não atirar no drone e não ligar bloqueador sem anuência.

### 6-1-quem-manda (quadros · 31 s)

Três órgãos dividem o assunto. A Anatel cuida do espectro: a Resolução 760, de 2023, trata dos bloqueadores de sinais. O DECEA cuida do acesso ao espaço aéreo. A ANAC cuida de cadastro, certificação e fiscalização do voo civil. Bloqueador exige órgão elegível, equipamento homologado e área anuída. Capacidade não significa autorização.

### 6-2-cinco-acoes (etapas · 38 s)

E quando não há sensor, nem bloqueador, nem ordem? O policial ainda tem cinco ações. Observar: quantos, altura, direção, se há algo preso embaixo. Proteger: cobertura acima da cabeça, dispersar. Comunicar: no formato padrão, em menos de 40 segundos. Localizar o operador: ele precisa de visada. Registrar: filmar e anotar hora e posição. O que não fazer: atirar, tentar derrubar por conta própria, ligar bloqueador sem anuência, mexer em drone caído.

### 6-3-fechamento (etapas · 25 s)

Volte à primeira cena. O drone continua parado sobre a equipe. Agora você sabe que detectar não é identificar, que nenhum sensor basta sozinho, que quem bloqueia não escolhe o que o drone faz depois, e que laser e micro-onda existem, mas não resolvem a sua rua hoje. Neutralizar é a última camada, não a primeira. O melhor resultado é o drone nem chegar.

Duração aproximada: 15 min 23 s.

## Conferir antes de publicar

- [CONFERIR] A fala é a do roteiro de 14/12/2026, sem mudança de palavra. Números e anos foram só escritos por extenso para a voz.
- [CONFERIR] Pronúncias escolhidas por mim, a confirmar: C-UAS = "cê uás"; RF = "érre éfe"; HEL = "agá é éle"; HPM = "agá pê ême"; E-HEL = "í agá é éle"; EO/IR = "é ó, í érre"; Remote ID, jammer, spoofing, soft kill, hard kill, cyber takeover e firmware em inglês aportuguesado; RBAC-E 100 = "érre bác é cem"; DECEA = "decéa".
- [CONFERIR] Bloco 4 (notícias de 2026: E-HEL, competição em Utah, contrato de US$ 11 milhões e os 49 drones): não reconferi nas páginas; segue o roteiro, que cita DefenseScoop, Army Recognition e Military Times. O PDF não trouxe os links.
- [CONFERIR] O próprio roteiro avisa: alcance curto do HPM e efeito de laser e micro-ondas sobre drone de fibra óptica vêm de conhecimento geral, não das fontes citadas.
- [CONFERIR] O próprio roteiro avisa: o bloco 5 não foi conferido contra fontes novas; revisar com a experiência operacional da COANT antes de usar.
- [CONFERIR] Cena 2.7: os textos dos quadros "Acerto" (há drone e o sensor avisa) e "Silêncio útil" (não há drone e o sensor fica quieto) são meus; o roteiro só dá os nomes.
- [CONFERIR] Tabelas (2.6, 3.6 e 4.6): a tela mostra a tabela em silêncio por 8 a 9 segundos antes da fala, para dar tempo de ler.
- [CONFERIR] Os desenhos são esquemas feitos em código, não imagens reais de equipamento. O vídeo usa a mesma voz e o mesmo visual do documentário de jiu-jitsu.

## Fontes

- [Roteiro "Entenda C-UAS", de João Ururahy (14/12/2026): a fala do vídeo é a do roteiro, sem mudança]()
- [Deck "Consciência C-UAS", Parte 1, 1º CFPP-ANT, COE/COANT, PCERJ (14/12/2026)]()
- [Deck "Tecnologias de Contramedidas C-UAS", 1º CFPP-ANT, COE/COANT, PCERJ]()
- [DefenseScoop, competição de lasers em Dugway (16/11/2026)]()
- [Army Recognition, programa E-HEL]()
- [Military Times, sistema HAVOC (10/08/2026)]()
