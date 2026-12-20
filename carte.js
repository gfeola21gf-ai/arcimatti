// Arcimatti — le carte e la risoluzione di un incantesimo.
// Tutto avviene sul telefono di chi lancia: niente rete.
// Gli effetti su di te si applicano da soli; quelli sugli altri diventano
// istruzioni ("Fra −5") che ognuno applica toccando il proprio bollino.
// Solo punti vita: niente scudi.
var HP = 20, MAXHP = 25, HAND = 8, MAXHAND = 10;
var SLOT = { I: 'Innesco', E: 'Essenza', S: 'Scarica' };
// Bersagli nel testo delle carte:
// {T} uno a scelta · {L} chi hai a sinistra · {R} chi hai a destra · {LR} i due vicini
// {FORTE} l'avversario con più vita · {DEBOLE} quello con meno vita · {ALL} tutti gli avversari · {RND} uno a caso · {ME} tu
// Altro: {DIE} tira (tanti dadi quanti i simboli uguali dell'incantesimo), {D1} un dado, {HP} vita, {CARD} carta, {SKULL} morto
// I nomi si leggono in fila: Innesco (chi) + Essenza (com'è, uguale per maschile e femminile) + Scarica (di cosa).
var ORD = { I: 0, E: 1, S: 2 };
var EL = {
  passione: { n: 'Passione', c: '#e2483d' },
  sballo:   { n: 'Sballo',   c: '#3fa65a' },
  tenebra:  { n: 'Tenebra',  c: '#7a4cb8' },
  rock:     { n: 'Rock',     c: '#f2b52b' },
  caos:     { n: 'Caos',     c: '#ef7a22' }
};
// fasce di potenza del tiro: 1-4 = 0, 5-9 = 1, 10+ = 2
function T(sum) { return sum <= 4 ? 0 : sum <= 9 ? 1 : 2; }
function P(a, r) { return a[r]; }

