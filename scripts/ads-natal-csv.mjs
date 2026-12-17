import fs from 'node:fs';
const S = 'https://sonarmusical.com.br';
const C1 = 'C1 Modelos Natal musicstbr', C2 = 'C2 Intencao Natal';
const descBase = [
  'Ficha técnica, prós e contras e o preço de hoje. Compare antes de comprar o seu kit.',
  'Guia independente com histórico de preço de cada produto. Escolha o kit certo.',
  'Para presente de Natal: o que vem na caixa, para quem serve e quanto custa hoje.',
];
const comuns = ['Veja o Preço de Hoje', 'Ficha Técnica e Histórico', 'Guia Independente', 'Preço Atualizado 3x ao Dia', 'Presente de Natal Certo'];
const G = [
 // [campanha, grupo, url, path1, path2, keywords(frase+exata), headlines específicos, descrição extra]
 [C1,'Seizi Ryu',`${S}/produto/kit-violao-seizi-ryu-koa/`,'violao','seizi-ryu',['seizi ryu','violão seizi ryu','seizi supreme ryu'],['Kit Violão Seizi Ryu','Seizi Supreme Ryu Koa','Tampo Sólido de Koa','Fishman Sonitone e Bag'],'Seizi Supreme Ryu com tampo sólido de koa, Fishman, bag, cabo e capotraste.'],
 [C1,'Seizi Hiro',`${S}/produto/kit-violao-seizi-hiro/`,'violao','seizi-hiro',['seizi hiro','violão seizi hiro'],['Kit Violão Seizi Hiro','Seizi Hiro Open Pore','Corpo OM Confortável','Bag, Cabo e Capotraste'],'Seizi Hiro formato OM, nut de osso, com bag, cabo de 5 m e capotraste.'],
 [C1,'Seizi Akira',`${S}/produto/kit-violao-seizi-akira-koa/`,'violao','seizi-akira',['seizi akira','violão seizi akira'],['Kit Violão Seizi Akira','Seizi Akira Koa','Half Cutaway de Koa','Bag, Cabo e Capotraste'],'Seizi Akira de koa com half cutaway, bag, cabo de 5 m, correia e capotraste.'],
 [C1,'Tagima Swell',`${S}/produto/kit-violao-tagima-swell-deluxe/`,'violao','tagima-swell',['tagima swell','tagima swell deluxe','violão tagima swell'],['Kit Tagima Swell Deluxe','Tampo Sólido de Spruce','Tagima Swell Deluxe','Bag, Cabo e Capotraste'],'Tagima Swell Deluxe com tampo sólido de spruce, nut de osso e acessórios.'],
 [C1,'Sandor',`${S}/blog/melhor-violao-eletroacustico-ate-2000-reais/`,'violao','sandor',['violão sandor','sandor garrano','sandor detail'],['Violão Sandor Garrano','Captação Fishman Presys','Tampo Sólido de Spruce','Kit com Bag e Cabo 5 m'],'Sandor Garrano com Fishman Presys, comparado a outros violões até R$ 2.000.'],
 [C1,'Donner DST-80',`${S}/produto/kit-guitarra-donner-dst-80/`,'guitarra','donner-dst-80',['donner dst-80','donner dst 80','guitarra donner','kit guitarra donner'],['Kit Guitarra Donner DST-80','Com Amplificador de 5 W','Afinador, Bag e Cabo','Primeira Guitarra Completa'],'Donner DST-80 com amplificador de 5 W, bag, afinador, cabo, correia e capotraste.'],
 [C1,'SX',`${S}/produto/kit-guitarra-sx-stl50-vintage/`,'guitarra','sx',['guitarra sx','sx stl50','sx swamp ash','guitarra sx telecaster'],['Kit Guitarra SX STL50','SX Vintage 1950 Tele','SX SST Swamp Ash','Bag, Cabo e Palhetas'],'Kits SX STL50 e SST Swamp Ash com bag, cabo de 5 m e encordoamento reserva.'],
 [C1,'Alesis Turbo Max',`${S}/produto/alesis-turbo-max/`,'bateria','alesis',['alesis turbo max','bateria alesis turbo','alesis turbo'],['Alesis Turbo Max','Bateria Eletrônica 7 Peças','Com Banco e Bluetooth','Bateria Eletrônica Alesis'],'Alesis Turbo Max de 7 peças com banco, pedais e Bluetooth. Veja o preço de hoje.'],
 [C1,'NUX DP-2000',`${S}/produto/nux-dp-2000/`,'percussao','nux-dp-2000',['nux dp-2000','nux dp 2000','sample pad nux'],['Sample Pad NUX DP-2000','8 Pads e Samples WAV','Nota 5,0 dos Compradores','Para Igreja e Palco'],'Sample pad NUX DP-2000 com 8 pads, 20 kits e importação de samples WAV.'],
 [C1,'Waldman WPS-88',`${S}/produto/waldman-primestage-wps-88/`,'piano','waldman',['waldman wps-88','waldman wps 88','piano waldman','waldman primestage'],['Piano Waldman WPS-88','88 Teclas Semi-pesadas','Pedaleira Tripla Inclusa','Piano Digital Waldman'],'Waldman Primestage WPS-88 com 88 teclas e pedaleira tripla. Compare antes.'],
 [C1,'Axios 12',`${S}/produto/duonn-axios-12/`,'mesa','axios-12',['duonn axios 12','mesa duonn axios','axios 12 duonn'],['Mesa Duonn Axios 12','12 Canais com Wi-Fi','Gravação Multipista USB','Mesa de Som Digital'],'Duonn Axios 12 com 12 canais, Wi-Fi e gravação multipista por USB.'],
 [C2,'Violao tampo solido',`${S}/blog/melhor-violao-eletroacustico-ate-2000-reais/`,'violao','tampo-solido',['violão tampo sólido','violão eletroacústico tampo sólido','melhor violão eletroacústico','violão eletroacústico bom'],['Violão com Tampo Sólido','Melhores Até R$ 2.000','13 Violões Comparados','Seizi, Tagima e Sandor'],'Comparamos 13 violões eletroacústicos até R$ 2.000, com tampo sólido e Fishman.'],
 [C2,'Kit violao',`${S}/blog/melhor-kit-violao-iniciante/`,'violao','kit',['kit violão eletroacústico','kit violão iniciante','violão com bag e cabo','kit violão completo'],['Melhor Kit de Violão','Kit com Bag e Cabo','Para Começar a Tocar','Kits Comparados'],'Kits de violão com bag, cabo, capotraste e cordas reserva, do básico ao Fishman.'],
 [C2,'Kit guitarra',`${S}/blog/guitarra-com-amplificador-kit-iniciante/`,'guitarra','kit',['kit guitarra com amplificador','guitarra com amplificador','kit guitarra iniciante','kit guitarra completo'],['Kit Guitarra com Amplificador','Kits para Iniciante','Kit Pronto ou Montar?','Donner, Tagima e Squier'],'Kit pronto ou montar o combo? Comparamos os kits de guitarra com amplificador.'],
 [C2,'Presente guitarrista',`${S}/blog/presente-de-natal-para-guitarrista/`,'presente','guitarrista',['presente de natal para guitarrista','presente para guitarrista','presente guitarrista'],['Presente para Guitarrista','Ideias por Faixa de Preço','Do Afinador à Guitarra','Presente de Natal Certo'],'Ideias de presente para guitarrista por faixa de preço, do afinador ao kit.'],
 [C2,'Presente baterista',`${S}/blog/presente-para-baterista/`,'presente','baterista',['presente para baterista','presente de natal para baterista','presente baterista'],['Presente para Baterista','Baquetas, Pad e Sample','Ideias por Faixa de Preço','Presente de Natal Certo'],'Presentes para baterista por faixa de preço: baquetas, pad, pedal e sample pad.'],
 [C2,'Presente musico',`${S}/presentes/`,'presentes','natal',['presente para músico','presente de natal para músico','presente musical'],['Presente para Músico','Presentes por Instrumento','Ideias por Faixa de Preço','Presente de Natal Certo'],'Presentes para quem toca violão, guitarra, bateria, teclado e mais, por preço.'],
 [C2,'Piano 88 teclas',`${S}/blog/melhor-piano-digital-ate-3000-reais/`,'piano','ate-3000',['piano digital 88 teclas','piano digital com pedal','piano digital barato','piano digital até 3000'],['Piano Digital 88 Teclas','Melhores Até R$ 3.000','Yamaha, Casio e Waldman','Com Pedaleira Tripla'],'Pianos digitais de 88 teclas até R$ 3.000 comparados: toque, pedais e preço.'],
];
// Negativas: o upload em massa recusa o tipo; foram criadas na UI como lista "Negativas sonar".
const neg = 'mercado livre|mercadolivre|meli|usado|usada|olx|enjoei|aluguel|conserto|regulagem|luthier|cifra|cifras|tablatura|aula|curso|como tocar|letra|pdf|grátis|gratis|download|desenho|png|vetor|emprego|vaga|atacado|peças|assistência|shopee'.split('|');
const H = ['Campaign','Campaign Type','Networks','Budget','Budget type','Bid Strategy Type','Campaign Status','Languages','EU political ads','Ad Group','Max CPC','Ad Group Status','Keyword','Criterion Type','Final URL','Path 1','Path 2','Ad type','Status',...Array.from({length:15},(_,i)=>`Headline ${i+1}`),...Array.from({length:4},(_,i)=>`Description ${i+1}`)];
const rows = [];
const row = (o) => rows.push(H.map((h) => o[h] ?? ''));
for (const [c, b] of [[C1, '60'], [C2, '40']]) {
  row({ Campaign: c, 'Campaign Type': 'Search', Networks: 'Google search', Budget: b, 'Budget type': 'Daily', 'Bid Strategy Type': 'Manual CPC', 'Campaign Status': 'Paused', Languages: 'pt', 'EU political ads': 'No' });
  if (0) for (const k of neg) row({ Campaign: c, Keyword: k, 'Criterion Type': 'Negative Phrase' });
}
const erros = [];
for (const [c, g, url, p1, p2, kws, hs, dx] of G) {
  row({ Campaign: c, 'Ad Group': g, 'Max CPC': '1,50', 'Ad Group Status': 'Enabled' });
  for (const k of kws) { row({ Campaign: c, 'Ad Group': g, Keyword: '"' + k + '"' }); row({ Campaign: c, 'Ad Group': g, Keyword: '[' + k + ']' }); }
  const heads = [...new Set([...hs, ...comuns])].slice(0, 15);
  const descs = [dx, ...descBase];
  heads.forEach((h) => h.length > 30 && erros.push(`H>30 ${g}: ${h} (${h.length})`));
  descs.forEach((d) => d.length > 90 && erros.push(`D>90 ${g}: ${d} (${d.length})`));
  [p1, p2].forEach((p) => p.length > 15 && erros.push(`path ${p}`));
  const o = { Campaign: c, 'Ad Group': g, 'Final URL': url, 'Path 1': p1, 'Path 2': p2, 'Ad type': 'Responsive search ad', Status: 'Enabled' };
  heads.forEach((h, i) => (o[`Headline ${i + 1}`] = h));
  descs.forEach((d, i) => (o[`Description ${i + 1}`] = d));
  row(o);
}
if (erros.length) { console.log(erros.join('\n')); process.exit(1); }
const esc = (v) => (/[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v);
fs.writeFileSync('C:/Users/igors/projetos/sonar-musical/docs/ads/natal-musicstbr-upload.csv', '\ufeff' + [H, ...rows].map((r) => r.map(esc).join(',')).join('\r\n'));
console.log(rows.length, 'linhas');
