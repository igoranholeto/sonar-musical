// Capas FULL-BLEED (foto real de fundo inteiro + scrim + só o título), estilo "warlock".
// Busca foto CC no Wikimedia Commons, filtra por licença livre, baixa e compõe.
// Uso: node scripts/gen-fullbleed-covers.mjs [--montage]
// Requisitos: sharp, Node 18+ (fetch nativo).
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { POSTS } from './gen-covers.mjs';

const OUT = 'public/images/blog';
const CACHE = 'covers-src/photos-fb';
fs.mkdirSync(CACHE, { recursive: true });

// slug -> { kicker, l1, l2, q: query no Commons, prefer: regex opcional p/ escolher arquivo }
const MAP = {
  'stratocaster-vs-telecaster':     { kicker: 'GUITARRAS · COMPARATIVO', l1: 'STRATO', l2: 'vs TELE', q: 'Fender Stratocaster guitar' },
  'les-paul-vs-stratocaster':       { kicker: 'GUITARRAS · COMPARATIVO', l1: 'LES PAUL', l2: 'vs STRATO', q: 'Gibson Les Paul guitar' },
  'melhor-guitarra-para-rock':      { kicker: 'GUIAS DE COMPRA · 2027', l1: 'GUITARRA', l2: 'PARA ROCK', q: 'guitarist playing electric guitar concert', prefer: /guitar/i },
  'melhor-guitarra-para-gospel':    { kicker: 'GUIAS DE COMPRA · 2027', l1: 'GUITARRA', l2: 'PARA GOSPEL', q: 'Fender Telecaster guitar' },
  'guitarra-prs-guia-completo':     { kicker: 'GUITARRAS · GUIA', l1: 'GUITARRA', l2: 'PRS', q: 'PRS Paul Reed Smith guitar' },
  'guitarra-schecter-guia-completo':{ kicker: 'GUITARRAS · GUIA', l1: 'GUITARRA', l2: 'SCHECTER', q: 'Schecter electric guitar', prefer: /schecter/i },
  'melhor-guitarra-para-jazz':      { kicker: 'GUIAS DE COMPRA · 2027', l1: 'GUITARRA', l2: 'PARA JAZZ', q: 'archtop jazz guitar' },
  'como-tocar-smoke-on-the-water':  { kicker: 'TUTORIAL · RIFF', l1: 'SMOKE ON', l2: 'THE WATER', q: 'electric guitar closeup' },
  'como-tocar-seven-nation-army':   { kicker: 'TUTORIAL · RIFF', l1: 'SEVEN', l2: 'NATION ARMY', q: 'red electric guitar' },
  'como-tocar-power-chord':         { kicker: 'TUTORIAL · TÉCNICA', l1: 'POWER', l2: 'CHORD', q: 'Gibson SG electric guitar', prefer: /SG|Gibson/i },
  // Lote 2026-10-05
  'como-fazer-setup-na-guitarra':   { kicker: 'TUTORIAL · MANUTENÇÃO', l1: 'SETUP DE', l2: 'GUITARRA', q: 'luthier guitar repair workbench', prefer: /guitar|luthier/i, avoid: /violin|cello|bass|logo/i },
  'guitarra-para-montar':           { kicker: 'GUITARRAS · DIY', l1: 'GUITARRA', l2: 'PARA MONTAR', q: 'guitar luthier workshop', prefer: /guitar|body/i, avoid: /bass|logo|violin|speed|artwork/i },
  'notas-no-braco-da-guitarra':     { kicker: 'TÉCNICA E TEORIA', l1: 'NOTAS NO', l2: 'BRAÇO', q: 'guitar fingerboard', prefer: /fret|fingerboard|neck|griffbrett/i, avoid: /bass|logo|violin/i },
  'melhor-pedal-de-overdrive':      { kicker: 'PEDAIS · 2026', l1: 'PEDAL DE', l2: 'OVERDRIVE', q: 'Ibanez Tube Screamer overdrive pedal', prefer: /tube screamer|overdrive|ts.?9|ts.?808|blues driver/i, avoid: /logo/i },
  'pedal-wah-wah':                  { kicker: 'PEDAIS · GUIA', l1: 'PEDAL', l2: 'WAH-WAH', q: 'Dunlop Cry Baby wah pedal', prefer: /wah|cry ?baby/i, avoid: /logo/i },
  'capotraste':                     { kicker: 'ACESSÓRIOS · GUIA', l1: 'CAPO', l2: 'TRASTE', q: 'guitar capo', prefer: /capo/i, avoid: /logo|cape|capo di|town|island/i },
  'amplificador-para-violao':       { kicker: 'AMPLIFICADORES · 2026', l1: 'AMP PARA', l2: 'VIOLÃO', q: 'acoustic guitar on stage microphone', prefer: /acoustic/i, avoid: /bass|logo|violin/i },
  'guitarra-canhota':               { kicker: 'GUITARRAS · GUIA', l1: 'GUITARRA', l2: 'CANHOTA', q: 'left-handed electric guitar', prefer: /left/i, avoid: /bass|logo/i },
  'como-tocar-come-as-you-are-nirvana': { kicker: 'TUTORIAL · RIFF', l1: 'COME AS', l2: 'YOU ARE', q: 'Fender Jaguar guitar', prefer: /jaguar|mustang|jag-stang/i, avoid: /car|automobile|bass|logo/i },
  // Lote 2026-10-16
  'melhor-guitarra-ate-1000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: 'GUITARRA', l2: 'ATÉ R$ 1.000', q: 'stratocaster style electric guitar', prefer: /guitar|strat/i, avoid: /bass|logo|amp/i },
  'melhor-guitarra-ate-2000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: 'GUITARRA', l2: 'ATÉ R$ 2.000', q: 'electric guitar on stage sunburst', prefer: /guitar/i, avoid: /bass|logo|amp/i },
  'melhor-pedaleira-custo-beneficio': { kicker: 'PEDAIS · 2027', l1: 'PEDALEIRA', l2: 'CUSTO-BENEFÍCIO', q: 'guitar multi-effects processor', prefer: /multi|effect|processor|pedal/i, avoid: /logo/i },
  'pedais-de-guitarra-baratos':     { kicker: 'PEDAIS · GUIA', l1: 'PEDAIS', l2: 'BARATOS', q: 'effects pedals guitar floor', prefer: /pedal|stomp/i, avoid: /logo|car|bicycle|piano|organ/i },
  'melhor-violao-para-iniciante':   { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO PARA', l2: 'INICIANTE', q: 'acoustic guitar steel string', prefer: /acoustic/i, avoid: /bass|logo|electric/i },
  'violao-nylon-ou-aco':            { kicker: 'VIOLÕES · GUIA', l1: 'NYLON', l2: 'OU AÇO?', q: 'classical guitar nylon strings', prefer: /classical|nylon|spanish/i, avoid: /bass|logo|electric/i },
  'guitarra-condor-e-boa':          { kicker: 'GUITARRAS · MARCAS', l1: 'CONDOR', l2: 'É BOA?', q: 'red stratocaster electric guitar', prefer: /guitar|strat/i, avoid: /bass|logo|amp/i },
  'guitarra-waldman-e-boa':         { kicker: 'GUITARRAS · MARCAS', l1: 'WALDMAN', l2: 'É BOA?', q: 'electric guitar locking tremolo black', prefer: /guitar/i, avoid: /bass|logo|amp|diagram|hint|svg|png|farsi|persian/i },
  'melhor-baixo-para-iniciante':    { kicker: 'BAIXO · 2027', l1: 'BAIXO PARA', l2: 'INICIANTE', q: 'Fender Precision Bass guitar', prefer: /precision|bass/i, avoid: /logo|fish|amp|player|concert|stage/i },
  'melhor-pedal-de-delay':          { kicker: 'PEDAIS · 2027', l1: 'PEDAL DE', l2: 'DELAY', q: 'delay pedal guitar effect', prefer: /delay|echo/i, avoid: /logo/i },
  'como-tocar-guitarra-com-fone':   { kicker: 'TUTORIAL · EM CASA', l1: 'GUITARRA', l2: 'COM FONE', q: 'headphones electric guitar', prefer: /headphone/i, avoid: /bass|logo|dj/i },
  // Lote 2026-10-17
  'jazz-bass-vs-precision-bass':    { kicker: 'BAIXO · COMPARATIVO', l1: 'JAZZ BASS', l2: 'vs PRECISION', q: 'Fender Jazz Bass guitar', prefer: /jazz.?bass/i, avoid: /logo|player|concert|stage|amp|live/i },
  'baixo-ativo-ou-passivo':         { kicker: 'BAIXO · GUIA', l1: 'BAIXO ATIVO', l2: 'OU PASSIVO?', q: 'five string bass guitar', prefer: /bass/i, avoid: /logo|player|concert|stage|live|fish/i },
  'baixo-4-ou-5-cordas':            { kicker: 'BAIXO · GUIA', l1: 'BAIXO 4 OU', l2: '5 CORDAS?', q: 'five string bass', prefer: /Five Strings Bass Guitar Head/i },
  'melhor-amplificador-para-baixo': { kicker: 'AMPLIFICADORES · 2027', l1: 'AMP PARA', l2: 'BAIXO', q: 'bass amplifier', prefer: /bass/i, avoid: /logo|fish|car|stereo|hifi/i },
  'cordas-de-baixo':                { kicker: 'BAIXO · ACESSÓRIOS', l1: 'CORDAS DE', l2: 'BAIXO', q: 'bass guitar strings', prefer: /Neck of Five Strings Bass Guitar/i },
  'melhor-pedal-de-reverb':         { kicker: 'PEDAIS · 2027', l1: 'PEDAL DE', l2: 'REVERB', q: 'reverb pedal guitar effect', prefer: /reverb/i, avoid: /logo/i },
  'melhor-pedal-compressor':        { kicker: 'PEDAIS · 2027', l1: 'PEDAL', l2: 'COMPRESSOR', q: 'compressor pedal', prefer: /Boss CS-3 Compression/i },
  'melhor-pedal-looper':            { kicker: 'PEDAIS · 2027', l1: 'PEDAL', l2: 'LOOPER', q: 'loop station pedal guitar', prefer: /loop/i, avoid: /logo/i },
  'fonte-para-pedal':               { kicker: 'PEDAIS · ACESSÓRIOS', l1: 'FONTE PARA', l2: 'PEDAL', q: 'guitar pedalboard effects', prefer: /pedalboard|pedal board|pedals/i, avoid: /logo|bicycle|car|piano|organ/i },
  'melhor-pedal-de-chorus':         { kicker: 'PEDAIS · 2027', l1: 'PEDAL DE', l2: 'CHORUS', q: 'Electro-Harmonix SmallClone chorus', prefer: /SmallClone/i },
  // Lote 2026-10-22
  'escala-maior-guitarra':          { kicker: 'TÉCNICA E TEORIA', l1: 'ESCALA', l2: 'MAIOR', q: 'guitar fretboard', prefer: /Neck and Fretboard of an Old Guitar/i },
  'campo-harmonico-guitarra':       { kicker: 'TÉCNICA E TEORIA', l1: 'CAMPO', l2: 'HARMÔNICO', q: 'barre chord guitar', prefer: /barre/i },
  'modos-gregos-guitarra':          { kicker: 'TÉCNICA E TEORIA', l1: 'MODOS', l2: 'GREGOS', q: 'guitarist guitar solo concert', prefer: /guitar/i, avoid: /bass|logo|violin/i },
  'arpejos-na-guitarra':            { kicker: 'TÉCNICA E TEORIA', l1: 'ARPEJOS NA', l2: 'GUITARRA', q: 'guitar fretboard', prefer: /File:Guitar fretboard closeup/i },
  'palm-mute-guitarra':             { kicker: 'TÉCNICA · MÃO DIREITA', l1: 'PALM', l2: 'MUTE', q: 'James Hetfield Metallica guitar', prefer: /Hetfield with Metallica -- 7 October 2004/i },
  'tapping-guitarra':               { kicker: 'TÉCNICA E TEORIA', l1: 'TAPPING NA', l2: 'GUITARRA', q: 'guitar tapping', prefer: /tapping|tap/i, avoid: /bass|logo|beer|water|stick/i },
  'vibrato-na-guitarra':            { kicker: 'TÉCNICA E TEORIA', l1: 'VIBRATO NA', l2: 'GUITARRA', q: 'man playing guitar sitting', prefer: /Alvin Madison/i },
  'slide-na-guitarra':              { kicker: 'TÉCNICA · 2027', l1: 'SLIDE NA', l2: 'GUITARRA', q: 'slide guitar bottleneck', prefer: /slide|bottleneck/i, avoid: /logo|lap steel|dobro|playground|water/i },
  'acordes-com-setima':             { kicker: 'TÉCNICA E TEORIA', l1: 'ACORDES COM', l2: 'SÉTIMA', q: 'acoustic guitar chord hand', prefer: /chord|hand/i, avoid: /bass|logo|violin|ukulele|diagram|chart/i },
  'quanto-tempo-praticar-guitarra-por-dia': { kicker: 'DICAS PARA INICIANTES', l1: 'QUANTO', l2: 'PRATICAR?', q: 'man playing guitar sitting', prefer: /Man-person-sitting-playing/i },
  // Lote 2026-10-29 (pautas top 3)
  'amplificador-meteoro-e-bom':     { kicker: 'AMPLIFICADORES · MARCAS', l1: 'METEORO', l2: 'É BOM?', q: 'combo amplifier guitar', prefer: /Guitar Amplifier Details/i },
  'amplificador-borne-e-bom':       { kicker: 'AMPLIFICADORES · MARCAS', l1: 'BORNE', l2: 'É BOM?', q: 'guitar amp knobs', prefer: /A close view of a vintage guitar amplifier/i },
  'fender-frontman-10g-e-bom':      { kicker: 'AMPLIFICADORES · REVIEW', l1: 'FRONTMAN', l2: '10G É BOM?', q: 'Fender Frontman amplifier', prefer: /frontman|fender/i, avoid: /bass|logo|car/i },
  'nux-mg-300-e-boa':               { kicker: 'PEDAIS · REVIEW', l1: 'NUX MG-300', l2: 'É BOA?', q: 'guitarist playing live stage', prefer: /DFC 5450 Solo guitarist/i },
  'valeton-gp-200-vale-a-pena':     { kicker: 'PEDAIS · REVIEW', l1: 'VALETON', l2: 'GP-200', q: 'guitar effects pedalboard stage', prefer: /pedal|effect|processor/i, avoid: /logo|car|bicycle|piano|organ/i },
  'violao-tagima-e-bom':            { kicker: 'VIOLÕES · MARCAS', l1: 'VIOLÃO', l2: 'TAGIMA', q: 'acoustic electric guitar cutaway', prefer: /cutaway|acoustic/i, avoid: /bass|logo|ukulele|violin|cello/i },
  'violao-giannini-e-bom':          { kicker: 'VIOLÕES · MARCAS', l1: 'VIOLÃO', l2: 'GIANNINI', q: 'acoustic guitar steel string dreadnought', prefer: /acoustic|dreadnought|giannini/i, avoid: /bass|logo|ukulele|violin|cello|electric/i },
  'violao-yamaha-f310-e-bom':       { kicker: 'VIOLÕES · REVIEW', l1: 'YAMAHA', l2: 'F310', q: 'folk acoustic guitar', prefer: /acoustic|folk/i, avoid: /bass|logo|ukulele|violin|cello|electric|label|martin|taylor|gibson|ibanez/i },
  'tagima-tg-510-e-boa':            { kicker: 'GUITARRAS · REVIEW', l1: 'TAGIMA', l2: 'TG-510', q: 'black stratocaster electric guitar', prefer: /strat/i, avoid: /bass|logo|amp/i },
  // Lote 2026-11-05 (pautas top 3)
  'melhor-viola-caipira':           { kicker: 'VIOLA · 2027', l1: 'VIOLA', l2: 'CAIPIRA', q: 'viola caipira instrumento', prefer: /viola/i, avoid: /logo|violin|map|orchestra|museum|signed|festival|show|apresenta/i },
  'violao-fender-e-bom':            { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'FENDER', q: 'fender acoustic guitar', prefer: /acoustic/i, avoid: /logo|museum|signed|bass|strat|tele|electric|amp|concert|festival/i },
  'violao-michael-e-bom':           { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'MICHAEL', q: 'singer songwriter guitar', prefer: /acoustic guitar/i, avoid: /logo|museum|signed|bass|electric|concert|festival|martin|gibson|taylor|player|ukulele/i },
  'violao-takamine-e-bom':          { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'TAKAMINE', q: 'takamine guitar', prefer: /takamine/i, avoid: /logo|museum|signed|bass|cajon|concert|festival/i },
  'melhor-bandolim':                { kicker: 'BANDOLIM · 2027', l1: 'MELHOR', l2: 'BANDOLIM', q: 'mandolin instrument', prefer: /mandolin/i, avoid: /logo|museum|map|orchestra|ukulele|violin|festival|concert|band/i },
  'violao-yamaha-e-bom':            { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'YAMAHA', q: 'yamaha fg acoustic guitar', prefer: /yamaha/i, avoid: /logo|label|museum|signed|bass|piano|keyboard|motorcycle|electric|concert|festival/i },
  'baixo-tagima-e-bom':             { kicker: 'BAIXOS · REVIEW', l1: 'BAIXO', l2: 'TAGIMA', q: 'bass guitar strings closeup', prefer: /bass guitar|bass/i, avoid: /rig|MET|page|play it loud|danelectro|harmony|logo|museum|signed|fender|squier|amp|player|concert|festival|ibanez|music man|rickenbacker|hofner|yamaha|davison/i },
  'baixo-yamaha-e-bom':             { kicker: 'BAIXOS · REVIEW', l1: 'BAIXO', l2: 'YAMAHA', q: 'yamaha bass guitar', prefer: /yamaha/i, avoid: /logo|museum|signed|piano|keyboard|motorcycle|concert|festival|drum/i },
  'violao-di-giorgio-e-bom':        { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'DI GIORGIO', q: 'classical guitar nylon strings', prefer: /classical|nylon/i, avoid: /logo|museum|signed|player|concert|festival|violin|cello|torres|hauser|ukulele/i },
  'violao-taylor-vale-a-pena':      { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'TAYLOR', q: 'taylor acoustic guitar', prefer: /taylor/i, avoid: /logo|museum|signed|swift|bass|concert|festival|electric/i },
  // Lote 2026-11-02 (pautas top 3)
  'tagima-tg-530-e-boa':            { kicker: 'GUITARRAS · REVIEW', l1: 'TAGIMA', l2: 'TG-530', q: 'stratocaster guitar body pickguard', prefer: /strat|pickguard/i, avoid: /bass|logo|amp|fender|squier|gibson|les paul|dylan|museum|signed|hendrix|clapton|exhibit|hello kitty|orfeus|jazzmaster|SJM|tele/i },
  'boss-katana-mini-e-bom':         { kicker: 'AMPLIFICADORES · REVIEW', l1: 'KATANA', l2: 'MINI', q: 'guitar amplifier combo', prefer: /practice|small|mini|combo/i, avoid: /bass|logo|marshall|fender|vox|orange|museum|stack|mesa|peavey/i },
  'tagima-tw-55-e-boa':             { kicker: 'GUITARRAS · REVIEW', l1: 'TAGIMA', l2: 'TW-55', q: 'telecaster style electric guitar', prefer: /tele/i, avoid: /bass|logo|amp|fender|squier|museum|signed|exhibit|keith|springsteen/i },
  'melhor-violao-ate-2000-reais':   { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'ATÉ R$ 2.000', q: 'acoustic guitar wooden', prefer: /acoustic guitar/i, avoid: /rig|bass|logo|ukulele|violin|cello|electric|label|museum|signed|player|concert|martin|taylor|gibson/i },
  'melhor-violao-infantil':         { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'INFANTIL', q: 'little girl playing guitar', prefer: /little|child|girl|boy|kid/i, avoid: /logo|violin|cello|piano|ukulele|kid rock|soldier|army|DVIDS|alicia rea/i },
  'yamaha-pacifica-012-e-boa':      { kicker: 'GUITARRAS · REVIEW', l1: 'YAMAHA', l2: 'PACIFICA', q: 'yamaha pacifica guitar', prefer: /pacifica/i, avoid: /bass|logo|museum|signed/i },
  'nux-mg-400-e-boa':               { kicker: 'PEDAIS · REVIEW', l1: 'NUX', l2: 'MG-400', q: 'guitar pedalboard', prefer: /pedalboard|pedal board|effects/i, avoid: /logo|car|bicycle|piano|organ|boss|line 6|zoom|tc electronic|rear panel|nova system|museum|deacon|singer|vocal/i },
  'melhor-violao-ate-500-reais':    { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'ATÉ R$ 500', q: 'guitarra clasica', prefer: /guitar/i, avoid: /bass|logo|ukulele|violin|cello|electric|player|concert|museum|signed|torres|hauser|strings attachment|flamenco dancer/i },
  'squier-bullet-vale-a-pena':      { kicker: 'GUITARRAS · REVIEW', l1: 'SQUIER', l2: 'BULLET', q: 'squier bullet stratocaster', prefer: /bullet|squier/i, avoid: /bass|logo|amp|silver series|hello kitty/i },
  'takamine-gd11mce-e-bom':         { kicker: 'VIOLÕES · REVIEW', l1: 'TAKAMINE', l2: 'GD11MCE', q: 'takamine acoustic guitar', prefer: /takamine/i, avoid: /logo|museum|signed|bass/i },
  // Lote 2026-10-30 (pautas top 3)
  'melhor-cavaquinho-para-iniciante': { kicker: 'CAVAQUINHO · 2027', l1: 'CAVAQUINHO', l2: 'INICIANTE', q: 'cavaquinho', prefer: /cavaquinho/i, avoid: /logo|ukulele|map/i },
  'melhor-ukulele-para-iniciante':  { kicker: 'UKULELE · 2027', l1: 'UKULELE', l2: 'INICIANTE', q: 'ukulele instrument', prefer: /ukulele/i, avoid: /logo|festival|orchestra|band|map/i },
  'melhor-violao-ate-1000-reais':   { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'ATÉ R$ 1.000', q: 'acoustic guitar', prefer: /acoustic guitar/i, avoid: /rig|danelectro|marshall|bass|logo|ukulele|violin|cello|electric|label|museum|signed|player|concert|festival/i },
  'melhor-violao-para-igreja':      { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO PARA', l2: 'IGREJA', q: 'acoustic guitar church worship', prefer: /church|worship|acoustic/i, avoid: /logo|organ|piano|violin|cello|building/i },
  'melhor-violao-eletroacustico-custo-beneficio': { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'ELETROACÚSTICO', q: 'acoustic-electric guitar', prefer: /acoustic.electric|electro.acoustic/i, avoid: /hotel|bass|logo|ukulele|violin|cello|label|museum|signed|taylor|martin|gibson|yamaha|fender/i },
  'tamanho-de-violao-para-crianca': { kicker: 'VIOLÕES · GUIA', l1: 'TAMANHO', l2: 'POR IDADE', q: 'child playing acoustic guitar', prefer: /child|kid|boy|girl/i, avoid: /logo|violin|cello|piano/i },
  'violao-strinberg-e-bom':         { kicker: 'VIOLÕES · MARCAS', l1: 'VIOLÃO', l2: 'STRINBERG', q: 'singer songwriter guitar', prefer: /acoustic|steel/i, avoid: /bass|logo|ukulele|violin|cello|martin|taylor|gibson|yamaha|fender|label|museum|signed/i },
  'strinberg-sts100-e-boa':         { kicker: 'GUITARRAS · REVIEW', l1: 'STRINBERG', l2: 'STS100', q: 'black stratocaster electric guitar', prefer: /Modified Fender Squier Stratocaster/i, avoid: /bass|logo|amp|hello kitty|museum|signed|hendrix|clapton|exhibit|gilmour|dylan|newport/i },
  'yamaha-c40-e-bom':               { kicker: 'VIOLÕES · REVIEW', l1: 'YAMAHA', l2: 'C40', q: 'classical guitar nylon strings', prefer: /classical guitar/i, avoid: /bass|logo|ukulele|violin|cello|electric|player|concert|museum|signed|torres|hauser/i },
  'squier-affinity-vale-a-pena':    { kicker: 'GUITARRAS · REVIEW', l1: 'SQUIER', l2: 'AFFINITY', q: 'squier stratocaster guitar', prefer: /squier|strat/i, avoid: /bass|logo|amp|custom shop/i },
  'melhor-corda-para-violao':       { kicker: 'ACESSÓRIOS · 2027', l1: 'CORDAS DE', l2: 'VIOLÃO', q: 'acoustic guitar strings close up', prefer: /string/i, avoid: /bass|logo|violin|cello|harp|piano|electric/i },
  // Lote 2026-11-06 (pautas top 3)
  'melhor-baixo-5-cordas':          { kicker: 'BAIXO · 2027', l1: 'BAIXO', l2: '5 CORDAS', q: '5-string bass guitar', prefer: /Squier Precision Special 5-string/i, avoid: /logo|player|concert|stage|live|fish|museum|signed|festival|band|wild|common|fridays|pavilion|amp/i },
  'melhor-violao-folk':             { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'FOLK', q: 'steel-string acoustic guitar', prefer: /aw 75 rsb complete/i, avoid: /HMS|ship|battleship|navy|bass|logo|ukulele|violin|cello|electric|label|museum|signed|player|concert|festival|martin|taylor|gibson/i },
  'melhor-violao-classico':         { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'CLÁSSICO', q: 'classical guitar nylon', prefer: /classical guitar|nylon/i, avoid: /bass|logo|ukulele|violin|cello|electric|player|concert|museum|signed|torres|hauser|festival|orchestra|dancer/i },
  'melhor-capa-para-violao':        { kicker: 'ACESSÓRIOS · 2027', l1: 'CAPA PARA', l2: 'VIOLÃO', q: 'guitar gig bag', prefer: /gig.?bag|case/i, avoid: /logo|bass|violin|cello|museum|drum|airport|luggage/i },
  'violao-crafter-e-bom':           { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'CRAFTER', q: 'crafter acoustic guitar', prefer: /crafter/i, avoid: /logo|museum|signed|bass|concert|festival|electric|minecraft|craft fair/i },
  'baixo-fender-e-bom':             { kicker: 'BAIXOS · REVIEW', l1: 'BAIXO', l2: 'FENDER', q: 'Fender Precision Bass', prefer: /precision|jazz.?bass/i, avoid: /logo|museum|signed|concert|festival|player|live|stage|amp|exhibit/i },
  'amplificador-fender-e-bom':      { kicker: 'AMPLIFICADORES · REVIEW', l1: 'AMP', l2: 'FENDER', q: 'Fender amplifier', prefer: /fender (deluxe|twin|blues|champ|bassman|princeton|frontman|mustang|hot rod|super)/i, avoid: /logo|museum|signed|bass|concert|festival|stage|car|automobile|marshall|epiphone|compound recordings/i },
  'violao-rozini-e-bom':            { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'ROZINI', q: 'nylon string guitar', prefer: /classical|nylon/i, avoid: /bass|logo|ukulele|violin|cello|electric|player|concert|museum|signed|torres|hauser|festival/i },
  'guitarra-cort-e-boa':            { kicker: 'GUITARRAS · REVIEW', l1: 'GUITARRA', l2: 'CORT', q: 'Cort electric guitar', prefer: /cort/i, avoid: /logo|museum|signed|bass|concert|festival|court|cortex|amp/i },
  // Lote 2026-11-09 (pautas top 3)
  'melhor-violao-profissional':     { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'PROFISSIONAL', q: 'Rizzolo jumbo', prefer: /Rizzolo-jumbo-1/i },
  'melhor-suporte-para-violao':     { kicker: 'ACESSÓRIOS · 2027', l1: 'SUPORTE', l2: 'PARA VIOLÃO', q: 'Interior of a Guitar and Ukulele Shop', prefer: /Interior of a Guitar and Ukulele Shop/i },
  'melhor-violao-canhoto':          { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'CANHOTO', q: 'Taniguchi Gakki lefty guitars', prefer: /Taniguchi Gakki lefty/i },
  'melhor-violao-12-cordas':        { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: '12 CORDAS', q: 'Framus 12-string acoustic guitar bridge tailpiece', prefer: /Framus 12-string acoustic guitar - bridge tailpiece/i },
  'violao-eagle-e-bom':             { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'EAGLE', q: 'Madeira A25ASH Acoustic Guitar soundhole', prefer: /A25ASH Acoustic Guitar - soundhole/i },
  'guitarra-michael-e-boa':         { kicker: 'GUITARRAS · REVIEW', l1: 'GUITARRA', l2: 'MICHAEL', q: 'Isonez Stratocaster Type electric guitar', prefer: /Isonez Stratocaster Type electric guitar Body and Pickups/i },
  'amplificador-marshall-e-bom':    { kicker: 'AMPLIFICADORES · REVIEW', l1: 'AMP', l2: 'MARSHALL', q: 'MarshallStack Slayer', prefer: /MarshallStack Slayer/i },
  'violao-memphis-e-bom':           { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'MEMPHIS', q: 'It is Time for Music', prefer: /It is Time for Music/i },
  'baixo-strinberg-e-bom':          { kicker: 'BAIXOS · REVIEW', l1: 'BAIXO', l2: 'STRINBERG', q: 'MataoArtistBass Black 2 tone', prefer: /MataoArtistBass Black 2 tone-rear 2/i },
  'baixo-ibanez-e-bom':             { kicker: 'BAIXOS · REVIEW', l1: 'BAIXO', l2: 'IBANEZ', q: 'Ibanez SR Bass SRC6', prefer: /Ibanez SR Bass and Ibanez SRC6/i },
  'spark-mini-e-bom':               { kicker: 'AMPLIFICADORES · REVIEW', l1: 'SPARK', l2: 'MINI', q: 'Category:Marshall amplifiers', prefer: /amp|marshall/i, avoid: /bass|logo|marshall|vox|orange|museum|stack|mesa|peavey|boss|katana|concert|stage|festival|fender/i },
  // Lote 2026-11-10 (pautas top 3)
  'melhores-marcas-de-violao':      { kicker: 'VIOLÕES · 2027', l1: 'MARCAS DE', l2: 'VIOLÃO', q: 'Acoustic guitars in store 20180625', prefer: /Acoustic guitars in store 20180625/i },
  'melhor-teclado-para-iniciantes': { kicker: 'TECLADOS · 2027', l1: 'TECLADO', l2: 'INICIANTE', q: 'Casio CTK-496 keyboard', prefer: /Casio CTK-496 keyboard/i },
  'violao-barato-e-bom':            { kicker: 'VIOLÕES · 2027', l1: 'VIOLÃO', l2: 'BARATO E BOM', q: 'Classical-guitar.JPG', prefer: /^File:Classical-guitar\.JPG$/i },
  'melhor-violino-para-iniciantes': { kicker: 'VIOLINOS · 2027', l1: 'VIOLINO', l2: 'INICIANTE', q: 'Suzuki Violin No.580 f-hole', prefer: /Suzuki Violin No.580 4-4 .1982. f-hole/i },
  'melhor-bateria-eletronica-custo-beneficio': { kicker: 'BATERIAS · 2027', l1: 'BATERIA', l2: 'ELETRÔNICA', q: 'Roland V-Drums 2915493510', prefer: /Roland V-Drums \(2915493510\)/i },
  'melhor-afinador-de-violao':      { kicker: 'ACESSÓRIOS · 2027', l1: 'AFINADOR', l2: 'DE VIOLÃO', q: 'Guitar-tuner-standard-and-clip-on', prefer: /Guitar-tuner-standard-and-clip-on/i },
  'melhores-marcas-de-guitarra':    { kicker: 'GUITARRAS · 2027', l1: 'MARCAS DE', l2: 'GUITARRA', q: 'Hanks Guitar Shop 27 Denmark Street', prefer: /Hanks Guitar Shop, 27 Denmark Street WC2 - 2015-03-10 14\.55\.33/i },
  'melhores-marcas-de-ukulele':     { kicker: 'UKULELES · 2027', l1: 'MARCAS DE', l2: 'UKULELE', q: 'Ukeleles-2016-0512', prefer: /Ukeleles-2016-0512/i },
  'violao-vogga-e-bom':             { kicker: 'VIOLÕES · REVIEW', l1: 'VIOLÃO', l2: 'VOGGA', q: 'Guitare et partitions', prefer: /Guitare et partitions/i },
  'melhores-marcas-de-teclado-musical': { kicker: 'TECLADOS · 2027', l1: 'MARCAS DE', l2: 'TECLADO', q: 'KORG M3 KORG Triton Radias', prefer: /KORG M3, KORG Triton/i },
  // Lote 2026-11-11 (kw research)
  'acordes-de-violao-para-iniciantes': { kicker: 'VIOLÃO · INICIANTES', l1: 'ACORDES DE', l2: 'VIOLÃO', q: 'Eko Rio Bravo 12 old western acoustic guitar details', prefer: /old western acoustic guitar details/i },
  'musicas-faceis-para-violao-iniciante': { kicker: 'VIOLÃO · INICIANTES', l1: 'MÚSICAS', l2: 'FÁCEIS', q: 'man sits comfortably on a sofa playing his acoustic guitar', prefer: /sits comfortably on a sofa/i },
  'melhores-marcas-de-violino':     { kicker: 'VIOLINOS · 2027', l1: 'MARCAS DE', l2: 'VIOLINO', q: 'A luthier at work on a violin', prefer: /A luthier at work on a violin 01/i },
  'escalas-no-violao-para-iniciantes': { kicker: 'VIOLÃO · INICIANTES', l1: 'ESCALAS', l2: 'NO VIOLÃO', q: 'A guitar fret board', prefer: /^File:A guitar fret board.JPG$/i },
  'preco-de-violino':               { kicker: 'PREÇOS · 2027', l1: 'PREÇO DE', l2: 'VIOLINO', q: 'What is in your violin case', prefer: /What's in your violin case/i },
  'melhor-teclado-infantil':        { kicker: 'TECLADOS · 2027', l1: 'TECLADO', l2: 'INFANTIL', q: 'Casio ML-1 Magical Light keyboard', prefer: /Casio ML-1 Magical Light/i },
  'como-afinar-violao':             { kicker: 'VIOLÃO · INICIANTES', l1: 'COMO AFINAR', l2: 'O VIOLÃO', q: 'Eko Rio Bravo 12 senior Man tuning Acoustic guitar', prefer: /senior Man tuning Acoustic guitar/i },
  'preco-de-ukulele':               { kicker: 'PREÇOS · 2027', l1: 'PREÇO DE', l2: 'UKULELE', q: 'Soprano ukulele from China laminated mahogany wood', prefer: /^File:Soprano ukulele from China, made of laminated mahogany wood.jpg$/i },
  'preco-de-cavaquinho':            { kicker: 'PREÇOS · 2027', l1: 'PREÇO DE', l2: 'CAVAQUINHO', q: 'Cavaquinho minhoto', prefer: /^File:Cavaquinho minhoto.jpg$/i },
  'preco-de-violao':                { kicker: 'PREÇOS · 2027', l1: 'PREÇO DE', l2: 'VIOLÃO', q: 'Rows of acoustic guitars displayed for sale inside a music shop', prefer: /Rows of acoustic guitars displayed/i },
  // Lote 2026-11-12 (SERP fraca)
  'melhor-cajon':                   { kicker: 'PERCUSSÃO · 2027', l1: 'MELHOR', l2: 'CAJÓN', q: 'Drum cajon', prefer: /^File:Drum cajon.jpg$/i },
  'melhor-microfone-condensador':   { kicker: 'HOME STUDIO · 2027', l1: 'MICROFONE', l2: 'CONDENSADOR', q: 'Condenser Microphone with Pop Filter and Reflection Filter', prefer: /Condenser Microphone with Pop Filter and Reflection Filter/i },
  'melhor-controlador-midi':        { kicker: 'HOME STUDIO · 2027', l1: 'CONTROLADOR', l2: 'MIDI', q: 'Korg Taktile USB Controller Keyboard with PC 2014 NAMM Show', prefer: /Korg Taktile USB Controller Keyboard - with PC/i, avoid: /FEET/i },
  'melhor-monitor-de-referencia':   { kicker: 'HOME STUDIO · 2027', l1: 'MONITOR DE', l2: 'REFERÊNCIA', q: "Tawalker's home studio gear 2007", prefer: /Tawalker's home studio gear/i },
  'melhor-fone-para-estudio':       { kicker: 'HOME STUDIO · 2027', l1: 'FONE PARA', l2: 'ESTÚDIO', q: 'Cables Monitor headphones Downtown Recording', prefer: /Cables & Monitor headphones, Downtown Recording/i },
  'melhor-flauta-doce':             { kicker: 'SOPRO · 2027', l1: 'FLAUTA', l2: 'DOCE', q: 'Yamaha Soprano Descant Recorder', prefer: /Yamaha Soprano (Descant) Recorder/i },
  'melhor-mesa-de-som-pequena':     { kicker: 'ÁUDIO · 2027', l1: 'MESA DE SOM', l2: 'PEQUENA', q: 'MacBook with small mixer StockSnap', prefer: /MacBook with small mixer/i },
  'baixo-squier-e-bom':             { kicker: 'BAIXOS · REVIEW', l1: 'BAIXO', l2: 'SQUIER', q: 'Fender Squier Jazz Bass', prefer: /2-Fender-Suier-Jazz-Bass/i },
  'diferenca-entre-baixo-e-contrabaixo': { kicker: 'BAIXOS · GUIA', l1: 'BAIXO OU', l2: 'CONTRABAIXO', q: 'Contrabass cellos Deutsches Museum', prefer: /Contrabass, cellos, Deutsches Museum/i },
  'melhor-gaita-para-iniciante':    { kicker: 'SOPRO · 2027', l1: 'GAITA PARA', l2: 'INICIANTE', q: 'Blues Harp MS-Series Hohner', prefer: /Blues Harp, MS-Series, Hohner/i },
  // Lote 2026-11-13 (Black Friday + catálogo novo)
  'melhor-piano-digital':           { kicker: 'TECLADOS · 2027', l1: 'MELHOR PIANO', l2: 'DIGITAL', q: 'Yamaha P-85 with sheet music', prefer: /Yamaha P-85 with sheet music/i },
  'piano-digital-ou-teclado':       { kicker: 'TECLADOS · COMPARATIVO', l1: 'PIANO DIGITAL', l2: 'OU TECLADO?', q: 'Synths Pianos MUSICVOX Akihabara', prefer: /Synths & Pianos @ MUSICVOX/i },
  'melhor-teclado-para-igreja':     { kicker: 'TECLADOS · 2027', l1: 'TECLADO PARA', l2: 'IGREJA', q: 'Keyboard Organ Gereja Sion', prefer: /Keyboard Organ Gereja Sion/i },
  'melhor-bateria-acustica-para-iniciante': { kicker: 'BATERIA · PARA INICIANTES', l1: 'BATERIA', l2: 'ACÚSTICA', q: '5-piece drum kit with two crash cymbals', prefer: /5-piece drum kit with two crash cymbals/i },
  'saxofone-trompete-ou-flauta-transversal': { kicker: 'SOPRO · PARA INICIANTES', l1: 'SAX, TROMPETE', l2: 'OU FLAUTA?', q: 'C.G. Conn Alto Saxophone 1923 other wind instruments Museum of Making Music', prefer: /C\.G\. Conn Alto Saxophone \(1923\)/i },
  'behringer-umc22-vs-umc202hd':    { kicker: 'HOME STUDIO · COMPARATIVO', l1: 'UMC22 vs', l2: 'UMC202HD', q: 'home recording setup Kathabhidhana project Wiktionary', prefer: /Kathabhidhana/i },
  'scarlett-2i2-4-geracao-vale-a-pena': { kicker: 'HOME STUDIO · REVIEW', l1: 'SCARLETT 2i2', l2: 'VALE A PENA?', q: 'Focusrite Scarlett 2i2 2i4 6i6 USB2.0 Audio Interfaces NAMM', prefer: /Focusrite Scarlett 2i2, 2i4, 6i6/i },
  'melhor-cavaquinho-eletrico':     { kicker: 'CAVAQUINHO · 2027', l1: 'CAVAQUINHO', l2: 'ELÉTRICO', q: 'cavaquinho samba', prefer: /^File:2 cavaquinhos 2\.jpg$/i },
  'bateria-eletronica-aroma-e-boa': { kicker: 'BATERIA · REVIEW', l1: 'BATERIA AROMA', l2: 'É BOA?', q: 'Electronic drum kit', prefer: /^File:Electronic drum kit\.jpg$/i },
  'acessorios-para-piano-digital':  { kicker: 'TECLADOS · ACESSÓRIOS', l1: 'ACESSÓRIOS', l2: 'PIANO DIGITAL', q: 'Yamaha P80 Digital Piano sustain pedal', prefer: /Yamaha P80 Digital Piano - sustain pedal/i },
  // Lote 2026-11-16 (vendas reais + SERP fraca)
  'bateria-voik-e-boa':             { kicker: 'BATERIA · REVIEW', l1: 'BATERIA VOIK', l2: 'É BOA?', q: 'acoustic drum kit' },
  'nux-mg-30-e-boa':                { kicker: 'PEDALEIRAS · REVIEW', l1: 'NUX MG-30', l2: 'É BOA?', q: 'guitar effects pedals' },
  'fifine-k669b-e-bom':             { kicker: 'HOME STUDIO · REVIEW', l1: 'FIFINE K669B', l2: 'É BOM?', q: 'condenser microphone' },
  'presente-para-baterista':        { kicker: 'BATERIA · PRESENTES', l1: 'PRESENTE PARA', l2: 'BATERISTA', q: 'drumsticks snare drum' },
  'melhor-pedal-de-bumbo':          { kicker: 'BATERIA · 2027', l1: 'MELHOR PEDAL', l2: 'DE BUMBO', q: 'bass drum pedal' },
  'teclado-yamaha-ou-casio':        { kicker: 'TECLADOS · COMPARATIVO', l1: 'TECLADO YAMAHA', l2: 'OU CASIO?', q: 'Casio CTK keyboard' },
  'como-afinar-ukulele':            { kicker: 'UKULELE · TUTORIAL', l1: 'COMO AFINAR', l2: 'UKULELE', q: 'ukulele' },
  'como-afinar-cavaquinho':         { kicker: 'CAVAQUINHO · TUTORIAL', l1: 'COMO AFINAR', l2: 'CAVAQUINHO', q: 'cavaquinho brasileiro' },
  'acordes-de-ukulele-para-iniciantes': { kicker: 'UKULELE · PARA INICIANTES', l1: 'ACORDES DE', l2: 'UKULELE', q: 'playing ukulele' },
  'acordes-de-cavaquinho-para-iniciantes': { kicker: 'CAVAQUINHO · PARA INICIANTES', l1: 'ACORDES DE', l2: 'CAVAQUINHO', q: 'cavaquinho musician' },
  'melhor-teclado-arranjador':      { kicker: 'TECLADOS · GUIA 2027', l1: 'TECLADO', l2: 'ARRANJADOR', q: 'keyboard player stage synthesizer', prefer: /keyboard|synth|yamaha|korg|roland/i, avoid: /logo|computer/i },
  'yamaha-psr-sx600-vale-a-pena':   { kicker: 'TECLADOS · REVIEW', l1: 'PSR-SX600', l2: 'VALE A PENA?', q: 'Yamaha PSR keyboard', prefer: /yamaha|psr|keyboard/i },
  'roland-e-x50-e-bom':             { kicker: 'TECLADOS · REVIEW', l1: 'ROLAND E-X50', l2: 'É BOM?', q: 'Roland keyboard arranger', prefer: /roland|keyboard/i, avoid: /logo|drum/i },
  'casio-ct-x3000-ou-ct-x5000':     { kicker: 'TECLADOS · COMPARATIVO', l1: 'CT-X3000', l2: 'OU CT-X5000?', q: 'Casio electronic keyboard', prefer: /casio|keyboard/i, avoid: /watch|calculator|logo/i },
  'casio-privia-px-s1100-e-bom':    { kicker: 'PIANO DIGITAL · REVIEW', l1: 'PRIVIA PX-S1100', l2: 'É BOM?', q: 'digital piano', prefer: /piano/i, avoid: /logo|grand piano concert/i },
  'piano-digital-yamaha-ou-casio':  { kicker: 'PIANO DIGITAL · COMPARATIVO', l1: 'YAMAHA', l2: 'OU CASIO?', q: 'piano keys closeup', prefer: /piano|keys/i, avoid: /logo/i },
  'bateria-eletronica-roland-vale-a-pena': { kicker: 'BATERIA · GUIA', l1: 'BATERIA ROLAND', l2: 'VALE A PENA?', q: 'electronic drum kit', prefer: /drum/i, avoid: /logo/i },
  'mesa-de-som-para-igreja':        { kicker: 'HOME STUDIO · GUIA', l1: 'MESA DE SOM', l2: 'PARA IGREJA', q: 'audio mixing console faders', prefer: /mix|console|fader|desk/i, avoid: /logo/i },
  'line-6-hx-stomp-vale-a-pena':    { kicker: 'PEDAIS · REVIEW', l1: 'HX STOMP', l2: 'VALE A PENA?', q: 'guitar pedalboard effects pedals', prefer: /pedal/i, avoid: /logo|bicycle|car/i },
  'melhor-piano-digital-com-movel': { kicker: 'PIANO DIGITAL · GUIA 2027', l1: 'PIANO DIGITAL', l2: 'COM MÓVEL', q: 'upright piano living room', prefer: /piano/i, avoid: /logo|grand/i },
  // Lote 2026-11-18
  'melhor-bateria-eletronica-profissional': { kicker: 'BATERIA · GUIA 2027', l1: 'BATERIA ELETRÔNICA', l2: 'PROFISSIONAL', q: 'Yamaha DTX electronic drum kit', prefer: /drum|dtx/i, avoid: /logo/i },
  'roland-td-07kv-vale-a-pena':     { kicker: 'BATERIA · REVIEW', l1: 'ROLAND TD-07KV', l2: 'VALE A PENA?', q: 'Roland V-Drums', prefer: /v-drums|roland|drum/i, avoid: /logo|keyboard|synth/i },
  'medeli-mz537-e-boa':             { kicker: 'BATERIA · REVIEW', l1: 'MEDELI MZ537', l2: 'É BOA?', q: 'drummer playing electronic drums', prefer: /drum/i, avoid: /logo/i },
  'alesis-nitro-max-e-boa':         { kicker: 'BATERIA · REVIEW', l1: 'ALESIS NITRO MAX', l2: 'É BOA?', q: 'Alesis electronic drums', prefer: /alesis|drum/i, avoid: /logo/i },
  'tagima-t-550-e-boa':             { kicker: 'GUITARRAS · REVIEW', l1: 'TAGIMA T-550', l2: 'É BOA?', q: 'Telecaster sunburst guitar', prefer: /telecaster|tele/i, avoid: /logo|bass/i },
  'borne-vorax-2200-e-bom':         { kicker: 'AMPLIFICADORES · REVIEW', l1: 'BORNE VORAX 2200', l2: 'É BOM?', q: 'guitar combo amplifier 2x12', prefer: /amp|amplifier|combo/i, avoid: /logo|bass|car/i },
  'melhor-baixo-ate-2000-reais':    { kicker: 'BAIXOS · GUIA 2027', l1: 'BAIXO', l2: 'ATÉ R$ 2.000', q: 'electric bass guitar player', prefer: /bass/i, avoid: /logo|fish|double bass|contrabass|drum/i },
  'cort-cr300-e-boa':               { kicker: 'GUITARRAS · REVIEW', l1: 'CORT CR300', l2: 'É BOA?', q: 'Les Paul flame top guitar', prefer: /les paul|flame/i, avoid: /logo|bass/i },
  'melhor-piano-digital-ate-3000-reais': { kicker: 'PIANO DIGITAL · GUIA 2027', l1: 'PIANO DIGITAL', l2: 'ATÉ R$ 3.000', q: 'Casio Privia digital piano', prefer: /digital|privia|casio|piano/i, avoid: /logo|grand|steinway|acoustic/i },
  'yamaha-p-145-e-bom':             { kicker: 'PIANO DIGITAL · REVIEW', l1: 'YAMAHA P-145', l2: 'É BOM?', q: 'Yamaha digital piano', prefer: /yamaha|piano/i, avoid: /logo|grand|motorcycle/i },
  'melhor-microfone-sem-fio':       { kicker: 'MICROFONES · GUIA 2027', l1: 'MICROFONE', l2: 'SEM FIO', q: 'Shure wireless microphone', prefer: /microphone|wireless|shure/i, avoid: /logo|studio|condenser|podcast/i },
  'microfone-kadosh-e-bom':         { kicker: 'MICROFONES · REVIEW', l1: 'MICROFONE KADOSH', l2: 'É BOM?', q: 'dynamic microphone on stand', prefer: /microphone/i, avoid: /logo|studio|podcast|condenser|holding|standing|singer/i },
  'melhor-saxofone-para-iniciante': { kicker: 'SOPRO · GUIA 2027', l1: 'SAXOFONE', l2: 'PARA INICIANTE', q: 'alto saxophone', prefer: /saxophone|sax/i, avoid: /logo|stamp|statue/i },
  'teclado-yamaha-psr-qual-comprar': { kicker: 'TECLADOS · GUIA 2027', l1: 'YAMAHA PSR', l2: 'QUAL COMPRAR?', q: 'Yamaha PSR keyboard', prefer: /psr|yamaha|keyboard/i, avoid: /logo|motorcycle|grand/i },
  'yamaha-psr-e483-vale-a-pena':    { kicker: 'TECLADOS · REVIEW', l1: 'YAMAHA PSR-E483', l2: 'VALE A PENA?', q: 'Yamaha portable keyboard', prefer: /yamaha|keyboard/i, avoid: /logo|motorcycle|grand/i },
  'bateria-nagano-e-boa':           { kicker: 'BATERIA · REVIEW', l1: 'BATERIA NAGANO', l2: 'É BOA?', q: 'drum kit bebop', prefer: /drum|kit/i, avoid: /logo|electronic|military|drummer/i },
  'guitarra-sx-e-boa':              { kicker: 'GUITARRAS · REVIEW', l1: 'GUITARRA SX', l2: 'É BOA?', q: 'Stratocaster guitar body', prefer: /strat/i, avoid: /logo|bass|dylan|museum|MET/i },
  'melhor-kit-violao-iniciante':    { kicker: 'VIOLÃO · GUIA 2027', l1: 'KIT DE VIOLÃO', l2: 'PARA INICIANTE', q: 'classical guitar nylon strings', prefer: /guitar|violão/i, avoid: /electric|logo|bass/i },
  'melhor-pandeiro':                { kicker: 'PERCUSSÃO · GUIA 2027', l1: 'PANDEIRO', l2: 'QUAL COMPRAR?', q: 'pandeiro', prefer: /pandeiro/i, avoid: /logo/i },
  'melhor-tanta-para-pagode':       { kicker: 'PERCUSSÃO · GUIA 2027', l1: 'TANTÃ', l2: 'PARA PAGODE', q: 'rebolo samba', prefer: /rebolo/i, avoid: /logo|djvu|sert/i },
  'presente-para-musico':           { kicker: 'PRESENTES · 2027', l1: 'PRESENTE', l2: 'PARA MÚSICO', q: 'musical instruments collection', prefer: /instrument/i, avoid: /logo|museum|stamp|child|kid|girl|boy/i },
  'amigo-secreto-musico':           { kicker: 'PRESENTES · 2027', l1: 'AMIGO SECRETO', l2: 'PARA MÚSICO', q: 'guitar capo', prefer: /capo/i, avoid: /logo|child|kid|girl|boy|cape|verde/i },
  'presente-para-tecladista':       { kicker: 'TECLADOS · PRESENTES', l1: 'PRESENTE PARA', l2: 'TECLADISTA', q: 'electronic keyboard instrument', prefer: /keyboard|synth/i, avoid: /computer|logo|typewriter|child|kid/i },
  'presente-para-baixista':         { kicker: 'BAIXOS · PRESENTES', l1: 'PRESENTE PARA', l2: 'BAIXISTA', q: 'Category:Fender Precision Bass', prefer: /bass/i, avoid: /logo|fish|double bass|contrabass|upright|drum/i },
  'presente-para-quem-toca-violao': { kicker: 'VIOLÕES · PRESENTES', l1: 'PRESENTE PARA', l2: 'QUEM TOCA VIOLÃO', q: 'acoustic guitar soundhole', prefer: /soundhole|sound hole|acoustic guitar/i, avoid: /rig|bass|logo|ukulele|violin|cello|electric|label|museum|signed|player|concert|couple|person|people|woman|man|playing|girl|boy|recording|singer|band/i },
  'instrumento-musical-para-crianca': { kicker: 'INFANTIL · GUIA 2027', l1: 'INSTRUMENTO', l2: 'PARA CRIANÇA', q: 'xylophone', prefer: /xylophone|glockenspiel|metallophone/i, avoid: /logo|child|kid|girl|boy|stamp/i },
  'melhor-teclado-ate-1000-reais':  { kicker: 'TECLADOS · GUIA 2027', l1: 'TECLADO', l2: 'ATÉ R$ 1.000', q: 'Casiotone keyboard', prefer: /casiotone|keyboard|CT-/i, avoid: /logo|calculator|watch|F-91|wrist|computer|child|kid/i },
  'melhor-baixo-ate-1000-reais':    { kicker: 'BAIXOS · GUIA 2027', l1: 'BAIXO', l2: 'ATÉ R$ 1.000', q: 'bass guitar headstock', prefer: /bass/i, avoid: /logo|fish|double bass|contrabass|upright|drum/i },
  'melhor-amplificador-de-guitarra-ate-1000-reais': { kicker: 'AMPLIFICADORES · 2027', l1: 'AMPLIFICADOR', l2: 'ATÉ R$ 1.000', q: 'guitar amplifier combo', prefer: /amp|amplifier/i, avoid: /logo|bass|car|radio/i },
  'melhor-controladora-dj-para-iniciante': { kicker: 'DJ · GUIA 2027', l1: 'CONTROLADORA', l2: 'DE DJ', q: 'DJ controller', prefer: /controller|dj/i, avoid: /logo|game|xbox|playstation|nintendo/i },
  'melhor-ukulele-ate-300-reais':   { kicker: 'UKULELE · GUIA 2027', l1: 'UKULELE', l2: 'ATÉ R$ 300', q: 'soprano ukulele', prefer: /ukulele/i, avoid: /logo|festival|orchestra|band|map|person|people|player|girl|boy|man|woman|child/i },
  'melhor-cavaquinho-ate-500-reais': { kicker: 'CAVAQUINHO · GUIA 2027', l1: 'CAVAQUINHO', l2: 'ATÉ R$ 500', q: 'cavaquinho instrumento', prefer: /cavaquinho/i, avoid: /logo|ukulele|map/i },
  'melhor-violao-ate-300-reais':    { kicker: 'VIOLÕES · GUIA 2027', l1: 'VIOLÃO', l2: 'ATÉ R$ 300', q: 'classical guitar', prefer: /A Classical Guitar|Guitar May 2009|Classical-guitar|Guitar - Nylon/i, avoid: /bass|logo|ukulele|violin|cello|electric|player|concert|museum|signed|torres|hauser|festival|person|people|man|woman|girl|boy|couple/i },
  'melhor-teclado-ate-500-reais':   { kicker: 'TECLADOS · GUIA 2027', l1: 'TECLADO', l2: 'ATÉ R$ 500', q: 'portable electronic keyboard instrument', prefer: /keyboard/i, avoid: /logo|calculator|watch|F-91|wrist|computer|typewriter|child|kid|laptop/i },
  'melhor-pedaleira-ate-1000-reais': { kicker: 'PEDAIS · GUIA 2027', l1: 'PEDALEIRA', l2: 'ATÉ R$ 1.000', q: 'guitar multi-effects pedal', prefer: /Boss ME-50|Boss ME-30/i, avoid: /logo|bicycle|car|piano|sewing|Pedalino|PedalPro/i },
  'melhor-interface-de-audio-ate-1000-reais': { kicker: 'HOME STUDIO · 2027', l1: 'INTERFACE', l2: 'ATÉ R$ 1.000', q: 'USB audio interface', prefer: /interface|focusrite|scarlett|audio/i, avoid: /logo|network|motherboard|computer|screenshot|diagram/i },
  'presente-para-cantor':           { kicker: 'PRESENTES · 2027', l1: 'PRESENTE PARA', l2: 'CANTOR', q: 'Shure SM58 microphone', prefer: /sm58|microphone/i, avoid: /bass|guitar|studio|logo|person|people|singer|man|woman|girl|boy|concert|band|politic|speech|president/i },
  'presente-para-quem-toca-cavaquinho': { kicker: 'CAVAQUINHO · PRESENTES', l1: 'PRESENTE PARA', l2: 'CAVAQUINISTA', q: 'cavaquinho samba', prefer: /cavaquinho/i, avoid: /logo|ukulele|map/i },
  'presente-para-produtor-musical': { kicker: 'PRESENTES · 2027', l1: 'PRESENTE PARA', l2: 'PRODUTOR', q: 'home studio MIDI keyboard', prefer: /studio|midi/i, avoid: /logo|person|people|man|woman|girl|boy|tv|radio station|newsroom/i },
  'presente-para-dj':               { kicker: 'DJ · PRESENTES', l1: 'PRESENTE', l2: 'PARA DJ', q: 'DJ headphones mixer', prefer: /dj|headphone|mixer/i, avoid: /logo|game|xbox|playstation|nintendo|person|people|man|woman|girl|boy|crowd|festival/i },
  'melhor-piano-digital-ate-5000-reais': { kicker: 'PIANO DIGITAL · 2027', l1: 'PIANO DIGITAL', l2: 'ATÉ R$ 5.000', q: 'Yamaha P-515', prefer: /Yamaha P-515/i, avoid: /logo|person|people|man|woman|girl|boy|concert|grand piano|synthesizer|organ/i },
  'melhor-bateria-eletronica-ate-3000-reais': { kicker: 'BATERIA · GUIA 2027', l1: 'BATERIA ELETRÔNICA', l2: 'ATÉ R$ 3.000', q: 'electronic drum kit', prefer: /electronic drum|roland td|e-drum/i, avoid: /logo|person|people|man|woman|girl|boy|concert|crowd/i },
  'melhor-teclado-ate-2000-reais': { kicker: 'TECLADO · GUIA 2027', l1: 'TECLADO', l2: 'ATÉ R$ 2.000', q: 'Yamaha PSR keyboard', prefer: /psr|yamaha|casio|keyboard/i, avoid: /logo|computer|typing|pc|laptop|person|people|man|woman|girl|boy/i },
  'melhor-amplificador-de-guitarra-ate-500-reais': { kicker: 'AMPLIFICADOR · 2027', l1: 'AMPLIFICADOR', l2: 'ATÉ R$ 500', q: 'small guitar amplifier', prefer: /amplifier|amp|combo/i, avoid: /logo|circuit|schematic|stereo|hifi|person|people|man|woman|concert/i },
  'melhor-guitarra-custo-beneficio': { kicker: 'GUITARRA · GUIA 2027', l1: 'GUITARRA', l2: 'CUSTO-BENEFÍCIO', q: 'Stratocaster electric guitar', prefer: /stratocaster|strat/i, avoid: /logo|bass|band|singer|person|people|man|woman|concert/i },
  'melhor-violino-ate-1000-reais': { kicker: 'VIOLINO · GUIA 2027', l1: 'VIOLINO', l2: 'ATÉ R$ 1.000', q: 'violin', prefer: /Violin at hotel/i, avoid: /logo|cello|person|people|man|woman|girl|boy|orchestra|concert/i },
  'melhor-amplificador-para-teclado': { kicker: 'TECLADO · AMPLIFICADOR', l1: 'AMPLIFICADOR', l2: 'PARA TECLADO', q: 'keyboard amplifier', prefer: /music shop interior/i, avoid: /logo|computer|typing|pc|laptop|person|people|man|woman|crowd/i },
  'melhor-violao-ate-3000-reais': { kicker: 'VIOLÃO · GUIA 2027', l1: 'VIOLÃO', l2: 'ATÉ R$ 3.000', q: 'Yamaha APX guitar', prefer: /Yamaha APX700 blue sunburst/i, avoid: /logo|electric|bass|person|people|man|woman|girl|boy|concert|band/i },
  'melhor-baixo-ate-3000-reais': { kicker: 'BAIXO · GUIA 2027', l1: 'BAIXO', l2: 'ATÉ R$ 3.000', q: 'bass guitar body', prefer: /Sandberg Electra TT bass guitar body in suburst\.jpg/i, avoid: /logo|fish|double bass|upright|person|people|man|woman|concert|band/i },
  'melhor-teclado-76-teclas': { kicker: 'TECLADO · GUIA 2027', l1: 'TECLADO', l2: '76 TECLAS', q: 'Yamaha DGX keyboard', prefer: /File:Yamaha DGX-205\.jpg|Dgx-205 7/i, avoid: /logo|computer|typing|pc|laptop|person|people|man|woman|girl|boy/i },
  // Lote 2026-11-25
  'melhor-guitarra-ate-1500-reais': { kicker: 'GUITARRA · GUIA 2027', l1: 'GUITARRA', l2: 'ATÉ R$ 1.500', q: 'Squier Stratocaster', prefer: /File:Squier Fender Stratocaster guitar\.jpg/i, avoid: /logo/i },
  'melhor-violao-ate-1500-reais': { kicker: 'VIOLÃO · GUIA 2027', l1: 'VIOLÃO', l2: 'ATÉ R$ 1.500', q: 'Fender acoustic guitar', prefer: /Violao-fender-GIIE/i, avoid: /logo/i },
  'melhor-baixo-ate-1500-reais': { kicker: 'BAIXO · GUIA 2027', l1: 'BAIXO', l2: 'ATÉ R$ 1.500', q: 'Fender Jazz Bass', prefer: /File:Fender jazz bass\.jpg/i, avoid: /logo/i },
  'melhor-teclado-ate-3000-reais': { kicker: 'TECLADO · GUIA 2027', l1: 'TECLADO', l2: 'ATÉ R$ 3.000', q: 'Yamaha PSR keyboard', prefer: /Yamaha PSR-E333/i, avoid: /logo/i },
  'kit-home-studio-para-iniciante': { kicker: 'HOME STUDIO · 2027', l1: 'KIT HOME STUDIO', l2: 'PARA INICIANTE', q: 'home studio microphone', prefer: /Kathabhidhana\.jpg/i, avoid: /logo/i },
  'melhor-microfone-para-igreja': { kicker: 'MICROFONE · GUIA 2027', l1: 'MICROFONE', l2: 'PARA IGREJA', q: 'Shure SM58 microphone', prefer: /Microphone in hall/i, avoid: /logo/i },
  'presente-para-professor-de-musica': { kicker: 'PRESENTES · 2027', l1: 'PRESENTE', l2: 'PARA PROFESSOR', q: 'music stand sheet music', prefer: /Regent St Festival/i, avoid: /logo/i },
  'presente-para-namorado-musico': { kicker: 'PRESENTES · 2027', l1: 'PRESENTE', l2: 'PARA NAMORADO', q: 'Fender acoustic guitar', prefer: /Fender Acoustic Guitar \(3077573225\)/i, avoid: /logo/i },
  'presente-de-natal-para-musico': { kicker: 'NATAL · PRESENTES', l1: 'PRESENTE DE NATAL', l2: 'PARA MÚSICO', q: 'soprano ukulele', prefer: /laminated mahogany wood, body, front, model b/i, avoid: /logo/i },
  'presente-para-pai-musico': { kicker: 'PRESENTES · 2027', l1: 'PRESENTE', l2: 'PARA PAI MÚSICO', q: 'classical guitar nylon', prefer: /Guitarra Cl.sica\.jpg/i, avoid: /logo/i },
  // Lote 2026-11-26
  'melhor-baixo-para-igreja': { kicker: 'BAIXO · IGREJA 2027', l1: 'BAIXO', l2: 'PARA IGREJA', q: '5 string bass guitar', prefer: /bass/i, avoid: /logo|double bass|upright|fish|person|people|man|woman|concert|band|player/i },
  'melhor-bateria-eletronica-para-igreja': { kicker: 'BATERIA · IGREJA 2027', l1: 'BATERIA ELETRÔNICA', l2: 'PARA IGREJA', q: 'electronic drum kit', prefer: /electronic drum|e-drum|roland td|td-/i, avoid: /logo|person|people|man|woman|girl|boy|concert|crowd|drummer/i },
  'melhor-pedaleira-para-igreja': { kicker: 'PEDALEIRA · IGREJA 2027', l1: 'PEDALEIRA', l2: 'PARA IGREJA', q: 'Boss multi-effects guitar processor', prefer: /boss|multi.?effect|processor|zoom|line 6|pod/i, avoid: /amp|stack|peavey|logo|person|people|man|woman|car|bicycle|piano|organ/i },
  'melhor-caixa-de-som-para-igreja': { kicker: 'SOM · IGREJA 2027', l1: 'CAIXA DE SOM', l2: 'PARA IGREJA', q: 'JBL EON speaker', prefer: /eon|dxr|speaker|loudspeaker/i, avoid: /logo|person|people|man|woman|girl|boy|car|crowd|computer|radio|phone|laptop|gazebo|outdoor/i },
  'melhor-ukulele-ate-500-reais': { kicker: 'UKULELE · GUIA 2027', l1: 'UKULELE', l2: 'ATÉ R$ 500', q: 'concert ukulele', prefer: /ukulele/i, avoid: /logo|person|people|man|woman|girl|boy|player|band/i },
  'melhor-bateria-eletronica-ate-2000-reais': { kicker: 'BATERIA · GUIA 2027', l1: 'BATERIA ELETRÔNICA', l2: 'ATÉ R$ 2.000', q: 'Yamaha DTX electronic drum kit', prefer: /dtx|electronic drum|e-drum|drum kit/i, avoid: /logo|person|people|man|woman|girl|boy|concert|crowd|drummer|machine|synth|keyboard|juno|studio/i },
  'melhor-microfone-para-podcast': { kicker: 'MICROFONE · 2027', l1: 'MICROFONE', l2: 'PARA PODCAST', q: 'condenser microphone pop filter', prefer: /pop filter|condenser|studio microphone|podcast/i, avoid: /logo|person|people|man|woman|girl|boy|host|conference|webinar/i },
  'melhor-microfone-ate-500-reais': { kicker: 'MICROFONE · GUIA 2027', l1: 'MICROFONE', l2: 'ATÉ R$ 500', q: 'Shure SM58 microphone', prefer: /sm58|sm57|beta|microphone/i, avoid: /logo|person|people|man|woman|girl|boy|singer|concert|crowd|museum|namm/i },
  'melhor-amplificador-de-baixo-ate-1000-reais': { kicker: 'BAIXO · AMPLIFICADOR', l1: 'AMP DE BAIXO', l2: 'ATÉ R$ 1.000', q: 'bass amplifier', prefer: /bass amp|bass combo|ampeg|rumble|hartke|bass/i, avoid: /logo|person|people|man|woman|concert|band|fish|circuit|schematic/i },
  'melhor-violino-eletrico': { kicker: 'VIOLINO · GUIA 2027', l1: 'VIOLINO', l2: 'ELÉTRICO', q: 'Yamaha silent violin', prefer: /silent violin|electric violin|e-violin|yamaha/i, avoid: /logo|person|people|man|woman|girl|boy|orchestra|concert|player|violinist|playing/i },
  // Lote 2026-11-27
  'melhor-fone-de-retorno': { kicker: 'FONE · PALCO 2027', l1: 'FONE DE', l2: 'RETORNO', q: 'in-ear monitor earphones', prefer: /in-ear|iem|earphone|monitor/i, avoid: /logo|person|people|man|woman|girl|boy|singer|concert|crowd|anatomy|hearing aid|ear canal/i },
  'melhor-correia-para-guitarra': { kicker: 'GUITARRA · ACESSÓRIO', l1: 'CORREIA', l2: 'PARA GUITARRA', q: 'guitar strap', prefer: /strap/i, avoid: /logo|person|people|man|woman|girl|boy|concert|watch|camera|bag|backpack/i },
  'melhor-trompete-para-iniciante': { kicker: 'SOPRO · GUIA 2027', l1: 'TROMPETE', l2: 'PARA INICIANTE', q: 'Bb trumpet', prefer: /trumpet/i, avoid: /logo|person|people|man|woman|girl|boy|player|band|orchestra|concert|statue|angel|painting|stamp/i },
  'melhor-flauta-transversal-para-iniciante': { kicker: 'SOPRO · GUIA 2027', l1: 'FLAUTA', l2: 'TRANSVERSAL', q: 'Western concert flute', prefer: /flute/i, avoid: /logo|person|people|man|woman|girl|boy|player|orchestra|concert|recorder|pan flute|bamboo|painting|glass|champagne/i },
  'melhor-bateria-infantil': { kicker: 'BATERIA · INFANTIL', l1: 'BATERIA', l2: 'INFANTIL', q: 'junior drum kit', prefer: /drum/i, avoid: /logo|person|people|man|woman|girl|boy|child|kid|concert|military|drummer/i },
  'melhor-interface-de-audio-ate-500-reais': { kicker: 'ESTÚDIO · GUIA 2027', l1: 'INTERFACE', l2: 'ATÉ R$ 500', q: 'Focusrite Scarlett audio interface', prefer: /scarlett|interface|focusrite|behringer|umc/i, avoid: /logo|person|people|man|woman|girl|boy|screenshot|software/i },
  'melhor-baqueta-para-bateria': { kicker: 'BATERIA · ACESSÓRIO', l1: 'BAQUETA', l2: 'PARA BATERIA', q: 'drumsticks snare drum', prefer: /drumstick|sticks/i, avoid: /logo|person|people|man|woman|girl|boy|concert|drummer|chicken|food|lacrosse|hockey/i },
  'melhor-banco-para-bateria': { kicker: 'BATERIA · ACESSÓRIO', l1: 'BANCO', l2: 'PARA BATERIA', q: 'drum stool', prefer: /drum stool|drum throne|drum seat|stool/i, avoid: /logo|person|people|man|woman|girl|boy|king|queen|royal|palace|church|pope|bishop|knossos|throne room|museum|ancient|bar stool|kitchen/i },
  'melhor-pedal-de-volume': { kicker: 'PEDAL · GUIA 2027', l1: 'PEDAL', l2: 'DE VOLUME', q: 'Zoom G3 expression pedal setting general view', prefer: /general view/i, avoid: /logo|person|people|woman|car|bicycle|piano|organ|hammond|sewing|inside|circuit|hand|finger|desk/i },
  'melhor-suporte-para-teclado': { kicker: 'TECLADO · ACESSÓRIO', l1: 'SUPORTE', l2: 'PARA TECLADO', q: 'keyboard stand synthesizer', prefer: /stand|keyboard|synth/i, avoid: /logo|person|people|man|woman|girl|boy|concert|computer|typing|laptop/i },
  'amplificador-de-fone-de-ouvido': { kicker: 'PALCO · GUIA 2027', l1: 'AMPLIFICADOR', l2: 'DE FONE', q: 'Category:Sony MDR-7506', prefer: /headphone|mdr|akg|beyer|studio/i, avoid: /logo|person|people|\bman\b|woman|girl|boy|\bdj\b|concert|museum|diagram|svg/i },
  // Lote 2026-11-28
  'melhor-acordeon-para-iniciante': { kicker: 'ACORDEON · GUIA 2027', l1: 'ACORDEON', l2: 'PARA INICIANTE', q: 'piano accordion', prefer: /accordion/i, avoid: /logo|person|people|man|woman|girl|boy|player|band|concert|festival|statue|painting|stamp|museum|bandoneon|concertina/i },
  'melhor-kalimba': { kicker: 'PERCUSSÃO · GUIA 2027', l1: 'MELHOR', l2: 'KALIMBA', q: 'kalimba', prefer: /kalimba/i, avoid: /logo|person|people|man|woman|girl|boy|player|museum|mbira|ancient|gourd/i },
  'melhor-violao-7-cordas': { kicker: 'VIOLÃO · CHORO E SAMBA', l1: 'VIOLÃO', l2: '7 CORDAS', q: 'classical guitar nylon strings', prefer: /classical|nylon|spanish|violão/i, avoid: /logo|person|people|man|woman|girl|boy|player|concert|electric|ibanez|bass|russian|painting/i },
  'melhor-clarinete-para-iniciante': { kicker: 'SOPRO · GUIA 2027', l1: 'CLARINETE', l2: 'PARA INICIANTE', q: 'Bb clarinet', prefer: /clarinet/i, avoid: /logo|person|people|man|woman|girl|boy|player|band|orchestra|concert|statue|painting|stamp|bass clarinet|museum/i },
  'melhor-sintetizador-para-iniciante': { kicker: 'TECLADO · GUIA 2027', l1: 'SINTETIZADOR', l2: 'PARA INICIANTE', q: 'Korg minilogue synthesizer', prefer: /minilogue|korg|synthesizer/i, avoid: /logo|person|people|man|woman|girl|boy|concert|modular|eurorack|museum|namm|booth/i },
  'melhor-pedaleira-para-baixo': { kicker: 'BAIXO · GUIA 2027', l1: 'PEDALEIRA', l2: 'PARA BAIXO', q: 'bass guitar effects pedalboard', prefer: /bass|pedal|effects/i, avoid: /logo|person|people|man|woman|girl|boy|concert|drum|piano|organ|bicycle|car/i },
  'melhor-pedal-fuzz': { kicker: 'PEDAL · GUIA 2027', l1: 'PEDAL', l2: 'FUZZ', q: 'Big Muff fuzz pedal', prefer: /muff|fuzz/i, avoid: /logo|person|people|man|woman|girl|boy|concert|circuit|schematic|inside|pcb/i },
  'melhor-pedal-de-sustain': { kicker: 'TECLADO · ACESSÓRIO', l1: 'PEDAL DE', l2: 'SUSTAIN', q: 'sustain pedal keyboard', prefer: /sustain|pedal/i, avoid: /logo|person|people|man|woman|girl|boy|concert|bicycle|car|guitar|organ pedalboard|harp/i },
  'melhor-estante-de-partitura': { kicker: 'ACESSÓRIO · GUIA 2027', l1: 'ESTANTE DE', l2: 'PARTITURA', q: 'music stand', prefer: /music stand|notenständer|stand/i, avoid: /folded|logo|person|people|man|woman|girl|boy|orchestra|concert|choir|painting|church|lectern|pulpit/i },
  'melhor-microfone-para-cantar': { kicker: 'MICROFONE · VOZ', l1: 'MICROFONE', l2: 'PARA CANTAR', q: 'Shure SM58 microphone', prefer: /sm58|shure|microphone/i, avoid: /logo|person|people|man|woman|girl|boy|singer|concert|crowd|podcast|radio|studio condenser/i },
  // Lote 2026-11-29
  'melhor-banjo-para-iniciante': { kicker: 'SAMBA · PAGODE', l1: 'BANJO', l2: 'PARA INICIANTE', q: 'banjo cavaquinho', prefer: /banjo/i, avoid: /logo|person|people|man|woman|girl|boy|player|band|concert|painting|stamp|museum|5.?string|bluegrass/i },
  'melhor-violoncelo-para-iniciante': { kicker: 'CORDAS · GUIA 2027', l1: 'VIOLONCELO', l2: 'PARA INICIANTE', q: 'cello instrument', prefer: /cello|violoncello/i, avoid: /logo|person|people|man|woman|girl|boy|player|orchestra|concert|quartet|painting|statue|stamp|museum|electric/i },
  // Lote 2026-11-30
  'melhor-escaleta': { kicker: 'SOPRO · GUIA 2027', l1: 'ESCALETA', l2: '32 E 37 TECLAS', q: 'melodica', prefer: /melodica|pianica|melodion/i, avoid: /logo|person|people|man|woman|girl|boy|player|band|concert|painting|stamp|museum|festival/i },
  'melhor-pedestal-de-microfone': { kicker: 'ÁUDIO · GUIA 2027', l1: 'PEDESTAL', l2: 'DE MICROFONE', q: 'microphone on stand', prefer: /micro/i, avoid: /logo|person|people|man|woman|girl|boy|singer|band|concert|politic|speech|press|conference|painting|musician|perform|tent|player|question|room|office|podcast|desk|wikimania/i },
  'melhor-metronomo': { kicker: 'ESTUDO · GUIA 2027', l1: 'METRÔNOMO', l2: 'DIGITAL OU PÊNDULO', q: 'metronome', prefer: /metronom/i, avoid: /logo|person|people|man|woman|girl|boy|painting|stamp|museum|diagram|svg|animation/i },
  'melhor-bag-para-guitarra': { kicker: 'GUITARRA · ACESSÓRIOS', l1: 'BAG', l2: 'PARA GUITARRA', q: 'guitar gig bag', prefer: /gig.?bag/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum/i },
  'melhor-atabaque': { kicker: 'PERCUSSÃO · GUIA 2027', l1: 'ATABAQUE', l2: 'COURO E MADEIRA', q: 'atabaque', prefer: /atabaque|conga|drum/i, avoid: /logo|person|people|man|woman|girl|boy|painting|stamp|statue|festival|ritual|ceremony|religio/i },
  'melhor-surdo': { kicker: 'SAMBA · PAGODE', l1: 'SURDO', l2: 'PARA PAGODE', q: 'surdo', prefer: /surdo/i, avoid: /logo|person|people|man|woman|girl|boy|painting|stamp|parade|carnival|desfile|dancer|mailloche|mallet|stick|baqueta/i },
  'melhor-repique-de-mao': { kicker: 'SAMBA · PAGODE', l1: 'REPIQUE', l2: 'DE MÃO', q: 'repinique drum', prefer: /repique|repinique|samba/i, avoid: /logo|person|people|man|woman|girl|boy|painting|stamp|parade|carnival|dancer/i },
  'melhor-prato-de-bateria': { kicker: 'BATERIA · GUIA 2027', l1: 'PRATOS', l2: 'DE BATERIA', q: 'crash cymbal', prefer: /cymbal/i, avoid: /logo|person|people|man|woman|girl|boy|drummer|band|concert|painting|stamp|museum|ancient|antique|stand|mechanism|tilt|clutch|pedal/i },
  'melhor-baixolao': { kicker: 'BAIXO · GUIA 2027', l1: 'BAIXOLÃO', l2: '4 E 5 CORDAS', q: 'acoustic bass guitar', prefer: /acoustic.?bass|bass/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|electric|double.?bass|upright|contrabass/i },
  'melhor-microfone-para-violao': { kicker: 'GRAVAÇÃO · GUIA 2027', l1: 'MICROFONE', l2: 'PARA VIOLÃO', q: 'microphone acoustic guitar recording', prefer: /micro|guitar/i, avoid: /logo|person|people|man|woman|girl|boy|singer|band|concert|painting|stamp|politic|speech/i },
  // Lote 2026-11-30 (press: Odd Duck Audio e Tensorial)
  'plugins-de-guitarra-gratis': { kicker: 'PLUGINS · HOME STUDIO', l1: 'PLUGINS GRÁTIS', l2: 'PARA GUITARRA', q: 'guitar recording studio', prefer: /recording|studio|guitar/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|diagram|svg/i },
  'simulador-de-amplificador-de-guitarra': { kicker: 'HOME STUDIO · GRÁTIS', l1: 'SIMULADOR DE', l2: 'AMPLIFICADOR', q: 'Category:Marshall amplifiers', prefer: /amp|marshall/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'plugin-de-reverb-gratis': { kicker: 'HOME STUDIO · GRÁTIS', l1: 'PLUGIN DE', l2: 'REVERB', q: 'Category:Interiors of concert halls', prefer: /hall|auditorium|theatre|theater|church/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'ir-de-guitarra': { kicker: 'HOME STUDIO · GUIA', l1: 'IR DE', l2: 'GUITARRA', q: 'Category:Guitar speaker cabinets', prefer: /cabinet|amp|microphone|speaker/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'plugin-de-delay-gratis': { kicker: 'HOME STUDIO · GRÁTIS', l1: 'PLUGIN DE', l2: 'DELAY', q: 'delay pedal guitar', prefer: /pedal|delay|effect/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'plugin-compressor-gratis': { kicker: 'HOME STUDIO · GRÁTIS', l1: 'PLUGIN', l2: 'COMPRESSOR', q: 'audio compressor rack', prefer: /compressor|rack|1176|la-2a|limiter/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'como-usar-vst-no-reaper': { kicker: 'HOME STUDIO · PASSO A PASSO', l1: 'COMO USAR VST', l2: 'NO REAPER', q: 'Category:Recording studios', prefer: /studio|desk|console|computer/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'melhor-daw-gratuita': { kicker: 'HOME STUDIO · GRÁTIS', l1: 'MELHOR DAW', l2: 'GRATUITA', q: 'mixing console', prefer: /studio|recording|mixing|desk/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'plugin-para-baixo': { kicker: 'HOME STUDIO · BAIXO', l1: 'PLUGIN PARA', l2: 'BAIXO', q: 'Category:Fender Precision Bass', prefer: /bass/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'plugin-de-distorcao-gratis': { kicker: 'HOME STUDIO · GRÁTIS', l1: 'PLUGIN DE', l2: 'DISTORÇÃO', q: 'guitar effects pedals', prefer: /pedal|overdrive|distortion|fuzz|effect/i, avoid: /logo|\bperson\b|people|\bman\b|woman|girl|\bboy\b|painting|stamp|museum|diagram|svg|\bmap\b/i },
  'tipos-de-cabos-de-audio': { kicker: 'GUIA · COM SANTO ANGELO', l1: 'CABOS DE ÁUDIO', l2: 'P10, XLR, P2 E CAIXA', q: 'XLR connector', prefer: /xlr|cable|connector/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|diagram|svg|computer|network|ethernet|usb|hdmi/i },
  'humble-duck-amplifier': { kicker: 'PLUGIN · HOME STUDIO', l1: 'HUMBLE DUCK', l2: 'AMP VALVULADO POR US$ 9', q: 'guitar amplifier vacuum tubes glowing', prefer: /tube|valve|röhre/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|radio|television|diagram|svg|fender|marshall|vox|mesa/i },
  'teclas-de-volume-mac-interface-de-audio': { kicker: 'HOME STUDIO · MAC', l1: 'VOLUME DO MAC', l2: 'NA INTERFACE DE ÁUDIO', q: 'MacBook keyboard close-up', prefer: /keyboard|macbook|keys/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|diagram|svg|piano|synth|midi|organ/i },
  'boss-gt-1-app-vibe-station': { kicker: 'PEDALEIRA · APP', l1: 'BOSS GT-1', l2: 'EDITADA PELO CELULAR', q: 'guitar effects pedalboard floor', prefer: /pedalboard|pedal.?board|effects/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|boss|GT-|zoom|line.?6|helix|digitech|electro.?harmonix|ehx|mxr|dunlop|vox|korg|fender|diagram|svg|synth|massygo/i },
  // Lote 2026-12-02
  'melhor-guitarra-ate-4000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: 'GUITARRA', l2: 'ATÉ R$ 4.000', q: 'sunburst electric guitar body pickups', prefer: /strat|sunburst|guitar body|pickup/i, avoid: /playing|player|guitarist|surfboard|logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|bass|amp/i },
  'melhor-amplificador-de-guitarra-ate-2000-reais': { kicker: 'AMPLIFICADORES · 2027', l1: 'AMPLIFICADOR', l2: 'ATÉ R$ 2.000', q: 'guitar combo amplifier', prefer: /amp|combo/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|bass|car|stereo|hifi/i },
  'melhor-pedaleira-ate-2000-reais': { kicker: 'PEDAIS · 2027', l1: 'PEDALEIRA', l2: 'ATÉ R$ 2.000', q: 'Boss multi-effects guitar processor', prefer: /boss|multi.?effect|processor|zoom|line 6|pod/i, avoid: /amp|stack|peavey|logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|car|bicycle|piano|organ/i },
  'melhor-interface-de-audio-ate-2000-reais': { kicker: 'HOME STUDIO · 2027', l1: 'INTERFACE', l2: 'ATÉ R$ 2.000', q: 'audio interface recording', prefer: /interface|scarlett|audio/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|diagram|svg|screenshot/i },
  'melhor-cavaquinho-ate-1000-reais': { kicker: 'SAMBA · PAGODE', l1: 'CAVAQUINHO', l2: 'ATÉ R$ 1.000', q: 'cavaquinho', prefer: /cavaquinho|cavaco/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|player|festival/i },
  'melhor-monitor-de-referencia-ate-1500-reais': { kicker: 'HOME STUDIO · 2027', l1: 'MONITOR', l2: 'ATÉ R$ 1.500', q: 'studio monitor speakers', prefer: /monitor|speaker/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|computer|lcd|display|screen|lizard/i },
  'melhor-pedal-de-overdrive-ate-300-reais': { kicker: 'PEDAIS · 2027', l1: 'OVERDRIVE', l2: 'ATÉ R$ 300', q: 'overdrive guitar pedal', prefer: /overdrive|drive|tube screamer/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|car|bicycle/i },
  'melhor-cajon-ate-500-reais': { kicker: 'PERCUSSÃO · GUIA 2027', l1: 'CAJÓN', l2: 'ATÉ R$ 500', q: 'cajon', prefer: /caj[oó]n/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|player|festival|street/i },
  'melhor-afinador-de-guitarra': { kicker: 'ACESSÓRIOS · GUIA 2027', l1: 'AFINADOR', l2: 'DE GUITARRA', q: 'guitar tuner pedal', prefer: /tuner/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|piano|fork|car|radio/i },
  'melhor-controlador-midi-ate-1000-reais': { kicker: 'HOME STUDIO · 2027', l1: 'CONTROLADOR', l2: 'MIDI ATÉ R$ 1.000', q: 'MIDI keyboard controller', prefer: /midi|keyboard|controller/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|computer keyboard|typewriter|qwerty/i },
  'melhor-controladora-dj-ate-2000-reais': { kicker: 'DJ · GUIA 2027', l1: 'CONTROLADORA DJ', l2: 'ATÉ R$ 2.000', q: 'DJ controller mixer', prefer: /controller|dj|mixer|numark|pioneer|hercules/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|game|xbox|playstation|nintendo|festival|crowd|denon dn-hc4500/i },
  'melhor-amplificador-de-baixo-ate-500-reais': { kicker: 'BAIXO · AMPLIFICADOR', l1: 'AMP DE BAIXO', l2: 'ATÉ R$ 500', q: 'bass guitar amplifier', prefer: /bass amp|bass combo|bass amplifier|practice amp|bass/i, avoid: /logo|person|people|man|woman|concert|band|fish|circuit|schematic|marshall bass amp mb b30|festival|crowd/i },
  // Lote 2026-12-04
  'melhor-violao-eletroacustico-ate-1000-reais': { kicker: 'VIOLÃO · GUIA 2027', l1: 'ELETROACÚSTICO', l2: 'ATÉ R$ 1.000', q: 'cutaway acoustic electric guitar', prefer: /cutaway|acoustic|electro|takamine|yamaha/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|electric guitar solid|bass|ukulele|playing|player/i },
  'melhor-violao-eletroacustico-ate-2000-reais': { kicker: 'VIOLÃO · GUIA 2027', l1: 'ELETROACÚSTICO', l2: 'ATÉ R$ 2.000', q: 'acoustic guitar cutaway spruce', prefer: /acoustic|cutaway|spruce|dreadnought/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|bass|ukulele|playing|player|classical/i },
  'melhor-violao-ate-5000-reais': { kicker: 'VIOLÃO · TAMPO MACIÇO', l1: 'VIOLÃO', l2: 'ATÉ R$ 5.000', q: 'acoustic guitar soundhole rosette', prefer: /soundhole|rosette|acoustic|martin|taylor|takamine/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|bass|ukulele|playing|player|electric/i },
  'melhor-baixo-ate-5000-reais': { kicker: 'BAIXO · GUIA 2027', l1: 'BAIXO', l2: 'ATÉ R$ 5.000', q: 'electric bass guitar body pickups', prefer: /bass|jazz bass|precision/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|fish|amp|amplifier|playing|player|double bass|contrabass/i },
  'melhor-teclado-ate-5000-reais': { kicker: 'TECLADO · GUIA 2027', l1: 'TECLADO', l2: 'ATÉ R$ 5.000', q: 'Yamaha synthesizer keyboard', prefer: /synth|keyboard|yamaha|roland|korg/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|computer keyboard|typewriter|qwerty|watch|casio f-91|calculator|organ pipe/i },
  'melhor-microfone-ate-1000-reais': { kicker: 'MICROFONES · 2027', l1: 'MICROFONE', l2: 'ATÉ R$ 1.000', q: 'condenser studio microphone', prefer: /condenser|microphone|mic/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|singer|speaker|podium|politician|press/i },
  'melhor-violino-ate-2000-reais': { kicker: 'VIOLINO · GUIA 2027', l1: 'VIOLINO', l2: 'ATÉ R$ 2.000', q: 'violin f-holes scroll', prefer: /violin|fiddle/i, avoid: /bow|logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|violinist|orchestra|playing|player|cello|viola da/i },
  'melhor-pedaleira-ate-500-reais': { kicker: 'PEDAIS · 2027', l1: 'PEDALEIRA', l2: 'ATÉ R$ 500', q: 'guitar effects pedal board', prefer: /pedal|effect|multi/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|car|bicycle|piano|organ|sewing/i },
  'melhor-amplificador-de-guitarra-ate-3000-reais': { kicker: 'AMPLIFICADORES · 2027', l1: 'AMPLIFICADOR', l2: 'ATÉ R$ 3.000', q: 'guitar amplifier combo stage', prefer: /amp|combo|amplifier/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|bass|car|stereo|hifi|radio/i },
  'melhor-guitarra-ate-10000-reais': { kicker: 'GUITARRA · GUIA 2027', l1: 'GUITARRA', l2: 'ATÉ R$ 10.000', q: 'Fender Stratocaster guitar body', prefer: /stratocaster|les paul|guitar body|strat/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|playing|player|guitarist|bass|amp|surfboard/i },
  // Lote 2026-12-05
  'melhor-zabumba': { kicker: 'PERCUSSÃO · GUIA 2027', l1: 'ZABUMBA', l2: 'QUAL COMPRAR', q: 'Zabumba do Boi de Guimarães', prefer: /A Zabumba do Boi/i, avoid: /logo|person|people|man|woman|girl|boy|band|concert|painting|stamp|museum|festival|crowd|playing|player|drum kit|drumset/i },
  // Lote 2026-12-06
  'melhor-berimbau': { kicker: 'PERCUSSÃO · GUIA 2027', l1: 'BERIMBAU', l2: 'QUAL COMPRAR', q: 'Berimbau 2010 4331674127', prefer: /Berimbau 2010/i, avoid: /logo|stamp|painting|museum/i },
  'melhor-triangulo': { kicker: 'PERCUSSÃO · FORRÓ', l1: 'TRIÂNGULO', l2: 'QUAL COMPRAR', q: 'Triangle 001', prefer: /Triangle 001/i, avoid: /logo|stamp|painting|museum|church|kirche/i },
  'melhor-xilofone-infantil': { kicker: 'PERCUSSÃO · INFANTIL', l1: 'XILOFONE', l2: 'INFANTIL', q: 'Toy xylophone', prefer: /Toy xylophone/i, avoid: /logo|stamp|painting|museum/i },
  'melhor-pandeiro-profissional': { kicker: 'SAMBA · CHORO', l1: 'PANDEIRO', l2: 'PROFISSIONAL', q: 'Pandeiro2', prefer: /Pandeiro2/i, avoid: /logo|stamp|painting|museum|30-09/i },
  'melhor-tamborim': { kicker: 'CARNAVAL · SAMBA', l1: 'TAMBORIM', l2: 'QUAL COMPRAR', q: 'Tamborim', prefer: /File:Tamborim\.JPG/i, avoid: /logo|stamp|painting|museum|Ouro|svg/i },
  'preco-de-pandeiro': { kicker: 'PERCUSSÃO · PREÇOS', l1: 'PREÇO DE', l2: 'PANDEIRO', q: 'Pandeiro3', prefer: /Pandeiro3/i, avoid: /logo|stamp|painting|museum/i },
  'melhor-agogo': { kicker: 'SAMBA · CAPOEIRA', l1: 'AGOGÔ', l2: 'QUAL COMPRAR', q: 'AgogoChrome-2tons', prefer: /AgogoChrome/i, avoid: /logo|stamp|painting|museum/i },
  'notas-do-violao': { kicker: 'TÉCNICA E TEORIA', l1: 'NOTAS DO', l2: 'VIOLÃO', q: 'classical guitar neck', prefer: /neck|fret|classical/i, avoid: /logo|stamp|painting|museum|electric/i },
  'escala-pentatonica-maior': { kicker: 'TÉCNICA E TEORIA', l1: 'PENTATÔNICA', l2: 'MAIOR', q: 'electric guitar playing close-up', prefer: /playing|solo|hand|fret/i, avoid: /logo|stamp|painting|museum|bass|workshop|acoustic/i },
  'melhor-microfone-de-lapela': { kicker: 'MICROFONES · GUIA 2027', l1: 'MICROFONE', l2: 'DE LAPELA', q: 'lavalier microphone', prefer: /lavalier|lapel|clip/i, avoid: /logo|stamp|painting|museum|diagram/i },
  'caixa-de-som-datrel-e-boa': { kicker: 'SOM · MARCAS', l1: 'CAIXA DATREL', l2: 'É BOA?', q: 'PA speakers', prefer: /Show room pa speaker/i, avoid: /OSCE|Speaker of|Moustapha|Cycling|Bose|HABS/i },
  'amplificador-datrel-e-bom': { kicker: 'AMPLIFICADORES · MARCAS', l1: 'DATREL', l2: 'É BOM?', q: 'PA speakers', prefer: /Show room pa speaker/i, avoid: /OSCE|Speaker of|Moustapha|Cycling|Bose|HABS/i },
  'amplificador-de-potencia-datrel': { kicker: 'SOM · MARCAS', l1: 'AMPLIFICADOR', l2: 'DE POTÊNCIA', q: 'power amplifier rack audio', prefer: /power amplifier|amplifier rack|rack/i, avoid: /logo|crown|qsc|yamaha|behringer|person|people|man|woman|girl|boy|crowd|guitar|radio|computer|server/i },
  'melhor-mesa-de-som-digital': { kicker: 'ÁUDIO · GUIA 2027', l1: 'MESA DE SOM', l2: 'DIGITAL', q: 'digital mixing console', prefer: /digital|console|mixer|desk|behringer|soundcraft|yamaha|midas/i, avoid: /logo|person|people|man|woman|girl|boy|painting|stamp|museum|diagram|crowd|festival/i },
  'melhor-pedaleira-profissional': { kicker: 'PEDALEIRAS · GUIA 2027', l1: 'PEDALEIRA', l2: 'PROFISSIONAL', q: 'guitar multi-effects pedal', prefer: /multi|effects|processor|helix|boss gt|zoom g|pedalboard|line 6/i, avoid: /amp|stack|peavey|logo|person|people|man|woman|girl|boy|painting|stamp|museum|diagram|crowd|festival|synth/i },
  'hyperx-quadcast-e-bom': { kicker: 'MICROFONES · REVIEW', l1: 'HYPERX QUADCAST', l2: 'É BOM?', q: 'usb condenser microphone desk', prefer: /usb|condenser|microphone|podcast|stream/i, avoid: /logo|stamp|painting|museum|diagram|svg|person|woman|man/i },
  'melhor-guitarra-headless': { kicker: 'GUITARRAS · GUIA 2027', l1: 'GUITARRA', l2: 'HEADLESS', q: 'headless guitar', prefer: /headless|strandberg|steinberger/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'violao-tagima-dallas-e-bom': { kicker: 'VIOLÕES · REVIEW', l1: 'TAGIMA DALLAS', l2: 'É BOM?', q: 'acoustic guitar cutaway steel string', prefer: /acoustic|cutaway|steel/i, avoid: /logo|stamp|painting|museum|diagram|svg|electric|classical/i },
  'guitarra-gretsch-e-boa': { kicker: 'GUITARRAS · REVIEW', l1: 'GRETSCH', l2: 'É BOA?', q: 'Gretsch guitar', prefer: /gretsch/i, avoid: /logo|stamp|painting|museum|diagram|svg|amp/i },
  'guitarra-rosa': { kicker: 'GUITARRAS · GUIA 2027', l1: 'GUITARRA', l2: 'ROSA', q: 'pink Fender Stratocaster', prefer: /pink/i, avoid: /logo|stamp|painting|museum|diagram|svg|floyd|rack|amp/i },
  'rastilho-de-violao': { kicker: 'VIOLÃO · MANUTENÇÃO', l1: 'RASTILHO', l2: 'DE VIOLÃO', q: 'acoustic guitar bridge saddle', prefer: /bridge|saddle|bone/i, avoid: /logo|stamp|painting|museum|diagram|svg|electric/i },
  'melhor-sax-tenor': { kicker: 'SOPROS · GUIA 2027', l1: 'SAX TENOR', l2: 'QUAL COMPRAR', q: 'tenor saxophone', prefer: /tenor sax|tenor saxophone/i, avoid: /logo|stamp|painting|museum|diagram|svg|person|player|playing|concert/i },
  'baixo-fretless': { kicker: 'BAIXO · GUIA 2027', l1: 'BAIXO', l2: 'FRETLESS', q: 'fretless bass guitar', prefer: /fretless/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'melhor-violino-profissional': { kicker: 'CORDAS · GUIA 2027', l1: 'VIOLINO', l2: 'PROFISSIONAL', q: 'violin', prefer: /File:Violin/i, avoid: /logo|stamp|painting|museum|diagram|svg|person|player|orchestra|guitar|booth|namm|bass/i },
  'preco-de-guitarra': { kicker: 'GUITARRAS · PREÇOS', l1: 'PREÇO DE', l2: 'GUITARRA', q: 'electric guitars wall shop', prefer: /guitars|shop|store|wall/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'escala-menor-natural': { kicker: 'TEORIA · ESCALAS', l1: 'ESCALA MENOR', l2: 'NATURAL', q: 'electric guitar neck frets', prefer: /guitar|neck|fret/i, avoid: /logo|stamp|painting|museum|diagram|svg|tuning|segmented|chart|png/i },
  'escala-menor-harmonica': { kicker: 'TEORIA · ESCALAS', l1: 'ESCALA MENOR', l2: 'HARMÔNICA', q: 'guitarist playing electric guitar', prefer: /guitar|playing/i, avoid: /logo|stamp|painting|museum|diagram|svg|tuning|chart|png/i },
  'circulo-das-quintas': { kicker: 'TEORIA · HARMONIA', l1: 'CÍRCULO DAS', l2: 'QUINTAS', q: 'sheet music piano', prefer: /sheet|score|music/i, avoid: /logo|stamp|painting|museum|diagram|svg|circle/i },
  'o-que-e-triade': { kicker: 'TEORIA · ACORDES', l1: 'O QUE É', l2: 'TRÍADE', q: 'guitar chord hand', prefer: /chord|hand|fret/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'guitarra-jaguar': { kicker: 'GUITARRAS · GUIA 2027', l1: 'GUITARRA', l2: 'JAGUAR', q: 'Fender Jaguar guitar', prefer: /jaguar/i, avoid: /logo|stamp|painting|museum|diagram|svg|car|cat|animal/i },
  'gibson-es-335': { kicker: 'GUITARRAS · GUIA 2027', l1: 'GIBSON', l2: 'ES-335', q: 'Gibson ES-335', prefer: /ES-?335|semi/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'tipos-de-ukulele': { kicker: 'UKULELE · GUIA', l1: 'TIPOS DE', l2: 'UKULELE', q: 'ukuleles', prefer: /ukulele/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'violao-3-4': { kicker: 'VIOLÃO · GUIA 2027', l1: 'VIOLÃO', l2: '3/4', q: 'classical guitar child', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|electric/i },
  'acessorios-para-guitarra': { kicker: 'ACESSÓRIOS · GUIA 2027', l1: 'ACESSÓRIOS', l2: 'PARA GUITARRA', q: 'guitar picks cable strap', prefer: /pick|cable|strap|accessor/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'instrumentos-de-corda': { kicker: 'INSTRUMENTOS · GUIA', l1: 'INSTRUMENTOS', l2: 'DE CORDA', q: 'string instruments', prefer: /string|violin|instrument/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'boss-gt-1-e-boa': { kicker: 'PEDAIS · REVIEW', l1: 'BOSS GT-1', l2: 'É BOA?', q: 'guitar pedalboard', prefer: /guitar|pedalboard/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|POG|EH |electro|ehx|big muff|organ|console/i },
  'suporte-para-guitarra': { kicker: 'ACESSÓRIOS · GUIA 2027', l1: 'SUPORTE PARA', l2: 'GUITARRA', q: 'guitars hanging wall', prefer: /guitar|wall|hang/i, avoid: /logo|stamp|painting|museum|diagram|svg/i },
  'como-afinar-baixo': { kicker: 'TUTORIAL', l1: 'COMO AFINAR', l2: 'O BAIXO', q: 'bass guitarist concert', prefer: /bass/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|double bass|contrabass|cello/i },
  'notas-do-ukulele': { kicker: 'TEORIA', l1: 'NOTAS DO', l2: 'UKULELE', q: 'ukulele', prefer: /ukulele/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|chord chart|spinning|magnesium/i },
  'guitarra-epiphone-e-boa': { kicker: 'GUITARRAS · GUIA 2027', l1: 'GUITARRA EPIPHONE', l2: 'É BOA?', q: 'electric guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|case|ibanez/i },
  'ukulele-mahalo-e-bom': { kicker: 'UKULELE · GUIA 2027', l1: 'UKULELE MAHALO', l2: 'É BOM?', q: 'soprano ukulele', prefer: /ukulele/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium|mahogany wood, variant/i },
  'ordem-das-cordas-do-violao': { kicker: 'TEORIA', l1: 'ORDEM DAS CORDAS', l2: 'DO VIOLÃO', q: 'acoustic guitar strings', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|electric|ukulele|spinning|magnesium/i },
  'partes-do-violao': { kicker: 'INICIANTES', l1: 'PARTES DO', l2: 'VIOLÃO', q: 'Modern Classical Guitar', prefer: /classical guitar 121/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|electric|player/i },
  'campo-harmonico-de-do-maior': { kicker: 'TEORIA', l1: 'CAMPO HARMÔNICO', l2: 'DE DÓ MAIOR', q: 'classical guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'modo-dorico': { kicker: 'TEORIA', l1: 'MODO', l2: 'DÓRICO', q: 'electric guitar fretboard', prefer: /guitar|fret/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'modo-frigio': { kicker: 'TEORIA', l1: 'MODO', l2: 'FRÍGIO', q: 'flamenco guitar', prefer: /guitar|flamenco/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'modo-mixolidio': { kicker: 'TEORIA', l1: 'MODO', l2: 'MIXOLÍDIO', q: 'electric guitar player', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'escala-cromatica': { kicker: 'TÉCNICA E TEORIA', l1: 'ESCALA', l2: 'CROMÁTICA', q: 'electric guitar fretboard', prefer: /strat|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'escala-blues': { kicker: 'TÉCNICA E TEORIA', l1: 'ESCALA', l2: 'BLUES', q: 'guitar player', prefer: /blues|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'cavalete-de-violao': { kicker: 'VIOLÃO', l1: 'CAVALETE', l2: 'DE VIOLÃO', q: 'acoustic guitar', prefer: /bridge|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'tarraxa-de-guitarra': { kicker: 'ACESSÓRIOS', l1: 'TARRAXA', l2: 'DE GUITARRA', q: 'guitar headstock', prefer: /headstock|tuner|machine/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'tablatura-de-violao-para-iniciantes': { kicker: 'INICIANTES', l1: 'TABLATURA DE', l2: 'VIOLÃO', q: 'person playing acoustic guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'o-que-e-captador': { kicker: 'GUITARRA', l1: 'O QUE É', l2: 'CAPTADOR', q: 'humbucker', prefer: /pickup|humbucker/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'como-aprender-violao-sozinho': { kicker: 'APRENDER', l1: 'COMO APRENDER', l2: 'VIOLÃO SOZINHO', q: 'acoustic guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|navy|crowd|electric guitar|concert|stage/i },
  'como-aprender-a-cantar': { kicker: 'APRENDER', l1: 'COMO APRENDER', l2: 'A CANTAR', q: 'Shure SM58', prefer: /sm58|microphone/i, avoid: /logo|diagram|svg/i },
  'modo-lidio': { kicker: 'TEORIA', l1: 'MODO', l2: 'LÍDIO', q: 'guitarist concert', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'modo-locrio': { kicker: 'TEORIA', l1: 'MODO', l2: 'LÓCRIO', q: 'heavy metal guitarist', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'modo-jonio': { kicker: 'TEORIA', l1: 'MODO', l2: 'JÔNIO', q: 'folk guitarist', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'escala-menor-melodica': { kicker: 'TÉCNICA E TEORIA', l1: 'ESCALA MENOR', l2: 'MELÓDICA', q: 'jazz guitarist', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'jackson-dinky-e-boa': { kicker: 'GUITARRA', l1: 'JACKSON', l2: 'DINKY', q: 'jackson guitar concert', prefer: /jackson|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'ibanez-rg-e-boa': { kicker: 'GUITARRA', l1: 'IBANEZ RG', l2: 'É BOA?', q: 'ibanez guitarist', prefer: /ibanez|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'tagima-les-paul-e-boa': { kicker: 'GUITARRA', l1: 'LES PAUL', l2: 'TAGIMA', q: 'epiphone les paul', prefer: /epiphone|paul/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'epiphone-es-335-vale-a-pena': { kicker: 'GUITARRA', l1: 'EPIPHONE', l2: 'ES-335', q: 'semi-hollow guitar', prefer: /guitar|335|semi/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'diferenca-entre-guitarra-e-baixo': { kicker: 'GUITARRA', l1: 'GUITARRA', l2: 'OU BAIXO', q: 'rock band concert bass', prefer: /bass|band/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'quantas-casas-tem-uma-guitarra': { kicker: 'GUITARRA', l1: 'QUANTAS CASAS', l2: 'TEM A GUITARRA', q: 'guitar neck frets', prefer: /neck|fret|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'dicionario-de-acordes-de-violao': { kicker: 'TÉCNICA E TEORIA', l1: 'DICIONÁRIO', l2: 'DE ACORDES', q: 'classical guitar chord hand', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'frequencia-das-cordas-do-violao': { kicker: 'TÉCNICA E TEORIA', l1: 'FREQUÊNCIA', l2: 'DAS CORDAS', q: 'acoustic guitar soundhole', prefer: /acoustic|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'nomes-de-instrumentos-musicais': { kicker: 'INSTRUMENTOS', l1: 'NOMES DOS', l2: 'INSTRUMENTOS', q: 'musical instruments collection', prefer: /instrument/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'violao-acustico-ou-eletroacustico': { kicker: 'VIOLÃO', l1: 'ACÚSTICO OU', l2: 'ELETROACÚSTICO', q: 'acoustic guitar performer stage', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'yamaha-revstar-e-boa': { kicker: 'GUITARRA', l1: 'YAMAHA', l2: 'REVSTAR', q: 'guitarist live concert stage', prefer: /revstar|yamaha|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'emg-81-85-vale-a-pena': { kicker: 'CAPTADOR', l1: 'EMG 81', l2: 'E 85', q: 'heavy metal guitarist', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'como-pendurar-violao-na-parede': { kicker: 'VIOLÃO', l1: 'VIOLÃO', l2: 'NA PAREDE', q: 'guitars hanging wall shop', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'tagima-tg-520-e-boa': { kicker: 'GUITARRA', l1: 'TAGIMA', l2: 'TG-520', q: 'guitarist concert guitar', prefer: /Bearded guitar concert/i, avoid: /logo|svg/i },
  'yamaha-pacifica-112v-e-boa': { kicker: 'GUITARRA', l1: 'PACIFICA', l2: '112V', q: 'yamaha pacifica guitar', prefer: /pacifica|yamaha|guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'sistema-caged': { kicker: 'TEORIA', l1: 'SISTEMA', l2: 'CAGED', q: 'Slide guitar', prefer: /^File:Slide guitar\.jpg$/i, avoid: /logo|svg/i },
  'como-improvisar-na-guitarra': { kicker: 'TÉCNICA', l1: 'COMO', l2: 'IMPROVISAR', q: 'Deep Purple MN Gredos', prefer: /Gredos - 01/i, avoid: /logo|svg/i },
  'guitarras-famosas': { kicker: 'HISTÓRIA', l1: 'GUITARRAS', l2: 'FAMOSAS', q: 'James Trussart Custom Guitars NAMM', prefer: /Trussart/i, avoid: /logo|svg/i },
  'quantas-cordas-tem-a-viola': { kicker: 'VIOLA', l1: 'VIOLA', l2: '10 CORDAS', q: 'viola caipira', prefer: /viola|caipira/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'tipos-de-ponte-de-guitarra': { kicker: 'GUITARRA', l1: 'TIPOS DE', l2: 'PONTE', q: 'Ponte Floyd rose', prefer: /floyd/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'notas-do-baixo': { kicker: 'TEORIA', l1: 'NOTAS DO', l2: 'BAIXO', q: 'bassist playing bass guitar', prefer: /bass/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|double bass|contrabass|upright|spinning|magnesium|fish/i },
  'intervalos-musicais': { kicker: 'TÉCNICA E TEORIA', l1: 'INTERVALOS', l2: 'MUSICAIS', q: 'musical score', prefer: /score|music/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'acordes-diminutos': { kicker: 'TÉCNICA E TEORIA', l1: 'ACORDES', l2: 'DIMINUTOS', q: 'classical guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'acordes-suspensos': { kicker: 'TÉCNICA E TEORIA', l1: 'ACORDES', l2: 'SUSPENSOS', q: 'singer songwriter guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'formatos-de-guitarra': { kicker: 'GUITARRA', l1: 'FORMATOS', l2: 'DE GUITARRA', q: 'electric guitars wall', prefer: /guitars/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'diferenca-entre-viola-e-violao': { kicker: 'VIOLÃO', l1: 'VIOLA', l2: 'OU VIOLÃO', q: 'viola caipira', prefer: /viola/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'escala-diminuta': { kicker: 'TÉCNICA E TEORIA', l1: 'ESCALA', l2: 'DIMINUTA', q: 'archtop guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|spinning|magnesium/i },
  'guitarras-mais-caras-do-mundo': { kicker: 'GUITARRA', l1: 'GUITARRAS MAIS', l2: 'CARAS DO MUNDO', q: 'guitar museum exhibit', prefer: /guitar/i, avoid: /logo|stamp|diagram|svg|png/i },
  'como-aprender-teclado-sozinho': { kicker: 'APRENDER', l1: 'COMO APRENDER', l2: 'TECLADO SOZINHO', q: 'Korg digital piano', prefer: /Korg digital piano/i, avoid: /watch|F-91|calculator|logo|stamp|painting|museum|diagram|svg|png|computer|typewriter|organ pipes/i },
  'como-aprender-cavaquinho': { kicker: 'APRENDER', l1: 'COMO APRENDER', l2: 'CAVAQUINHO', q: 'cavaquinho', prefer: /cavaquinho|cavaco/i, avoid: /logo|stamp|painting|museum|diagram|svg|png/i },
  'como-tocar-pandeiro': { kicker: 'APRENDER', l1: 'COMO TOCAR', l2: 'PANDEIRO', q: 'pandeiro', prefer: /pandeiro|tambourine/i, avoid: /logo|stamp|painting|museum|diagram|svg|png/i },
  'quanto-tempo-para-aprender-violao': { kicker: 'APRENDER', l1: 'QUANTO TEMPO PARA', l2: 'APRENDER VIOLÃO', q: 'acoustic guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|navy|crowd|electric guitar|concert|stage/i },
  'como-ler-partitura': { kicker: 'APRENDER', l1: 'COMO LER', l2: 'PARTITURA', q: 'sheet music', prefer: /sheet|music|score/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|djvu|manuscript|tif/i },
  'como-produzir-musica-em-casa': { kicker: 'APRENDER', l1: 'PRODUZIR MÚSICA', l2: 'EM CASA', q: 'home recording', prefer: /recording|studio/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|wright|house|building/i },
  'curso-de-violao-online': { kicker: 'APRENDER', l1: 'CURSO DE VIOLÃO', l2: 'ONLINE', q: 'acoustic guitar', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|navy|crowd|electric guitar/i },
  'guitarra-phoenix-e-boa': { kicker: 'GUITARRA', l1: 'GUITARRA', l2: 'PHOENIX', q: 'Category:Electric guitars', prefer: /guitar/i, avoid: /fender|gibson|ibanez|logo|stamp|painting|museum|diagram|svg|png|bass/i },
  'boya-by-mm1-e-bom': { kicker: 'MICROFONE', l1: 'BOYA', l2: 'BY-MM1', q: 'Category:Shotgun microphones', prefer: /microphone|mic/i, avoid: /logo|stamp|painting|museum|diagram|svg|png/i },
  'ukulele-makanu-e-bom': { kicker: 'UKULELE', l1: 'UKULELE', l2: 'MAKANU', q: 'Category:Ukulele players', prefer: /ukulele/i, avoid: /boy|portrait|logo|stamp|painting|museum|diagram|svg|png/i },
  'clarinete-vogga-e-bom': { kicker: 'SOPRO', l1: 'CLARINETE', l2: 'VOGGA', q: 'Category:Clarinetists', prefer: /clarinet/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|bass clarinet/i },
  'roland-e-x10-e-bom': { kicker: 'TECLADO', l1: 'ROLAND', l2: 'E-X10', q: 'Category:Electronic keyboards', prefer: /Electronickeyboard|Donniewittkeyboard|Digital Keyboard/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'yamaha-psr-e383-e-bom': { kicker: 'TECLADO', l1: 'YAMAHA', l2: 'PSR-E383', q: 'Category:Electronic keyboards', prefer: /PSR-E303/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'casio-ct-s300-e-bom': { kicker: 'TECLADO', l1: 'CASIO', l2: 'CT-S300', q: 'Category:Casiotone', prefer: /CTK 2200|CTK-7200 .2012. - 2015/i, avoid: /calculator|watch|logo|stamp|museum|diagram|svg|png|pdf/i },
  'yamaha-p-45-e-bom': { kicker: 'PIANO DIGITAL', l1: 'YAMAHA', l2: 'P-45', q: 'File:Pianoles.JPG', prefer: /./i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'yamaha-p-225-e-bom': { kicker: 'PIANO DIGITAL', l1: 'YAMAHA', l2: 'P-225', q: 'Category:Digital pianos', prefer: /Motevaseli pianist|Digital piano and player/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'casio-cdp-s110-e-bom': { kicker: 'PIANO DIGITAL', l1: 'CASIO', l2: 'CDP-S110', q: 'Category:Casio digital pianos', prefer: /casio|privia|piano/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'pioneer-ddj-flx4-e-boa': { kicker: 'DJ', l1: 'PIONEER', l2: 'DDJ-FLX4', q: 'File:Pioneer DDJ-SX, 2x MacBook Pro, and Arturia Minilab (2015-05-22 16.00.21 by Jan-Willem Reusin).jpg', prefer: /./i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'soundcraft-ui24r-ou-behringer-xr18': { kicker: 'MESA DIGITAL', l1: 'UI24R', l2: 'OU XR18', q: 'Category:Mixing consoles', prefer: /COMIDAY|Midas au/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'fender-rumble-25-ou-100': { kicker: 'AMPLIFICADOR', l1: 'RUMBLE 25', l2: 'OU 100', q: 'Category:Bass guitarists', prefer: /Bass guitar player on stage|Edmond Gilmore/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'nux-dm-210-e-boa': { kicker: 'BATERIA', l1: 'NUX', l2: 'DM-210', q: 'Category:Electronic drum kits', prefer: /drum/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf|harpsichord|organ pipes/i },
  'hollyland-lark-m2-e-bom': { kicker: 'LAPELA SEM FIO', l1: 'HOLLYLAND', l2: 'LARK M2', q: 'Category:Lavalier microphones', prefer: /Boya Dual|Lavalier mikrofon/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'audio-technica-ath-m40x-e-bom': { kicker: 'FONE DE ESTÚDIO', l1: 'AUDIO-TECHNICA', l2: 'ATH-M40x', q: 'Category:Audio-Technica headphones', prefer: /ATH-M50 Headphones|Audio Technica headphones 01/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'sony-mdr-7506-e-bom': { kicker: 'FONE DE ESTÚDIO', l1: 'SONY', l2: 'MDR-7506', q: 'Category:Sony MDR-7506', prefer: /20100706|7615|headphones/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'casio-ct-s100-ou-ct-s200': { kicker: 'TECLADO CASIO', l1: 'CT-S100', l2: 'OU CT-S200', q: 'Category:Casiotone', prefer: /CTK-7200 .2012. - 2015|WK-200/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'arturia-keylab-essential-61-e-bom': { kicker: 'CONTROLADOR', l1: 'ARTURIA', l2: 'KEYLAB 61', q: 'Category:Arturia', prefer: /Laboratory keyboards holded|KeyLab/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'shure-sm7b-vale-a-pena': { kicker: 'MICROFONE', l1: 'SHURE', l2: 'SM7B', q: 'File:Studio A broadcast area (4039602492).jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'yamaha-apx600-e-bom': { kicker: 'VIOLÃO', l1: 'YAMAHA', l2: 'APX600', q: 'File:Yamaha APX series headstock with small trademark - Stay awhile and listen (2013-11-06 20.55.56 by Johan Larsson).jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'roland-e-x20a-e-bom': { kicker: 'TECLADO', l1: 'ROLAND', l2: 'E-X20A', q: 'File:Johnny Rodrigues - foto ministração teclado.jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'donner-ded-70-e-boa': { kicker: 'BATERIA ELETRÔNICA', l1: 'DONNER', l2: 'DED-70', q: "File:V-Drums (drvinay's studio).jpg", crop: [0, 0, 0.86, 0.6], prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'boss-me-90-vale-a-pena': { kicker: 'PEDALEIRA', l1: 'BOSS', l2: 'ME-90', q: 'File:Guitar player using effects pedal.jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'm-vave-tank-b-e-boa': { kicker: 'PEDALEIRA DE BAIXO', l1: 'M-VAVE', l2: 'TANK-B', q: 'File:Rob Derhak moe. pedalboard Feb 2024.jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'behringer-umc404hd-e-boa': { kicker: 'INTERFACE', l1: 'BEHRINGER', l2: 'UMC404HD', q: 'File:Drum recording setup, Toot Toot in Mankku Studio.jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'tagima-tw-61-e-boa': { kicker: 'GUITARRA', l1: 'TAGIMA', l2: 'TW-61', q: 'File:A.J. Haynes & her Jazzmaster.jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'yamaha-mg12xu-ou-mg16xu': { kicker: 'MESA DE SOM', l1: 'MG12XU OU', l2: 'MG16XU', q: 'File:Yamaha MG20XU.jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'squier-debut-e-boa': { kicker: 'GUITARRA', l1: 'SQUIER', l2: 'DEBUT', q: 'File:Fender, Squier, and others @ SHG30.jpg', prefer: /./i, avoid: /logo|stamp|painting|diagram|svg|pdf/i },
  'yamaha-hs5-vale-a-pena': { kicker: 'MONITOR', l1: 'YAMAHA', l2: 'HS5', q: 'File:Ocean Way and Yamaha NS-10 Monitors at Audio Mix House, Studio B (13430242813).jpg', prefer: /Yamaha NS-10 Monitors/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'm-vave-cube-baby-e-boa': { kicker: 'PEDALEIRA', l1: 'M-VAVE', l2: 'CUBE BABY', q: 'File:Bogner pedals - new pedals - 2014 NAMM Show.jpg', prefer: /Bogner/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'soundcraft-ui16-e-boa': { kicker: 'MESA DIGITAL', l1: 'SOUNDCRAFT', l2: 'UI16', q: 'Category:Soundcraft', prefer: /engineer tweaking|FOH/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'behringer-um2-e-boa': { kicker: 'INTERFACE', l1: 'BEHRINGER', l2: 'UM2', q: 'File:Collegamento adat ottico.jpg', prefer: /Collegamento/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'casio-privia-px-5s-vale-a-pena': { kicker: 'PIANO DE PALCO', l1: 'CASIO', l2: 'PX-5S', q: 'Category:Casio Privia', prefer: /Capri|Casio booth/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'roland-xps-30-vale-a-pena': { kicker: 'SINTETIZADOR', l1: 'ROLAND', l2: 'XPS-30', q: 'Category:Roland synthesizers', prefer: /Geoff Downes 7043/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'casio-ct-x800-e-bom': { kicker: 'TECLADO', l1: 'CASIO', l2: 'CT-X800', q: 'Category:Electronic keyboards', prefer: /Casio CTK-530/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'focusrite-scarlett-solo-vale-a-pena': { kicker: 'INTERFACE', l1: 'SCARLETT', l2: 'SOLO', q: 'File:Focusrite Scarlett Studio - CM25 condenser microphone, HP60 studio monitor headphone, and 2i2 USB audio interface - 2014 NAMM Show (by Matt Vanacoro).jpg', prefer: /./i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'edifier-mr4-e-bom': { kicker: 'MONITOR', l1: 'EDIFIER', l2: 'MR4', q: 'File:PSI A21 and A17 studio monitors.jpg', prefer: /./i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'akai-mpk-mini-ou-arturia-minilab-3': { kicker: 'CONTROLADOR', l1: 'MPK MINI', l2: 'OU MINILAB 3', q: 'Category:MIDI controllers', prefer: /Arturia Minilab .2015/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'casio-lk-s250-e-bom': { kicker: 'TECLADO', l1: 'CASIO', l2: 'LK-S250', q: 'Category:Electronic keyboards', prefer: /Magic fingers/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'yamaha-mg10xu-e-boa': { kicker: 'MESA DE SOM', l1: 'YAMAHA', l2: 'MG10XU', q: 'Category:Yamaha mixers', prefer: /MG16XU/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'shure-sv100-e-bom': { kicker: 'MICROFONE', l1: 'SHURE', l2: 'SV100', q: 'Category:Shure microphones', prefer: /Jimbo Wallace|Caroline af/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'violino-eagle-ve441-e-bom': { kicker: 'VIOLINO', l1: 'EAGLE', l2: 'VE441', q: 'File:Dusty violin (Unsplash).jpg', prefer: /./i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'audio-technica-at2020-e-bom': { kicker: 'CONDENSADOR', l1: 'AUDIO-TECHNICA', l2: 'AT2020', q: 'Category:Audio-Technica microphones', prefer: /AT2020/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|pdf/i },
  'guitarra-jazzmaster': { kicker: 'GUITARRA', l1: 'GUITARRA', l2: 'JAZZMASTER', q: 'Category:Fender Jazzmaster', prefer: /jazzmaster/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|bass/i },
  'tagima-sixmart-e-boa': { kicker: 'GUITARRA', l1: 'TAGIMA', l2: 'SIXMART', q: 'Category:Electric guitars', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|bass/i },
  'violao-eletrico': { kicker: 'VIOLÃO', l1: 'VIOLÃO', l2: 'ELÉTRICO', q: 'Category:Acoustic guitars', prefer: /guitar/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|bass/i },
  'tipos-de-violao': { kicker: 'VIOLÃO', l1: 'TIPOS DE', l2: 'VIOLÃO', q: 'Category:Classical guitars', prefer: /guitars/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|electric|bass/i },
  'tamanho-da-guitarra': { kicker: 'GUITARRA', l1: 'TAMANHO DA', l2: 'GUITARRA', q: 'Category:Guitar shops', prefer: /guitars/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|bass/i },
  'madeiras-de-guitarra': { kicker: 'GUITARRA', l1: 'MADEIRAS DE', l2: 'GUITARRA', q: 'Category:Luthiers', prefer: /guitar|body|luthier/i, avoid: /logo|stamp|painting|museum|diagram|svg|png|violin|bass/i },
  'melhores-marcas-de-cavaquinho': { kicker: 'CAVAQUINHO · 2027', l1: 'MARCAS DE', l2: 'CAVAQUINHO', q: 'File:Cavaquinho2.JPG', prefer: /cavaquinho/i, avoid: /logo/i },
  // Lote 2026-12-27
  'curso-de-canto-online': { kicker: "CURSOS · 2026", l1: "CURSO DE CANTO", l2: "GRÁTIS OU PAGO?", q: "File:RiP2013 Paramore Hayley Williams 0003.jpg" },
  'curso-de-teclado-online': { kicker: "CURSOS · 2026", l1: "CURSO DE TECLADO", l2: "GRÁTIS OU PAGO?", q: "File:SAKURAKO - Piano lesson. (14640239969).jpg" },
  'curso-de-guitarra-online': { kicker: "CURSOS · 2026", l1: "CURSO DE GUITARRA", l2: "4 COMPARADOS", q: "File:Guitar lessons 140614-F-RN211-615.jpg" },
  'curso-de-producao-musical-online': { kicker: "CURSOS · 2026", l1: "PRODUÇÃO MUSICAL", l2: "CURSO GRÁTIS OU PAGO?", q: "File:Jason and Ilya Working Out a Part, Recording Fischer, Compound Recordings, January 2008.jpg" },
  'curso-de-cavaquinho-online': { kicker: "CURSOS · 2026", l1: "CURSO DE CAVAQUINHO", l2: "A PARTIR DE R$ 50", q: "File:Casa Museo del Campesino 2022 09.jpg" },
  'curso-de-percussao-online': { kicker: "CURSOS · 2026", l1: "CURSO DE PERCUSSÃO", l2: "PANDEIRO E BATERIA", q: "File:Panderoa 0001.jpg" },
  'curso-de-audio-para-igreja': { kicker: "CURSOS · 2026", l1: "SOM DE IGREJA", l2: "CURSO E ROTEIRO", q: "File:Mars Hill Church, Ballard location, worship band stage.jpg" },
  'melhores-livros-de-teoria-musical': { kicker: "LIVROS · 2026", l1: "TEORIA MUSICAL", l2: "MELHORES LIVROS", q: "File:Rose-on-music-book-on-piano.jpg" },
  'melhores-livros-de-violao': { kicker: "LIVROS · 2026", l1: "LIVROS DE VIOLÃO", l2: "PARA INICIANTES", q: "File:Baldwin Academy Guitar Class.jpg" },
  'hanon-o-pianista-virtuoso': { kicker: "LIVROS · 2026", l1: "HANON", l2: "QUAL EDIÇÃO COMPRAR", q: "File:SAKIKO - Piano Lesson. (49854496796).jpg" },
  'livros-infantis-de-musica': { kicker: "LIVROS · 2026", l1: "LIVROS DE MÚSICA", l2: "PARA CRIANÇAS", q: "File:Boomwhacker Level Concentration (248641451).jpeg" },
  'simulador-de-amplificador-online': { kicker: "HOME STUDIO · 2026", l1: "AMP ONLINE", l2: "DIRETO NO NAVEGADOR", q: "File:Lap-steel guitar practice! - Harley Benton Slider II (2015-03-10 18.06.34 by Tim Walker).jpg" },
  'neural-dsp-vale-a-pena': { kicker: "HOME STUDIO · 2026", l1: "NEURAL DSP", l2: "PREÇO E ALTERNATIVAS", q: "File:John Bex recording studio and music production equipment, 2026.jpg" },
  'odd-duck-audio-plugins': { kicker: "HOME STUDIO · 2026", l1: "ODD DUCK AUDIO", l2: "PLUGINS E PREÇOS", q: "File:Close-up of a cord plugged into an electric guitar.jpg" },
  'melhor-microfone-de-lapela-ate-200-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "MICROFONE DE LAPELA", l2: "ATÉ R$ 200", q: "File:Lavalier microphone on shirt.jpg" },
  'melhor-caixa-de-som-ativa-ate-2000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "CAIXA ATIVA", l2: "ATÉ R$ 2.000", q: "File:Breaking the Illusion.jpg", crop: [0, 0.22, 1, 0.75] },
  'melhor-caixa-de-som-ativa-ate-3000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "CAIXA ATIVA", l2: "ATÉ R$ 3.000", q: "File:Batería musical y parlantes.jpeg" },
  'melhor-pedaleira-ate-3000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "PEDALEIRA", l2: "ATÉ R$ 3.000", q: "File:Eventide Timefactor on Pedal Board, Recording Heartlyn Rae, Parametric Studios.jpg" },
  'melhor-pedaleira-ate-5000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "PEDALEIRA", l2: "ATÉ R$ 5.000", q: "File:Massygo's setup.jpg" },
  'melhor-bateria-eletronica-ate-5000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "BATERIA ELETRÔNICA", l2: "ATÉ R$ 5.000", q: "File:Digital Drum (4715894559).jpg" },
  'melhor-caixa-de-som-ativa-ate-1000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "CAIXA ATIVA", l2: "ATÉ R$ 1.000", q: "File:EV For USA.jpg" },
  'melhor-microfone-sem-fio-ate-500-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "MICROFONE SEM FIO", l2: "ATÉ R$ 500", q: "File:Sennheiser evolution wireless handheld microphone with orange anti-roll ring on a stand 01.jpg" },
  'melhor-microfone-sem-fio-ate-1000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "MICROFONE SEM FIO", l2: "ATÉ R$ 1.000", q: "File:CeBIT 2011 Samstag PD 91.JPG" },
  'melhor-monitor-de-referencia-ate-1000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "MONITOR DE ESTÚDIO", l2: "ATÉ R$ 1.000", q: "File:Friend's home studio (by David J).jpg" },
  'melhor-mesa-de-som-ate-1000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "MESA DE SOM", l2: "ATÉ R$ 1.000", q: "File:110416-F-AY498-020 (5626721081).jpg" },
  'melhor-microfone-ate-300-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "MICROFONE", l2: "ATÉ R$ 300", q: "File:Jimmy Cliff - Festival du Bout du Monde 2012 - 001.jpg" },
  'melhor-violao-eletroacustico-ate-3000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "ELETROACÚSTICO", l2: "ATÉ R$ 3.000", q: "File:Market Square musician Saffron Walden 04.jpg" },
  'melhor-saxofone-ate-3000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "SAXOFONE", l2: "ATÉ R$ 3.000", q: "File:A Saxophone.jpg" },
  'melhor-fone-de-estudio-ate-500-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "FONE DE ESTÚDIO", l2: "ATÉ R$ 500", q: "File:Microphone stand at Audio Mix House, Studio B (13430491904).jpg", crop: [0.35, 0.372, 0.65, 0.548] },
  'melhor-viola-caipira-ate-1000-reais': { kicker: 'GUIAS DE COMPRA · 2027', l1: "VIOLA CAIPIRA", l2: "ATÉ R$ 1.000", q: "File:Almeida Júnior - O Violeiro (1899).jpg" },
  // Lote 2026-12-28
  'melhor-violao-custo-beneficio': { kicker: "GUIAS DE COMPRA · 2026", l1: "MELHOR VIOLÃO", l2: "CUSTO-BENEFÍCIO", q: "File:Cancion sin terminar.jpg" },
  'melhor-violao-ate-400-reais': { kicker: "GUIAS DE COMPRA · 2026", l1: "VIOLÃO", l2: "ATÉ R$ 400", q: "File:A young musician plays an acoustic guitar, seated comfortably in a relaxed outdoor environment.jpg" },
  'melhor-teclado-custo-beneficio': { kicker: "GUIAS DE COMPRA · 2026", l1: "TECLADO", l2: "CUSTO-BENEFÍCIO", q: "File:M-audio.JPG" },
  'melhor-teclado-profissional': { kicker: "GUIAS DE COMPRA · 2026", l1: "TECLADO", l2: "PROFISSIONAL", q: "File:Jarryd James keyboard 2015.jpg" },
  'melhor-piano-digital-ate-4000-reais': { kicker: "GUIAS DE COMPRA · 2026", l1: "PIANO DIGITAL", l2: "ATÉ R$ 4.000", q: "File:Public Electric Pianos, Public Library at the Centre Georges Pompidou.jpg" },
  'piano-digital-tomate-e-bom': { kicker: "PIANO DIGITAL · REVIEW", l1: "PIANO TOMATE", l2: "É BOM?", q: "File:Abigoba.JPG" },
  'melhor-interface-de-audio-custo-beneficio': { kicker: "GUIAS DE COMPRA · 2026", l1: "INTERFACE DE ÁUDIO", l2: "CUSTO-BENEFÍCIO", q: "File:Interface2i4.JPG" },
  'melhor-bateria-acustica-custo-beneficio': { kicker: "GUIAS DE COMPRA · 2026", l1: "BATERIA ACÚSTICA", l2: "CUSTO-BENEFÍCIO", q: "File:Band set-up onstage Lincoln Hall Chicago IL October 2012.jpg" },
  'melhores-marcas-de-bateria-eletronica': { kicker: "MARCAS · 2026", l1: "BATERIA ELETRÔNICA", l2: "MELHORES MARCAS", q: "File:V-drums-2-MJ.jpg" },
  'melhores-marcas-de-microfone-sem-fio': { kicker: "MARCAS · 2026", l1: "MICROFONE SEM FIO", l2: "MELHORES MARCAS", q: "File:Kellie Pickler 2008-11-06.jpg" },
  'melhores-marcas-de-acordeon': { kicker: "MARCAS · 2026", l1: "ACORDEON", l2: "MELHORES MARCAS", q: "File:A member of a band plays an instrument during the band's performance for Combined Endeavor 2009 participants during their visit to Ljekarice Eco-Center in Loncari-Prijedor, Bosnia-Herzegovina, Sept 090907-F-RH591-333.jpg" },
  'melhores-marcas-de-gaita': { kicker: "MARCAS · 2026", l1: "GAITA DE BOCA", l2: "MELHORES MARCAS", q: "File:2013-365-320 Harmonius Stack (10898978793).jpg" },
  'melhor-caixa-de-som-para-voz-e-violao': { kicker: "GUIAS DE COMPRA · 2026", l1: "VOZ E VIOLÃO", l2: "QUAL CAIXA COMPRAR", q: "File:Taćciana Biełanohaja - 1.jpg" },
  'melhor-microfone-para-karaoke': { kicker: "GUIAS DE COMPRA · 2026", l1: "KARAOKÊ", l2: "QUAL MICROFONE", q: "File:201312291850a (Hartmann Linge) Sukhothai Sila Abifeier.jpg" },
  'melhor-microfone-de-mesa': { kicker: "GUIAS DE COMPRA · 2026", l1: "MICROFONE DE MESA", l2: "USB, XLR E PÚLPITO", q: "File:Blue condenser microphone (Unsplash).jpg" },
  'curso-de-piano-online': { kicker: "CURSOS · 2026", l1: "CURSO DE PIANO", l2: "GRÁTIS OU PAGO?", q: "File:West Kensington Music Team.jpg" },
  'curso-de-teoria-musical-online': { kicker: "CURSOS · 2026", l1: "TEORIA MUSICAL", l2: "CURSO E ROTEIRO GRÁTIS", q: "File:Adresa.jpg" },
  'curso-de-fl-studio': { kicker: "CURSOS · 2026", l1: "CURSO DE FL STUDIO", l2: "E QUAL VERSÃO COMPRAR", q: "File:Getting my tracks for Dominae mixed today! (2014-02-08 by Mike Prosser).jpg" },
  'curso-de-partitura-online': { kicker: "CURSOS · 2026", l1: "LER PARTITURA", l2: "EM 30 DIAS, GRÁTIS", q: "File:Saxophonist - District 54 Jazz Band Recording Session 11 - Solid Sound Recording Studio, Hoffman Estates, IL, 2011.jpg" },
  'curso-de-bateria-online': { kicker: "CURSOS · 2026", l1: "CURSO DE BATERIA", l2: "COMO COMEÇAR", q: "File:Achugra Sangma, the prodigy drummer from Garo Hills.jpg" },
  'apostila-de-cavaquinho': { kicker: "CAVAQUINHO · APOSTILA", l1: "APOSTILA DE", l2: "CAVAQUINHO", q: "File:Samba no Mercado Público de Pelotas - 2.jpg" },
  'apostila-de-teclado': { kicker: "TECLADO · APOSTILA", l1: "APOSTILA DE", l2: "TECLADO", q: "File:Musical Keyboard.jpg" },
  'metodo-bona': { kicker: "LIVROS · 2026", l1: "MÉTODO BONA", l2: "PARA QUE SERVE", q: "File:500px photo (57487864).jpeg" },
  'melhores-livros-de-piano': { kicker: "LIVROS · 2026", l1: "LIVROS DE PIANO", l2: "9 MÉTODOS", q: "File:40 anys de música electrònica a Barcelona exposició al Museu de la Música 01.jpg" },
  'melhores-livros-de-guitarra': { kicker: "LIVROS · 2026", l1: "LIVROS DE GUITARRA", l2: "7 MÉTODOS", q: "File:A sheet of music featuring various notes and chords rests next to an electric guitar.jpg" },
  'melhores-biografias-de-musicos': { kicker: "LIVROS · 2026", l1: "BIOGRAFIAS", l2: "DE MÚSICOS", q: "File:Epos 001 arm pickup 1.jpg" },
  'neural-amp-modeler': { kicker: "HOME STUDIO · 2026", l1: "NEURAL AMP MODELER", l2: "COMO USAR GRÁTIS", q: "File:PDB 2022-30, Marshall JVM.jpg" },
  'amplitube-5-vale-a-pena': { kicker: "HOME STUDIO · 2026", l1: "AMPLITUBE 5", l2: "VALE A PENA?", q: "File:Marshall Anniversary edition guitar amplifiers.jpg" },
  'guitar-rig-7-vale-a-pena': { kicker: "HOME STUDIO · 2026", l1: "GUITAR RIG 7", l2: "GRÁTIS OU PRO?", q: "File:Stomp boxes - ProCo RAT (x2), ProCo Turbo RAT, Ibanez SoundTank PL5 PowerLead, Ibanez PowerSeries unknown, Doepfer MCV4 MIDI-to-CV Gate Converter - Doomsday Studio (2013-11-02 23.13.55 by Klara Kopf).jpg" },
  // Lote 2026-12-29
  'konig-e-bom': { kicker: "SOPRO · MARCAS", l1: "KONIG", l2: "É BOM?", q: "File:Vito Model 35 alto sax2.jpg" },
  'melhores-marcas-de-piano-digital': { kicker: "PIANO DIGITAL · 2027", l1: "MARCAS DE", l2: "PIANO DIGITAL", q: "File:Yamaha P120 close-up.jpg" },
  'melhores-marcas-de-baixo': { kicker: "BAIXO · 2027", l1: "MARCAS DE", l2: "BAIXO", q: "File:Messer Chups - Le Confort Moderne, Poitiers (2011-11-19 00.02.00 by Xi WEG).jpg" },
  'melhores-marcas-de-pandeiro': { kicker: "PERCUSSÃO · 2027", l1: "MARCAS DE", l2: "PANDEIRO", q: "File:Capoeira Angola instruments.jpg" },
  'acordes-de-teclado': { kicker: "TECLADO · COM PDF", l1: "ACORDES", l2: "DE TECLADO", q: "File:Piano practice hands.jpg" },
  // Lote 2026-12-31
  'sonn-e-bom': { kicker: "MARCAS · 2027", l1: "SONN", l2: "É BOA?", q: "File:DFC 5598 Close-up of a keyboardists hands playing a synthesizer under colorful stage lights during a live performance in Pattaya.jpg" },
  // Lote 2026-12-30
  'vedo-e-bom': { kicker: "MARCAS · 2027", l1: "VEDO", l2: "É BOM?", q: "File:Soprano saxophone (52689498711).jpg" },
  'notas-do-teclado': { kicker: "TECLADO · INICIANTES", l1: "NOTAS", l2: "DO TECLADO", q: "File:Fligel Steinway Welte.jpg" },
  'partitura-de-bateria': { kicker: "BATERIA · INICIANTES", l1: "PARTITURA", l2: "DE BATERIA", q: "File:Jrossy.jpg" },
  'aquecimento-vocal': { kicker: "CANTO · 10 MINUTOS", l1: "AQUECIMENTO", l2: "VOCAL", q: "File:2016 Department of Defense LGBT Pride Month Event 160608-D-FW736-018.jpg" },
  'dedilhado-de-violao': { kicker: "VIOLÃO · 6 PADRÕES", l1: "DEDILHADO", l2: "DE VIOLÃO", q: "File:Dynamic microphone.jpg" },
  'tipos-de-voz': { kicker: "CANTO · TESTE EM CASA", l1: "TIPOS", l2: "DE VOZ", q: "File:\"Suitu sievas\" singing.jpg" },
  'musicas-faceis-para-teclado': { kicker: "TECLADO · 10 MÚSICAS", l1: "MÚSICAS FÁCEIS", l2: "PARA TECLADO", q: "File:Clavier clavinova.jpg" },
  'batidas-de-violao': { kicker: "VIOLÃO · 10 RITMOS", l1: "BATIDAS", l2: "DE VIOLÃO", q: "File:Musician playing acoustic guitar indoors during a cozy afternoon session.jpg" },
  'musicas-faceis-para-cavaquinho': { kicker: "CAVAQUINHO · 12 MÚSICAS", l1: "MÚSICAS FÁCEIS", l2: "NO CAVAQUINHO", q: "File:Emerson Bernardes.jpg", pos: 'north' },
  'ritmos-gauchos-no-violao': { kicker: "VIOLÃO · DO SUL", l1: "RITMOS", l2: "GAÚCHOS", q: "File:Joca Mate.jpg" },
  'como-regular-mesa-de-som': { kicker: "ÁUDIO · 8 PASSOS", l1: "COMO REGULAR", l2: "A MESA DE SOM", q: "File:Man-person-technology-music (24030407060).jpg" },
};

// Posts com MOTIVO de guitarra (texto vem do POSTS de gen-covers; aqui só a query da foto CC).
// prefer = regex que reordena candidatos por título p/ acertar o modelo certo.
const GUIT = {
  'guitarra-eletrica-guia-completo':               { q: 'electric guitar sunburst' },
  'guitarra-stratocaster-guia-completo':           { q: 'Fender Stratocaster guitar', prefer: /stratocaster/i },
  'guitarra-les-paul-guia-completo':               { q: 'Gibson Les Paul guitar', prefer: /les paul/i },
  'guitarra-telecaster-guia-completo':             { q: 'Fender Telecaster guitar', prefer: /telecaster/i },
  'guitarra-sg-guia-completo':                     { q: 'Gibson SG guitar', prefer: /\bSG\b/i },
  'guitarra-flying-v-guia-completo':               { q: 'Flying V guitar', prefer: /flying/i },
  'guitarra-explorer-guia-completo':               { q: 'Gibson Explorer guitar', prefer: /explorer/i },
  'guitarra-ibanez-guia-completo':                 { q: 'Ibanez electric guitar', prefer: /ibanez/i },
  'guitarra-jackson-guia-completo':                { q: 'Jackson electric guitar', prefer: /jackson/i },
  'guitarra-yamaha-guia-completo':                 { q: 'Yamaha Pacifica guitar', prefer: /yamaha|pacifica|revstar/i },
  'guitarra-semi-acustica-guia-completo':          { q: 'Gibson ES-335 semi-hollow guitar', prefer: /es.?335|semi|hollow|casino|dot/i },
  'guitarra-8-cordas-guia-completo':               { q: '8 string electric guitar', prefer: /8|eight|multiscale/i },
  'guitarra-de-12-cordas-guia-completo':           { q: '12 string electric guitar', prefer: /12|twelve/i },
  'guitarra-strinberg-guia-completo':              { q: 'stratocaster style electric guitar black', avoid: /bass|amp|logo/i },
  'guitarra-tagima-e-boa':                         { q: 'Tagima guitar Brazil', prefer: /tagima/i },
  'guitarra-giannini-vale-a-pena':                 { q: 'electric guitar single cut sunburst', avoid: /bass|amp|logo/i },
  'guitarra-seizi-guia-completo':                  { q: 'cherry electric guitar body', avoid: /bass|amp|booth|namm|logo|playmate|woman|girl/i },
  'guitarra-memphis-guia-completo':                { q: 'Tagima Memphis guitar', prefer: /memphis/i },
  'guitarras-nacionais-baratas':                   { q: 'affordable electric guitar' },
  'melhores-marcas-de-guitarra-nacionais':         { q: 'wall of electric guitars store', avoid: /bass|amp|logo|playmate|woman|girl|model|wylde|hendrix|clapton/i },
  'tagima-vs-squier':                              { q: 'Squier Stratocaster guitar', prefer: /squier/i },
  'squier-vs-fender':                              { q: 'Fender Stratocaster sunburst body', prefer: /fender|stratocaster|squier/i, avoid: /bass|amp|headstock|logo/i },
  'squier-classic-vibe-60s-stratocaster-review':   { q: 'Squier Classic Vibe Stratocaster', prefer: /squier|classic vibe|stratocaster/i },
  'tipos-de-guitarra-eletrica':                    { q: 'electric guitars collection wall' },
  'partes-da-guitarra-eletrica':                   { q: 'electric guitar body detail' },
  'glossario-de-guitarra':                         { q: 'electric guitar headstock detail' },
  'quem-inventou-a-guitarra-eletrica':             { q: 'vintage Fender Telecaster 1950s', prefer: /telecaster|stratocaster|fender|gibson|vintage/i, avoid: /amp|vox|bass|logo/i },
  'quantas-cordas-tem-uma-guitarra':               { q: 'electric guitar strings headstock', avoid: /amp|bass|tuner|logo/i },
  'guitarra-ou-baixo':                             { q: 'electric guitar and bass guitar', prefer: /bass/i },
  'guitarra-com-amplificador-kit-iniciante':       { q: 'electric guitar leaning on amplifier', prefer: /guitar/i, avoid: /amplifier head|tube amplifier|amp head/i },
  'guitarra-eletrica-usada-o-que-verificar':       { q: 'used electric guitar' },
  'guitarra-eletrica-profissional-guia-2026':      { q: 'professional electric guitar stage' },
  'melhor-guitarra-para-metal':                    { q: 'ESP guitar metal black', prefer: /esp|ltd|schecter|jackson|bc rich|pointed|explorer/i, avoid: /bass|amp|logo/i },
  'melhor-guitarra-para-blues':                    { q: 'blues electric guitar stratocaster' },
  'melhor-guitarra-7-cordas-2026':                 { q: 'seven string electric guitar Ibanez', prefer: /(7|seven).*(string|guitar)|ibanez rg|schecter/i, avoid: /bass|amp|logo/i },
  'melhor-guitarra-ate-3000-reais':                { q: 'electric guitar sunburst studio' },
  'melhor-guitarra-ate-5000-reais':                { q: 'electric guitar red' },
  'melhor-guitarra-eletrica-infantil':             { q: 'small electric guitar' },
  'melhores-guitarras-eletricas-para-iniciantes-2026': { q: 'electric guitar red body', prefer: /guitar/i, avoid: /band|singer|vocal|microphone|bass|logo/i },
  'quanto-custa-uma-guitarra-eletrica':            { q: 'electric guitar shop' },
  'quanto-custa-ser-guitarrista-no-brasil':        { q: 'guitarist playing electric guitar', prefer: /guitar/i, avoid: /vocal|singer|microphone|drum/i },
  'precos-equipamento-guitarra-brasil-2026':       { q: 'guitar amplifier pedals rig', prefer: /guitar|pedal|amp/i, avoid: /logo/i },
  'vale-a-pena-importar-guitarra':                 { q: 'electric guitar flight case', prefer: /guitar/i, avoid: /card|logo|sign/i },
  'onde-comprar-guitarra-no-brasil':               { q: 'guitar store electric guitars' },
  'melhores-presentes-para-guitarristas':          { q: 'electric guitar gift' },
  'presente-de-natal-para-guitarrista':            { q: 'electric guitar accessories', prefer: /guitar/i, avoid: /bass|logo/i },
  'presente-para-quem-esta-comecando-na-guitarra': { q: 'electric guitar on stand', prefer: /guitar/i, avoid: /bass|logo|band|singer/i },
  'epiphone-les-paul-vale-a-pena':                 { q: 'Epiphone Les Paul guitar', prefer: /epiphone/i },
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fit = (t, maxW, cap = 92) => Math.min(cap, Math.floor(maxW / (0.6 * Math.max(t.length, 1))));
const stripHtml = (s) => String(s || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

const overlay = ({ kicker, l1, l2 }) => {
  const s1 = fit(l1, 720), s2 = fit(l2 || '', 720);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="675" viewBox="0 0 1200 675">
   <defs>
     <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#080809" stop-opacity="0.12"/><stop offset="0.42" stop-color="#080809" stop-opacity="0.30"/><stop offset="0.72" stop-color="#080809" stop-opacity="0.86"/><stop offset="1" stop-color="#060608" stop-opacity="0.97"/></linearGradient>
     <linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#060608" stop-opacity="0.72"/><stop offset="1" stop-color="#060608" stop-opacity="0"/></linearGradient>
   </defs>
   <rect width="1200" height="675" fill="url(#scrim)"/><rect width="1200" height="150" fill="url(#top)"/>
   <g transform="translate(80,46)"><rect width="34" height="34" rx="9" fill="#e63946"/><g transform="translate(6,6) scale(0.92)" fill="none" stroke="#fff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18V5l12-2v13"/><circle cx="6" cy="18" r="3" fill="#fff" stroke="none"/><circle cx="18" cy="16" r="3" fill="#fff" stroke="none"/></g><text x="46" y="24" font-family="Helvetica,Arial,sans-serif" font-size="22" font-weight="700" fill="#f4f4f5">Sonar<tspan fill="#e63946">Musical</tspan></text></g>
   <rect x="84" y="${l2 ? 452 : 512}" width="54" height="5" rx="2.5" fill="#e63946"/>
   <text x="84" y="${l2 ? 442 : 502}" font-family="Helvetica,Arial,sans-serif" font-size="23" font-weight="700" letter-spacing="6" fill="#e7e3db">${esc(kicker)}</text>
   <g font-family="Helvetica,Arial,sans-serif" font-weight="800" letter-spacing="0.5"><text x="80" y="${l2 ? 540 : 600}" font-size="${s1}" fill="#fff">${esc(l1)}</text>${l2 ? `<text x="80" y="628" font-size="${s2}" fill="#fff">${esc(l2)}</text>` : ''}</g>
  </svg>`);
};

const FREE = /(cc[\s-]?by|cc[\s-]?by[\s-]?sa|cc0|public domain|pd|pdm|no restrictions|attribution)/i;
const NONFREE = /(fair use|non[\s-]?free|copyright|all rights)/i;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function searchCommons(q) {
  // 'Category:X' lista os arquivos da categoria (não depende da busca do Commons, que às vezes cai).
  // 'File:X' usa aquele arquivo direto.
  const gen = q.startsWith('File:') ? `titles=${encodeURIComponent(q)}`
    : q.startsWith('Category:')
    ? `generator=categorymembers&gcmtitle=${encodeURIComponent(q)}&gcmtype=file&gcmlimit=60`
    : `generator=search&gsrsearch=${encodeURIComponent('filetype:bitmap ' + q)}&gsrnamespace=6&gsrlimit=25`;
  const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&${gen}&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1280`;
  let res;
  for (let attempt = 0; attempt < 5; attempt++) {
    res = await fetch(url, { headers: { 'User-Agent': 'SonarMusical-cover-bot/1.0 (contato via site sonarmusical.com.br)' } });
    if (res.ok) break;
    if (res.status === 429 || res.status === 503) { await sleep(3000 * (attempt + 1)); continue; }
    throw new Error('commons search ' + res.status);
  }
  if (!res.ok) throw new Error('commons search ' + res.status);
  const j = await res.json();
  const pages = j?.query?.pages ? Object.values(j.query.pages) : [];
  const out = [];
  for (const p of pages) {
    const ii = p.imageinfo?.[0]; if (!ii) continue;
    const em = ii.extmetadata || {};
    const lic = stripHtml(em.LicenseShortName?.value);
    const usage = stripHtml(em.UsageTerms?.value);
    const licBlob = `${lic} ${usage}`;
    if (NONFREE.test(licBlob) || !FREE.test(licBlob)) continue;
    if (!/image\/(jpeg|png)/.test(ii.mime || '')) continue;
    if (/logo|company logo|\bsign\b|signage|poster|diagram|sticker|banner|nameplate|wordmark/i.test(p.title)) continue;
    if ((ii.width || 0) < 1000) continue;
    const landscape = (ii.width || 0) >= (ii.height || 1) * 1.15;
    out.push({
      landscape,
      title: p.title,
      thumburl: ii.thumburl || ii.url,
      url: ii.url,
      w: ii.width, h: ii.height,
      license: lic || usage,
      licenseUrl: stripHtml(em.LicenseUrl?.value),
      artist: stripHtml(em.Artist?.value) || 'Autor desconhecido',
      descUrl: ii.descriptionshorturl || ii.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(p.title)}`,
    });
  }
  out.sort((a, b) => (b.landscape ? 1 : 0) - (a.landscape ? 1 : 0));
  return out;
}

// monta a lista de trabalho: MAP explícito + GUIT (texto vindo do POSTS de gen-covers)
const WORK = { ...MAP };
for (const [slug, g] of Object.entries(GUIT)) {
  const p = POSTS.find((x) => x.slug === slug);
  if (!p) { console.log('! slug fora do POSTS de gen-covers: ' + slug); continue; }
  WORK[slug] = { kicker: p.kicker, l1: p.l1, l2: p.l2, q: g.q, prefer: g.prefer };
}

// args: slugs específicos, ou --guitars p/ rodar só o conjunto GUIT
const flags = process.argv.slice(2).filter((a) => a.startsWith('--'));
const onlySlugs = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const guitarsOnly = flags.includes('--guitars');
const prevAttrib = fs.existsSync('covers-src/_fullbleed_attrib.json') ? JSON.parse(fs.readFileSync('covers-src/_fullbleed_attrib.json', 'utf8')) : {};

// dedup: nenhuma foto repetida entre capas (inclui as já atribuídas antes)
const usedTitles = new Set(Object.values(prevAttrib).map((a) => a.title));

const results = [], attrib = { ...prevAttrib };
// --do-cache: refaz só o texto (ex.: virada de ano no kicker) com a foto já salva em CACHE,
// sem ir ao Commons. Confere a foto com a capa atual fora da faixa do texto; se não bater em
// nenhum enquadramento, não grava. Uso: node scripts/gen-fullbleed-covers.mjs --do-cache <slug...>
if (flags.includes('--do-cache')) {
  // faixa de cima e lateral direita: ficam fora do kicker e do título
  const amostra = async (b) => (await sharp(b).extract({ left: 860, top: 90, width: 340, height: 585 }).resize(68, 117).greyscale().raw().toBuffer());
  const fila = onlySlugs.filter((s) => WORK[s]);
  const refaz = async (slug) => {
    const out = path.join(OUT, slug + '.jpg'), foto = path.join(CACHE, slug + '.img');
    if (!fs.existsSync(out) || !fs.existsSync(foto)) return console.log(`! ${slug}: sem capa ou sem foto em cache`);
    const atual = await amostra(fs.readFileSync(out));
    let melhor = { dif: Infinity };
    for (const position of ['attention', 'centre', 'north', 'south', 'entropy']) {
      const base = await sharp(foto, { failOn: 'none' }).resize(1200, 675, { fit: 'cover', position }).toBuffer();
      const buf = await sharp(base).composite([{ input: overlay(WORK[slug]) }]).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
      const nova = await amostra(buf);
      const dif = nova.reduce((s, v, i) => s + Math.abs(v - atual[i]), 0) / nova.length;
      if (dif < melhor.dif) melhor = { dif, buf, position };
      if (dif < 2) break;
    }
    if (melhor.dif >= 2) return console.log(`! ${slug}: a foto em cache não bate com a capa (dif ${melhor.dif.toFixed(1)})`);
    fs.writeFileSync(out, melhor.buf);
    results.push(slug);
  };
  await Promise.all([0, 1, 2, 3].map(async (n) => { for (let i = n; i < fila.length; i += 4) await refaz(fila[i]); }));
  console.log(`${results.length}/${onlySlugs.length} capas refeitas do cache`);
  process.exit(0);
}

const force = flags.includes('--force');
for (const [slug, cfg] of Object.entries(WORK)) {
  if (onlySlugs.length && !onlySlugs.includes(slug)) continue;
  if (guitarsOnly && !GUIT[slug]) continue;
  // pula as já feitas (a menos que --force ou slug explícito)
  if (!force && !onlySlugs.length && attrib[slug] && fs.existsSync(path.join(OUT, slug + '.jpg'))) { continue; }
  try {
    await sleep(1500); // respeita o rate limit do Commons
    const cands = await searchCommons(cfg.q);
    if (!cands.length) { console.log(`! sem candidato CC p/ ${slug} (q="${cfg.q}")`); continue; }
    if (cfg.prefer) cands.sort((a, b) => ((cfg.prefer.test(b.title) ? 1 : 0) - (cfg.prefer.test(a.title) ? 1 : 0)) || ((b.landscape ? 1 : 0) - (a.landscape ? 1 : 0)));
    const ok = (c) => !usedTitles.has(c.title) && !(cfg.avoid && cfg.avoid.test(c.title));
    // Sem fallback para candidatos barrados pelo avoid: antes, quando nada passava, a
    // capa saía com a foto evitada (ex.: guitarra Fender de museu num post de outra marca).
    const okList = cands.filter(ok);
    if (!okList.length) { console.log(`! todos os candidatos barrados p/ ${slug} (q="${cfg.q}"): ajuste q/avoid`); continue; }
    // baixa a versão 1280px (tamanho padrão de miniatura no Commons); se uma foto
    // insistir em 429, tenta o próximo candidato em vez de derrubar a capa
    let pick, img;
    for (const c of okList.slice(0, 4)) {
      for (let tent = 0; tent < 3; tent++) {
        img = await fetch(c.thumburl, { headers: { 'User-Agent': 'SonarMusical-cover-bot/1.0' } });
        if (img.ok) break;
        await sleep(4000 * (tent + 1));
      }
      if (img.ok) { pick = c; break; }
    }
    if (!pick) throw new Error('download da foto ' + img.status);
    usedTitles.add(pick.title);
    let buf = Buffer.from(await img.arrayBuffer());
    // crop: [x, y, largura, altura] em fração da foto (ex.: tirar o logo de outra marca)
    if (cfg.crop) {
      const { width: w, height: h } = await sharp(buf).metadata();
      const [x, y, cw, ch] = cfg.crop;
      buf = await sharp(buf).extract({ left: Math.round(x * w), top: Math.round(y * h), width: Math.round(cw * w), height: Math.round(ch * h) }).toBuffer();
    }
    const cachePath = path.join(CACHE, slug + '.img');
    fs.writeFileSync(cachePath, buf);
    const base = await sharp(buf, { failOn: 'none' }).resize(1200, 675, { fit: 'cover', position: cfg.pos ?? 'attention' }).toBuffer();
    const out = path.join(OUT, slug + '.jpg');
    await sharp(base).composite([{ input: overlay(cfg) }]).jpeg({ quality: 82, mozjpeg: true }).toFile(out);
    try { fs.unlinkSync(path.join(OUT, slug + '.png')); } catch {}
    const kb = Math.round(fs.statSync(out).size / 1024);
    attrib[slug] = { title: pick.title, artist: pick.artist, license: pick.license, licenseUrl: pick.licenseUrl, source: pick.descUrl };
    results.push(slug);
    console.log(`✓ ${slug}.jpg (${kb}KB) <- ${pick.title} [${pick.license}] por ${pick.artist}`);
  } catch (e) {
    console.log(`✗ ${slug}: ${e.message}`);
  }
}

fs.writeFileSync('covers-src/_fullbleed_attrib.json', JSON.stringify(attrib, null, 2));
console.log(`\n${results.length}/${Object.keys(MAP).length} capas full-bleed geradas. Atribuições em covers-src/_fullbleed_attrib.json`);

if (process.argv.includes('--montage') && results.length) {
  const cols = 4, tw = 320, th = 180;
  const rows = Math.ceil(results.length / cols);
  const thumbs = await Promise.all(results.map(async (s) => await sharp(path.join(OUT, `${s}.jpg`)).resize(tw, th).png().toBuffer()));
  const comps = thumbs.map((t, i) => ({ input: t, left: (i % cols) * tw, top: Math.floor(i / cols) * th }));
  await sharp({ create: { width: cols * tw, height: rows * th, channels: 3, background: '#000' } }).composite(comps).png().toFile('covers-src/_fb_montage.png');
  console.log('Montagem: covers-src/_fb_montage.png');
}
