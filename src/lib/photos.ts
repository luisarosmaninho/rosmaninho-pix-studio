import portoStreet from "@/assets/porto-street.jpg";
import river from "@/assets/river.jpg";
import coimbra from "@/assets/coimbra.jpg";
import villageAlley from "@/assets/village-alley.jpg";
import stoneVillage from "@/assets/stone-village.jpg";
import portoBridge from "@/assets/porto-bridge.jpg";
import sunsetBeach from "@/assets/sunset-beach.jpg";
import waterSplash from "@/assets/water-splash.jpg";
import coimbraSkyline from "@/assets/coimbra-skyline.jpg";
import quedaAgua from "@/assets/queda-agua.jpg";
import ribeiroMusgo from "@/assets/ribeiro-musgo.jpg";
import portoDouro from "@/assets/porto-douro.jpg";
import geladoBolacha from "@/assets/gelado-bolacha.jpg";
import fioAgua from "@/assets/fio-agua.jpg";
import risottoCourgette from "@/assets/risotto-courgette.jpg";
import sandesRibs from "@/assets/sandes-ribs.jpg";
import waffleOvo from "@/assets/waffle-ovo.jpg";
import ovosMexidos from "@/assets/ovos-mexidos.jpg";
import arcoCoimbra from "@/assets/arco-coimbra.jpg";
import retratoCidade from "@/assets/retrato-cidade.jpg";
import retratoEsplanada from "@/assets/retrato-esplanada.jpg";
import retratoSol from "@/assets/retrato-sol.jpg";
import farolPeniche from "@/assets/farol-peniche.jpg";
import arvoreCalcada from "@/assets/arvore-calcada.jpg";
import portoCupula from "@/assets/porto-cupula.jpg";
import portoAzulejos from "@/assets/porto-azulejos.jpg";
import portoRuaCalcada from "@/assets/porto-rua-calcada.jpg";
import cafeMatcha from "@/assets/cafe-matcha.jpg";
import barcoDouro from "@/assets/barco-douro.jpg";
import portoRibeira from "@/assets/porto-ribeira.jpg";
import portoLuisi from "@/assets/porto-luisi.jpg";
import marTetrapodos from "@/assets/mar-tetrapodos.jpg";
import ruaDescida from "@/assets/rua-descida.jpg";
import monteOutono from "@/assets/monte-outono.jpg";
import janelaAntiga from "@/assets/janela-antiga.jpg";
import candeeiroRua from "@/assets/candeeiro-rua.jpg";
import areiaOnda from "@/assets/areia-onda.jpg";
import cidadeNevoa from "@/assets/cidade-nevoa.png";
import telhadosNevoa from "@/assets/telhados-nevoa.jpg";
import cidadeCores from "@/assets/cidade-cores.jpg";
import pracaFonte from "@/assets/praca-fonte.jpg";
import exposicaoRua from "@/assets/exposicao-rua.jpg";
import fachadaTrepadeira from "@/assets/fachada-trepadeira.jpg";
import coimbraCima from "@/assets/coimbra-cima.jpg";
import mondegoFigura from "@/assets/mondego-figura.jpg";
import edificioClassico from "@/assets/edificio-classico.jpg";
import portoRibeiraPanorama from "@/assets/porto-ribeira-panorama.jpg";
import metroPorto from "@/assets/metro-porto.jpg";
import portoDouroBarca from "@/assets/porto-douro-barco.png";
import ruaFigura from "@/assets/rua-figura.png";
import fachadaOrnamentos from "@/assets/fachada-ornamentos.png";
import domLuisDouro from "@/assets/dom-luis-douro.jpg";
import muralReflexo from "@/assets/mural-reflexo.jpg";
import edificioModerno from "@/assets/edificio-moderno.png";
import bancoEntardecer from "@/assets/banco-entardecer.jpg";
import marPanorama from "@/assets/mar-panorama.jpg";
import marNuvens from "@/assets/mar-nuvens.jpg";
import marVasto from "@/assets/mar-vasto.jpg";
import marCalmo from "@/assets/mar-calmo.jpg";
import marEdificio from "@/assets/mar-edificio.jpg";
import fabricaCabo from "@/assets/fabrica-cabo.jpg";
import praiaLonga from "@/assets/praia-longa.jpg";
import farolEntrada from "@/assets/farol-entrada.jpg";
import costaVila from "@/assets/costa-vila.jpg";
import costaFloresta from "@/assets/costa-floresta.jpg";
import farolFrente from "@/assets/farol-frente.jpg";
import hamburquerTabua from "@/assets/hamburguer-tabua.jpg";
import cocktailFrasco from "@/assets/cocktail-frasco.jpg";