var CARDS = [
  // ---------- INNESCO: chi lancia ----------
  { id: 'i1', s: 'I', el: 'sballo', n: 'Druido Grappino', t: '{ALL} −1\n{ME} +1 {HP}', d: 'Ogni avversario perde 1 punto. Tu ne recuperi 1.',
    f: function (c) { c.hit('ALL', 1); c.heal(1); } },
  { id: 'i2', s: 'I', el: 'tenebra', n: 'Nonna Mannara', t: '{DIE}\n{DEBOLE} −2 / −3 / −5',
    f: function (c, k) { c.hit('DEBOLE', P([2, 3, 5], T(c.R(k)))); } },
  { id: 'i3', s: 'I', el: 'rock', n: 'Bardo Stonatini', t: '{LR} −2', d: 'I due avversari ai tuoi lati perdono 2 punti.',
    f: function (c) { c.hit('LR', 2); } },
  { id: 'i4', s: 'I', el: 'caos', n: 'Strega Ficcanaso', t: '{R} −3', d: 'Chi hai a destra perde 3 punti.',
    f: function (c) { c.hit('R', 3); } },
  { id: 'i5', s: 'I', el: 'passione', n: 'Sir Bellimbusto', t: '{ME} +3 {HP}\n{FORTE} −1', d: 'Recuperi 3 punti. Il più forte ne perde 1.',
    f: function (c) { c.heal(3); c.hit('FORTE', 1); } },
  { id: 'i6', s: 'I', el: 'passione', n: 'Don Gigolò', t: '{DIE}\n1-4 {ME} −1\n5-9 {T} −3\n10+ {T} −5',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('ME', 1); else c.hit('T', r == 1 ? 3 : 5); } },
  { id: 'i7', s: 'I', el: 'caos', n: 'Ragionier Spaccio', t: '+2 {CARD} a fine round', d: 'A fine round peschi 2 carte in più.',
    f: function (c) { c.draw(2); } },
  { id: 'i8', s: 'I', el: 'tenebra', n: 'Lady Rimpianto', t: '{T} −2 per ogni {EL:tenebra}', d: 'Scegli un avversario: perde 2 punti per ogni {EL:tenebra} nel tuo incantesimo.',
    f: function (c) { c.hit('T', 2 * c.count('tenebra')); } },
  { id: 'i9', s: 'I', el: 'sballo', n: 'Santone Rastafà', t: '{ME} +4 {HP}', d: 'Recuperi 4 punti.',
    f: function (c) { c.heal(4); } },
  { id: 'i10', s: 'I', el: 'rock', n: 'Mastro Tamburo', t: '{DIE}\n{ALL} −1 / −2 / −3',
    f: function (c, k) { c.hit('ALL', P([1, 2, 3], T(c.R(k)))); } },
  { id: 'i11', s: 'I', el: 'caos', n: 'Mister Esattore', t: '{FORTE} −3', d: 'Il più forte perde 3 punti.',
    f: function (c) { c.hit('FORTE', 3); } },
  { id: 'i12', s: 'I', el: 'passione', n: 'Sirena Starnuto', t: '{DIE}\n{L} −2 / −3 / −4',
    f: function (c, k) { c.hit('L', P([2, 3, 4], T(c.R(k)))); } },
  { id: 'i13', s: 'I', el: 'sballo', n: "Fra' Pennichella", t: '{ME} +2 {HP}\n+1 {CARD}', d: 'Recuperi 2 punti e a fine round peschi 1 carta in più.',
    f: function (c) { c.heal(2); c.draw(1); } },
  { id: 'i14', s: 'I', el: 'tenebra', n: 'Conte Vampisoia', t: '{T} −2\n{ME} +2 {HP}', d: 'Scegli un avversario: perde 2 punti e tu ne recuperi 2.',
    f: function (c) { c.hit('T', 2); c.heal(2); } },
  { id: 'i15', s: 'I', el: 'rock', n: 'Capitan Cassone', t: '{T} −2\nCon 3 carte: −4', d: 'Scegli un avversario: perde 2 punti. Se lanci 3 carte, ne perde 4.',
    f: function (c) { c.hit('T', c.spell.length == 3 ? 4 : 2); } },
  { id: 'i16', s: 'I', el: 'caos', n: 'Mago Confetto', t: '{DIE}\n1-4 {RND} −1\n5-9 {T} −3\n10+ {T} −4 {RND} −2',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('RND', 1); else if (r == 1) c.hit('T', 3); else { c.hit('T', 4); c.hit('RND', 2); } } },

  // ---------- ESSENZA: com'è (va bene per maschile e femminile) ----------
  { id: 'e1', s: 'E', el: 'passione', n: 'a Luci Rosse', t: '{T} −3', d: 'Scegli un avversario: perde 3 punti.',
    f: function (c) { c.hit('T', 3); } },
  { id: 'e2', s: 'E', el: 'sballo', n: 'Flatulente', t: '{ALL} −2\n{ME} −1', d: 'Ogni avversario perde 2 punti. Tu ne perdi 1.',
    f: function (c) { c.hit('ALL', 2); c.hit('ME', 1); } },
  { id: 'e3', s: 'E', el: 'tenebra', n: 'dal Fiato Mortale', t: '{L} −3', d: 'Chi hai a sinistra perde 3 punti.',
    f: function (c) { c.hit('L', 3); } },
  { id: 'e4', s: 'E', el: 'sballo', n: 'in Botta Cosmica', t: '{DIE}\n1-4 {ME} +1 {HP}\n5-9 {ME} +3 {HP}\n10+ {ME} +3 {HP} {T} −3',
    f: function (c, k) { var r = T(c.R(k)); c.heal(r == 0 ? 1 : 3); if (r == 2) c.hit('T', 3); } },
  { id: 'e5', s: 'E', el: 'rock', n: 'Elettrizzante', t: '{DIE}\n1-4 {RND} −2\n5-9 {T} −4\n10+ {T} −4 {RND} −2',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('RND', 2); else { c.hit('T', 4); if (r == 2) c.hit('RND', 2); } } },
  { id: 'e6', s: 'E', el: 'passione', n: 'Senza Mutande', t: '{D1}\npari {T} −4\ndispari {ME} −2',
    f: function (c) { var x = c.d6(); if (x % 2 == 0) c.hit('T', 4); else c.hit('ME', 2); } },
  { id: 'e7', s: 'E', el: 'tenebra', n: 'con i Postumi', t: '{T} −1 ogni 4 {HP} persi', d: 'Scegli un avversario: perde 1 punto ogni 4 che hai perso tu (almeno 1).',
    f: function (c) { c.hit('T', Math.max(1, Math.floor((HP - c.me.hp) / 4))); } },
  { id: 'e8', s: 'E', el: 'passione', n: 'in Calore', t: '{DIE}\n1-4 {ALL} {ME} −1\n5-9 {ALL} −2\n10+ {ALL} −3',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) { c.hit('ALL', 1); c.hit('ME', 1); } else c.hit('ALL', r == 1 ? 2 : 3); } },
  { id: 'e9', s: 'E', el: 'rock', n: 'ad Alto Volume', t: 'La Scarica fa danni ×2', d: 'La tua Scarica fa il doppio dei danni.',
    f: function (c) { c.mult = 2; c.note('La Scarica fa danni doppi'); } },
  { id: 'e10', s: 'E', el: 'sballo', n: 'in Trip Mistico', t: '{ME} +2 {HP}\n{DEBOLE} −2', d: 'Recuperi 2 punti. Il più debole ne perde 2.',
    f: function (c) { c.heal(2); c.hit('DEBOLE', 2); } },
  { id: 'e11', s: 'E', el: 'caos', n: 'Imbarazzante', t: '{FORTE} −2\n{FORTE} scarta 1 {CARD}', d: 'Il più forte perde 2 punti e scarta 1 carta a caso.',
    f: function (c) { c.hit('FORTE', 2); c.discard('FORTE'); } },
  { id: 'e12', s: 'E', el: 'caos', n: 'da Due Soldi', t: '{R} −2\n+1 {CARD}', d: 'Chi hai a destra perde 2 punti. A fine round peschi 1 carta in più.',
    f: function (c) { c.hit('R', 2); c.draw(1); } },
  { id: 'e13', s: 'E', el: 'tenebra', n: 'Sotto Copertura', t: '{DIE}\n{FORTE} −2 / −3 / −5',
    f: function (c, k) { c.hit('FORTE', P([2, 3, 5], T(c.R(k)))); } },
  { id: 'e14', s: 'E', el: 'caos', n: 'Strappalacrime', t: '{ALL} −1\n{DEBOLE} −2', d: 'Ogni avversario perde 1 punto. Il più debole ne perde altri 2.',
    f: function (c) { c.hit('ALL', 1); c.hit('DEBOLE', 2); } },
  { id: 'e15', s: 'E', el: 'rock', n: 'Fuori Controllo', t: '{DIE}\n1-4 {ME} −2\n5-9 {LR} −3\n10+ {ALL} −3',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('ME', 2); else c.hit(r == 1 ? 'LR' : 'ALL', 3); } },
  { id: 'e16', s: 'E', el: 'caos', n: 'da Leggenda', t: '{T} −1 per ogni carta, +2', d: 'Scegli un avversario: perde 2 punti, più 1 per ogni carta del tuo incantesimo.',
    f: function (c) { c.hit('T', 2 + c.spell.length); } },

  // ---------- SCARICA: di cosa (col numero di velocità) ----------
  { id: 's1', s: 'S', el: 'passione', v: 4, n: "L'Apocalisse Tascabile", t: '{DIE}\n{T} −2 / −4 / −7',
    f: function (c, k) { c.hit('T', P([2, 4, 7], T(c.R(k)))); } },
  { id: 's2', s: 'S', el: 'rock', v: 6, n: 'Il Pogo Infernale', t: '{DIE}\n1-4 {RND} −3\n5-9 {ALL} −2\n10+ {ALL} −4',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('RND', 3); else c.hit('ALL', r == 1 ? 2 : 4); } },
  { id: 's3', s: 'S', el: 'tenebra', v: 7, n: 'La Danza Macabra', t: '{DIE}\n{T} −1 / −3 / −5\n{ME} +1 / +2 / +3 {HP}',
    f: function (c, k) { var r = T(c.R(k)); c.hit('T', [1, 3, 5][r]); c.heal(r + 1); } },
  { id: 's4', s: 'S', el: 'sballo', v: 10, n: 'La Notte Brava', t: '{T} −4', d: 'Scegli un avversario: perde 4 punti.',
    f: function (c) { c.hit('T', 4); } },
  { id: 's5', s: 'S', el: 'caos', v: 14, n: 'La Gogna Social', t: '{T} −3\n{T} scarta 1 {CARD}', d: 'Scegli un avversario: perde 3 punti e scarta 1 carta.',
    f: function (c) { c.hit('T', 3); c.discard('T'); } },
  { id: 's6', s: 'S', el: 'tenebra', v: 3, n: 'Il Coma Etilico', t: '{T} con 6 {HP} o meno: {SKULL}\nAltrimenti −2', d: 'Scegli un avversario: se ha 6 punti o meno, muore. Altrimenti ne perde 2.',
    f: function (c) { c.exec('T'); } },
  { id: 's7', s: 'S', el: 'sballo', v: 16, n: 'Il Rave Clandestino', t: '{ALL} −2', d: 'Ogni avversario perde 2 punti.',
    f: function (c) { c.hit('ALL', 2); } },
  { id: 's8', s: 'S', el: 'rock', v: 18, n: "L'Assolo Assassino", t: '{T} −3\n{RND} −1', d: 'Scegli un avversario: perde 3 punti. Uno a caso ne perde 1.',
    f: function (c) { c.hit('T', 3); c.hit('RND', 1); } },
  { id: 's9', s: 'S', el: 'passione', v: 9, n: 'Il Lancio di Mutande', t: '{DIE}\n1-4 {ME} −2\n5-9 {T} −4\n10+ {ALL} −4',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('ME', 2); else if (r == 1) c.hit('T', 4); else c.hit('ALL', 4); } },
  { id: 's10', s: 'S', el: 'caos', v: 12, n: 'Il Fulmine a Ciel Sereno', t: '{DIE}\n1-4 {R} −2\n5-9 {R} −4\n10+ {LR} −4',
    f: function (c, k) { var r = T(c.R(k)); if (r == 2) c.hit('LR', 4); else c.hit('R', r == 0 ? 2 : 4); } },
  { id: 's11', s: 'S', el: 'caos', v: 8, n: 'La Torta in Faccia', t: '{L} −4', d: 'Chi hai a sinistra perde 4 punti.',
    f: function (c) { c.hit('L', 4); } },
  { id: 's12', s: 'S', el: 'passione', v: 5, n: 'Il Bacio della Morte', t: '{DEBOLE} −3\n{ME} +3 {HP}', d: 'Il più debole perde 3 punti e tu ne recuperi 3.',
    f: function (c) { c.hit('DEBOLE', 3); c.heal(3); } },
  { id: 's13', s: 'S', el: 'sballo', v: 11, n: 'La Valanga di Gattini', t: '{DIE}\n{LR} −1 / −2 / −4',
    f: function (c, k) { c.hit('LR', P([1, 2, 4], T(c.R(k)))); } },
  { id: 's14', s: 'S', el: 'rock', v: 13, n: 'Il Rutto del Drago', t: '{DIE}\n{FORTE} −2 / −4 / −6',
    f: function (c, k) { c.hit('FORTE', P([2, 4, 6], T(c.R(k)))); } },
  { id: 's15', s: 'S', el: 'tenebra', v: 2, n: 'La Maledizione del Lunedì', t: '{FORTE} −4', d: 'Il più forte perde 4 punti.',
    f: function (c) { c.hit('FORTE', 4); } },
  { id: 's16', s: 'S', el: 'caos', v: 15, n: 'Il Karaoke Infinito', t: '{ALL} −1\n{FORTE} −2', d: 'Ogni avversario perde 1 punto. Il più forte ne perde altri 2.',
    f: function (c) { c.hit('ALL', 1); c.hit('FORTE', 2); } },

  // ---------- INNESCO nuovi ----------
  { id: 'i17', s: 'I', el: 'passione', n: 'Regina Mambo', t: '{T} −1 per ogni {EL:passione}, +1', d: 'Scegli un avversario: perde 1 punto, più 1 per ogni {EL:passione}.',
    f: function (c) { c.hit('T', 1 + c.count('passione')); } },
  { id: 'i18', s: 'I', el: 'passione', n: 'Menestrello Fru-Fru', t: '{DIE}\n1-4 {T} −1\n5-9 {T} −3\n10+ {T} −3 {ME} +3 {HP}',
    f: function (c, k) { var r = T(c.R(k)); c.hit('T', r ? 3 : 1); if (r == 2) c.heal(3); } },
  { id: 'i19', s: 'I', el: 'passione', n: 'Duchessa Arraffa', t: '{T} scarta 1 {CARD}\n+1 {CARD}', d: 'Scegli un avversario: scarta 1 carta a caso. Tu ne peschi 1 in più.',
    f: function (c) { c.discard('T'); c.draw(1); } },
  { id: 'i20', s: 'I', el: 'passione', n: 'Madama Gelosia', t: '{DIE}\n{FORTE} −2 / −3 / −4\n{ME} +1 / +1 / +2 {HP}',
    f: function (c, k) { var r = T(c.R(k)); c.hit('FORTE', [2, 3, 4][r]); c.heal([1, 1, 2][r]); } },
  { id: 'i21', s: 'I', el: 'sballo', n: 'Sciamano Bongo', t: '{ME} +2 {HP} per ogni {EL:sballo}', d: 'Recuperi 2 punti per ogni {EL:sballo} nel tuo incantesimo.',
    f: function (c) { c.heal(2 * c.count('sballo')); } },
  { id: 'i22', s: 'I', el: 'sballo', n: 'Mastro Spritz', t: '{DIE}\n{ALL} 0 / −1 / −2\n{ME} +2 / +2 / +3 {HP}',
    f: function (c, k) { var r = T(c.R(k)); c.hit('ALL', r); c.heal(r == 2 ? 3 : 2); } },
  { id: 'i23', s: 'I', el: 'sballo', n: 'Mago Boh', wild: 1, t: '{T}\nDiventa un Innesco a caso', d: 'Diventa un Innesco a caso del mazzo, sul bersaglio che scegli.',
    f: function (c) { c.wild('I'); } },
  { id: 'i24', s: 'I', el: 'sballo', n: 'Hippie Lavanda', t: '{LR} −1\n{ME} +3 {HP}', d: 'I tuoi vicini perdono 1 punto. Tu ne recuperi 3.',
    f: function (c) { c.hit('LR', 1); c.heal(3); } },
  { id: 'i25', s: 'I', el: 'tenebra', n: 'Dottor Necro', t: '{ME} 10 {HP} o meno: {ALL} −3\nAltrimenti {RND} −3', d: 'Se hai 10 punti o meno, ogni avversario ne perde 3. Se no, uno a caso ne perde 3.',
    f: function (c) { if (c.me.hp <= 10) c.hit('ALL', 3); else c.hit('RND', 3); } },
  { id: 'i26', s: 'I', el: 'tenebra', n: 'Madama Becchina', t: '{DIE}\n1-4 {T} −2\n5-9 {T} −3\n10+ {T} metà {HP}',
    f: function (c, k) { var r = T(c.R(k)); if (r == 2) c.half('T'); else c.hit('T', r ? 3 : 2); } },
  { id: 'i27', s: 'I', el: 'tenebra', n: 'Nonno Lich', t: '{ME} −3\n{T} −7', d: 'Sacrificio: perdi 3 punti. Scegli un avversario: ne perde 7.',
    f: function (c) { c.hit('ME', 3); c.hit('T', 7); } },
  { id: 'i28', s: 'I', el: 'tenebra', n: 'Spettro Chiacchiera', t: '{ALL} tirano 1 dado:\n1-2 −4', d: 'Ogni avversario tira un dado: chi fa 1 o 2 perde 4 punti.',
    f: function (c) { c.say('ALL', 'ognuno tira 1 dado, con 1-2 perde 4'); } },
  { id: 'i29', s: 'I', el: 'rock', n: 'Lady Groupie', t: '{DIE}\n1-4 {L} −2\n5-9 {LR} −2\n10+ {LR} −4',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('L', 2); else c.hit('LR', r == 1 ? 2 : 4); } },
  { id: 'i30', s: 'I', el: 'rock', n: 'Maestro Stecca', t: '{DIE}\n1-4 {ME} −2\n5-9 {ALL} −2\n10+ {ALL} −3',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('ME', 2); else c.hit('ALL', r == 1 ? 2 : 3); } },
  { id: 'i31', s: 'I', el: 'rock', n: 'Johnny Mancino', t: '{R} −2, +1 per ogni {EL:rock}', d: 'Chi hai a destra perde 2 punti, più 1 per ogni {EL:rock}.',
    f: function (c) { c.hit('R', 2 + c.count('rock')); } },
  { id: 'i32', s: 'I', el: 'rock', n: 'Zio Feedback', t: 'Ogni danno +1', d: 'Ogni danno di questo incantesimo fa 1 punto in più.',
    f: function (c) { c.plus += 1; c.note('Ogni danno fa 1 punto in più'); } },
  { id: 'i33', s: 'I', el: 'caos', n: 'Giullare Ballista', t: '{D1} sfida {T}\nperde lui −5\nperdi tu {ME} −1', d: 'Sfida a dadi un avversario: se fa meno di te perde 5, se no tu perdi 1.',
    f: function (c) { c.duel('T', 5, 1); } },
  { id: 'i34', s: 'I', el: 'caos', n: 'Folletto Gabella', t: '{MANO} −3\n{MANO} scarta 1 {CARD}', d: 'Chi ha più carte in mano perde 3 punti e ne scarta 1.',
    f: function (c) { c.hit('MANO', 3); c.discard('MANO'); } },

  // ---------- ESSENZA nuove ----------
  { id: 'e17', s: 'E', el: 'passione', n: 'col Cuore in Mano', t: '{T} più vita di te: −5\naltrimenti −2', d: 'Scegli un avversario: se ha più vita di te perde 5 punti, altrimenti 2.',
    f: function (c) { c.say('T', 'con più di ' + c.me.hp + ' vita −5, se no −2'); } },
  { id: 'e18', s: 'E', el: 'passione', n: 'al Profumo di Rose', t: '{ALL} −1\n{ME} +1 {HP} per avversario', d: 'Ogni avversario perde 1 punto. Tu ne recuperi 1 per ogni avversario.',
    f: function (c) { c.hit('ALL', 1); c.heal(Math.max(1, c.foes)); } },
  { id: 'e19', s: 'E', el: 'passione', n: 'Irresistibile', t: '{DIE}\n1-4 {T} −1\n5-9 {T} −3\n10+ {T} −5 +1 {CARD}',
    f: function (c, k) { var r = T(c.R(k)); c.hit('T', [1, 3, 5][r]); if (r == 2) c.draw(1); } },
  { id: 'e20', s: 'E', el: 'passione', n: 'in Crisi di Mezza Età', t: '{ME} −2\nDanni dopo: +2', d: 'Perdi 2 punti. I danni che vengono dopo fanno 2 punti in più.',
    f: function (c) { c.hit('ME', 2); c.plus += 2; c.note('I danni dopo fanno 2 punti in più'); } },
  { id: 'e21', s: 'E', el: 'sballo', n: "a Pancia all'Aria", t: '{ME} +1 {HP} per simbolo diverso, +1', d: 'Recuperi 1 punto, più 1 per ogni simbolo diverso nel tuo incantesimo.',
    f: function (c) { c.heal(1 + c.unique()); } },
  { id: 'e22', s: 'E', el: 'sballo', n: 'Arcobaleno', t: '{T} −2 per simbolo diverso', d: 'Scegli un avversario: perde 2 punti per ogni simbolo diverso nel tuo incantesimo.',
    f: function (c) { c.hit('T', 2 * c.unique()); } },
  { id: 'e23', s: 'E', el: 'sballo', n: 'Imprevedibile', wild: 1, t: "{T}\nDiventa un'Essenza a caso", d: "Diventa un'Essenza a caso del mazzo, sul bersaglio che scegli.",
    f: function (c) { c.wild('E'); } },
  { id: 'e24', s: 'E', el: 'tenebra', n: "dall'Oltretomba", t: '{ME} 6 {HP} o meno: {T} −6\nAltrimenti {T} −2', d: 'Scegli un avversario: se tu hai 6 punti o meno, ne perde 6. Altrimenti 2.',
    f: function (c) { c.hit('T', c.me.hp <= 6 ? 6 : 2); } },
  { id: 'e25', s: 'E', el: 'tenebra', n: "Senz'Anima", t: '{T} scarta 2 {CARD}', d: 'Scegli un avversario: scarta 2 carte a caso.',
    f: function (c) { c.discard('T', 2); } },
  { id: 'e26', s: 'E', el: 'tenebra', n: 'dallo Sguardo Vuoto', t: '{FORTE} −4\n{ME} −1', d: 'Il più forte perde 4 punti. Tu ne perdi 1.',
    f: function (c) { c.hit('FORTE', 4); c.hit('ME', 1); } },
  { id: 'e27', s: 'E', el: 'tenebra', n: 'Portasfiga', t: '{L} tira 1 dado:\n1-3 −5', d: 'Chi hai a sinistra tira un dado: se fa 1, 2 o 3 perde 5 punti.',
    f: function (c) { c.say('L', 'tira 1 dado, con 1-3 perde 5'); } },
  { id: 'e28', s: 'E', el: 'rock', n: 'in Tour Mondiale', t: '{DIE}\n1-4 {RND} −2\n5-9 {RND} −2 {RND} −2\n10+ {ALL} −3',
    f: function (c, k) { var r = T(c.R(k)); if (r == 2) c.hit('ALL', 3); else { c.hit('RND', 2); if (r == 1) c.hit('RND', 2); } } },
  { id: 'e29', s: 'E', el: 'rock', n: 'Unplugged', t: '{T} −3\nNiente Scarica al prossimo round', d: 'Scegli un avversario: perde 3 punti e il prossimo round gioca senza Scarica.',
    f: function (c) { c.hit('T', 3); c.say('T', 'il prossimo round senza Scarica'); } },
  { id: 'e30', s: 'E', el: 'rock', n: 'da Stadio', t: '{ALL} −1 per ogni {EL:rock}', d: 'Ogni avversario perde 1 punto per ogni {EL:rock} nel tuo incantesimo.',
    f: function (c) { c.hit('ALL', c.count('rock')); } },
  { id: 'e31', s: 'E', el: 'rock', n: 'a Tutto Gas', t: '{D1} sfida {R}\nperde lui −6\nperdi tu {ME} −2', d: 'Sfida a dadi chi hai a destra: se fa meno di te perde 6, se no tu perdi 2.',
    f: function (c) { c.duel('R', 6, 2); } },
  { id: 'e32', s: 'E', el: 'caos', n: 'in Replica', echo: 'I', t: "Rifai l'Innesco", d: "Rifai l'effetto del tuo Innesco, sullo stesso bersaglio.",
    f: function (c) { c.echo('I'); } },
  { id: 'e33', s: 'E', el: 'caos', n: 'Senza Senso', t: '{ALL} −2 {ME} −2\npoi {ME} +3 {HP}', d: 'Tutti perdono 2 punti, anche tu. Poi tu ne recuperi 3.',
    f: function (c) { c.hit('ALL', 2); c.hit('ME', 2); c.heal(3); } },

  // ---------- SCARICA nuove ----------
  { id: 's17', s: 'S', el: 'passione', v: 17, n: 'Il Bacio alla Francese', t: '{T} −3\n{ME} +1 {HP} per ogni {EL:passione}', d: 'Scegli un avversario: perde 3 punti. Tu ne recuperi 1 per ogni {EL:passione}.',
    f: function (c) { c.hit('T', 3); c.heal(c.count('passione')); } },
  { id: 's18', s: 'S', el: 'passione', v: 1, n: 'La Serenata Fatale', t: '{T} −6', d: 'Scegli un avversario: perde 6 punti.',
    f: function (c) { c.hit('T', 6); } },
  { id: 's19', s: 'S', el: 'passione', v: 7, n: 'Il Cuore Spezzato', t: '{DIE}\n1-4 {T} −2\n5-9 {T} −4\n10+ {T} −4 scarta 1 {CARD}',
    f: function (c, k) { var r = T(c.R(k)); c.hit('T', r ? 4 : 2); if (r == 2) c.discard('T'); } },
  { id: 's20', s: 'S', el: 'sballo', v: 19, n: 'La Sbornia Colossale', t: '{ALL} −3\n{ME} −2', d: 'Ogni avversario perde 3 punti. Tu ne perdi 2.',
    f: function (c) { c.hit('ALL', 3); c.hit('ME', 2); } },
  { id: 's21', s: 'S', el: 'sballo', v: 6, n: 'Il Funghetto Magico', wild: 1, t: '{T}\nDiventa una Scarica a caso', d: 'Diventa una Scarica a caso del mazzo, sul bersaglio che scegli.',
    f: function (c) { c.wild('S'); } },
  { id: 's22', s: 'S', el: 'sballo', v: 10, n: "L'Happy Hour", t: '{ME} +3 {HP}\n+2 {CARD}', d: 'Recuperi 3 punti e a fine round peschi 2 carte in più.',
    f: function (c) { c.heal(3); c.draw(2); } },
  { id: 's23', s: 'S', el: 'sballo', v: 13, n: 'Il Giro di Shottini', t: '{DIE}\n{LR} −2 / −3 / −5',
    f: function (c, k) { c.hit('LR', P([2, 3, 5], T(c.R(k)))); } },
  { id: 's24', s: 'S', el: 'tenebra', v: 20, n: 'Il Giudizio Universale', t: '{ALL} con 5 {HP} o meno: {SKULL}\nGli altri −1', d: 'Ogni avversario con 5 punti o meno muore. Gli altri perdono 1 punto.',
    f: function (c) { c.say('ALL', 'con 5 vita o meno MORTO, se no −1', 'exec'); } },
  { id: 's25', s: 'S', el: 'tenebra', v: 5, n: 'La Vendetta della Mummia', t: '{FORTE} perde metà {HP}', d: 'Il più forte perde metà della sua vita.',
    f: function (c) { c.half('FORTE'); } },
  { id: 's26', s: 'S', el: 'tenebra', v: 12, n: 'Il Patto col Diavolo', t: '{ME} −4\n{ALL} −5', d: 'Sacrificio: perdi 4 punti. Ogni avversario ne perde 5.',
    f: function (c) { c.hit('ME', 4); c.hit('ALL', 5); } },
  { id: 's27', s: 'S', el: 'tenebra', v: 15, n: 'Il Sarcofago Rotolante', t: '{DIE}\n{T} −1 / −3 / −6',
    f: function (c, k) { c.hit('T', P([1, 3, 6], T(c.R(k)))); } },
  { id: 's28', s: 'S', el: 'rock', v: 14, n: 'Il Muro di Casse', t: '{DIE}\n1-4 {L} −3\n5-9 {LR} −3\n10+ {ALL} −4',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('L', 3); else if (r == 1) c.hit('LR', 3); else c.hit('ALL', 4); } },
  { id: 's29', s: 'S', el: 'rock', v: 9, n: 'La Chitarrata in Testa', t: '{T} −5\n{ME} −1', d: 'Scegli un avversario: perde 5 punti. Tu ne perdi 1 per le schegge.',
    f: function (c) { c.hit('T', 5); c.hit('ME', 1); } },
  { id: 's30', s: 'S', el: 'rock', v: 3, n: 'Il Bis', echo: 'E', t: "Rifai l'Essenza", d: "Rifai l'effetto della tua Essenza, sullo stesso bersaglio.",
    f: function (c) { c.echo('E'); } },
  { id: 's31', s: 'S', el: 'rock', v: 16, n: 'Lo Stage Diving', t: '{D1} sfida {FORTE}\nperde lui −7\nperdi tu {ME} −3', d: 'Sfida a dadi il più forte: se fa meno di te perde 7, se no tu perdi 3.',
    f: function (c) { c.duel('FORTE', 7, 3); } },
  { id: 's32', s: 'S', el: 'caos', v: 11, n: 'Il Piccione Viaggiatore', t: '{RND} −3\n{RND} −3', d: 'Uno a caso perde 3 punti, poi un altro a caso ne perde 3.',
    f: function (c) { c.hit('RND', 3); c.hit('RND', 3); } },
  { id: 's33', s: 'S', el: 'caos', v: 8, n: 'La Buccia di Banana', t: '{MANO} −4', d: 'Chi ha più carte in mano perde 4 punti.',
    f: function (c) { c.hit('MANO', 4); } }
