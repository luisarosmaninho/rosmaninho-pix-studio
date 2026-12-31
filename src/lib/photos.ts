import { imgSrc } from "./img";
const portoStreet = imgSrc("porto-street");
const river = imgSrc("river");
const coimbra = imgSrc("coimbra");
const villageAlley = imgSrc("village-alley");
const stoneVillage = imgSrc("stone-village");
const portoBridge = imgSrc("porto-bridge");
const sunsetBeach = imgSrc("sunset-beach");
const waterSplash = imgSrc("water-splash");
const coimbraSkyline = imgSrc("coimbra-skyline");
const quedaAgua = imgSrc("queda-agua");
const ribeiroMusgo = imgSrc("ribeiro-musgo");
const portoDouro = imgSrc("porto-douro");
const geladoBolacha = imgSrc("gelado-bolacha");
const fioAgua = imgSrc("fio-agua");
const risottoCourgette = imgSrc("risotto-courgette");
const sandesRibs = imgSrc("sandes-ribs");
const waffleOvo = imgSrc("waffle-ovo");
const ovosMexidos = imgSrc("ovos-mexidos");
const arcoCoimbra = imgSrc("arco-coimbra");
const retratoCidade = imgSrc("retrato-cidade");
const retratoEsplanada = imgSrc("retrato-esplanada");
const retratoSol = imgSrc("retrato-sol");
const farolPeniche = imgSrc("farol-peniche");
const arvoreCalcada = imgSrc("arvore-calcada");
const portoCupula = imgSrc("porto-cupula");
const portoAzulejos = imgSrc("porto-azulejos");
const portoRuaCalcada = imgSrc("porto-rua-calcada");
const cafeMatcha = imgSrc("cafe-matcha");
const barcoDouro = imgSrc("barco-douro");
const portoRibeira = imgSrc("porto-ribeira");
const portoLuisi = imgSrc("porto-luisi");
const marTetrapodos = imgSrc("mar-tetrapodos");
const ruaDescida = imgSrc("rua-descida");
const monteOutono = imgSrc("monte-outono");
const janelaAntiga = imgSrc("janela-antiga");
const candeeiroRua = imgSrc("candeeiro-rua");
const areiaOnda = imgSrc("areia-onda");
const cidadeNevoa = imgSrc("cidade-nevoa");
const telhadosNevoa = imgSrc("telhados-nevoa");
const cidadeCores = imgSrc("cidade-cores");
const pracaFonte = imgSrc("praca-fonte");
const exposicaoRua = imgSrc("exposicao-rua");
const fachadaTrepadeira = imgSrc("fachada-trepadeira");
const coimbraCima = imgSrc("coimbra-cima");
const mondegoFigura = imgSrc("mondego-figura");
const edificioClassico = imgSrc("edificio-classico");
const portoRibeiraPanorama = imgSrc("porto-ribeira-panorama");
const metroPorto = imgSrc("metro-porto");
const portoDouroBarca = imgSrc("porto-douro-barco");
const ruaFigura = imgSrc("rua-figura");
const fachadaOrnamentos = imgSrc("fachada-ornamentos");
const domLuisDouro = imgSrc("dom-luis-douro");
const muralReflexo = imgSrc("mural-reflexo");
const edificioModerno = imgSrc("edificio-moderno");
const bancoEntardecer = imgSrc("banco-entardecer");
const marPanorama = imgSrc("mar-panorama");
const marNuvens = imgSrc("mar-nuvens");
const marVasto = imgSrc("mar-vasto");
const marCalmo = imgSrc("mar-calmo");
const marEdificio = imgSrc("mar-edificio");
const fabricaCabo = imgSrc("fabrica-cabo");
const praiaLonga = imgSrc("praia-longa");
const farolEntrada = imgSrc("farol-entrada");
const costaVila = imgSrc("costa-vila");
const costaFloresta = imgSrc("costa-floresta");
const farolFrente = imgSrc("farol-frente");
const hamburquerTabua = imgSrc("hamburguer-tabua");
const cocktailFrasco = imgSrc("cocktail-frasco");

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

/**
 * Metadados PÚBLICOS da fotografia. Local e data nunca entram aqui:
 * o local vive só no servidor (photo-locations.server.ts) e a data da
 * fotografia não é mostrada em lado nenhum.
 */
