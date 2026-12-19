// Arte em pixel art do Brocolator.
// Cada sprite é uma grade de letras; cada letra é uma cor da paleta e '.' é transparente.
// Os sprites são convertidos uma vez em canvas (normal, espelhado e o "piscar branco" de quando leva dano).
'use strict';

const Arte = (() => {
  // paleta base: Sweetie 16, com alguns tons a mais
  const PAL = {
    k: '#1a1c2c', // contorno
    g: '#257179', G: '#38b764', l: '#a7f070', L: '#e4ffb0',
    w: '#f4f4f4', s: '#94b0c2', S: '#566c86', e: '#000000',
    y: '#ffcd75', Y: '#ef7d57', r: '#e43b44', o: '#b13e53', n: '#ff9fb0',
    p: '#5d275d', P: '#9a6ad6', q: '#c9b0ff',
    b: '#3b5dc9', B: '#29366f', c: '#73eff7', C: '#41a6f6',
    t: '#7a4b2a', T: '#c28d5a',
  };

  const SPR = {
    // Melhorias de nível
    vida: ['.kkk.kkk.', 'knrrkrrrk', 'kwrrrrrok', 'knrrrrrok', '.krrrrok.', '..krrok..', '...kok...', '....k....'],
    gota: ['....k....', '...kck...', '..kccCk..', '.kwccCCk.', 'kwcccCCbk', 'kcccCCCbk', '.kCCCbbk.', '..kkkkk..'],
    forca: ['..kkkk...', '.kyyyYk..', '.kYkkk...', '.kyk.kkk.', 'kyykkYYyk', 'kyyyyyYYk', 'kYYYYYYtk', '.kkkkkkk.'],
    raio: ['....kkkk.', '...kyyYk.', '..kyyYk..', '.kyyyykk.', 'kkkkyYk..', '...kYk...', '..kYk....', '..kk.....'],
    tenis: ['.kkk.....', '.kCk.....', '.kCbkk...', 'kCCwCCk..', 'kbCCwCkk.', 'kbbCCCCbk', 'kwwwwwwwk', '.kkkkkkk.'],
    alvo: ['...kkk...', '.kkrrrkk.', '.krwwwrk.', 'krwrrrwrk', 'krwrwrwrk', 'krwrrrwrk', '.krwwwrk.', '.kkrrrkk.', '...kkk...'],
    escudo: ['....k....', '..kkwkk..', 'kwwwssssk', 'kwCCbbBsk', 'kwCCbbBsk', '.kwCbbsk.', '..kwbsk..', '...ksk...', '....k....'],
    impacto: ['....y..r.', '.r..y.Y..', '..YYyYY.r', 'r.YywyY..', '.YYwwwYYr', '..YywyY..', '.rYYyYY..', '..Y.y..r.', '.r..y....'],
    sangue: ['....k....', '...krk...', '..knrrk..', '.kwnrrok.', 'knrrrrook', 'krrrroook', '.krooook.', '..kkkkk..'],

    // ---------- herói ----------
    brocolis_0: [
      '.....kkkkkk.....',
      '...kkGllGGGkk...',
      '..kGllLGGGlGGk..',
      '.kGlLGGGGGlLGGk.',
      '.klGGGlGGGGGGGk.',
      'kGGlGGGGGlLGGGgk',
      'kGGGGkkGGGGkkGgk',
      '.kGGkwekGGkwekGk',
      '.kkGGkkGggGkkgk.',
      '...kkllllllkk...',
      '....kllkklllk...',
      '....kLllllGk....',
      '....kLllllGk....',
      '....kLllllGk....',
      '...kkllk.kllk...',
      '...kkkk...kkk...',
    ],
    brocolis_1: [
      '................',
      '.....kkkkkk.....',
      '...kkGllGGGkk...',
      '..kGllLGGGlGGk..',
      '.kGlLGGGGGlLGGk.',
      '.klGGGlGGGGGGGk.',
      'kGGlGGGGGlLGGGgk',
      'kGGGGkkGGGGkkGgk',
      '.kGGkwekGGkwekGk',
      '.kkGGkkGggGkkgk.',
      '...kkllllllkk...',
      '....kllkklllk...',
      '....kLllllGk....',
      '....kLllllGk....',
      '....kLlkklGk....',
      '....kkk..kkk....',
    ],
    // ---------- pragas (2 quadros cada) ----------
    pulgao_0: [
      '....k.....',
      '.....k....',
      '...kkkkk..',
      '..kLLlllk.',
      '.kwekllllk',
      '.kkkllllGk',
      '.kllGGGGk.',
      '..kkkkkk..',
      '..k.k.k...',
    ],
    pulgao_1: [
      '...k......',
      '....k.....',
      '...kkkkk..',
      '..kLLlllk.',
      '.kwekllllk',
      '.kkkllllGk',
      '.kllGGGGk.',
      '..kkkkkk..',
      '.k.k.k....',
    ],
    lagarta_0: [
      '..k.k...............',
      '...kk..kkk..kkk.....',
      '.kkLykkLyykkLyykkk..',
      'kweyyykyYykyyYykyyk.',
      'kkkyyykyyykyyykyyyk.',
      '.kyYYkkkYYkkYYkkYYk.',
      '..kkk...kk..kk..kk..',
    ],
    lagarta_1: [
      '.k..k...............',
      '..kk...kkk.....kkk..',
      '.kkLykkLyyk..kkLyyk.',
      'kweyyykyYyykkyyYyyk.',
      'kkkyyykyyyyyyyyyyyk.',
      '.kyYYkkkYYkkkYYkkk..',
      '..kk...kk....kk.....',
    ],
    item_safra: [
      '..kTkTk..', '...kyk...', '..kTTTk..', '.kTGlGTk.', 'kTTTgTTTk',
      'kTGlglGTk', 'kTTTgTTtk', '.ktttttk.', '..kkkkk..',
    ],
    joaninha_0: [
      '.kk...kk.', '..k...k..', '.kkkkkkk.', 'kwwwwwwsk', 'kwkkwkkwk', '.krrrrrk.',
      'krroworrk', 'krowwwork', 'krroworrk', '.kkrrrkk.', '.k.kkk.k.',
    ],
    casulo_0: [
      '....kk...', '...kGlk..', '..kkGkk..', '.kyyyYYk.', 'kyYkkYYok', 'kykwwkYok',
      'kYkkkkYok', '.kYyyYok.', '.koYYook.', '..kkkkk..',
    ],
    mariposa_0: [
      'k...k.k...k', 'kqk..k..kqk', 'kPqkkkkkqPk', 'kPPkwkwkPPk', '.kqkkykkqk.',
      '..kPkykPk..', '.kqPkykPqk.', '.kPkkYkkPk.', '..k..k..k..',
    ],
    grilo_0: [
      'k...........k', '.k.........k.', '..k..kkk..k..', '...kklylkk...', '..kgwwGwwgk..',
      '..klkwGwklk..', 'kkkGGyyyGGkkk', 'klgkkGGGkkglk', 'kGkklyyylkkGk', 'kg.kGGGGGk.gk',
      'kg..kyyyk..gk', 'kkk..kkk..kkk',
    ],
    lesma_0: [
      '..........kkkk....',
      '........kkqqPPkk..',
      'k......kPqqqPPPPk.',
      '.k....kPqPPPkqPpk.',
      '.kk..kPPqPkPqPPpk.',
      'kwek.kPPPqqqPPpk..',
      'kkkk.kPPppppppk...',
      '.kqqqkkkkkkkkqqk..',
      '..kqqqPPPPPPPPqqk.',
      '...kkkkkkkkkkkkk..',
    ],
    lesma_1: [
      '..........kkkk....',
      '........kkqqPPkk..',
      '.k.....kPqqqPPPPk.',
      '..k...kPqPPPkqPpk.',
      '.kk..kPPqPkPqPPpk.',
      'kwek.kPPPqqqPPpk..',
      'kkkk.kPPppppppk...',
      '.kqqqkkkkkkkkqqqk.',
      '..kqqqPPPPPPPPqqqk',
      '...kkkkkkkkkkkkkk.',
    ],
    besouro_0: [
      '...kkkkkkk..',
      'kkkCCbkCbbk.',
      'kweCbbbkbbBk',
      'kkkbbCbkbCBk',
      '.kkbbbBkbbBk',
      '..kkBBBkBBk.',
      '..k.kkkkkk..',
      '.k..k..k..k.',
    ],
    besouro_1: [
      '...kkkkkkk..',
      'kkkCCbkCbbk.',
      'kweCbbbkbbBk',
      'kkkbbCbkbCBk',
      '.kkbbbBkbbBk',
      '..kkBBBkBBk.',
      '..kkkkkkk.k.',
      '..k..k..k...',
    ],
    vespa_0: [
      '....kkk.....',
      '...kwwsk....',
      '....kkk.....',
      '..kkkkkkk...',
      '.kLykykLykk.',
      'kweykykyyykk',
      'kkkYkYkYYkk.',
      '..kkkkkkk...',
    ],
    vespa_1: [
      '............',
      '............',
      '..kkwwsk....',
      '..kkkkkkk...',
      '.kLykykLykk.',
      'kweykykyyykk',
      'kkkYkYkYYkk.',
      '..kkkkkkk...',
    ],
    coroa: [
      'y..y..y',
      'yy.y.yy',
      'yyyyyyy',
      'yYyYyYy',
      'kkkkkkk',
    ],
    // ---------- coisas no chão ----------
    semente: ['..kk', '.klk', 'kyyk', 'kyTk', '.kk.'],
    tomate: ['..G..', '.kGk.', 'krwrk', 'krrrk', 'korok', '.kkk.'],
    aviso: ['r.....r', '.r...r.', '..r.r..', '...r...', '..r.r..', '.r...r.', 'r.....r'],
    // ---------- armas (ícones que orbitam o brócolis e aparecem na loja) ----------
    arma_machado: ['...kkkkk', '.kkkTwwk', '.kTTTssk', '.kkTkssk', 'kkTkkksk', 'kTkk.kkk', 'kkk.....'],
    arma_garfo: ['kkkkkkk', 'ksksksk', 'ksksksk', 'ksssssk', 'kkkTkkk', '..kTk..', '..ktk..', '..ktk..', '..kkk..'],
    arma_cipo: ['.kkkkkk.', 'kkGGGGkk', 'kGkkklGk', 'kGkGGkGk', 'kGkkGGkk', 'kkGkkkk.', 'kkTk....', 'kTkk....', 'kkk.....'],
    arma_tesoura: ['kkk..kkk.', 'kwkkkkwk.', 'kkskkskk.', '.kksskk..', '.kkTykk..', 'kkrkkrkkk', 'krkrkrkrk', 'kkrkkkrkk', '.kkk.kkk.'],
    arma_coco: ['..kkkkkk.', '.kkTTTTkk', '.kTtTttTk', '.kTttettk', '.kttttekk', '.kkTkkkk.', 'kkTkk....', 'kTkk.....', 'kkk......'],
    arma_luvas: ['.kkkkkkkk.', 'kkllkkllkk', 'klGGllGGlk', 'kGGGlGGGlk', 'kkGGkkGGkk', '.kYYkkYYk.', '.kkkkkkkk.'],
    arma_azeitona: ['kkk..kkk', 'kTkkkkTk', 'kTyyyyTk', 'kkTkkTkk', '.kkTtkk.', '..kTkk..', '..ktk...', '..kkk...'],
    arma_banana: ['.....kkk', '....kktk', '...kkyyk', '..kkyyYk', 'kkkyyYkk', 'kyyyyYk.', 'ktYYYkk.', 'kkkkkk..'],
    arma_lentilha: ['.kkkkkkk.', 'kkGGGGGkk', 'kGylylyGk', 'kkGGGGGkk', '.kktktkk.', '.ktkkktk.', '.kkk.kkk.'],
    arma_melancia: ['..kkkkkk.', '.kkGGGGkk', 'kkGlGlGrk', 'kGlGlGrrk', 'kGlGlGerk', 'kkGGGGrkk', '.kTkkTkk.', '.kkkkkk..'],
    arma_aspargo: ['...kkk...', '...kGkk..', '..kklGkk.', 'kkksklGkk', 'kyyTTTTyk', 'kkksklGkk', '..kklGkk.', '...kGkk..', '...kkk...'],
    arma_tomate: ['..kkkkk..', '.kkGkGkk.', 'kkrrGrrkk', 'krwnrrrok', 'krrrrrrok', 'korrrookk', 'kkooookk.', '.kkkkkk..'],
    arma_cogumelo: ['..kkkkk..', '.kkPPPkk.', 'kkPwwPPkk', 'kPqPPPwPk', 'kPPwPPPPk', 'kkkwskkkk', '..kwwk...', '..kkkk...'],
    arma_hortela: ['....kkkk', '...kkcck', 'kkkkclck', 'kGGclGck', 'kGlGGckk', 'kkGGckk.', '.kkGkk..', '..kkk...'],
    arma_fantasma: ['...kkk...', '.kkkYkkkk', '.kYkYYkYk', '.kYyyYYkk', '.kkrrrkk.', 'kkrnrkk..', 'krrokk...', 'kokkk....', 'kkk......'],
    arma_limao: ['....kkkk', '..kkkGlk', '.kkyyGkk', 'kkywyYyk', 'kyywyyyk', 'kyYyyYkk', 'kkYYYkk.', '.kkkkk..'],
    arma_cebola: ['..kkkkk.', '..kGkGk.', '..kkGkk.', '.kkqPqkk', 'kkqPqPPk', 'kqPqPPpk', 'kPqPPppk', 'kkppppkk', '.kkkkkk.'],
    arma_solar: ['..kkkkk..', '.kkykykk.', 'kkyyyyykk', 'kyyTttyyk', 'kkyttyykk', 'kkkyyykk.', 'kGkkGkGk.', 'kkGGGkkk.', '.kkkkk...'],
    arma_colmeia: ['..kkkk..', '.kkTTkk.', '.kyyyyk.', '.kkYYYkk', 'kkyyyyyk', 'kyyeeyYk', 'kkYYYYkk', '.kkyykk.', '..kkkk..'],
    arma_bobina: ['..kkkk..', '.kkcckk.', '.kcCcck.', '.kksskk.', '.kYYYYk.', '.kkTTkk.', 'kkYYYYkk', 'kssSSSSk', 'kkkkkkkk'],
    arma_minhoca: ['.....kkk.', '....kkskk', '.kkkkPrCk', 'kksskPrPk', 'kPnPPsskk', 'kkPPpkkk.', '.kkkkk...'],
    arma_carnivora: ['..kkkkk.', '.kkrrrkk', 'kkrrwwwk', 'krrokkkk', 'krrowkwk', 'kkrrrrrk', '.kkGklGk', '.kGGGkkk', '.kkkkk..'],
    arma_batata: ['.....kkk', '....kkYk', '..kkktkk', '.kkTTtkk', 'kkTyTTTk', 'kTTtTTtk', 'kTTTTttk', 'kkttttkk', '.kkkkkk.'],
    arma_vampiro: ['...kkk...', '..kkskk..', '.kkwwwkk.', 'kkwwswwkk', 'kpwrwrrpk', 'kppwwwppk', 'kkpwkwpkk', '.kkkkkkk.'],
    arma_trevo: ['.kkkkkkkk.', 'kkllkkllkk', 'klGGllGGlk', 'kkGGGGGkkk', 'kkllGGllkk', 'klGGGlGGlk', 'kkGGkGGkkk', '.kkkGkkk..', '...kkk....'],
    arma_espinhos: ['..kkkkk..', '..kwklk..', 'kkklGGkkk', 'kwkGlGkwk', 'klGGlGGGk', 'kkkGlGkkk', '..kGGGk..', '..kkkkk..'],
    arma_orbital: ['..kkkk..', '.kknnkk.', 'kknPPnkk', 'knPyyPnk', 'knPyyPnk', 'kknPPnkk', '.kknnkk.', '..kkkk..'],
    arma_ervilha: ['.kkkkkk.', 'kGlGlGlk', 'kGGGGGGk', '.kkkkkk.'],
    arma_cenoura: [
      '.....GkG',
      '.....kGk',
      '....kYYk',
      '...kYYk.',
      '..kYyk..',
      '.kYYk...',
      'kYk.....',
      'kk......',
    ],
    arma_pimenta: [
      '.....kG.',
      '....kGk.',
      '..kkrrk.',
      '.krrwrk.',
      'krrrrk..',
      'krrrk...',
      'krok....',
      '.kk.....',
    ],
    arma_milho: [
      '.G..G.',
      '.GkkG.',
      'kyyYyk',
      'kyYyyk',
      'kYyyYk',
      'kyyYyk',
      'GkyykG',
      '.GkkG.',
    ],
    arma_alho: [
      '...k...',
      '..kwk..',
      '.kwwsk.',
      'kwswwsk',
      'kwwswwk',
      'kswwwsk',
      '.kkkkk.',
    ],
    arma_abobora: [
      '...Gk...',
      '.kkGkkk.',
      'kYYkYYYk',
      'kYkYYkYk',
      'kYYYYYYk',
      'kYkkkkYk',
      '.kkkkkk.',
    ],
    arma_enxada: [
      '....kk...',
      '...kTskk.',
      '...kTkswk',
      '..kTtkswk',
      '..kTk.kk.',
      '.kTtk....',
      'kTtk.....',
      'kkk......',
    ],
    arma_foice: [
      '..kkkk..',
      '.kwwwsk.',
      'kwskkssk',
      'kssk.ksk',
      '.ksk..kk',
      '.kTk....',
      'kTtk....',
      'kttk....',
      '.kk.....',
    ],
    arma_nabo: [
      '....kkk.k',
      '...kwwwkk',
      '..kqwwwsk',
      '..kPqwwsk',
      '..kPPqssk',
      '.kGkPPPk.',
      'kGlGkkk..',
      'kGkGk....',
      '.k.k.....',
    ],
    // ---------- projéteis ----------
    tiro_ervilha: ['.kk.', 'klLk', 'kllk', '.kk.'],
    tiro_cenoura: ['.kk.', 'kYyk', 'kYYk', '.kk.'],
    tiro_pimenta: ['.y..', 'yYy.', 'YrYy', '.rY.'],
    tiro_milho: ['.ww.', 'wwsw', 'wwww', '.ww.'],
    tiro_abobora: ['.kGk.', 'kYkYk', 'kYYYk', '.kkk.'],
    tiro_inimigo: ['.kk.', 'kPqk', 'kPPk', '.kk.'],
    // ---------- itens da loja ----------
    item_adubo: ['..kkkk..', '.kTTTTk.', 'kTTtTTTk', 'kTtttTTk', 'kTTtTTTk', 'kTTTTTTk', '.kkkkkk.'],
    item_regador: ['.kkk..kk', 'kssskks.', 'ksSssskk', 'kssssk..', 'kSsssk..', '.kkkk...'],
    item_sol: ['...y....', '.y.y.y..', '..kkk...', 'yykyykyy', '..kkk...', '.y.y.y..', '...y....'],
    item_chuva: ['..kkk...', '.kwwwkk.', 'kwwwwwwk', '.kkkkkk.', '.c..c..c', 'c..c..c.'],
    item_botas: ['.kkk....', '.ktk....', '.ktk....', '.kttkkk.', '.ktttttk', '.kkkkkkk'],
    item_luneta: ['......kk', '....kksk', '..kkssk.', 'kkssk...', 'kssk....', '.kk.....'],
    item_espantalho: ['..kyyk..', '.kyyyyk.', '..kTTk..', 'TTkttkTT', '..ktTk..', '..ktk...', '..ktk...'],
    item_joaninha: ['...kk...', '.krkkrk.', 'krrkrrrk', 'krkkrkrk', 'krrkrrrk', '.krkkrk.', '..k..k..'],
    item_ima: ['.kkkkk.', 'krrrrrk', 'krkkkrk', 'krk.krk', 'kwk.kwk', 'kkk.kkk'],
    item_faca: ['......kk', '.....ksk', '....kssk', '...kssk.', '..kssk..', '.ktkk...', 'kttk....', 'kkk.....'],
    item_cogumelo: ['..kkkk..', '.krwrrk.', 'krrrrwrk', 'kkkkkkkk', '..kwwk..', '..kwwk..', '..kkkk..'],
    item_minhoca: ['........', '.kkk....', 'knnnk.kk', 'kn.knknk', 'kn..knnk', '.k...kk.'],
    item_coroa: [
      'k..kk..k',
      '.kkTTkk.',
      'kTTkktTk',
      'kTk..kTk',
      'kTtkktTk',
      '.kTTTTk.',
      'k.kkkk.k',
    ],
    item_composteira: [
      '.kk..kk.',
      'kGlkkGlk',
      '.kGGGGk.',
      'kkkkkkkk',
      'kTTTTTTk',
      'kttttttk',
      'kTTTTTTk',
      'kkkkkkkk',
    ],
    item_trevo: [
      '.kk.kk.',
      'kGlkGlk',
      'kGGkGGk',
      '.kkgkk.',
      'kGlkGlk',
      'kGGkGGk',
      '.kkgkk.',
      '...kgk.',
    ],
    item_casca: [
      '.kkkkkk.',
      'kyTtTTTk',
      'kTtTtTtk',
      'kTTtTtTk',
      'ktTtTTtk',
      '.kTtTtk.',
      '..kttk..',
      '...kk...',
    ],
    item_fermento: [
      '.kkkkk.',
      'krwrrrk',
      'kkkkkkk',
      'kwyyyTk',
      'kyTtTyk',
      'kyyyyTk',
      '.kkkkk.',
    ],
    item_agulha: [
      '......kk',
      '.....kLk',
      '....klk.',
      '...kGk..',
      '..kGk...',
      '.kGgk...',
      'kgGk....',
      'kkk.....',
    ],
    item_tomateiro: [
      '..kkkk..',
      '.kGlGGk.',
      '..kkgk..',
      '.kk.gkk.',
      'krwkgrwk',
      'krrkgrrk',
      '.kk.gkk.',
      '...kgk..',
    ],
    item_cupom: [
      '..kkkkkk',
      '.kyyyyyk',
      'kyykyyYk',
      'kyk.kYyk',
      'kyykyyYk',
      '.kyyyyyk',
      '..kkkkkk',
    ],
    item_molho: [
      '..kkk..',
      '..kGk..',
      '..krk..',
      '.krwrk.',
      'krwrrok',
      'kyyyyyk',
      'krrrrok',
      '.kkkkk.',
    ],
    item_minhocario: [
      '...kkk..',
      '..knnek.',
      '..knkkk.',
      'kkknnkkk',
      'kTTTTTTk',
      '.kTttTk.',
      '.kTTTtk.',
      '..kkkk..',
    ],
    // ---------- estruturas (na arena e, as mesmas, como ícone na loja) ----------
    est_girassol: [
      '..kkkkk..',
      '.kyyyyyk.',
      'kyyTTTyyk',
      'kyTeTeTyk',
      'kyTTTTTyk',
      'kyyTTTyyk',
      '.kyyyyyk.',
      '..kkGkk..',
      '.kGkGk...',
      '..kkGkGk.',
      '.kkkGkkk.',
      '.koooook.',
      '..kkkkk..',
    ],
    est_ardida: [
      '....kGk..',
      '...kGk...',
      '..kkrkk..',
      '.krrwrrk.',
      'krrrrrrrk',
      'krrkkkrrk',
      'krrkekrrk',
      '.krrrrrk.',
      '..kkrkk..',
      '.kTTTTTk.',
      '..kkkkk..',
    ],
    est_morteiro: [
      '...kGk...',
      '.kkkGkkk.',
      'kYYkkkYYk',
      'kYkeeekYk',
      'kYkeeekYk',
      'kYYkkkYYk',
      'kYYYYYYYk',
      '.kkkkkkk.',
      '.kSsssSk.',
      '..kkkkk..',
    ],
    est_hortela: [
      '...kkk...',
      '..klLlk..',
      '.kkGlGkk.',
      'klGkGkGlk',
      'kGlGGGlGk',
      '.kkGGGkk.',
      '...kGk...',
      '.kkkkkkk.',
      '.kwwrwwk.',
      '..kkkkk..',
    ],
    est_canteiro: [
      '..G.....G..',
      '.kGk.r.kGk.',
      '..G.kGk.G..',
      'kkkkkkkkkkk',
      'kTtTTtTTtTk',
      'kTTTTTTTTTk',
      'kkkkkkkkkkk',
    ],
    est_abelha_0: ['kwk.kwk.', 'kwwkwwk.', '.kkkkkk.', 'kyykykyk', 'keykykyk', '.kkkkkk.'],
    est_abelha_1: ['........', 'kwwkkwwk', '.kkkkkk.', 'kyykykyk', 'keykykyk', '.kkkkkk.'],
    mina_0: ['.kkkk.', 'kTTtTk', 'kTrTTk', '.kkkk.'],
    mina_1: ['.kkkk.', 'kTTtTk', 'kToTTk', '.kkkk.'],
    tiro_girassol: ['.kk.', 'kTyk', 'kTTk', '.kk.'],
    item_batata: [
      '...kk...',
      '..kGlk..',
      '.kkkkkk.',
      'kTTtTTTk',
      'kTrTTtTk',
      'kTTTTTTk',
      '.kkkkkk.',
    ],
    item_ferramentas: [
      '..kkkk..',
      '.kk..kk.',
      'kkkkkkkk',
      'krrrrrrk',
      'krrykrrk',
      'kooooook',
      'kkkkkkkk',
    ],
    item_almanaque: [
      'kkkkkkk',
      'kbCCCCk',
      'kbCllCk',
      'kbCGGCk',
      'kbCCCCk',
      'kbCCCCk',
      'kbwwwwk',
      'kkkkkkk',
    ],
    // ---------- interface ----------
    cadeado: [
      '.kssk.',
      'ks..sk',
      'kkkkkk',
      'kyyyyk',
      'kykkYk',
      'kykkYk',
      'kkkkkk',
    ],
    trofeu: [
      '.kkkkkk.',
      'ykwyyYky',
      'ykwyyYky',
      '.kyyyYk.',
      '..kYYk..',
      '..kyYk..',
      '.kyyyYk.',
      '.kkkkkk.',
    ],
  };

  // ---------- acessórios das classes do Brocolator ----------
  // Coordenadas relativas ao brócolis. Pintamos roupas antes das marcas menores.
  const ACESSORIOS = {
    ceifador: { x: 0, y: 0, linhas: [ // capuz
      '...kkppppppkk...',
      '..kpPqqPPPPppk..',
      '.kpPqPPppPPPPpk.',
      'kpPPPpkGGkpPPPpk',
      'kPPpk......kpPpk',
      'kppk........kppk',
      'kpk...........pk',
      'kp.............k',
      '.kp..........pk.',
      '..kppPPPPPPppk..',
      '...kkppYYppkk...',
    ] },
    guardiao: { x: 2, y: 10, linhas: [ // peitoral
      'kkk......kkk',
      'kwskkkkkkswk',
      'kSswCCyyCssk',
      '.kkSbbCCbkk.',
      '...kSSSSk...',
    ] },
    feirante: { x: 4, y: 10, linhas: [ // avental com bolso
      '.b....b.',
      '.CbbbbC.',
      'kbCwwCbk',
      'kbbCCbbk',
      'kBBBBBBk',
    ] },
    apicultor: { x: 5, y: 11, linhas: ['yyyyyY', 'kkkkkk', 'yyyyyY'] },
    jardineiro: { x: -1, y: -3, linhas: [
      '......kkkkkk......',
      '.....kyyyyyyk.....',
      '.....krrrrrrk.....',
      '.kkkkyyyyyyyykkkk.',
      'kyyTyyyyTyyyyTyyyk',
      '.kkkkkkkkkkkkkkkk.',
    ] },
    corredor: { x: 1, y: 3, linhas: ['krrrrrrrrrrrrk', 'kYyyyyyyyyyyYk', 'koorrrrrrrrook'] },
    espantalho: { x: 1, y: 3, linhas: [ // remendo de juta e costura
      '..kTk.........',
      '.kTyTk........',
      '..kTk.........',
      '...k..........',
      '..............',
      '..............',
      '....t.t.t.t...',
      '....kkkkkkk...',
    ] },
    artilheiro: { x: 3, y: 5, linhas: [ // óculos
      '.kkkk..kkkk.',
      'kC..CkkC..Ck',
      'kc..bCCc..bk',
      'kC..bk.b..bk',
      '.kkkk..kkkk.',
    ] },
    estoqueiro: { x: 3, y: 10, linhas: [ // alças e cinto de bolsas
      '..T....T..',
      '..t....t..',
      'kkkkkkkkkk',
      'kTyTyytTTk',
      'kttkkkkttk',
    ] },
    catador: { x: 3, y: 9, linhas: [ // tiracolo
      '........T',
      '.......T.',
      '.....TT..',
      '.kkkk....',
      'kTyYTk...',
      'kttttk...',
    ] },
    pimenteiro: { x: 3, y: 10, linhas: ['krrrrrrrok', 'kYoorrrook', '.rrk......', '.ok.......'] },
    capinador: { x: 2, y: 13, linhas: ['..YYY..YYY..', '.kTyY..YyTk.', '.kttk..kttk.'] },
    noturno: { x: 1, y: 5, linhas: [ // têmporas e presas
      'pP...........Pp',
      'pPq..........qp',
      '.p...........p.',
      '..p.........p..',
      '...............',
      '.....w...w.....',
      '.....s...s.....',
    ] },
    ramalhudo: { x: 0, y: -2, linhas: [ // brotos laterais
      '.kk..........kk.',
      'klGk........kGlk',
      'kGlGk......kGlGk',
      '.kgGlk....klGgk.',
      '..kkgG....Ggkk..',
    ] },
    monocultor: { x: 6, y: -3, linhas: ['.kk.', 'klGk', 'kLGk', 'kGlk', '.gg.', '.lG.', '.lG.', '.lG.'] },
    composteiro: { x: 8, y: -1, linhas: ['..kkk..', '.knoork', 'krwwrrk', 'krrrrwk', '.koook.'] },
    enxertador: { x: 2, y: 1, linhas: ['..lgg.', '.glGGg', 'gGlgg.', '.gTt..', '..yT..', '...y..'] },
    mascate: { x: 1, y: 6, linhas: ['yk.', 'Yk.', 'kyk', 'kYk', '.k.'] },
    inventor: { x: 2, y: 1, linhas: ['.kkk..kkk.', 'kTcckkTcck', 'kTCbTTTCbk', '.kkk..kkk.'] },
    semeador: { x: 1, y: 0, linhas: ['..yy..', '.yYyy.', 'yYttYy', 'yyttYy', '.yYYy.', '..yy..'] },
    cacto: { x: 0, y: -1, linhas: ['....k......k....', '...kyk....kyk...', '.k..Y......Y..k.', '.ky..........yk.', '..Y....y.....Y..', 'k......Y.......k', 'ky............yk'] },
    pararaios: { x: 6, y: 0, linhas: ['...kyk', '..kyY.', '.kyY..', 'kyyyyY', '...yY.', '..yY..', '.yY...'] },
    orvalhista: { x: 2, y: 1, linhas: ['...c......c.', '..wcC....wcC', '...C......C.', '.c.....c....', 'wcC...wcC...', '.C.....C....'] },
    polinizador: { x: 2, y: 0, linhas: ['..n......w..', '.nyn....wyw.', '..n...n..w..', '.....nyn....', '......n.....'] },
  };
  // tela do herói: maior que o brócolis, com ele no centro, para caber o que passa da silhueta
  const HEROI = { w: 32, h: 28, ox: 8, oy: 6 };

  // o ícone de loja das estruturas é o próprio desenho delas
  for (const id of ['girassol', 'ardida', 'morteiro', 'hortela', 'canteiro']) SPR['item_' + id] = SPR['est_' + id];
  SPR.item_abelha = SPR.est_abelha_0;
  SPR.tiro_colmeia = SPR.est_abelha_0;
  SPR.tiro_lentilha = SPR.tiro_ervilha;
  SPR.tiro_aspargo = ["...l", "..G.", ".G..", "T..."];
  SPR.tiro_azeitona = [".kk.", "klGk", "kGgk", ".kk."];

  SPR.joaninha_1 = [...SPR.joaninha_0.slice(0, -1), 'k..kkk..k'];
  SPR.casulo_1 = ['...kk....', ...SPR.casulo_0.slice(1)];
  SPR.mariposa_1 = SPR.mariposa_0.map(l => '.' + l.slice(1, -1) + '.');
  SPR.grilo_1 = [...SPR.grilo_0.slice(0, -2), '.kg.kyyyk.gk.', '.kkk.kkk.kkk.'];

  // a rainha é a lagarta recolorida (laranja e vermelha)
  for (const q of [0, 1]) SPR['rainha_' + q] = SPR['lagarta_' + q].map((l) => l.replace(/Y/g, 'r').replace(/y/g, 'Y').replace(/L/g, 'y'));
  // elites: lesma vermelha e besouro blindado (carmim com brilho rosa)
  for (const q of [0, 1]) SPR['lesmona_' + q] = SPR['lesma_' + q].map((l) => l.replace(/P/g, 'o').replace(/q/g, 'n'));
  for (const q of [0, 1]) SPR['besourao_' + q] = SPR['besouro_' + q].map((l) => l.replace(/b/g, 'o').replace(/C/g, 'n').replace(/B/g, 'p'));

  // ---------- conversão em canvas (com cache) ----------
  const cache = new Map();
  function feito(nome, variante = 'normal') {
    const chave = nome + '|' + variante;
    if (cache.has(chave)) return cache.get(chave);
    const linhas = SPR[nome];
    const h = linhas.length, w = Math.max(...linhas.map((l) => l.length));
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d');
    for (let j = 0; j < h; j++) {
      for (let i = 0; i < w; i++) {
        const ch = linhas[j][variante === 'espelhado' || variante === 'brancoEsp' ? w - 1 - i : i];
        if (!ch || ch === '.' || ch === ' ') continue;
        x.fillStyle = variante.startsWith('branco') ? '#ffffff' : PAL[ch];
        x.fillRect(i, j, 1, 1);
      }
    }
    cache.set(chave, c);
    return c;
  }

  function pintar(x, linhas, ox, oy) {
    linhas.forEach((linha, j) => {
      for (let i = 0; i < linha.length; i++) {
        if (linha[i] === '.') continue;
        x.fillStyle = PAL[linha[i]];
        x.fillRect(ox + i, oy + j, 1, 1);
      }
    });
  }

  // o brócolis vestido com os acessórios das classes (canvas com cache; quadro 0 ou 1)
  const herois = new Map();
  function heroi(classes = [], quadro = 0) {
    const ids = Object.keys(ACESSORIOS).filter((id) => classes.includes(id));
    const chave = ids.join('+') + '|' + quadro;
    if (herois.has(chave)) return herois.get(chave);
    const c = document.createElement('canvas');
    c.width = HEROI.w; c.height = HEROI.h;
    const x = c.getContext('2d');
    // no quadro 1 o corpo desce 1 pixel, e os acessórios descem junto
    pintar(x, SPR['brocolis_' + quadro], HEROI.ox, HEROI.oy);
    for (const id of ids) {
      const a = ACESSORIOS[id];
      const deslocamento = id === 'capinador' ? 0 : quadro; // os pés continuam no chão
      pintar(x, a.linhas, HEROI.ox + a.x, HEROI.oy + a.y + deslocamento);
    }
    herois.set(chave, c);
    return c;
  }
  function desenharHeroi(ctx, classes, quadro, x, y, espelhar = false) {
    const img = heroi(classes, quadro);
    const px = Math.round(x - img.width / 2), py = Math.round(y - img.height / 2);
    if (!espelhar) return ctx.drawImage(img, px, py);
    ctx.save();
    ctx.translate(px + img.width, py);
    ctx.scale(-1, 1);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }
  const urlsHeroi = new Map();
  function urlHeroi(classes) {
    const chave = [...classes].sort().join('+');
    if (!urlsHeroi.has(chave)) urlsHeroi.set(chave, heroi(classes, 0).toDataURL());
    return urlsHeroi.get(chave);
  }

  // desenha um sprite centrado em (x, y), já em pixels da tela baixa
  function sprite(ctx, nome, x, y, { espelhar = false, branco = false, escala = 1 } = {}) {
    const v = branco ? (espelhar ? 'brancoEsp' : 'branco') : (espelhar ? 'espelhado' : 'normal');
    const img = feito(nome, v);
    const w = img.width * escala, h = img.height * escala;
    ctx.drawImage(img, Math.round(x - w / 2), Math.round(y - h / 2), w, h);
  }

  // ícone grande para HTML (loja)
  const urls = new Map();
  function url(nome) {
    if (!SPR[nome]) return null;
    if (!urls.has(nome)) urls.set(nome, feito(nome).toDataURL());
    return urls.get(nome);
  }

  // ---------- primitivas em pixel ----------
  function circuloCheio(ctx, cx, cy, r, cor) {
    ctx.fillStyle = cor;
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(r * r - dy * dy));
      ctx.fillRect(cx - dx, cy + dy, dx * 2 + 1, 1);
    }
  }
  function anel(ctx, cx, cy, r, cor) {
    ctx.fillStyle = cor;
    for (let dy = -r; dy <= r; dy++) {
      const dx = Math.floor(Math.sqrt(r * r - dy * dy));
      ctx.fillRect(cx - dx, cy + dy, 1, 1);
      ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
    for (let dx = -r; dx <= r; dx++) {
      const dy = Math.floor(Math.sqrt(r * r - dx * dx));
      ctx.fillRect(cx + dx, cy - dy, 1, 1);
      ctx.fillRect(cx + dx, cy + dy, 1, 1);
    }
  }
  function sombra(ctx, cx, cy, w) {
    ctx.fillStyle = 'rgba(20,10,5,.38)';
    w = Math.round(w);
    ctx.fillRect(Math.round(cx - w / 2), cy, w, 1);
    ctx.fillRect(Math.round(cx - w / 2 + 1), cy + 1, w - 2, 1);
    ctx.fillRect(Math.round(cx - w / 2 + 1), cy - 1, w - 2, 1);
  }

  // ---------- terreno da partida ----------
  const terrenos = {
    horta: ['#805137', '#78492e', '#965b39', '#693e29', '#c08a60', '#384e32', '#649d42', '#b2ce62', '#fda18a', '#ffd465'],
    clareira: ['#426143', '#39573f', '#527552', '#314e39', '#79935c', '#294a39', '#82ae51', '#c5da66', '#ffac57', '#ffda78'],
    geada: ['#536987', '#617c99', '#7794af', '#445c79', '#a1c5da', '#344f69', '#87bfd1', '#d6faff', '#b5eaff', '#87d5ff'],
    outono: ['#814333', '#904c32', '#ac6037', '#65322a', '#cd8350', '#68332c', '#d67c32', '#ffd060', '#ffbe42', '#ed712a'],
    bosqueLunar: ['#393459', '#443c68', '#51487a', '#30294c', '#76659a', '#342751', '#9179cf', '#72dfeb', '#d899ff', '#76efff'],
  };
  const cenarios = Object.keys(terrenos);
  function chao(w, h, cenario = 'horta', semente = 7) {
    const [base, mancha, claro, escuro, pedra, sombraGrama, grama, ponta, petala, miolo] = terrenos[cenario];
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    const x = c.getContext('2d');

    const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
    x.fillStyle = base;
    x.fillRect(0, 0, w, h);

    if (cenario === 'horta') {
      for (let j = 0; j < (w * h) / 950; j++) {
        let u = (rnd() * w) | 0,
          v = (rnd() * h) | 0;
        x.fillStyle = rnd() < 0.5 ? '#885535' : mancha;
        for (let k = 0; k < 5; k++)
          x.fillRect(u + ((rnd() * 13) | 0), v + ((rnd() * 6) | 0), 5 + ((rnd() * 10) | 0), 2);
      }
      for (let y = 16; y < h; y += 31) {
        for (let x0 = 10 + ((rnd() * 65) | 0); x0 < w; x0 += 65 + ((rnd() * 60) | 0)) {
          for (let k = 0; k < 3; k++) {
            let a = x0 + ((rnd() * 9) | 0),
              b = y + 5 * k,
              l = 14 + ((rnd() * 20) | 0);
            x.fillStyle = '#70442e';
            x.fillRect(a, b, l, 2);
            x.fillStyle = '#955f3c';
            x.fillRect(a + 2, b + 2, l - 4, 1);
          }
        }
      }
    } else {
      for (let j = 0; j < (w * h) / 550; j++) {
        let u = (rnd() * w) | 0,
          v = (rnd() * h) | 0;
        x.fillStyle = mancha;
        x.fillRect(u, v, 14, 4);
        x.fillRect(u + 3, v - 2, 8, 8);
      }
    }
    // torrões e pedrinhas
    for (let i = 0; i < (w * h) / 90; i++) {
      const px = Math.floor(rnd() * w),
        py = Math.floor(rnd() * h),
        r = rnd();
      x.fillStyle = r < 0.5 ? claro : r < 0.8 ? escuro : pedra;
      x.fillRect(px, py, r < 0.9 ? 1 : 2, 1);
    }
    // tufos de grama
    for (let i = 0; i < (w * h) / 1650; i++) {
      const px = Math.floor(rnd() * w),
        py = Math.floor(rnd() * h);
      x.fillStyle = sombraGrama;
      x.fillRect(px, py + 2, 5, 1);
      x.fillStyle = grama;
      x.fillRect(px + 1, py, 1, 2);
      x.fillRect(px + 3, py, 1, 2);
      x.fillRect(px + 2, py - 1, 1, 3);
      if (rnd() < 0.3) {
        x.fillStyle = ponta;
        x.fillRect(px + 2, py - 1, 1, 1);
      }
    }

    if (cenario === 'outono' || cenario === 'bosqueLunar') {
      for (let j = 0; j < (w * h) / 2300; j++) {
        let u = (rnd() * w) | 0,
          v = (rnd() * h) | 0;
        const p = (c, a, b, l, d) => {
          x.fillStyle = c;
          x.fillRect(u + a, v + b, l, d);
        };
        if (cenario === 'outono') {
          p('#c7602f', 0, 0, 5, 3);
          p('#ea9936', 1, -1, 3, 5);
          p('#ffbf59', 0, 2, 3, 1);
          p('#713524', -1, 3, 2, 1);
        } else {
          p('#bca7d5', 0, 0, 2, 4);
          p('#8e65c2', -2, -1, 6, 2);
          p('#c28fec', -1, -2, 4, 1);
          p('#f4d3ff', 0, -1, 1, 1);
        }
      }
    }
    // florzinhas
    for (let i = 0; i < (w * h) / 2800; i++) {
      const px = Math.floor(rnd() * w),
        py = Math.floor(rnd() * h);
      x.fillStyle = rnd() < 0.5 ? '#f4f4f4' : petala;
      x.fillRect(px - 1, py, 3, 1);
      x.fillRect(px, py - 1, 1, 3);
      x.fillStyle = miolo;
      x.fillRect(px, py, 1, 1);
    }

    if (cenario === 'horta') {
      for (let j = 0; j < (w * h) / 6500; j++) {
        let u = (rnd() * w) | 0,
          v = (rnd() * h) | 0;
        for (let k = 0; k < 2 + rnd() * 2; k++) {
          const p = (c, a, b, l, d) => {
            x.fillStyle = c;
            x.fillRect(u + a, v + b, l, d);
          };
          p('#633923', -3, 1, 8, 2);
          p('#a76940', -2, 3, 5, 1);
          p('#42592d', 0, -1, 1, 3);
          p('#528039', -3, -2, 3, 2);
          p('#89af48', -3, -2, 2, 1);
          p('#64963a', 1, -3, 3, 2);
          p('#a2bf59', 2, -3, 2, 1);
          p('#54792d', 1, -1, 2, 1);
          u += 7 + ((rnd() * 5) | 0);
          v += ((rnd() * 7) | 0) - 3;
        }
      }
      for (let i = 0; i < (w + h) / 3; i++) {
        let a = rnd() < 0.5,
          u = a ? rnd() * w : rnd() * 10,
          v = a ? rnd() * 10 : rnd() * h;
        if (rnd() < 0.5) {
          if (a) v = h - v;
          else u = w - u;
        }
        u |= 0;
        v |= 0;
        x.fillStyle = '#50582e';
        x.fillRect(u - 3, v, 8, 3);
        for (let n = 0; n < 4; n++) {
          x.fillStyle = ['#5c7636', '#78963e', '#456531'][n % 3];
          x.fillRect(u - 3 + n * 2, v - ((rnd() * 3) | 0), 2, 4);
        }
        if (rnd() < 0.17) {
          x.fillStyle = '#ffbe58';
          x.fillRect(u, v - 2, 3, 2);
          x.fillStyle = '#ffe7a0';
          x.fillRect(u + 1, v - 3, 1, 2);
        }
      }
    }
    // cerca de madeira em volta
    const cerca = (px, py, horizontal) => {
      x.fillStyle = '#1a1c2c'; x.fillRect(px - 1, py - 1, horizontal ? 8 : 5, horizontal ? 5 : 8);
      x.fillStyle = '#c28d5a'; x.fillRect(px, py, horizontal ? 6 : 3, horizontal ? 3 : 6);
      x.fillStyle = '#7a4b2a'; x.fillRect(px, py + (horizontal ? 2 : 5), horizontal ? 6 : 3, 1);
    };
    for (let px = 0; px < w; px += 8) { cerca(px, 1, true); cerca(px, h - 4, true); }
    for (let py = 0; py < h; py += 8) { cerca(1, py, false); cerca(w - 4, py, false); }
    return c;
  }

  return { PAL, SPR, ACESSORIOS, sprite, url, circuloCheio, anel, sombra, cenarios, chao, feito, heroi, desenharHeroi, urlHeroi };
})();