,
  // ---------- INNESCO: combinazioni di simboli ----------
  { id: 'i35', s: 'I', el: 'sballo', n: 'Lama Tisana', t: '{ALL} −1\n{ME} +1 {HP} per ogni {EL:sballo}', d: 'Ogni avversario perde 1 punto. Tu ne recuperi 1 per ogni {EL:sballo}.',
    f: function (c) { c.hit('ALL', 1); c.heal(c.count('sballo')); } },
  { id: 'i36', s: 'I', el: 'sballo', n: 'Guru Pisolino', t: '{DIEU}\n{ME} +1 / +3 / +5 {HP}',
    f: function (c) { c.heal([1, 3, 5][T(c.Ru())]); } },
  { id: 'i37', s: 'I', el: 'sballo', n: 'Mago Nebbia', t: 'Tutti simboli uguali: {ALL} −4\nAltrimenti {RND} −2', d: 'Se le tue carte hanno tutte lo stesso simbolo, ogni avversario perde 4 punti. Se no, uno a caso 2.',
    f: function (c) { if (c.pure()) c.hit('ALL', 4); else c.hit('RND', 2); } },
  { id: 'i38', s: 'I', el: 'tenebra', n: 'Contessa Lapide', t: '{T} −2\nCon 2 {EL:tenebra}: −5', d: 'Scegli un avversario: perde 2 punti. Se hai 2 o più {EL:tenebra}, ne perde 5.',
    f: function (c) { c.hit('T', c.count('tenebra') >= 2 ? 5 : 2); } },
  { id: 'i39', s: 'I', el: 'tenebra', n: 'Barone Sabba', t: '{DIEU}\n{FORTE} −1 / −3 / −5',
    f: function (c) { c.hit('FORTE', [1, 3, 5][T(c.Ru())]); } },
  { id: 'i40', s: 'I', el: 'tenebra', n: 'Strega Muffa', t: '{ALL} −1 per simbolo diverso\n{ME} −1', d: 'Ogni avversario perde 1 punto per ogni simbolo diverso nel tuo incantesimo. Tu ne perdi 1.',
    f: function (c) { c.hit('ALL', c.unique()); c.hit('ME', 1); } },
  { id: 'i41', s: 'I', el: 'rock', n: 'Zio Distorsore', t: '3 simboli diversi: {ALL} −3\nAltrimenti {L} −2', d: 'Se le tue 3 carte hanno simboli tutti diversi, ogni avversario perde 3 punti. Se no, chi hai a sinistra 2.',
    f: function (c) { if (c.rainbow()) c.hit('ALL', 3); else c.hit('L', 2); } },
  { id: 'i42', s: 'I', el: 'rock', n: 'Lady Decibel', t: '{DIE}\n{R} −2 / −4 / −6',
    f: function (c, k) { c.hit('R', [2, 4, 6][T(c.R(k))]); } },
  { id: 'i43', s: 'I', el: 'rock', n: 'Re Amplificatore', t: '{RND} −2 per ogni {EL:rock}', d: 'Per ogni {EL:rock} nel tuo incantesimo, uno a caso perde 2 punti.',
    f: function (c) { for (var i = c.count('rock'); i > 0; i--) c.hit('RND', 2); } },
  { id: 'i44', s: 'I', el: 'caos', n: 'Folletto Zigzag', t: '{RND} −2 per simbolo diverso', d: 'Per ogni simbolo diverso nel tuo incantesimo, uno a caso perde 2 punti.',
    f: function (c) { for (var i = c.unique(); i > 0; i--) c.hit('RND', 2); } },
  { id: 'i45', s: 'I', el: 'caos', n: 'Professor Pasticcio', t: '{DIEU}\n1-4 {ME} −2\n5-9 {ALL} −2\n10+ {ALL} −4',
    f: function (c) { var r = T(c.Ru()); if (r == 0) c.hit('ME', 2); else c.hit('ALL', r == 1 ? 2 : 4); } },
  { id: 'i46', s: 'I', el: 'caos', n: 'Mago Dadaista', t: '{D1}\n{T} perde quanto il dado\n1: {ME} −1', d: 'Tira un dado: chi scegli perde tanti punti quanto il numero uscito. Con 1 perdi 1 punto tu.',
    f: function (c) { var x = c.d6(true); if (x == 1) c.hit('ME', 1); else c.hit('T', x); } },
  { id: 'i47', s: 'I', el: 'caos', n: 'Duca Coriandolo', t: '2 simboli uguali: {ALL} −3\nAltrimenti {ALL} −1', d: 'Se hai 2 carte con lo stesso simbolo, ogni avversario perde 3 punti. Se no, 1.',
    f: function (c) { c.hit('ALL', c.pair() ? 3 : 1); } },
  { id: 'i48', s: 'I', el: 'passione', n: 'Marchesa Smack', t: '{ME} +3 {HP}\nCon 2 {EL:passione}: +6', d: 'Recuperi 3 punti. Se hai 2 o più {EL:passione}, ne recuperi 6.',
    f: function (c) { c.heal(c.count('passione') >= 2 ? 6 : 3); } },
  { id: 'i49', s: 'I', el: 'passione', n: 'Cupido Ciucco', t: '{DIE}\n1-4 {RND} −2\n5-9 {T} −3 {RND} −1\n10+ {T} −5 {RND} −2',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('RND', 2); else { c.hit('T', r == 1 ? 3 : 5); c.hit('RND', r == 1 ? 1 : 2); } } },
  { id: 'i50', s: 'I', el: 'passione', n: 'Lady Lussuria', t: '3 simboli diversi: {T} −6\nAltrimenti {T} −2', d: 'Scegli un avversario: se le tue 3 carte hanno simboli tutti diversi perde 6 punti, se no 2.',
    f: function (c) { c.hit('T', c.rainbow() ? 6 : 2); } },

  // ---------- ESSENZA: combinazioni di simboli ----------
  { id: 'e34', s: 'E', el: 'sballo', n: 'in Pigiama', t: '{ME} +2 {HP} per simbolo diverso', d: 'Recuperi 2 punti per ogni simbolo diverso nel tuo incantesimo.',
    f: function (c) { c.heal(2 * c.unique()); } },
  { id: 'e35', s: 'E', el: 'sballo', n: 'Zen', t: 'Tutti simboli uguali: {ME} +6 {HP}\nAltrimenti +2', d: 'Se le tue carte hanno tutte lo stesso simbolo, recuperi 6 punti. Se no, 2.',
    f: function (c) { c.heal(c.pure() ? 6 : 2); } },
  { id: 'e36', s: 'E', el: 'sballo', n: 'alla Grappa', t: '{DIE}\n1-4 {ME} −1\n5-9 {T} −3\n10+ {ALL} −3',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('ME', 1); else if (r == 1) c.hit('T', 3); else c.hit('ALL', 3); } },
  { id: 'e37', s: 'E', el: 'sballo', n: 'a Spirale', t: '{DIEU}\n{T} −1 / −3 / −5',
    f: function (c) { c.hit('T', [1, 3, 5][T(c.Ru())]); } },
  { id: 'e38', s: 'E', el: 'tenebra', n: 'a Mezzanotte', t: '{FORTE} −2 per ogni {EL:tenebra}', d: 'Per ogni {EL:tenebra} nel tuo incantesimo, il più forte perde 2 punti.',
    f: function (c) { c.hit('FORTE', 2 * c.count('tenebra')); } },
  { id: 'e39', s: 'E', el: 'tenebra', n: 'Senza Pietà', t: '{DIE}\n{DEBOLE} −2 / −4 / −6',
    f: function (c, k) { c.hit('DEBOLE', [2, 4, 6][T(c.R(k))]); } },
  { id: 'e40', s: 'E', el: 'tenebra', n: 'in Lutto Stretto', t: '2 simboli uguali: {T} −5\nAltrimenti {T} −2', d: 'Scegli un avversario: se hai 2 carte con lo stesso simbolo perde 5 punti, se no 2.',
    f: function (c) { c.hit('T', c.pair() ? 5 : 2); } },
  { id: 'e41', s: 'E', el: 'rock', n: 'Heavy Metal', t: 'Tutti simboli uguali: {ALL} −5\nAltrimenti {ALL} −1', d: 'Se le tue carte hanno tutte lo stesso simbolo, ogni avversario perde 5 punti. Se no, 1.',
    f: function (c) { c.hit('ALL', c.pure() ? 5 : 1); } },
  { id: 'e42', s: 'E', el: 'rock', n: 'in Distorsione', t: '{LR} −1 per simbolo diverso', d: 'I tuoi vicini perdono 1 punto per ogni simbolo diverso nel tuo incantesimo.',
    f: function (c) { c.hit('LR', c.unique()); } },
  { id: 'e43', s: 'E', el: 'rock', n: 'Glam', t: '{DIEU}\n{LR} −1 / −2 / −4',
    f: function (c) { c.hit('LR', [1, 2, 4][T(c.Ru())]); } },
  { id: 'e44', s: 'E', el: 'caos', n: 'a Sorpresa', t: '{D1}\n1-2 {ME} −2\n3-4 {RND} −3\n5-6 {ALL} −2', d: 'Tira un dado. Con 1-2 perdi 2 punti, con 3-4 uno a caso ne perde 3, con 5-6 ogni avversario 2.',
    f: function (c) { var x = c.d6(true); if (x <= 2) c.hit('ME', 2); else if (x <= 4) c.hit('RND', 3); else c.hit('ALL', 2); } },
  { id: 'e45', s: 'E', el: 'caos', n: 'Fai-da-Te', t: '+1 {CARD} per simbolo diverso', d: 'A fine round peschi 1 carta in più per ogni simbolo diverso nel tuo incantesimo.',
    f: function (c) { c.draw(c.unique()); } },
  { id: 'e46', s: 'E', el: 'caos', n: 'Low Cost', t: '{T} −2\nMeno di 3 carte: −4', d: 'Scegli un avversario: perde 2 punti. Se lanci meno di 3 carte, ne perde 4.',
    f: function (c) { c.hit('T', c.spell.length < 3 ? 4 : 2); } },
  { id: 'e47', s: 'E', el: 'caos', n: 'Kamikaze', t: '{ME} −2\n{ALL} −1 per ogni carta', d: 'Perdi 2 punti. Ogni avversario perde 1 punto per ogni carta del tuo incantesimo.',
    f: function (c) { c.hit('ME', 2); c.hit('ALL', c.spell.length); } },
  { id: 'e48', s: 'E', el: 'passione', n: 'Extra Large', t: '2 simboli uguali: Scarica ×2\nAltrimenti {ME} +2 {HP}', d: 'Se hai 2 carte con lo stesso simbolo, la tua Scarica fa danni doppi. Se no, recuperi 2 punti.',
    f: function (c) { if (c.pair()) { c.mult = 2; c.note('La Scarica fa danni doppi'); } else c.heal(2); } },
  { id: 'e49', s: 'E', el: 'passione', n: 'a Cuoricini', t: '{T} −2 per ogni {EL:passione}\n{ME} +1 {HP} per ogni {EL:passione}', d: 'Per ogni {EL:passione}: chi scegli perde 2 punti e tu ne recuperi 1.',
    f: function (c) { var n = c.count('passione'); c.hit('T', 2 * n); c.heal(n); } },
  { id: 'e50', s: 'E', el: 'passione', n: 'al Lume di Candela', t: '3 simboli diversi: {T} −3 {ME} +5 {HP}\nAltrimenti {ME} +2 {HP}', d: 'Se le tue 3 carte hanno simboli tutti diversi, chi scegli perde 3 punti e tu ne recuperi 5. Se no, recuperi 2.',
    f: function (c) { if (c.rainbow()) { c.hit('T', 3); c.heal(5); } else c.heal(2); } },

  // ---------- SCARICA: combinazioni di simboli ----------
  { id: 's34', s: 'S', el: 'sballo', v: 4, n: 'La Nuvola di Fumo', t: '{DIEU}\n{ALL} −1 / −2 / −3',
    f: function (c) { c.hit('ALL', [1, 2, 3][T(c.Ru())]); } },
  { id: 's35', s: 'S', el: 'sballo', v: 18, n: 'Il Brindisi Avvelenato', t: '{ALL} −2\nTutti simboli uguali: −4', d: 'Ogni avversario perde 2 punti. Se le tue carte hanno tutte lo stesso simbolo, 4.',
    f: function (c) { c.hit('ALL', c.pure() ? 4 : 2); } },
  { id: 's36', s: 'S', el: 'sballo', v: 12, n: 'Il Pisolino Eterno', t: '{ME} +2 {HP} per ogni {EL:sballo}\n{T} −2', d: 'Recuperi 2 punti per ogni {EL:sballo}. Poi chi scegli perde 2 punti.',
    f: function (c) { c.heal(2 * c.count('sballo')); c.hit('T', 2); } },
  { id: 's37', s: 'S', el: 'tenebra', v: 20, n: 'La Falce Arrugginita', t: '{T} −2 per ogni {EL:tenebra}, +1', d: 'Chi scegli perde 1 punto, più 2 per ogni {EL:tenebra} nel tuo incantesimo.',
    f: function (c) { c.hit('T', 1 + 2 * c.count('tenebra')); } },
  { id: 's38', s: 'S', el: 'tenebra', v: 2, n: 'Il Rito Proibito', t: 'Tutti simboli uguali: {T} con 10 {HP} o meno {SKULL}\nAltrimenti {T} −3', d: 'Se le tue carte hanno tutte lo stesso simbolo, chi scegli muore se ha 10 punti o meno. Se no, perde 3.',
    f: function (c) { if (c.pure()) c.say('T', 'con 10 vita o meno MORTO, se no −2', 'exec'); else c.hit('T', 3); } },
  { id: 's39', s: 'S', el: 'tenebra', v: 14, n: "L'Eclissi Totale", t: '{DIEU}\n{FORTE} −2 / −4 / −6',
    f: function (c) { c.hit('FORTE', [2, 4, 6][T(c.Ru())]); } },
  { id: 's40', s: 'S', el: 'rock', v: 17, n: 'Il Feedback Assordante', t: '{LR} −1 per simbolo diverso, +1', d: 'I tuoi vicini perdono 1 punto, più 1 per ogni simbolo diverso nel tuo incantesimo.',
    f: function (c) { c.hit('LR', 1 + c.unique()); } },
  { id: 's41', s: 'S', el: 'rock', v: 8, n: 'Il Crowd Surfing', t: '{ALL} −1 per ogni {EL:rock}, +1', d: 'Ogni avversario perde 1 punto, più 1 per ogni {EL:rock} nel tuo incantesimo.',
    f: function (c) { c.hit('ALL', 1 + c.count('rock')); } },
  { id: 's42', s: 'S', el: 'rock', v: 13, n: 'Il Gran Finale', t: '3 simboli diversi: {ALL} −4\nAltrimenti {T} −3', d: 'Se le tue 3 carte hanno simboli tutti diversi, ogni avversario perde 4 punti. Se no, chi scegli 3.',
    f: function (c) { if (c.rainbow()) c.hit('ALL', 4); else c.hit('T', 3); } },
  { id: 's43', s: 'S', el: 'caos', v: 1, n: 'Il Pianoforte dal Cielo', t: '{D1}\n1-2 {ME} −3\n3-6 {T} −7', d: 'Tira un dado. Con 3 o più chi scegli perde 7 punti. Con 1-2 cade su di te: perdi 3.',
    f: function (c) { var x = c.d6(true); if (x <= 2) c.hit('ME', 3); else c.hit('T', 7); } },
  { id: 's44', s: 'S', el: 'caos', v: 10, n: 'Il Tornado di Coriandoli', t: '{RND} −2 per simbolo diverso', d: 'Per ogni simbolo diverso nel tuo incantesimo, uno a caso perde 2 punti.',
    f: function (c) { for (var i = c.unique(); i > 0; i--) c.hit('RND', 2); } },
  { id: 's45', s: 'S', el: 'caos', v: 15, n: 'Lo Scambio di Persona', t: '{RND} −5', d: 'Uno a caso perde 5 punti.',
    f: function (c) { c.hit('RND', 5); } },
  { id: 's46', s: 'S', el: 'caos', v: 19, n: 'Il Petardo nel Cappello', t: '{DIE}\n1-4 {ME} −2\n5-9 {R} −4\n10+ {LR} −4',
    f: function (c, k) { var r = T(c.R(k)); if (r == 0) c.hit('ME', 2); else c.hit(r == 1 ? 'R' : 'LR', 4); } },
  { id: 's47', s: 'S', el: 'passione', v: 5, n: "L'Abbraccio Stritolante", t: '{T} −2 per ogni {EL:passione}', d: 'Chi scegli perde 2 punti per ogni {EL:passione} nel tuo incantesimo.',
    f: function (c) { c.hit('T', 2 * c.count('passione')); } },
  { id: 's48', s: 'S', el: 'passione', v: 11, n: 'La Freccia di Cupido', t: '{DIEU}\n{T} −2 / −3 / −5\n{ME} +1 / +2 / +3 {HP}',
    f: function (c) { var r = T(c.Ru()); c.hit('T', [2, 3, 5][r]); c.heal(r + 1); } },
  { id: 's49', s: 'S', el: 'passione', v: 16, n: 'Lo Spogliarello Fatale', t: 'Tutti simboli uguali: {ALL} −5\nAltrimenti {T} −3', d: 'Se le tue carte hanno tutte lo stesso simbolo, ogni avversario perde 5 punti. Se no, chi scegli 3.',
    f: function (c) { if (c.pure()) c.hit('ALL', 5); else c.hit('T', 3); } },
  { id: 's50', s: 'S', el: 'passione', v: 6, n: 'Il Ballo Lento', t: '{ME} +4 {HP}\n{L} −2', d: 'Recuperi 4 punti. Chi hai a sinistra ne perde 2.',
    f: function (c) { c.heal(4); c.hit('L', 2); } }

];
var CARD = {};
CARDS.forEach(function (c) { CARD[c.id] = c; });