export type PhotoMeta = {
  description: string;
  conditions?: string;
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
    description: "A cidade como coisa viva. Ruas, pontes e fachadas no passo de todos os dias.",
    cover: "porto-street",
    excerpt: "As ruas mostram-me o que os olhos distraídos já não veem.",
    intro: "Há dias em que saio de casa sem qualquer plano. Levo a máquina fotográfica porque já aprendi que as melhores imagens raramente aparecem quando as procuramos diretamente.",
    introBody: [
      "Durante muito tempo pensei que fotografava ruas. Hoje sei que fotografo o intervalo entre uma coisa e outra — e que esse intervalo se encontra a andar, entre Coimbra e o Porto.",
      "Gosto das cidades quando ainda estão distraídas. Quando não sentem necessidade de impressionar ninguém. Quando existem apenas porque existem.",
      "Muitas destas fotografias nasceram em caminhadas longas por Coimbra, Porto e outros lugares que fui aprendendo a conhecer a pé. Algumas surgiram depois de um café. Outras apareceram enquanto esperava por nada em particular.",
      "Com o tempo percebi que as cidades têm memória. Guardam histórias nas paredes, nos passeios e nas janelas.",
      "Esta coleção junta essas pequenas permanências. Não a cidade dos postais: a cidade vivida, a que continua quando ninguém está a olhar.",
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
    excerpt: "A luz nunca é a mesma duas vezes; a água também não.",
    intro: "Nem sempre procuro a natureza. Muitas vezes é ela que me encontra. Acontece quando decido parar junto ao rio durante mais alguns minutos. Quando a névoa demora a desaparecer.",
    introBody: [
      "Talvez por isso nunca tenha sentido necessidade de procurar paisagens sem falhas. O que me interessa é a mudança. A água nunca é a mesma. O céu nunca regressa igual. As estações continuam o seu trabalho sem pedir autorização a ninguém.",
      "Há qualquer coisa de profundamente tranquilizadora em observar algo que não precisa de nós para existir. Quando fotografo natureza sinto-me mais observadora do que autora. Estou apenas presente. Estou apenas ali.",
      "Estas imagens nasceram dessa relação silenciosa com lugares onde o tempo parece andar a outro ritmo. Não procuram explicar a paisagem. Procuram permanecer junto dela durante mais alguns instantes.",
    ],
    note: "Série aberta · Norte e Centro de Portugal",
    quote: "A paisagem não precisa de ser perfeita para ser completa.",
    quoteSource: "caderno de campo",
  },
  {
    slug: "retratos",
    title: "Retratos",
    description: "Rostos, presença. O segundo em que alguém se esquece da câmara.",
    cover: "retrato-sol",
    excerpt: "A maior dificuldade num retrato não é a luz, é o instante em que a pessoa deixa de representar e se mostra como é.",
    intro: "Fotografar pessoas sempre me intimidou um pouco. As ruas não ficam nervosas. As árvores não se preocupam com a sua aparência. Os edifícios não perguntam se ficaram bem na fotografia.",
    introBody: [
      "Mas foi precisamente isso que me fez gostar cada vez mais de retratos. O momento que mais me interessa não é a pose. Nem o sorriso. Nem a expressão ensaiada. É aquele segundo raro em que alguém se esquece da câmara.",
      "O instante em que deixa de representar uma versão de si próprio e regressa simplesmente a quem é. É aí que encontro as fotografias de que mais gosto.",
      "Cada retrato é um encontro. Uma conversa silenciosa. Uma troca de atenção entre quem fotografa e quem é fotografado. Talvez seja por isso que nenhum retrato é apenas sobre a outra pessoa. Há sempre um pouco de mim dentro da fotografia também.",
      "Esta coleção reúne precisamente esses encontros. Pequenos momentos de presença que não se repetem.",
    ],
    note: "Série de autor · Portugal",
    quote: "Fotografar alguém é uma forma de atenção.",
    quoteSource: "L.R.",
  },
  {
    slug: "iguarias",
    title: "Iguarias",
    description: "Mesas, texturas e o ritual de ficar à mesa.",
    cover: "cafe-matcha",
    excerpt: "Entre a escolha dos ingredientes e o prato final, há um ritual que merece ser fotografado e saboreado.",
    intro: "Sempre gostei de lugares onde as pessoas ficam mais tempo do que era necessário. Talvez seja por isso que gosto tanto de cafés. Talvez seja por isso que muitas das minhas fotografias nascem à volta de mesas.",
    introBody: [
      "Um café nunca é apenas um café. Um matcha nunca é apenas um matcha. Uma refeição nunca é apenas comida. São pausas. São conversas. São momentos em que o relógio abranda sem que ninguém repare.",
      "Grande parte das memórias que guardo estão associadas a uma mesa, uma janela, uma chávena ou uma conversa que durou mais do que o previsto. Quando fotografo estes momentos não estou a fotografar apenas sabores. Estou a fotografar permanência.",
      "Estou a fotografar os pequenos rituais que dão forma aos dias. O vapor que desaparece. A luz que entra pela janela. As mesas já vazias depois de todos terem ido embora. As mãos pousadas sobre a mesa.",
      "No fundo, esta coleção fala da mesma coisa que todas as outras. De ficar à mesa mais tempo do que era preciso.",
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
    title: "A rua ainda era só minha",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Cheguei antes de a rua acordar e senti-me uma intrusa boa: ninguém me tinha chamado, mas tudo parecia à minha espera. Nasceu de hortas, aprendeu o comércio entre ourives e cafés, e ainda acorda com um ritmo mais calmo do que o meu.", conditions: "entardecer · luz rasante · inverno" },
  },
  {
    id: "coimbra",
    src: coimbra,
    title: "Não sou a primeira",
    category: "urbanas",
    orientation: "square",
    meta: { description: "Olho para esta colina e sinto o peso bom de não ser a primeira: reis, estudantes e sinos já aqui viveram ao ritmo das aulas. Quem chega de novo, como eu chego sempre, traz o peito apertado de quem foi esperado sem saber." },
  },
  {
    id: "porto-bridge",
    src: portoBridge,
    title: "Entre margens, sem pertencer",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Atravessar aqui faz-me sempre o mesmo nó na garganta: estou entre duas margens e, por um segundo, não pertenço a nenhuma. Desde o século XIX que esta ponte tem dois tempos, o alto e o de baixo, e eu mudo de margem também por dentro." },
  },
  {
    id: "coimbra-skyline",
    src: coimbraSkyline,
    title: "Pequena diante dela",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "De longe, a cidade parece caber no meu bolso; por dentro, sei que guarda séculos de chegadas e despedidas que me fazem pequena. Cresceu para cima, entre o rio que lhe roubou o chão e os livros que lhe deram altura, e eu fico a olhar sem saber se a abraço ou se me despeço.", conditions: "nuvens altas · vento fraco · outono" },
  },
  {
    id: "porto-douro",
    src: portoDouro,
    title: "O que já não está, fica",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Descer até à água mexe comigo como descer a uma memória que não é minha: o vinho vinha rio abaixo, em barcos de vela quadrada, rumo às caves da outra margem. Sinto o cheiro do que já não está e, mesmo assim, fico." },
  },
  {
    id: "arco-coimbra",
    src: arcoCoimbra,
    title: "Passar a pertencer",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Passei devagar, com um arrepio que não soube explicar: toda a cidade antiga teve uma porta onde se decidia quem entrava e quem ficava de fora. Hoje passo livremente, mas o corpo lembra-se das muralhas antes de a cabeça perceber.", conditions: "manhã · pedra molhada · inverno" },
  },
  {
    id: "village-alley",
    src: villageAlley,
    title: "Da família por instantes",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "A sombra destas ruas estreitas abraçou-me antes de eu perceber porquê. Foi terra de fronteira, entregue a cavaleiros e guardada por um castelo, mas quem ficou foram as famílias e o granito — e eu senti-me, por instantes, uma delas." },
  },
  {
    id: "stone-village",
    src: stoneVillage,
    title: "Baixei a voz sem me pedirem",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Há lugares que me fazem baixar a voz sem ninguém pedir. Este recebeu foral ainda na Idade Média e aprendeu a durar longe de tudo, entre feiras, rebanhos e invernos compridos; eu só quis encostar a mão à pedra e ficar quieta." },
  },
  {
    id: "farol-peniche",
    src: farolPeniche,
    title: "Acordado para os outros",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Senti uma ternura estranha por este guardião: primeiro defendeu a costa de piratas, séculos depois ganhou uma luz para avisar quem vinha do mar. Passa a vida a vigiar os outros sem sair do sítio, e eu reconheci-me um bocadinho nisso.", conditions: "vento forte · mar agitado" },
  },
  {
    id: "arvore-calcada",
    src: arvoreCalcada,
    title: "Domingo comprido",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Apeteceu-me sentar e não fazer nada, só ver o dia passar como antigamente se ia a banhos: com cerimónia, chapéus e o passeio junto ao mar como sala de visitas. A avenida ainda guarda esse domingo comprido, e o meu corpo percebeu antes de mim." },
  },
  {
    id: "porto-cupula",
    src: portoCupula,
    title: "Também quero ser vista de longe",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Levantei a cabeça e senti-me pequena outra vez, mas de uma maneira boa. No início do século XX, coroar um edifício assim era declarar ambição sem dizer uma palavra; eu também tenho dias em que quero ser vista de longe." },
  },
  {
    id: "porto-azulejos",
    src: portoAzulejos,
    title: "Frio na ponta dos dedos",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Toquei com os olhos e quase senti o frio do azulejo na ponta dos dedos. Revestir a fachada era beleza e defesa contra a humidade, e algumas esquinas ainda brilham como se tivesse acabado de chover dentro de mim." },
  },
  {
    id: "porto-rua-calcada",
    src: portoRuaCalcada,
    title: "O segredo antes da gente",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "De manhã cedo, esta rua comercial faz-me andar mais devagar, como quem entra num segredo. Nasceu caminho entre quintas e encheu-se de lojas e montras, mas a luz ainda a encosta às fachadas só para quem repara." },
  },
  {
    id: "porto-ribeira",
    src: portoRibeira,
    title: "Coração meio acordado",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Morar com o rio à porta deve ser viver com o coração sempre meio acordado, e foi isso que senti aqui. As casas estreitas e altas nasceram junto ao cais, onde mercadorias, peixe e notícias chegavam pela água.", conditions: "névoa leve · manhã cedo" },
  },
  {
    id: "porto-luisi",
    src: portoLuisi,
    title: "Saudade de quem não atravessou",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Fiquei do lado de cá a olhar para a outra margem, com aquela saudade boa de quem ainda não atravessou. Um convento antigo vigia a cidade há séculos, entre orações e o ruído dos barcos, e eu fiz a travessia só com os olhos." },
  },

  // Natureza
  {
    id: "river",
    src: river,
    title: "Fico mais um pouco",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Baixei-me até a água me chegar quase aos joelhos e o mundo, por um instante, calou-se dentro de mim. Não pedi nada a este rio; ele também não me pediu nada, e foi essa paz que me custou deixar." },
  },
  {
    id: "sunset-beach",
    src: sunsetBeach,
    title: "Quem me segure",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O sol a pôr-se onde o rio aprende a ser mar deixou-me com os olhos húmidos sem eu saber bem porquê. Durante séculos a areia mudou a entrada da barra, até dois molhes a segurarem; eu também preciso, às vezes, de quem me segure.", conditions: "pôr do sol · vento calmo" },
  },
  {
    id: "queda-agua",
    src: quedaAgua,
    title: "Mudei de ritmo sem sair daqui",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O ruído encheu-me a cabeça e, estranhamente, acalmou-me. Nem toda a água tem a mesma pressa no mesmo sítio, e eu percebi, com o corpo molhado de salpicos, que também mudo de ritmo sem mudar de lugar." },
  },
  {
    id: "ribeiro-musgo",
    src: ribeiroMusgo,
    title: "Criança outra vez",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Agachei-me e senti-me criança outra vez, a espreitar um mundo que só existe para quem desce ao nível dele. Entre a sombra, a humidade e o tempo, tive a sensação de interromper uma conversa antiga — e de ser perdoada por isso.", conditions: "sombra fechada · humidade · ribeiro" },
  },
  {
    id: "fio-agua",
    src: fioAgua,
    title: "Prendi a respiração",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Prendi a respiração sem dar por isso. Durante um segundo, tudo ficou suspenso entre o cair e o chegar, e eu quis morar nesse intervalo mínimo onde ainda nada se perdeu." },
  },
  {
    id: "water-splash",
    src: waterSplash,
    title: "Ri-me sozinha, de alívio",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Ri-me sozinha, de alívio: foi tão breve que, se tivesse piscado os olhos, juraria que nunca aconteceu. Há instantes que só existem porque alguém os apanhou, e este ainda me faz sorrir quando o vejo." },
  },
  {
    id: "barco-douro",
    src: barcoDouro,
    title: "Descansado, não triste",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Este barco já não carrega o que o fez nascer e, mesmo assim, não me pareceu triste: pareceu descansado. Durante séculos, barris de vinho desceram o rio guiados por um remo comprido; eu também já fui outra coisa e continuo a flutuar." },
  },
  {
    id: "mar-tetrapodos",
    src: marTetrapodos,
    title: "Resistir sem ser parede",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Senti respeito por esta forma de resistir: deixar a água passar e gastar-lhe a força antes da pedra, em vez de enfrentar o mar de frente. Nem toda a minha resistência precisa de ser uma parede, e esta costa ensinou-mo sem palavras." },
  },

  // Retratos
  {
    id: "retrato-cidade",
    src: retratoCidade,
    title: "Ficas ou continuas?",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Ele virou-se como quem ainda não decidiu se fica ou se continua caminho, e eu senti o coração a acelerar por esse meio segundo. É antes da pose, depois do acaso, que as pessoas me desarmam." },
  },
  {
    id: "retrato-esplanada",
    src: retratoEsplanada,
    title: "O sorriso que me ficou",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Este sorriso ficou-me no peito como ficam as conversas boas: sem pressa, sem destino, com o tempo a passar ao lado. Por uma vez, ninguém tinha de estar em lado nenhum, e eu também descansei." },
  },
  {
    id: "retrato-sol",
    src: retratoSol,
    title: "Antes de se compor",
    category: "retratos",
    orientation: "landscape",
    meta: { description: "Ele estava a meio de uma frase quando a luz chegou e interrompeu tudo, e eu senti que tinha roubado um segredo bonito. Algumas pessoas só se revelam distraídas, antes de voltarem a compor-se — e eu adoro-as assim." },
  },

  // Iguarias
  {
    id: "gelado-bolacha",
    src: geladoBolacha,
    title: "Pressa de fazer durar",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "A alegria começou a derreter-me nas mãos e eu tive pressa e vontade de fazer durar ao mesmo tempo, como acontece com quase tudo o que amo. Antes da primeira colherada, já estava a sorrir." },
  },
  {
    id: "risotto-courgette",
    src: risottoCourgette,
    title: "Os ombros desceram",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Este prato soube-me a pausa merecida, a calor que entra devagar e a tempo finalmente largo. Respirei fundo, senti os ombros descerem e percebi que parar também é uma forma de continuar." },
  },
  {
    id: "sandes-ribs",
    src: sandesRibs,
    title: "Zero vergonha, só liberdade",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Comi sem cerimónia nenhuma, com as mãos livres e zero vergonha, e soube-me a liberdade. Há prazeres desarrumados que me devolvem a mim mesma durante alguns minutos bons." },
  },
  {
    id: "waffle-ovo",
    src: waffleOvo,
    title: "A fome negociava comigo",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Fiquei a olhar antes de tocar, com a fome a negociar com a paciência e uma impaciência boa nas mãos. O melhor momento é sempre o de antes, quando ainda está tudo inteiro." },
  },
  {
    id: "ovos-mexidos",
    src: ovosMexidos,
    title: "O dia ainda pode ser tudo",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Esta manhã não tinha mapa nenhum e, mesmo assim, soube-me a começo. Uma mesa, luz boa e aquela sensação rara, no peito, de que o dia ainda pode ser qualquer coisa." },
  },
  {
    id: "cafe-matcha",
    src: cafeMatcha,
    title: "Chegar antes da conversa",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Antes de alguém tocar em seja o que for, senti aquela expectativa intacta que me aperta o estômago de bom. As mesas guardam as conversas que ainda vão acontecer, e eu adoro chegar antes delas." },
  },

  // Novas urbanas
  {
    id: "rua-descida",
    src: ruaDescida,
    title: "Entreguei-me ao caminho",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Desci sem saber onde a descida acabava e senti o friozinho bom de quem se entrega ao caminho. Há ruas entre casas que cresceram onde antes havia campos, e eu deixei-me ir." },
  },
  {
    id: "janela-antiga",
    src: janelaAntiga,
    title: "Olhou-me de volta",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Parei porque esta casa me olhou de volta, ou foi o que senti. Algumas continuam a esperar muito depois de quem lá viveu ter partido, e essa espera silenciosa apertou-me o coração." },
  },
  {
    id: "candeeiro-rua",
    src: candeeiroRua,
    title: "Acredito nele",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Este candeeiro apagado fez-me ternura: já está de guarda antes de a noite chegar. Quando a tração elétrica trouxe fios, horários e uma nova pressa, eles ficaram a fingir que ainda mandam na noite — e eu acredito neles." },
  },
  {
    id: "cidade-nevoa",
    src: cidadeNevoa,
    title: "A cidade a lembrar-se de si",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "A névoa sobre o vale deixou-me com aquela melancolia boa de quem vê a cidade a lembrar-se de si mesma. O rio foi estrada, sustento e ameaça nas cheias de inverno; em manhãs assim, sinto-o respirar debaixo de tudo." },
  },
  {
    id: "telhados-nevoa",
    src: telhadosNevoa,
    title: "Sem pressa de acordar o resto",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Fiquei a ver o dia chegar aos poucos, com o peito cheio de uma calma que não pedi. A luz escolhia o que acordava primeiro, e eu não tive pressa nenhuma de acordar o resto." },
  },
  {
    id: "cidade-cores",
    src: cidadeCores,
    title: "Menos sozinha entre janelas",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Cada janela pareceu-me uma chegada diferente, e senti-me menos sozinha nesta cidade habituada a receber quem vem de fora para estudar e ficar uns anos. Há cores misturadas que também são uma forma de casa." },
  },
  {
    id: "praca-fonte",
    src: pracaFonte,
    title: "Esperei sem destino",
    category: "urbanas",
    orientation: "square",
    meta: { description: "Sentei-me no meio da praça e senti o tempo a abrandar à volta da água. Aberta na Idade Média para acolher mercadorias, aprendeu depois o café, a conversa e a espera sem destino — e eu esperei com ela, sem destino nenhum." },
  },
  {
    id: "exposicao-rua",
    src: exposicaoRua,
    title: "Finjo que nunca houve ruído",
    category: "urbanas",
    orientation: "portrait",
    meta: { description: "Andar aqui de manhã fez-me sentir dentro de um museu sem paredes, com o coração leve. Esta praça nasceu de antigas quintas e foi lugar de encontro, festa e contestação; de manhã, finge que nunca houve ruído, e eu finjo com ela." },
  },
  {
    id: "fachada-trepadeira",
    src: fachadaTrepadeira,
    title: "Respeitar um luto alheio",
    category: "urbanas",
    orientation: "square",
    meta: { description: "Não soube se isto era cuidar ou desistir devagar, e foi essa dúvida que me prendeu. A hera tomou conta da casa e do silêncio, e eu fiquei a olhar como quem respeita um luto alheio." },
  },
  {
    id: "coimbra-cima",
    src: coimbraCima,
    title: "Tudo cabia, finalmente",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "De cima, senti que tudo cabia finalmente: ruas que descem, telhados que se encostam, vidas que se cruzam sem se conhecerem. Uma cidade de estudantes guarda este desenho secreto, e eu guardei-o comigo no peito." },
  },
  {
    id: "edificio-classico",
    src: edificioClassico,
    title: "Arrepio de respeito",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Imaginei o ruído escondido atrás destas grades e senti um arrepio de respeito. Nasceu casa e fábrica de fio de ouro e prata, quando a indústria ainda morava em palácios; alguns guardam, escondido, o som de um ofício inteiro." },
  },
  {
    id: "porto-ribeira-panorama",
    src: portoRibeiraPanorama,
    title: "Sonhar para qualquer lado",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Esta fila de casas junto ao cais fez-me sentir à espera de embarcar para qualquer lado. Cresceram apertadas, a disputar luz, vista e lugar para descarregar mercadorias, e séculos depois continuam a olhar para a água como quem sonha." },
  },
  {
    id: "metro-porto",
    src: metroPorto,
    title: "Alegria quase infantil",
    category: "urbanas",
    orientation: "square",
    meta: { description: "Ver o laranja atravessar sobre a água deu-me uma alegria simples, quase infantil. A travessia alta, pensada no século XIX para ligar margens, recebe hoje quem vai e vem em minutos — e eu vou e venho com ela, nem que seja com os olhos." },
  },

  // Novas natureza
  {
    id: "monte-outono",
    src: monteOutono,
    title: "Entreguei-me um bocadinho à noite",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Fiquei até a luz decidir, sem mim, o que ainda merecia ser visto, com aquela injustiça bonita do fim do dia a apertar-me o peito. Uma parte ilumina-se, a outra entrega-se à noite, e eu também me entrego um bocadinho." },
  },
  {
    id: "areia-onda",
    src: areiaOnda,
    title: "Por teimosia e por amor",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Fiz a marca a saber que ia desaparecer, e fiz-la na mesma, por teimosia e por amor. É isso que a memória guarda melhor em mim: não o que dura, mas o que esteve quase a ficar." },
  },
  {
    id: "mondego-figura",
    src: mondegoFigura,
    title: "Difícil era partir",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Custou-me ir embora deste sítio onde a água nasce quente da terra, à beira do rio, como custava a quem passava desde tempos antigos. Não fiz nada de especial; só fiquei, e ficar soube-me a tudo." },
  },

  // Novas urbanas (lote 2)
  {
    id: "porto-douro-barca",
    src: portoDouroBarca,
    title: "Chego de coração aberto",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Senti o cheiro salgado de uma manhã que já não existe: já na Idade Média se descarregava peixe neste cais, entre gritos e redes. A cidade continua a parecer feita para quem chega, e eu chego sempre com o coração aberto." },
  },
  {
    id: "rua-figura",
    src: ruaFigura,
    title: "Não cheguei a saber",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Uma presença distante mudou a rua inteira para mim, sem dizer uma palavra. Fiquei com o coração suspenso naquele segundo em que ainda não sabemos se alguém espera, se parte, ou se apenas passa — e nunca cheguei a saber." },
  },
  {
    id: "fachada-ornamentos",
    src: fachadaOrnamentos,
    title: "Ternura pelo que resiste",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "O tempo levou primeiro o brilho e depois a pressa de impressionar, e eu senti uma beleza mais quieta a ficar. Quando já ninguém repara, é aí que o meu olhar se demora, com ternura pelo que resiste gasto." },
  },
  {
    id: "dom-luis-douro",
    src: domLuisDouro,
    title: "Segurar sem apertar",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Dois tabuleiros, duas velocidades e um só arco de ferro a segurar a travessia desde o século XIX: senti-me segura só de olhar. Há engenharia que se torna paisagem do coração, e esta segura-me sem apertar." },
  },
  {
    id: "mural-reflexo",
    src: muralReflexo,
    title: "A segunda cidade",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Depois da chuva, a cidade ganhou uma segunda versão de si mesma e eu olhei duas vezes, para cima e para baixo, com os olhos a brilhar. Durou só esse tempo, e foi o suficiente para me apaixonar outra vez." },
  },
  {
    id: "edificio-moderno",
    src: edificioModerno,
    title: "À porta, como eu",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Estas varandas ainda com sono fizeram-me sorrir por dentro: há horas em que as casas não decidiram se acordam. Gosto desse limbo em que a vida se adivinha sem se mostrar, e o dia fica à porta, como eu fico tantas vezes." },
  },
  {
    id: "banco-entardecer",
    src: bancoEntardecer,
    title: "Convite vazio, coração cheio",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Este banco vazio convidou-me a ficar e eu aceitei por dentro, mesmo sem me sentar. O dia já tinha acabado para quase toda a gente, mas ainda havia luz e calor onde alguém esteve — e eu senti esse alguém comigo." },
  },

  // Natureza · costa atlântica
  {
    id: "mar-panorama",
    src: marPanorama,
    title: "Viva de outra maneira",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O vento bateu-me na cara e senti-me viva de uma maneira que a cidade não me dá. Debaixo desta calma há um mar muito mais antigo, guardado em camadas de pedra jurássica: esta costa já foi fundo antes de ser margem, e eu sou só uma visita breve." },
  },
  {
    id: "mar-nuvens",
    src: marNuvens,
    title: "Sem palavras, um bocado",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A prata só de um lado do mar deixou-me sem palavras durante um bocado. A luz muda depressa; a pedra, não: camada sobre camada, calcário e marga guardam um fundo marinho jurássico, como páginas que o mar folheia devagar e eu leio com o peito apertado." },
  },
  {
    id: "mar-vasto",
    src: marVasto,
    title: "A minha pressa ficou pequenina",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "As vagas chegam sempre novas e eu volto sempre diferente, foi o que senti aqui, com o sal na pele. Nas rochas jurássicas dormem conchas de animais que nadaram há mais de cem milhões de anos, e a minha pressa, de repente, pareceu-me pequenina." },
  },
  {
    id: "mar-calmo",
    src: marCalmo,
    title: "Agradeço a quem plantou",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A sombra desta encosta abraçou-me e fez-me respirar mais fundo. Nem sempre foi assim: há cerca de um século, plantar árvores na serra foi um projeto para lhe dar sombra e caminhos, quando ela era muito mais despida — e eu agradeço a quem plantou." },
  },
  {
    id: "mar-edificio",
    src: marEdificio,
    title: "Quando o trabalho se calou",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "O silêncio de agora esconde um passado de trabalho junto às ondas, e eu senti esse peso bom no peito. Durante gerações tirou-se carvão da encosta e fez-se cal da pedra; quando a indústria se calou, o mar voltou a falar sozinho." },
  },
  {
    id: "praia-longa",
    src: praiaLonga,
    title: "Andar sem destino",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "A areia até perder o nome fez-me querer andar sem destino, só com o vento e o coração leve. Ela só parece livre porque alguém a ensinou a ficar: no século passado plantou-se pinhal sobre as dunas para travar o avanço das areias." },
  },
  {
    id: "costa-vila",
    src: costaVila,
    title: "Entre a terra e o mar, eu também",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Senti-me entre dois mundos, como quem aqui vivia antes das casas de férias: pescava-se a partir da praia e cultivava-se o vale, com o pinhal a segurar as areias. Eu também vivo entre a terra e o mar, mesmo sem barco nem campo." },
  },
  {
    id: "costa-floresta",
    src: costaFloresta,
    title: "Guardo água onde ninguém vê",
    category: "natureza",
    orientation: "landscape",
    meta: { description: "Saber que as dunas guardam água doce escondida, entre o mar e os campos, comoveu-me mais do que esperava. Nas depressões da areia nasceram lagoas e o pinhal fixou este chão instável; eu também guardo água onde ninguém vê." },
  },

  // Urbanas · costa
  {
    id: "fabrica-cabo",
    src: fabricaCabo,
    title: "Ouvir por dentro",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Agora ouve-se tudo, e foi esse silêncio cheio que me prendeu. Houve carvão debaixo desta terra e uma fábrica a aproveitar o que o cabo escondia; quando a indústria cala, o mar volta a ser o único ruído constante — e eu fico a ouvi-lo por dentro." },
  },
  {
    id: "farol-entrada",
    src: farolEntrada,
    title: "Guardar quem não conheço",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "Guardei quem não conheço só de olhar para esta casa, e senti-me menos sozinha. Construído já no século XX e automático há décadas, dispensou quem o guardava todas as noites; há casas cuja única companhia é a própria luz, e eu conheço esse sentimento." },
  },
  {
    id: "farol-frente",
    src: farolFrente,
    title: "Ternura pela solidão alheia",
    category: "urbanas",
    orientation: "landscape",
    meta: { description: "De dia, esta casa descansa; é à noite que a sua solidão trabalha para os outros, e isso apertou-me o coração de ternura. Substituiu um farol mais antigo e assumiu sozinha o aviso a quem navegava junto à costa." },
  },

  // Iguarias
  {
    id: "hamburguer-tabua",
    src: hamburquerTabua,
    title: "Exagero feliz",
    category: "iguarias",
    orientation: "landscape",
    meta: { description: "Certas fomes não querem delicadeza, querem presença, e a minha queria exatamente isto. Ficou-me o exagero feliz de quem sabe que, às vezes, o prazer também se mede em altura — e em vontade de ficar à mesa." },
  },
  {
    id: "cocktail-frasco",
    src: cocktailFrasco,
    title: "A luz a baixar, eu a ficar",
    category: "iguarias",
    orientation: "portrait",
    meta: { description: "O frio nas mãos e a luz a baixar fizeram-me querer ficar mais um pouco, sem olhar para o relógio. O fim do dia pede bebidas lentas e conversas que não têm pressa de acabar, e eu também não tinha." },
  },
];

export function photosByCategory(slug: CategorySlug) {
  return photos.filter((p) => p.category === slug);
}

/** Capa definida da série — a mesma em todo o lado (inicial, Fragmentos, Continuar a ver). */
export function coverPhoto(slug: CategorySlug) {
  const cat = getCategory(slug);
  const list = photosByCategory(slug);
  return list.find((p) => p.id === cat?.cover) ?? list[0];
}

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