export type CategorySlug = "urbanas" | "natureza" | "retratos" | "iguarias";

export type Category = {
  slug: CategorySlug;
  title: string;
  description: string;
  cover: string;
  excerpt: string;
  intro: string;
  introBody: string[];
  note: string;
  quote: string;
  quoteSource: string;
};

export type PhotoMeta = {
  description: string;
  conditions?: string;
  date?: string;
  location?: string;
};

export type Photo = {
  id: string;
  src: string;
  title: string;
  category: CategorySlug;
  orientation: "portrait" | "landscape" | "square";
  meta: PhotoMeta;
};

export const categories: Category[] = [
  {
    slug: "urbanas",
    title: "Urbanas",
    description: "A cidade como coisa viva. Ruas, pontes, telhados — e tudo o que insiste em ficar.",
    cover: "porto-street",
    excerpt: "Observar a cidade é deixar que as ruas me mostrem o que os olhos distraídos já não veem.",
    intro: "Há dias em que saio de casa sem qualquer plano. Levo a máquina fotográfica porque já aprendi que as melhores imagens raramente aparecem quando as procuramos diretamente.",
    introBody: [
      "Durante muito tempo pensei que fotografava ruas. Hoje percebo que fotografo pausas. Fotografo a luz que fica presa numa fachada durante alguns minutos. Fotografo cadeiras vazias à espera de alguém. Fotografo montras ainda apagadas antes da cidade acordar. Fotografo sombras que aparecem e desaparecem sem pedir licença.",
      "Gosto das cidades quando ainda estão distraídas. Quando não sentem necessidade de impressionar ninguém. Quando existem apenas porque existem.",
      "Muitas destas fotografias nasceram em caminhadas longas por Coimbra, Porto e outros lugares que fui aprendendo a observar devagar. Algumas surgiram depois de um café. Outras apareceram enquanto esperava por nada em particular.",
      "Com o tempo percebi que as cidades têm memória. Guardam histórias nas paredes, nos passeios, nas janelas e nos detalhes que quase ninguém repara.",
      "Esta coleção é uma tentativa de guardar essas pequenas permanências. Não a cidade dos postais. Mas a cidade vivida. A cidade que continua a existir quando ninguém está a olhar.",
    ],
    note: "Série em curso · Portugal",
    quote: "A cidade é um arquivo de gestos esquecidos.",
    quoteSource: "L.R.",
  },
  {
    slug: "natureza",
    title: "Natureza",
    description: "Água, luz, paisagem. O tempo lento dos lugares que não têm pressa de nada.",
    cover: "sunset-beach",
    excerpt: "Observar a natureza é entender que a luz nunca é a mesma duas vezes.",
    intro: "Nem sempre procuro a natureza. Muitas vezes é ela que me encontra. Acontece quando decido parar junto ao rio durante mais alguns minutos. Quando a névoa demora a desaparecer.",
    introBody: [
      "Talvez por isso nunca tenha sentido necessidade de procurar paisagens perfeitas. O que me interessa é a mudança. A água nunca é a mesma. O céu nunca regressa igual. As estações continuam o seu trabalho sem pedir autorização a ninguém.",
      "Há qualquer coisa de profundamente tranquilizadora em observar algo que não precisa de nós para existir. Quando fotografo natureza sinto-me mais observadora do que autora. Estou apenas presente. Estou apenas ali.",
      "Estas imagens nasceram dessa relação silenciosa com lugares onde o tempo parece andar mais devagar. Não procuram explicar a paisagem. Procuram permanecer junto dela durante mais alguns instantes.",
    ],
    note: "Série aberta · Norte e Centro de Portugal",
    quote: "A paisagem não precisa de ser perfeita para ser completa.",
    quoteSource: "caderno de campo",
  },
  {
    slug: "retratos",
    title: "Retratos",
    description: "Rostos, presença. O instante antes de alguém voltar a estar em guarda.",
    cover: "retrato-sol",
    excerpt: "A maior dificuldade num retrato não é a luz, é o instante em que a pessoa deixa de representar e se mostra como é.",
    intro: "Durante muito tempo tive receio de fotografar pessoas. As ruas não ficam nervosas. As árvores não se preocupam com a sua aparência. Os edifícios não perguntam se ficaram bem na fotografia.",
    introBody: [
      "Mas foi precisamente isso que me fez gostar cada vez mais de retratos. O momento que mais me interessa não é a pose. Nem o sorriso. Nem a expressão ensaiada. É aquele segundo raro em que alguém se esquece da câmara.",
      "O instante em que deixa de representar uma versão de si próprio e regressa simplesmente a quem é. É aí que encontro as fotografias de que mais gosto.",
      "Cada retrato é um encontro. Uma conversa silenciosa. Uma troca de atenção entre quem fotografa e quem é fotografado. Talvez seja por isso que nenhum retrato é apenas sobre a outra pessoa. Há sempre um pouco de mim dentro da fotografia também.",
      "Esta coleção reúne precisamente esses encontros. Pequenos momentos de presença guardados no tempo.",
    ],
    note: "Série de autor · Portugal",
    quote: "Fotografar alguém é uma forma de atenção.",
    quoteSource: "L.R.",
  },
  {
    slug: "iguarias",
    title: "Iguarias",
    description: "Mesas, texturas. O instante antes do primeiro garfo.",
    cover: "cafe-matcha",
    excerpt: "Entre a escolha dos ingredientes e o prato final, há um ritual que merece ser fotografado e saboreado.",
    intro: "Sempre gostei de lugares onde as pessoas ficam mais tempo do que era necessário. Talvez seja por isso que gosto tanto de cafés. Talvez seja por isso que muitas das minhas fotografias nascem à volta de mesas.",
    introBody: [
      "Um café nunca é apenas um café. Um matcha nunca é apenas um matcha. Uma refeição nunca é apenas comida. São pausas. São conversas. São momentos onde o relógio abranda sem que ninguém repare.",
      "Grande parte das memórias que guardo estão associadas a uma mesa, uma janela, uma chávena ou uma conversa que durou mais do que o previsto. Quando fotografo estes momentos não estou a fotografar apenas sabores. Estou a fotografar permanência.",
      "Estou a fotografar os pequenos rituais que dão forma aos dias. O vapor que desaparece. A luz que entra pela janela. As cadeiras vazias depois de todos terem ido embora. As mãos pousadas sobre a mesa.",
      "No fundo, esta coleção fala da mesma coisa que todas as outras. Do tempo. E da tentativa de guardar alguns dos seus momentos antes que desapareçam.",
    ],
    note: "Série de gastronomia · trabalho comercial e pessoal",
    quote: "A comida é a única arte que desaparece ao ser apreciada.",
    quoteSource: "observação de mesa",
  },
];

