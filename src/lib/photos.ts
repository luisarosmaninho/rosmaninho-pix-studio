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
    meta: { description: "Cadeiras encostadas sob o guarda-sol, candeeiros acesos e ninguém na rua. Aberta em 1521 pelas hortas do bispo, a Rua das Flores ainda acorda devagar.", location: "Rua das Flores, Porto", conditions: "entardecer · luz rasante · inverno" },
  },
  {
    id: "coimbra",
    src: coimbra,
    title: "A colina aprende a ficar",
    category: "urbanas",
    orientation: "square",
    meta: { description: "Um barco espera junto à margem enquanto as casas sobem até à Universidade. A Alta e a Sofia entraram para o Património Mundial da UNESCO em 2013.", location: "Alta de Coimbra, vista do Mondego" },
  },
  {
    id: "porto-bridge",
    src: portoBridge,
    title: "Metro em cima, rio em baixo",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Em cima passa o metro, em baixo atravessa-se junto à água. O tabuleiro superior foi inaugurado em 1886; o inferior só ficou pronto em 1888.", location: "Ponte Luiz I, Porto–Gaia" },
  },
  {
    id: "coimbra-skyline",
    src: coimbraSkyline,
    title: "Mais céu do que cidade",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Coimbra ocupa só a faixa de baixo; o resto é azul. É essa cidade-universidade, crescida ao longo de séculos, que a UNESCO classificou em 2013.", location: "Coimbra", conditions: "nuvens altas · vento fraco · outono" },
  },
  {
    id: "porto-douro",
    src: portoDouro,
    title: "O rio no fim da escada",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Entre graffiti, rede verde de obra e gente a subir, o Douro aparece de repente. Os rabelos traziam as pipas do Alto Douro para as caves de Gaia.", location: "Porto, descida para o Douro" },
  },
  {
    id: "arco-coimbra",
    src: arcoCoimbra,
    title: "Um pombo atravessa a muralha",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Postais e t-shirts encostados à pedra, e só um pombo a passar. Este arco era a entrada principal da Coimbra medieval intramuros.", location: "Arco de Almedina, Coimbra", conditions: "manhã · pedra molhada · inverno" },
  },
  {
    id: "village-alley",
    src: villageAlley,
    title: "O carro ficou à sombra",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Granito dos dois lados, um vaso à porta e o carro encostado onde a sombra chega. Em Monsanto, as casas cresceram entre penedos maiores do que elas.", location: "Monsanto, Idanha-a-Nova" },
  },
  {
    id: "stone-village",
    src: stoneVillage,
    title: "A placa amarela na pedra",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "A única placa amarela anuncia artesanato e mercearias numa rua toda de granito. Monsanto recebeu o primeiro foral em 1174 e foi eleita a aldeia mais portuguesa em 1938.", location: "Monsanto, Idanha-a-Nova" },
  },
  {
    id: "farol-peniche",
    src: farolPeniche,
    title: "O vermelho sobre a pedra",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Uma pessoa sentada na muralha faz companhia ao farolim vermelho. O forte nasceu em 1577 contra piratas; a luz só chegou em 1903.", location: "Forte de São Miguel Arcanjo, Nazaré", conditions: "vento forte · mar agitado · maio" },
  },
  {
    id: "arvore-calcada",
    src: arvoreCalcada,
    title: "Vermelho por cima dos carros",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "A árvore explodiu em flores vermelhas sobre a calçada de ondas, indiferente aos carros. Ali ao lado fica a Praia da Claridade, a «rainha das praias de Portugal».", location: "Avenida do Brasil, Figueira da Foz" },
  },
  {
    id: "porto-cupula",
    src: portoCupula,
    title: "A grua passa, a cúpula fica",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Uma janela branca acesa na cúpula e o braço da grua a atravessar o céu. Na Baixa, muitos edifícios do início do século XX foram coroados com cúpulas assim.", location: "Baixa do Porto" },
  },
  {
    id: "porto-azulejos",
    src: portoAzulejos,
    title: "Verde mesmo sem folhas",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "A árvore perdeu as folhas, mas a esquina guardou o verde todo. No século XIX, revestir fachadas a azulejo protegia as casas portuenses da humidade.", location: "Porto" },
  },
  {
    id: "porto-rua-calcada",
    src: portoRuaCalcada,
    title: "A luz encosta-se às fachadas",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Pouca gente, lojas ainda fechadas e o sol a bater só num lado da rua. Foi aqui que, em 1896, se filmou o primeiro filme português.", location: "Rua de Santa Catarina, Porto" },
  },
  {
    id: "porto-ribeira",
    src: portoRibeira,
    title: "Roupa branca na varanda vermelha",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Uma peça de roupa a secar e uma gaivota no telhado, entre dezenas de janelas. A Ribeira integra o centro histórico classificado pela UNESCO em 1996.", location: "Cais da Ribeira, Porto", conditions: "névoa leve · manhã cedo · fevereiro" },
  },
  {
    id: "porto-luisi",
    src: portoLuisi,
    title: "Guarda-sóis debaixo da ponte",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Gente no cais, bandeirinhas nos barcos e o mosteiro a vigiar de Gaia. A igreja e o claustro da Serra do Pilar são ambos circulares.", location: "Ribeira, Porto" },
  },

  // Natureza
  {
    id: "river",
    src: river,
    title: "Seixos debaixo da corrente",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A câmara quase toca a água e o fundo aparece, pedra a pedra. Ao longe, as casas ficam na encosta e o rio segue sem fazer ruído." },
  },
  {
    id: "sunset-beach",
    src: sunsetBeach,
    title: "Cada um com a sua parte do sol",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Um de pé junto à água, dois sentados na areia, outros no molhe: ninguém partilha o mesmo pôr do sol. Os dois molhes da barra, concluídos em 1934, seguram a foz.", location: "Foz do Mondego, Figueira da Foz", conditions: "pôr do sol · vento calmo · outubro" },
  },
  {
    id: "queda-agua",
    src: quedaAgua,
    title: "Duas águas na mesma pedra",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "De um lado, a água corre branca entre as rochas; do outro, fica quieta e guarda o dourado das árvores. A pedra separa duas pressas diferentes." },
  },
  {
    id: "ribeiro-musgo",
    src: ribeiroMusgo,
    title: "O que existe só para quem se agacha",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Ao nível das folhas, o ribeiro é quase só brilho e pedra molhada. Quem passa de pé não vê esta água pequena a encontrar caminho.", conditions: "sombra fechada · humidade · ribeiro" },
  },
  {
    id: "fio-agua",
    src: fioAgua,
    title: "Um fio que não parte",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O fio desce inteiro, torcido pela luz, e só se desfaz ao tocar a bacia. À volta, as gotas ficam suspensas um instante a mais." },
  },
  {
    id: "water-splash",
    src: waterSplash,
    title: "Coroa por um instante",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A água levanta-se em pontas de vidro e desenha uma coroa antes de cair. A margem rochosa, atrás, nem teve tempo de reparar." },
  },
  {
    id: "barco-douro",
    src: barcoDouro,
    title: "A gaivota ficou no cais",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Bandeirinhas no mastro, cadeiras vazias e uma gaivota a vigiar o embarque. Os rabelos traziam pipas de vinho do Alto Douro até às caves de Gaia.", location: "Rio Douro, cais do Porto/Gaia" },
  },
  {
    id: "mar-tetrapodos",
    src: marTetrapodos,
    title: "Betão virado para Buarcos",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Os tetrápodes ocupam a frente e a cidade fica longe, encostada à serra. Foram postos ali para partir a força das vagas antes de elas chegarem ao molhe.", location: "Molhe sul, Figueira da Foz" },
  },

  // Retratos
  {
    id: "retrato-cidade",
    src: retratoCidade,
    title: "Virou-se a meio da rua",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Casaco acolchoado, capuz cinzento e um sorriso contido junto ao vidro; atrás, o sinal vermelho continua aceso. A cidade passa desfocada, ele fica um segundo." },
  },
  {
    id: "retrato-esplanada",
    src: retratoEsplanada,
    title: "Cadeiras vermelhas, rio quieto",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Sentado de camisa preta, sorri sem pressa entre cadeiras vermelhas vazias. Atrás da grade, a água devolve as árvores douradas num reflexo tremido." },
  },
  {
    id: "retrato-sol",
    src: retratoSol,
    title: "Sol preso nos óculos",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Camisola cinzenta, dedo encostado ao lábio e luz quente de lado. No vidro atrás, mesas postas esperam; ele parece ainda a meio de uma frase." },
  },

  // Iguarias
  {
    id: "gelado-bolacha",
    src: geladoBolacha,
    title: "Dois sorrisos a derreter",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Duas bolachas sorriem sobre gelado com molhos escorridos, colheres de madeira já espetadas. À porta da loja, a pressa era fotografar antes da primeira colherada." },
  },
  {
    id: "risotto-courgette",
    src: risottoCourgette,
    title: "Courgette em meias-luas",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Fatias verdes de courgette afundam-se num arroz amarelo e cremoso, com camarões pequenos à vista. O garfo entra pela esquerda: a pausa já estava a acabar." },
  },
  {
    id: "sandes-ribs",
    src: sandesRibs,
    title: "Pão de sementes, molho a escorrer",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Frango, bacon, queijo em lascas e molho branco transbordam do pão; ao lado, batatas em rodelas e um potinho intacto. Comer isto exigia as duas mãos." },
  },
  {
    id: "waffle-ovo",
    src: waffleOvo,
    title: "Gema inteira sobre panquecas",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Ovo estrelado com sésamo e cebola crocante cobre panquecas e bacon; abacate fatiado e um potinho de xarope esperam ao fundo. Ainda ninguém rompeu a gema." },
  },
  {
    id: "ovos-mexidos",
    src: ovosMexidos,
    title: "Dois tomates ainda na rama",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Ovos mexidos sobre torrada, rúcula a escapar e molho laranja desenhado em círculo no prato salpicado. No topo, dois tomates-cereja continuam ligados pela rama." },
  },
  {
    id: "cafe-matcha",
    src: cafeMatcha,
    title: "Mesa para dois, ninguém na foto",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Matcha verde com espuma, outra bebida coroada de chantilly, torrada com queijo e bagel sobre a mesa redonda. Talheres alinhados: ainda ninguém tocou em nada." },
  },

  // Novas urbanas
  {
    id: "rua-descida",
    src: ruaDescida,
    title: "A descida promete mar",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Asfalto rachado, pinheiros de um lado e casas do outro. Ao fundo, a rua abre-se para uma claridade que parece maior do que a aldeia." },
  },
  {
    id: "janela-antiga",
    src: janelaAntiga,
    title: "Três janelas sobre a passagem",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Vidros baços, telhas com fetos e um sinal de sentido proibido por baixo. Alguém, um dia, atravessava a rua sem sair de casa." },
  },
  {
    id: "candeeiro-rua",
    src: candeeiroRua,
    title: "Apagado, mas já de guarda",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "O sol ainda bate na parede e o candeeiro já está posto, entre fios cruzados. Coimbra inaugurou a tração elétrica urbana a 1 de janeiro de 1911.", location: "Coimbra" },
  },
  {
    id: "cidade-nevoa",
    src: cidadeNevoa,
    title: "A névoa ficou no vale",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Os telhados já apanham luz, mas em baixo continua tudo branco. A cidade acorda por andares: primeiro as casas, depois o rio.", location: "Coimbra" },
  },
  {
    id: "telhados-nevoa",
    src: telhadosNevoa,
    title: "A casa vermelha acorda primeiro",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "A névoa ficou no vale e deixou os telhados ao sol. No meio das casas brancas, uma vermelha segura a manhã enquanto os andaimes esperam por quem ainda não chegou." },
  },
  {
    id: "cidade-cores",
    src: cidadeCores,
    title: "Cada janela, uma cor",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Ninguém combinou com ninguém: cada janela escolheu a sua cor e a fachada ficou assim, desalinhada e certa.", location: "Coimbra" },
  },
  {
    id: "praca-fonte",
    src: pracaFonte,
    title: "A água faz a praça",
    category: "urbanas",
    orientation: "square",
    meta: { description: "Os jatos desenham arcos baixos sobre a praça que os bracarenses chamam Arcada, aberta na Idade Média para acolher mercadorias. Atrás, os guarda-sóis das esplanadas esperam o café.", location: "Praça da República (Arcada), Braga" },
  },
  {
    id: "exposicao-rua",
    src: exposicaoRua,
    title: "O museu sem paredes",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Fotografias de natureza dormiram ao relento na praça, entre árvores e calçada. De manhã cedo, só os painéis e as cadeiras empilhadas faziam companhia.", location: "Praça da República, Coimbra" },
  },
  {
    id: "fachada-trepadeira",
    src: fachadaTrepadeira,
    title: "A hera ficou com a casa",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "A trepadeira subiu sem pedir licença e parou à porta das janelas. Nos vidros de cima ainda se vê o telhado da casa da frente, como um vizinho a espreitar." },
  },
  {
    id: "coimbra-cima",
    src: coimbraCima,
    title: "Coimbra vista de cima, devagar",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Da Alta, a cidade desce em telhados laranja até perder o fôlego no horizonte. A Universidade — Alta e Sofia — é Património Mundial da UNESCO desde 2013.", location: "Coimbra" },
  },
  {
    id: "edificio-classico",
    src: edificioClassico,
    title: "Os fios atravessam o palácio",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Gradeamento de ferro, pedra clara e os fios do elétrico a riscar o céu. Se é o Palácio dos Carrancas, nasceu em 1795 como casa e fábrica de fio de ouro e prata.", location: "Palácio dos Carrancas, Porto" },
  },
  {
    id: "porto-ribeira-panorama",
    src: portoRibeiraPanorama,
    title: "A Ribeira em fila",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "As casas apertam-se umas contra as outras para ver o rio, com os guarda-sóis brancos abertos no cais. O centro histórico é Património Mundial da UNESCO desde 1996.", location: "Ribeira, Porto" },
  },
  {
    id: "metro-porto",
    src: metroPorto,
    title: "Laranja sobre o Douro",
    category: "urbanas",
    orientation: "square",
    meta: { description: "O metro atravessa devagar o tabuleiro de cima, com a Serra do Pilar a vigiar atrás. Desde 2005, é a Linha D que faz esta travessia todos os dias.", location: "Ponte D. Luís I, Porto" },
  },

  // Novas natureza
  {
    id: "monte-outono",
    src: monteOutono,
    title: "Telhas antes da sombra",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A última luz pinta o monte de laranja e deixa a casa já em sombra, atrás da sebe. Só as camélias vermelhas, à esquerda, ainda apanham o dia." },
  },
  {
    id: "areia-onda",
    src: areiaOnda,
    title: "Pegada antes da espuma",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A espuma chega em linha fina e pára antes da pegada marcada na areia. Daqui a pouco, uma das duas coisas deixa de existir." },
  },
  {
    id: "mondego-figura",
    src: mondegoFigura,
    title: "Uma pedra para ficar",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "De calções e mochila às costas, ficou de pé na pedra a olhar a outra margem. O Mondego, maior rio inteiramente português, nasce na Serra da Estrela e acaba na Figueira.", location: "Rio Mondego, Coimbra" },
  },

  // Novas urbanas (lote 2)
  {
    id: "porto-douro-barca",
    src: portoDouroBarca,
    title: "A cidade vista da água",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "O barco passa cheio e a cidade fica, empilhada na encosta sob um céu enorme. Já em 1389 a Praça da Ribeira era referida como local de descarga de pescado.", location: "Ribeira, Porto" },
  },
  {
    id: "rua-figura",
    src: ruaFigura,
    title: "Alguém no fim da rua",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "No fim da rua havia alguém, sem pressa, talvez à espera de nada." },
  },
  {
    id: "fachada-ornamentos",
    src: fachadaOrnamentos,
    title: "Molduras gastas pelo tempo",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Cada moldura foi uma obsessão de quem a desenhou; o tempo tratou de as igualar todas." },
  },
  {
    id: "dom-luis-douro",
    src: domLuisDouro,
    title: "Dois andares de travessia",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Inaugurada em 1886, a ponte leva o metro por cima e a cidade por baixo, sem que um andar atrapalhe o outro. O barco passa indiferente a tanta engenharia.", location: "Ponte D. Luís I, Porto–Gaia" },
  },
  {
    id: "mural-reflexo",
    src: muralReflexo,
    title: "O mural, outra vez, ao contrário",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "A chuva deixou uma poça larga diante da parede curva e o mural ganhou um gémeo invertido. Por um instante, as figuras pintadas nadaram sem sair do sítio." },
  },
  {
    id: "edificio-moderno",
    src: edificioModerno,
    title: "Varandas com sono",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Os estores descidos escondem quem mora, e só as plantas das varandas dão sinal de vida. A pedra clara apanha o sol que as janelas recusam." },
  },
  {
    id: "banco-entardecer",
    src: bancoEntardecer,
    title: "Ficou calor onde alguém esteve",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Dois bancos de pedra vazios, a rua de calçada já sem ninguém e as árvores despidas contra o céu rosa. A tarde acabou e ninguém veio sentar-se." },
  },

  // Natureza · costa atlântica
  {
    id: "mar-panorama",
    src: marPanorama,
    title: "Figueira ao fundo, à esquerda",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Do alto do cabo, a cidade encolhe à esquerda e o areal continua para sul sem pedir licença. O Cabo Mondego é Monumento Natural desde 2007, pelas suas arribas jurássicas.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "mar-nuvens",
    src: marNuvens,
    title: "Prata só de um lado",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A nuvem cobre metade do céu e o mar responde em duas cores: turquesa à esquerda, prata à direita. Em baixo, o parque vazio espera quem subiu ao cabo.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "mar-vasto",
    src: marVasto,
    title: "Vagas em fila para terra",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "As vagas chegam em filas desenhadas, uma atrás da outra, e desfazem-se em espuma junto à encosta. Nestas arribas guardam-se fósseis de há cerca de 170 milhões de anos.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "mar-calmo",
    src: marCalmo,
    title: "Nuvens só sobre a cidade",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "As nuvens juntaram-se sobre a Figueira e deixaram o resto do céu limpo. No mar, só algumas vagas brancas, espaçadas, a caminho da areia.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "mar-edificio",
    src: marEdificio,
    title: "Letreiro virado para o Atlântico",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O edifício branco ficou de costas para a encosta, a olhar o mar prateado. No cabo houve mina de carvão desde 1773 e a última fábrica, de cal hidráulica, fechou em 2013.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "praia-longa",
    src: praiaLonga,
    title: "Areia até perder o nome",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A praia sai do cabo e continua para norte até a vista desistir. A Praia de Quiaios tem cerca de 5,4 km de areal, à frente da mata das dunas.", location: "Quiaios, Figueira da Foz" },
  },
  {
    id: "costa-vila",
    src: costaVila,
    title: "Uma estrada direita para norte",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A povoação encosta-se às dunas e a estrada foge direita, entre a areia e o pinhal. Quiaios fica a norte da Figueira, com longo areal rodeado de dunas com vegetação.", location: "Praia de Quiaios, Figueira da Foz" },
  },
  {
    id: "costa-floresta",
    src: costaFloresta,
    title: "Pinheiros a ver Quiaios",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Os pinheiros da encosta fazem moldura e a povoação fica pequena, entre dunas e mar. Para norte, o areal continua por costa de dunas e pinhal até à Tocha.", location: "Praia de Quiaios, Figueira da Foz" },
  },

  // Urbanas · costa
  {
    id: "fabrica-cabo",
    src: fabricaCabo,
    title: "A fábrica de costas para o mar",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "A indústria do cimento foi inaugurada aqui em 1950, a aproveitar o carvão extraído no cabo. Hoje o edifício branco ouve as ondas sem responder, entre pinheiros amarelos.", location: "Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "farol-entrada",
    src: farolEntrada,
    title: "O portão fechado do farol",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Construído entre 1917 e 1922 e automático desde 1988, o farol já não precisa de faroleiros. O portão fica fechado e a casa espera pela noite sozinha.", location: "Farol do Cabo Mondego, Figueira da Foz" },
  },
  {
    id: "farol-frente",
    src: farolFrente,
    title: "A casa que espera pela noite",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "O farol atual entrou em funcionamento a 20 de novembro de 1922, substituindo o primeiro, de 1858. De dia, com uma pessoa pequena no pátio, parece apenas uma casa branca.", location: "Farol do Cabo Mondego, Figueira da Foz" },
  },

  // Iguarias
  {
    id: "hamburguer-tabua",
    src: hamburquerTabua,
    title: "Espeto a segurar a torre",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Hambúrguer espetado sobre tomate e alface, batatas grossas espalhadas pela tábua e molho num potinho preto. No canto, um frasco com hortelã entra sem ser chamado." },
  },
  {
    id: "cocktail-frasco",
    src: cocktailFrasco,
    title: "Gelo picado ao entardecer",
    category: "iguarias",
    orientation: "portrait",
    meta: { description: "Frasco âmbar com gelo picado em monte, hortelã alta, palhinha preta e cunha de fruta. Atrás, cadeiras e luz quente desfazem-se no azul do fim do dia." },
  },
];

export function photosByCategory(slug: CategorySlug) {
  return photos.filter((p) => p.category === slug);
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