function speedOf(ids) {
  var s = ids.map(function (id) { return CARD[id]; }).filter(function (k) { return k.s == 'S'; })[0];
  return s ? s.v : 0;
}
// Nome dell'incantesimo: Scarica (il colpo, con l'articolo) + Essenza (com'è, non cambia mai) + «di» + Innesco (chi lo lancia).
// Es. «La Torta in Faccia Senza Mutande di Nonna Mannara». Senza Scarica: «L'Incantesimo …».
function spellName(ids) {
  var by = {}; ids.forEach(function (id) { by[CARD[id].s] = CARD[id]; });
  var p = [by.S ? by.S.n : "L'Incantesimo"];
  if (by.E) p.push(by.E.n);
  if (by.I) p.push('di ' + by.I.n);
  return p.join(' ');
}

// Il lancio si risolve una carta alla volta: newSpell prepara, castStep risolve la carta successiva (col suo bersaglio).
// Tutto lo stato sta in R (salvabile). Gli altri sono in ordine di giro: il primo è a sinistra, l'ultimo a destra.
var ASK = { T: 'Su chi?', FORTE: 'Chi ha più vita?', DEBOLE: 'Chi ha meno vita?', MANO: 'Chi ha più carte in mano?' };
function targetKind(id) { var m = CARD[id].t.match(/\{(T|FORTE|DEBOLE|MANO)\}/); return m ? m[1] : null; }
function needsTarget(id) { return !!targetKind(id); }
// combo: la carta ha almeno un'altra carta col suo simbolo nell'incantesimo
function freeCard(k) { return /rainbow|unique|Ru\(/.test(String(k.f)); }
function alone(k, spell) { return !freeCard(k) && spell.filter(function (x) { return x.el == k.el; }).length < 2; }
function newSpell(me0, ids, others) {
  var order = ids.slice().sort(function (a, b) { return ORD[CARD[a].s] - ORD[CARD[b].s]; });
  return { name: spellName(ids), speed: speedOf(ids), ids: order, others: (others || []).slice(),
    me: { hp: me0.hp, alive: me0.alive }, mult: 1, plus: 0, extra: 0, tot: {}, notes: [], steps: [], summary: [], done: !order.length };
}
function castStep(R, target) {
  var spell = R.ids.map(function (id) { return CARD[id]; }), k = spell[R.steps.length];
  if (!k) return null;
  var me = R.me, others = R.others;
  var kind = targetKind(k.id), tName = target || (kind == 'FORTE' ? 'Il più forte' : kind == 'DEBOLE' ? 'Il più debole' : kind == 'MANO' ? 'Chi ha più carte' : 'Il bersaglio');
  var step = { card: k.id, target: kind ? (target || null) : null, dice: [], sum: null, tier: null, lines: [], rnd: [] };
  function labels(who) {
    if (who == 'T' || who == 'FORTE' || who == 'DEBOLE' || who == 'MANO') return [tName];
    if (who == 'ALL') return ['Tutti gli altri'];
    if (who == 'L') return [others[0] || 'Chi hai a sinistra'];
    if (who == 'R') return [others[others.length - 1] || 'Chi hai a destra'];
    if (who == 'LR') {
      var a = others[0] || 'Chi hai a sinistra', b = others[others.length - 1] || 'Chi hai a destra';
      return a == b ? [a] : [a, b];
    }
    // a caso: prima tra chi non è già bersaglio di questo incantesimo, e mai due volte lo stesso nella stessa carta
    if (!others.length) return ['Un avversario a caso'];
    var busy = R.steps.map(function (x) { return x.target; }).concat([target], step.rnd);
    var pool = others.filter(function (o) { return busy.indexOf(o) < 0; });
    if (!pool.length) pool = others.filter(function (o) { return step.rnd.indexOf(o) < 0; });
    if (!pool.length) pool = others;
    var pick = pool[Math.floor(Math.random() * pool.length)]; step.rnd.push(pick);
    return [pick];
  }
  function push(kind2, text, n, lab) { step.lines.push({ kind: kind2, text: text, n: n || 0, who: lab || '' }); }
  var c = {
    spell: spell, me: me, extra: R.extra, mult: R.mult, plus: R.plus || 0, foes: others.length,
    count: function (el) { return spell.filter(function (x) { return x.el == el; }).length; },
    most: function () { var u = {}, m = 1; spell.forEach(function (x) { u[x.el] = (u[x.el] || 0) + 1; m = Math.max(m, u[x.el]); }); return m; },
    unique: function () { var u = {}; spell.forEach(function (x) { u[x.el] = 1; }); return Object.keys(u).length; },
    draw: function (n) { c.extra += n; push('note', 'A fine round peschi ' + n + (n > 1 ? ' carte' : ' carta') + ' in più'); },
    // istruzione per qualcuno (la applica lui): "Fra: tira un dado…"
    say: function (who, text, kind2) { labels(who).forEach(function (lab) { var t = lab + ': ' + text; push(kind2 || 'note', t, 0, lab); R.notes.push(t); }); },
    tell: function (text) { push('note', text); R.notes.push(text); },
    half: function (who) { c.say(who, 'perde metà della vita', 'exec'); },
    duel: function (who, win, lose) {
      var x = 1 + Math.floor(Math.random() * 6); step.dice.push(x); step.sum = x; step.duel = true;
      if (x == 1) { c.note('Con 1 non vinci la sfida'); c.hit('ME', lose); return; }
      c.say(who, 'tira 1 dado: sotto ' + x + ' perde ' + win + ', se no tu −' + lose);
    },
    // magia pazza: diventa una carta a caso dello stesso tipo
    wild: function (slot) {
      var pool = CARDS.filter(function (x) { return x.s == slot && !x.wild; }), w = pool[Math.floor(Math.random() * pool.length)];
      push('note', 'Diventa «' + w.n + '»'); step.became = w.id;
      w.f(c, w);
    },
    // eco: rifà l'effetto di un'altra carta dell'incantesimo, sullo stesso bersaglio
    echo: function (slot) {
      var j = -1; spell.forEach(function (x, i) { if (x.s == slot) j = i; });
      if (j < 0) { push('note', 'Niente da rifare'); return; }
      var prev = R.steps[j]; if (prev && prev.target) tName = prev.target;
      var src = prev && prev.became ? CARD[prev.became] : spell[j];
      src.f(c, src);
    },
    R: function (kk) {
      // dadi = il gruppo più grande di simboli uguali nell'incantesimo (vale per ogni carta coi dadi, qualunque sia il suo simbolo)
      var n = c.most(), s = 0;
      for (var i = 0; i < n; i++) { var x = 1 + Math.floor(Math.random() * 6); step.dice.push(x); s += x; }
      step.sum = s; step.tier = T(s);
      return s;
    },
    d6: function (plain) { var x = 1 + Math.floor(Math.random() * 6); step.dice.push(x); step.sum = x; if (plain) step.plain = true; else step.parity = true; return x; },
    // tira 1 dado per ogni simbolo diverso
    Ru: function () { var n = c.unique(), s = 0; for (var i = 0; i < n; i++) { var x = 1 + Math.floor(Math.random() * 6); step.dice.push(x); s += x; } step.sum = s; step.tier = T(s); return s; },
    pure: function () { return spell.length >= 2 && c.unique() == 1; },
    rainbow: function () { return spell.length == 3 && c.unique() == 3; },
    pair: function () { return spell.length - c.unique() >= 1; },
    hit: function (who, n) {
      if (n <= 0) return;
      if (who == 'ME') {
        if (!me.alive) return;
        me.hp -= n;
        push('self', 'Tu −' + n, n);
        if (me.hp <= 0) { me.hp = 0; me.alive = false; push('dead', 'Sei crepato!'); }
        return;
      }
      if (alone(k, spell)) { var h = Math.max(1, Math.floor(n / 2)); if (h < n && !step.halved) { step.halved = true; push('note', 'Senza combo: danni a metà'); } n = h; }
      n += c.plus;
      if (k.s == 'S' && c.mult > 1) n *= c.mult;
      labels(who).forEach(function (lab) {
        push('dmg', lab + ' −' + n, n, lab);
        R.tot[lab] = (R.tot[lab] || 0) + n;
      });
    },
    heal: function (n) { if (!me.alive) return; var g = Math.min(MAXHP, me.hp + n) - me.hp; me.hp += g; push('heal', 'Tu +' + g + ' vita', g); },
    exec: function (who) { labels(who).forEach(function (lab) { var t = lab + ': se ha 6 vita o meno è MORTO, altrimenti −2'; push('exec', t, 0, lab); R.notes.push(t); }); },
    discard: function (who, m) { labels(who).forEach(function (lab) { var t = lab + ' scarta ' + (m > 1 ? m + ' carte' : 'una carta') + ' a caso'; push('note', t, 0, lab); R.notes.push(t); }); },
    note: function (t) { push('note', t); }
  };
  k.f(c, k);
  R.mult = c.mult; R.extra = c.extra; R.plus = c.plus;
  R.steps.push(step);
  R.summary = Object.keys(R.tot).map(function (x) { return { who: x, n: R.tot[x] }; });
  R.done = R.steps.length >= R.ids.length;
  return step;
}
// tutto in una volta (per le prove automatiche)
function resolve(me0, ids, opts) {
  var R = newSpell(me0, ids, opts.others);
  while (!R.done) castStep(R, opts.target);
  return R;
}

if (typeof module !== 'undefined') module.exports = { alone: alone, freeCard: freeCard, MAXHP: MAXHP, CARDS: CARDS, CARD: CARD, resolve: resolve, newSpell: newSpell, castStep: castStep, needsTarget: needsTarget, targetKind: targetKind, ASK: ASK, speedOf: speedOf, spellName: spellName, HP: HP, T: T };