export const photos: Photo[] = [
  // Urbanas
  {
    id: "porto-street",
    src: portoStreet,
    title: "As cadeiras ainda dormem",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Há ruas que nascem de hortas e aprendem devagar a ser comércio, entre ourives, cafés e passos apressados. Esta ainda guarda esse ritmo antigo, como se acordasse sempre um pouco depois das outras.", location: "Rua das Flores, Porto", conditions: "entardecer · luz rasante · inverno" },
  },
  {
    id: "coimbra",
    src: coimbra,
    title: "A colina aprende a ficar",
    category: "urbanas",
    orientation: "square",
    meta: { description: "Durante séculos, reis, estudantes e sinos partilharam a mesma colina, até a cidade aprender a viver ao ritmo das aulas. Quem chega de novo sente que as pedras já sabiam o seu nome.", location: "Alta de Coimbra, vista do Mondego" },
  },
  {
    id: "porto-bridge",
    src: portoBridge,
    title: "Metro em cima, rio em baixo",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Uma ponte pode ter dois tempos: primeiro a passagem alta, depois a de baixo, como se o rio pedisse calma. Desde o século XIX, atravessar aqui é também mudar de margem interior.", location: "Ponte Luiz I, Porto–Gaia" },
  },
  {
    id: "coimbra-skyline",
    src: coimbraSkyline,
    title: "Mais céu do que cidade",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Há cidades que crescem para cima porque o rio lhes roubou o chão e os livros lhes deram altura. Vistas de longe, parecem pequenas; por dentro, guardam séculos de chegadas e despedidas.", location: "Coimbra", conditions: "nuvens altas · vento fraco · outono" },
  },
  {
    id: "porto-douro",
    src: portoDouro,
    title: "O rio no fim da escada",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Antes das estradas, o vinho descia o rio em barcos de vela quadrada, rumo às caves da outra margem. Ainda hoje, descer até à água é descer também a essa memória.", location: "Porto, descida para o Douro" },
  },
  {
    id: "arco-coimbra",
    src: arcoCoimbra,
    title: "Um pombo atravessa a muralha",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Toda a cidade antiga teve uma porta onde se decidia quem entrava e quem ficava de fora. Hoje passa-se sem pedir licença, mas a pedra continua a lembrar o tempo das muralhas.", location: "Arco de Almedina, Coimbra", conditions: "manhã · pedra molhada · inverno" },
  },
  {
    id: "village-alley",
    src: villageAlley,
    title: "O carro ficou à sombra",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Foi terra de fronteira, entregue a cavaleiros e guardada por um castelo, mas quem ficou foram as famílias e o granito. Nas ruas estreitas, a sombra ainda parece uma forma de abrigo.", location: "Monsanto, Idanha-a-Nova" },
  },
  {
    id: "stone-village",
    src: stoneVillage,
    title: "A placa amarela na pedra",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Recebeu foral ainda na Idade Média e aprendeu a durar longe de tudo, entre feiras, rebanhos e invernos compridos. Quem aqui vive sabe que a pedra guarda melhor do que a pressa.", location: "Monsanto, Idanha-a-Nova" },
  },
  {
    id: "farol-peniche",
    src: farolPeniche,
    title: "O vermelho sobre a pedra",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Primeiro foi defesa contra piratas, séculos depois ganhou uma luz para avisar quem vinha do mar. Há lugares que passam a vida a vigiar os outros sem nunca sair do sítio.", location: "Forte de São Miguel Arcanjo, Nazaré", conditions: "vento forte · mar agitado · maio" },
  },
  {
    id: "arvore-calcada",
    src: arvoreCalcada,
    title: "Vermelho por cima dos carros",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "No século XIX, ir a banhos era cerimónia: chapéus, barracas alinhadas e o passeio junto ao mar como sala de visitas. A avenida ainda guarda esse ar de domingo comprido.", location: "Avenida do Brasil, Figueira da Foz" },
  },
  {
    id: "porto-cupula",
    src: portoCupula,
    title: "A grua passa, a cúpula fica",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "No início do século XX, coroar um edifício com uma cúpula era declarar ambição sem dizer uma palavra. A cidade crescia para cima e queria ser vista de longe.", location: "Baixa do Porto" },
  },
  {
    id: "porto-azulejos",
    src: portoAzulejos,
    title: "Verde mesmo sem folhas",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Revestir a fachada a azulejo era beleza e defesa: a cerâmica segurava a humidade e devolvia a luz das ruas estreitas. Algumas esquinas ainda brilham como se tivessem acabado de chover.", location: "Porto" },
  },
  {
    id: "porto-rua-calcada",
    src: portoRuaCalcada,
    title: "A luz encosta-se às fachadas",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Nasceu como caminho entre quintas e, com o tempo, encheu-se de lojas, cafés e gente a ver montras. Há ruas comerciais que, de manhã cedo, ainda parecem guardar segredo.", location: "Rua de Santa Catarina, Porto" },
  },
  {
    id: "porto-ribeira",
    src: portoRibeira,
    title: "Roupa branca na varanda vermelha",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Casas estreitas e altas nasceram para caber junto ao cais, onde mercadorias, peixe e notícias chegavam pela água. Morar aqui sempre foi viver com o rio à porta.", location: "Cais da Ribeira, Porto", conditions: "névoa leve · manhã cedo · fevereiro" },
  },
  {
    id: "porto-luisi",
    src: portoLuisi,
    title: "Guarda-sóis debaixo da ponte",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Na outra margem, um convento antigo vigia a cidade há séculos, entre orações e o ruído dos barcos. Há travessias que se fazem também com os olhos, sem sair do cais.", location: "Ribeira, Porto" },
  },

  // Natureza
  {
    id: "river",
    src: river,
    title: "Seixos debaixo da corrente",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Aproximei-me o suficiente para o mundo ficar em silêncio e só a corrente continuar a falar. Há lugares que não pedem para ser vistos de longe; pedem apenas que fiquemos mais um pouco." },
  },
  {
    id: "sunset-beach",
    src: sunsetBeach,
    title: "Cada um com a sua parte do sol",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O dia acaba sem pressa onde o rio aprende a ser mar. Durante séculos, a areia mudou a entrada da barra, até dois molhes a segurarem no mesmo sítio.", location: "Foz do Mondego, Figueira da Foz", conditions: "pôr do sol · vento calmo · outubro" },
  },
  {
    id: "queda-agua",
    src: quedaAgua,
    title: "Duas águas na mesma pedra",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Nem toda a água tem a mesma pressa, mesmo quando passa pelo mesmo sítio. Fiquei entre o ruído e a calma, a perceber que também nós mudamos de ritmo sem mudar de lugar." },
  },
  {
    id: "ribeiro-musgo",
    src: ribeiroMusgo,
    title: "O que existe só para quem se agacha",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Certas belezas só aparecem quando abrandamos e descemos ao nível delas. Esta guardei-a agachada, com a sensação de ter interrompido uma conversa antiga entre a sombra, a humidade e o tempo.", conditions: "sombra fechada · humidade · ribeiro" },
  },
  {
    id: "fio-agua",
    src: fioAgua,
    title: "Um fio que não parte",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Durante um segundo, tudo pareceu suspenso entre o cair e o chegar. É esse intervalo mínimo, quase impossível de guardar, que continuo a procurar sempre que a luz atravessa a água." },
  },
  {
    id: "water-splash",
    src: waterSplash,
    title: "Coroa por um instante",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Foi tão breve que, se tivesse piscado os olhos, juraria que nunca aconteceu. Ainda bem que a máquina foi mais rápida do que eu: há instantes que só existem porque alguém os apanhou." },
  },
  {
    id: "barco-douro",
    src: barcoDouro,
    title: "A gaivota ficou no cais",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Há barcos que já não carregam o que os fez nascer, mas continuam a guardar a forma da viagem. Durante séculos, barris de vinho desceram o rio guiados por um remo comprido.", location: "Rio Douro, cais do Porto/Gaia" },
  },
  {
    id: "mar-tetrapodos",
    src: marTetrapodos,
    title: "Quatro pés contra a vaga",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Inventados em meados do século passado, estes blocos não tentam parar o mar de frente: deixam a água passar entre eles e gastam-lhe a força antes da pedra.", location: "Molhe sul, Figueira da Foz" },
  },

  // Retratos
  {
    id: "retrato-cidade",
    src: retratoCidade,
    title: "Virou-se a meio da rua",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Virou-se como quem ainda não decidiu se fica na fotografia ou se continua caminho. É esse meio segundo, antes da pose e depois do acaso, que eu mais gosto de guardar nas pessoas." },
  },
  {
    id: "retrato-esplanada",
    src: retratoEsplanada,
    title: "Cadeiras vermelhas, rio quieto",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Certas conversas não precisam de pressa nem de destino, só de tempo a passar ao lado. Este sorriso ficou-me desse momento: o de quem, por uma vez, não tinha de estar em lado nenhum." },
  },
  {
    id: "retrato-sol",
    src: retratoSol,
    title: "Sol preso nos óculos",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Estava a meio de uma frase quando a luz chegou e interrompeu tudo, sem pedir licença. Guardei esse instante porque algumas pessoas só se revelam assim: distraídas, antes de voltarem a compor-se." },
  },

  // Iguarias
  {
    id: "gelado-bolacha",
    src: geladoBolacha,
    title: "Dois sorrisos a derreter",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Há alegrias que começam a derreter mal chegam às nossas mãos, e talvez seja por isso que sabem melhor. Antes da primeira colherada, já havia pressa e vontade de fazer durar." },
  },
  {
    id: "risotto-courgette",
    src: risottoCourgette,
    title: "Courgette em meias-luas",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Há pausas que sabem a conforto e a tempo finalmente sem pressa, mesmo quando o dia continua lá fora. Esta ficou guardada pelo calor simples de parar, respirar e só depois continuar." },
  },
  {
    id: "sandes-ribs",
    src: sandesRibs,
    title: "Pão de sementes, molho a escorrer",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Certas refeições não pedem cerimónia nenhuma: pedem apetite, mãos livres e zero vergonha. Guardei esta pelo prazer desarrumado de comer sem pensar em mais nada durante alguns minutos bons." },
  },
  {
    id: "waffle-ovo",
    src: waffleOvo,
    title: "Gema inteira sobre panquecas",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "O melhor momento é sempre o de antes: quando ainda está tudo inteiro e a fome negocia com a paciência. Depois, é só deixar a refeição começar, devagar e sem pressa nenhuma." },
  },
  {
    id: "ovos-mexidos",
    src: ovosMexidos,
    title: "Dois tomates ainda na rama",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Alguns começos não precisam de grandes planos para ficarem na memória. Basta uma mesa sem pressa, luz boa e aquela sensação rara de que o dia ainda pode ser qualquer coisa." },
  },
  {
    id: "cafe-matcha",
    src: cafeMatcha,
    title: "Mesa para dois, ninguém na foto",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Antes de alguém tocar em seja o que for, há um instante perfeito de expectativa. É aí que as mesas guardam as conversas que ainda vão acontecer e o tempo abranda sem avisar." },
  },

  // Novas urbanas
  {
    id: "rua-descida",
    src: ruaDescida,
    title: "A descida promete mar",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Há ruas que só descem; esta parecia conduzir a alguma coisa maior, mesmo sem se ver o fim. Guardei-a pelo instante antes de saber se a promessa era verdade." },
  },
  {
    id: "janela-antiga",
    src: janelaAntiga,
    title: "Três janelas sobre a passagem",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Algumas casas continuam a olhar para a rua muito depois de quem lá viveu ter partido. Foi essa espera silenciosa, entre o que ficou e o que já não volta, que me fez parar." },
  },
  {
    id: "candeeiro-rua",
    src: candeeiroRua,
    title: "Apagado, mas já de guarda",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Quando a tração elétrica chegou, no início do século XX, a cidade ganhou fios, horários e uma nova pressa. Os candeeiros ficaram, a fingir que ainda mandam na noite.", location: "Coimbra" },
  },
  {
    id: "cidade-nevoa",
    src: cidadeNevoa,
    title: "A névoa ficou no vale",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "O rio que passa em baixo foi, durante séculos, estrada, sustento e ameaça nas cheias de inverno. Em manhãs assim, a cidade parece lembrar-se de quando dependia só dele.", location: "Coimbra" },
  },
  {
    id: "telhados-nevoa",
    src: telhadosNevoa,
    title: "A casa vermelha acorda primeiro",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Naquela manhã, o dia ainda não tinha chegado a todo o lado ao mesmo tempo. Fiquei a ver a luz escolher, devagar, o que acordava primeiro e o que podia esperar mais um pouco." },
  },
  {
    id: "cidade-cores",
    src: cidadeCores,
    title: "Cada janela, uma cor",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Há cidades habituadas a receber quem vem de fora para estudar e ficar uns anos, deixando casas, saudades e cores misturadas. Cada janela parece guardar uma chegada diferente.", location: "Coimbra" },
  },
  {
    id: "praca-fonte",
    src: pracaFonte,
    title: "A água faz a praça",
    category: "urbanas",
    orientation: "square",
    meta: { description: "Aberta na Idade Média para acolher mercadorias, a praça aprendeu depois o café, a conversa e a espera sem destino. Os lugares de comércio são, muitas vezes, os primeiros a virar memória.", location: "Praça da República (Arcada), Braga" },
  },
  {
    id: "exposicao-rua",
    src: exposicaoRua,
    title: "O museu sem paredes",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Esta praça nasceu de antigas quintas e tornou-se, com o tempo, lugar de encontro, festa e contestação de quem estudava. De manhã, porém, sabe fingir que nunca houve ruído.", location: "Praça da República, Coimbra" },
  },
  {
    id: "fachada-trepadeira",
    src: fachadaTrepadeira,
    title: "A hera ficou com a casa",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Deixar crescer também pode ser uma forma de cuidar, ou de desistir devagar. Não sei qual dos dois encontrei aqui; sei que o silêncio parecia já ter tomado conta de tudo." },
  },
  {
    id: "coimbra-cima",
    src: coimbraCima,
    title: "Telhados que descem devagar",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Vista de cima, uma cidade de estudantes revela o seu desenho secreto: ruas que descem, telhados que se encostam, vidas que se cruzam. Há alturas de onde tudo parece, finalmente, caber.", location: "Coimbra" },
  },
  {
    id: "edificio-classico",
    src: edificioClassico,
    title: "Os fios atravessam o palácio",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Nasceu como casa e fábrica de fio de ouro e prata, quando a indústria ainda morava atrás de grades e jardins. Alguns palácios guardam, escondido, o ruído de um ofício.", location: "Palácio dos Carrancas, Porto" },
  },
  {
    id: "porto-ribeira-panorama",
    src: portoRibeiraPanorama,
    title: "Casas em fila para o rio",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "A frente de casas junto ao cais cresceu apertada, disputando luz, vista e lugar para descarregar mercadorias. Vista da outra margem, a cidade parece uma fila à espera de embarcar.", location: "Ribeira, Porto" },
  },
  {
    id: "metro-porto",
    src: metroPorto,
    title: "Laranja sobre a água",
    category: "urbanas",
    orientation: "square",
    meta: { description: "A travessia alta, pensada no século XIX para ligar margens, recebe hoje quem vai e vem em minutos. Há pontes que envelhecem sem nunca deixar de ser caminho.", location: "Ponte D. Luís I, Porto" },
  },

  // Novas natureza
  {
    id: "monte-outono",
    src: monteOutono,
    title: "Telhas antes da sombra",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O fim do dia tem esta injustiça bonita: ilumina uma parte e deixa a outra já entregue à noite. Fiquei até a luz decidir, sem mim, o que ainda merecia ser visto." },
  },
  {
    id: "areia-onda",
    src: areiaOnda,
    title: "Pegada antes da espuma",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Fazemos marcas a saber que vão desaparecer, e fazemo-las na mesma, talvez por teimosia. É isso que a memória guarda melhor: não o que dura, mas o que esteve quase a ficar." },
  },
  {
    id: "mondego-figura",
    src: mondegoFigura,
    title: "Uma pedra para ficar",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Há sítios onde não fazemos nada de especial e, mesmo assim, custa ir embora. Alguém ficou e eu fiquei a olhar: pertencer, às vezes, é só demorar um pouco mais.", location: "Rio Mondego, Coimbra" },
  },

  // Novas urbanas (lote 2)
  {
    id: "porto-douro-barca",
    src: portoDouroBarca,
    title: "A cidade vista da água",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Já na Idade Média se descarregava peixe neste cais, entre gritos, redes e o cheiro salgado da manhã. Vista da água, a cidade continua a parecer feita para quem chega.", location: "Ribeira, Porto" },
  },
  {
    id: "rua-figura",
    src: ruaFigura,
    title: "Alguém no fim da rua",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Às vezes, uma presença distante muda uma rua inteira sem dizer uma palavra. Fotografei esse segundo em que ainda não sabemos se alguém espera, se parte, ou se apenas passa devagar." },
  },
  {
    id: "fachada-ornamentos",
    src: fachadaOrnamentos,
    title: "Molduras gastas pelo tempo",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "O tempo não apaga tudo da mesma maneira: primeiro leva o brilho, depois a pressa de impressionar. O que resta, quando já ninguém repara, é uma beleza mais quieta e mais teimosa." },
  },
  {
    id: "dom-luis-douro",
    src: domLuisDouro,
    title: "Dois andares de travessia",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Dois tabuleiros, duas velocidades, um só arco de ferro a segurar a travessia desde o século XIX. Há engenharia que, com o tempo, se torna simplesmente paisagem do coração.", location: "Ponte D. Luís I, Porto–Gaia" },
  },
  {
    id: "mural-reflexo",
    src: muralReflexo,
    title: "O mural, outra vez, ao contrário",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Depois da chuva, a cidade ganha uma segunda versão de si mesma, mais frágil e mais breve. Durou só o tempo de olhar duas vezes: uma para cima, outra para baixo." },
  },
  {
    id: "edificio-moderno",
    src: edificioModerno,
    title: "Varandas com sono",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Há horas em que as casas ainda não decidiram se acordam. Gosto desse limbo em que a vida se adivinha sem se mostrar, e o dia fica à porta, à espera de autorização." },
  },
  {
    id: "banco-entardecer",
    src: bancoEntardecer,
    title: "Ficou calor onde alguém esteve",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O dia já tinha acabado para quase toda a gente, mas ainda havia luz para quem quisesse ficar. Guardei esse convite vazio, com a certeza de que alguém, um dia, o aceitou." },
  },

  // Natureza · costa atlântica
  {
    id: "mar-panorama",
    src: marPanorama,
    title: "Areia sem pedir licença",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Debaixo da calma há um mar muito mais antigo, guardado em camadas de pedra. As arribas jurássicas lembram que esta costa já foi fundo antes de ser margem.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "mar-nuvens",
    src: marNuvens,
    title: "Prata só de um lado",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A luz muda depressa; a pedra, não. Camada sobre camada, calcário e marga guardam um fundo marinho jurássico, como páginas que o mar continua a folhear devagar.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "mar-vasto",
    src: marVasto,
    title: "Vagas em fila para terra",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "As vagas chegam sempre novas a uma costa feita de vidas antigas. Nas rochas jurássicas dormem conchas enroladas de animais que nadaram aqui há mais de cem milhões de anos.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "mar-calmo",
    src: marCalmo,
    title: "Nuvens só sobre a cidade",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Nem sempre esta encosta teve tanta sombra. Há cerca de um século, plantar árvores na serra foi um projeto para lhe dar sombra e caminhos, quando ela era muito mais despida.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "mar-edificio",
    src: marEdificio,
    title: "Letreiro virado para o Atlântico",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O silêncio de agora esconde um passado de trabalho junto às ondas. Durante gerações, tirou-se carvão da encosta e fez-se cal da pedra, até a indústria se calar.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "praia-longa",
    src: praiaLonga,
    title: "Areia até perder o nome",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A areia só parece livre porque alguém a ensinou a ficar. No século passado, plantou-se pinhal sobre as dunas para travar o avanço das areias sobre campos e casas.", location: "Quiaios, Figueira da Foz" },
  },
  {
    id: "costa-vila",
    src: costaVila,
    title: "Uma estrada direita para norte",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Antes das casas de férias, já havia quem vivesse entre a terra e o mar. Pescava-se a partir da praia e cultivava-se o vale, com o pinhal a segurar as areias.", location: "Praia de Quiaios, Figueira da Foz" },
  },
  {
    id: "costa-floresta",
    src: costaFloresta,
    title: "Pinheiros a fazer moldura",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Entre o mar e os campos, as dunas guardam água doce escondida. Nas depressões da areia nasceram lagoas, e o pinhal plantado à volta ajudou a fixar este chão instável.", location: "Praia de Quiaios, Figueira da Foz" },
  },

  // Urbanas · costa
  {
    id: "fabrica-cabo",
    src: fabricaCabo,
    title: "A fábrica de costas para o mar",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Houve carvão debaixo desta terra e, mais tarde, uma fábrica a aproveitar o que o cabo escondia. Quando a indústria cala, o mar volta a ser o único ruído constante.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "farol-entrada",
    src: farolEntrada,
    title: "O portão fechado do farol",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Construído já no século XX e automático há décadas, este farol dispensou quem o guardava todas as noites. Há casas cuja única companhia, agora, é a própria luz.", location: "Farol do Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "farol-frente",
    src: farolFrente,
    title: "A casa que espera pela noite",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Substituiu um farol mais antigo e assumiu, sozinho, o aviso a quem navegava junto à costa. De dia descansa; é à noite que a sua solidão trabalha para os outros.", location: "Farol do Cabo Mondego, Figueira da Foz" },
  },

  // Iguarias
  {
    id: "hamburguer-tabua",
    src: hamburquerTabua,
    title: "Espeto a segurar a torre",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Certas fomes não querem delicadeza, querem presença e um momento só nosso. Esta ficou pelo exagero feliz de quem sabe que, às vezes, o prazer também se mede em altura." },
  },
  {
    id: "cocktail-frasco",
    src: cocktailFrasco,
    title: "Gelo picado ao entardecer",
    category: "iguarias",
    orientation: "portrait",
    meta: { description: "O fim do dia pede bebidas lentas e conversas que não olham para o relógio. Guardei este instante pelo frio nas mãos, pela luz a baixar e pela vontade de ficar mais um pouco." },
  },
];

export function photosByCategory(slug: CategorySlug) {
  return photos.filter((p) => p.category === slug);
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
