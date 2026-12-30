// Test de niveau : questions, calcul du niveau et des points faibles, affichage du résultat.
// Chargé après data.js et i18n.js, avant common.js. Utilisé par niveau.html (élève) et prof.html.
// 72 questions = 4 niveaux × 6 compétences × 3. Les deux premières de chaque case servent à trouver le niveau, la troisième à confirmer un point faible.
// L'ordre compte : le numéro d'une question (« niveau:31 ») est enregistré avec les réponses. Corriger un texte, oui ; déplacer ou supprimer, non.
// Première réponse = la bonne (mélangées à l'affichage). Réponses traduites = null quand c'est le français qu'on évalue.
const NIV_LEVELS = ["A1", "A2", "B1", "B2"];
const NIV_SKILLS = [
  ["verbes", "Verbes et temps", "Verbs and tenses", "Verbos y tiempos"],
  ["accords", "Articles et accords", "Articles and agreement", "Artículos y concordancia"],
  ["pronoms", "Pronoms", "Pronouns", "Pronombres"],
  ["phrases", "Construire la phrase", "Building sentences", "Construir la frase"],
  ["mots", "Vocabulaire et faux amis", "Vocabulary and false friends", "Vocabulario y falsos amigos"],
  ["oral", "Écoute du français parlé", "Understanding spoken French", "Comprensión del francés hablado"]
];
// [notion FR/EN/ES], question, réponses, explication, [question, réponses, explication] EN, idem ES, phrase à écouter
const NIV_RAW = {
A1: {
verbes: [
[["Présent des verbes en -er", "Present tense of -er verbs", "Presente de los verbos en -er"], "« Mes parents ___ à Lyon. »", ["habitent", "habite", "habitez", "habitons"], "Ils / elles → -ent : ils habitent. On n'entend pas « -ent ».",
 ["“My parents ___ in Lyon.” (to live)", null, "Ils / elles → -ent: ils habitent. The « -ent » is silent."], ["“Mis padres ___ en Lyon.” (vivir)", null, "Ils / elles → -ent: ils habitent. « -ent » no se pronuncia."]],
[["« Avoir » pour l'âge", "« Avoir » for age", "« Avoir » para la edad"], "« Elle ___ trente ans. »", ["a", "est", "fait", "as"], "En français, on « a » un âge : elle a trente ans.",
 ["“She ___ thirty years old.”", null, "In French you « have » an age: elle a trente ans, not « elle est »."], ["“Ella ___ treinta años.”", null, "Como en español, se usa « avoir » (tener): elle a trente ans."]],
[["Futur proche", "Near future (going to)", "Futuro próximo (ir a)"], "« Ce week-end, nous ___ visiter le musée. »", ["allons", "sommes", "avons", "faisons"], "Futur proche = aller au présent + infinitif : nous allons visiter.",
 ["“This weekend we ___ visit the museum.” (going to)", null, "Near future = « aller » in the present + infinitive: nous allons visiter."], ["“Este fin de semana ___ visitar el museo.” (ir a)", null, "Futuro próximo = « aller » en presente + infinitivo, sin « à »: nous allons visiter."]]],
accords: [
[["Masculin ou féminin (un / une)", "Masculine or feminine (un / une)", "Masculino o femenino (un / une)"], "« C'est ___ voiture rouge. »", ["une", "un", "des", "le"], "« Voiture » est féminin : une voiture.",
 ["“It's ___ red car.”", null, "« Voiture » is feminine: une voiture."], ["“Es ___ coche rojo.”", null, "« Voiture » es femenino en francés: une voiture."]],
[["Du, de la, des (quantité non précisée)", "Du, de la, des (some)", "Du, de la, des (cantidad no precisada)"], "« Elle achète ___ pain et du fromage. »", ["du", "de la", "des", "de l'"], "« Pain » est masculin : du pain.",
 ["“She buys ___ bread and some cheese.”", null, "« Pain » is masculine: du pain. French needs this small word even when English drops “some”."], ["“Ella compra ___ pan y queso.”", null, "« Pain » es masculino: du pain. En francés esta palabra es obligatoria, en español no se pone nada."]],
[["Accord de l'adjectif", "Adjective agreement", "Concordancia del adjetivo"], "« Ma sœur est très ___. »", ["grande", "grand", "grands", "grandes"], "« Ma sœur » est féminin singulier : grande, et on entend le D.",
 ["“My sister is very ___.” (tall)", null, "« Ma sœur » is feminine singular: grande, and the D is pronounced."], ["“Mi hermana es muy ___.” (alta)", null, "« Ma sœur » es femenino singular: grande, y la D se pronuncia."]]],
pronoms: [
[["Pronoms sujets (je, tu, nous…)", "Subject pronouns (I, you, we…)", "Pronombres sujeto (yo, tú, nosotros…)"], "« ___ sommes en retard. »", ["Nous", "Vous", "On", "Ils"], "« Sommes » va seulement avec « nous ». À l'oral, on dit souvent « on est en retard ».",
 ["“___ are late.”", null, "« Sommes » only goes with « nous » (we). In speech people often say « on est en retard »."], ["“___ con retraso.” (estar)", null, "« Sommes » solo va con « nous » (nosotros). Al hablar se dice mucho « on est en retard »."]],
[["Moi, toi, lui…", "Moi, toi, lui… (stressed pronouns)", "Moi, toi, lui… (pronombres tónicos)"], "« Et toi, tu fais quoi ? — ___, je travaille dans un café. »", ["Moi", "Me", "Mon", "Mes"], "Pour insister ou se distinguer, on ajoute « moi » devant « je ».",
 ["“What about you, what do you do? — ___, I work in a café.”", null, "To stress who is speaking, add « moi » before « je »."], ["“¿Y tú, qué haces? — ___, trabajo en una cafetería.”", null, "Para insistir se añade « moi » antes de « je ». El « je » es obligatorio."]],
[["Ils ou elles", "Ils or elles (they)", "Ils o elles (ellos, ellas)"], "« Voilà Léa et Julie. ___ sont étudiantes. »", ["Elles", "Ils", "Elle", "Il"], "Deux femmes : elles.",
 ["“Here are Léa and Julie (two women). ___ are students.”", null, "Two women: elles."], ["“Aquí están Léa y Julie (dos mujeres). ___ son estudiantes.”", null, "Dos mujeres: elles. En francés el pronombre es obligatorio."]]],
phrases: [
[["À, en, au + lieu", "À, en, au + place", "À, en, au + lugar"], "« Je vais ___ Paris demain. »", ["à", "en", "au", "aux"], "Devant une ville : à. En France, au Mexique, à Paris.",
 ["“I'm going ___ Paris tomorrow.”", null, "Before a city: à. Compare: en France, au Mexique, à Paris."], ["“Mañana voy ___ París.”", null, "Delante de una ciudad: à. Compara: en France, au Mexique, à Paris."]],
[["Négation : ne… pas", "Negation: ne… pas", "Negación: ne… pas"], "Tu es végétarien. « Je ___ viande. »", ["ne mange pas de", "mange ne pas de", "ne pas mange de", "pas mange de"], "« Ne » avant le verbe, « pas » après. À l'oral, « ne » disparaît souvent : je mange pas de viande.",
 ["You are vegetarian. “I ___ meat.” (don't eat)", null, "« Ne » before the verb, « pas » after it. In speech « ne » often disappears: je mange pas de viande."], ["Eres vegetariano. “___ carne.” (no comer)", null, "« Ne » antes del verbo, « pas » después. Al hablar, « ne » desaparece a menudo: je mange pas de viande."]],
[["Poser une question", "Asking a question", "Hacer una pregunta"], "« ___ est-ce que le cours commence ? — À 18 h. »", ["À quelle heure", "Où", "Combien", "Qui"], "La réponse est une heure : à quelle heure.",
 ["“___ does the lesson start? — At 6 pm.”", null, "The answer is a time: à quelle heure."], ["“¿___ empieza la clase? — A las 18 h.”", null, "La respuesta es una hora: à quelle heure."]]],
mots: [
[["Au restaurant", "At the restaurant", "En el restaurante"], "Au restaurant, tu dis : « L'addition, s'il vous plaît. » Tu veux :", ["payer", "commander un dessert", "réserver une table", "voir la carte"], "« L'addition » = le papier avec le prix à payer.",
 ["At the restaurant you say « L'addition, s'il vous plaît. » You want to:", ["pay", "order a dessert", "book a table", "see the menu"], "« L'addition » = the bill."], ["En el restaurante dices « L'addition, s'il vous plaît. » Quieres:", ["pagar", "pedir un postre", "reservar una mesa", "ver la carta"], "« L'addition » = la cuenta."]],
[["Dire l'heure", "Telling the time", "Decir la hora"], "Il est 15 h 30. Tu dis :", ["trois heures et demie", "trois heures et quart", "quatre heures et demie", "cinq heures et demie"], "15 h = trois heures de l'après-midi ; 30 minutes = et demie.",
 ["It is 3:30 pm. You say:", null, "15 h = three in the afternoon; 30 minutes = et demie."], ["Son las 15:30. Dices:", null, "15 h = las tres de la tarde; 30 minutos = et demie."]],
[["La famille", "Family", "La familia"], "« Le frère de ma mère, c'est mon ___. »", ["oncle", "cousin", "neveu", "grand-père"], "Le frère de la mère ou du père = l'oncle. On dit aussi « mon tonton ».",
 ["“My mother's brother is my ___.”", null, "Your mother's or father's brother = l'oncle. Children also say « tonton »."], ["“El hermano de mi madre es mi ___.”", null, "El hermano de la madre o del padre = l'oncle. También se dice « tonton »."]]],
oral: [
[["Comprendre une commande simple", "Understanding a simple order", "Entender un pedido sencillo"], "Écoute. Où est cette personne ?", ["au café", "à la gare", "chez le médecin", "à la banque"], "On entend : « Bonjour, je voudrais un café et un croissant, s'il vous plaît. »",
 ["Listen. Where is this person?", ["at a café", "at the station", "at the doctor's", "at the bank"], "You hear: “Hello, I'd like a coffee and a croissant, please.”"], ["Escucha. ¿Dónde está esta persona?", ["en una cafetería", "en la estación", "en el médico", "en el banco"], "Se oye: “Buenos días, quisiera un café y un cruasán, por favor.”"], "Bonjour, je voudrais un café et un croissant, s'il vous plaît."],
[["Comprendre une heure", "Understanding a time", "Entender una hora"], "Écoute. Le rendez-vous est à quelle heure ?", ["à 8 h", "à 18 h", "à 6 h", "à 10 h"], "On entend : « Rendez-vous demain matin à huit heures, devant la gare. »",
 ["Listen. What time is the meeting?", ["at 8 am", "at 6 pm", "at 6 am", "at 10 am"], "You hear: “Let's meet tomorrow morning at eight, outside the station.”"], ["Escucha. ¿A qué hora es la cita?", ["a las 8", "a las 18", "a las 6", "a las 10"], "Se oye: “Quedamos mañana por la mañana a las ocho, delante de la estación.”"], "Rendez-vous demain matin à huit heures, devant la gare."],
[["Comprendre un refus", "Understanding a “no”", "Entender una negativa"], "Écoute. Que dit cette personne ?", ["Elle ne vient pas ce soir.", "Elle arrive bientôt.", "Elle est déjà là.", "Elle cherche l'adresse."], "On entend : « Désolé, je ne peux pas venir ce soir. »",
 ["Listen. What is this person saying?", ["They are not coming tonight.", "They will be here soon.", "They are already there.", "They are looking for the address."], "You hear: “Sorry, I can't come tonight.”"], ["Escucha. ¿Qué dice esta persona?", ["No viene esta noche.", "Llega pronto.", "Ya está allí.", "Busca la dirección."], "Se oye: “Lo siento, no puedo ir esta noche.”"], "Désolé, je ne peux pas venir ce soir."]]
},
A2: {
verbes: [
[["Passé composé avec « être »", "Past tense with « être »", "Pasado (passé composé) con « être »"], "« Hier, nous ___ au marché. »", ["sommes allés", "avons allé", "allons", "irons"], "« Aller » forme son passé avec « être » : nous sommes allés.",
 ["“Yesterday we ___ to the market.” (to go)", null, "« Aller » forms its past with « être », not « avoir »: nous sommes allés."], ["“Ayer ___ al mercado.” (ir)", null, "« Aller » forma su pasado con « être », no con « avoir »: nous sommes allés."]],
[["Imparfait (avant, d'habitude)", "Imperfect (used to)", "Imperfecto (antes, costumbre)"], "« Quand j'étais enfant, j'___ dans une petite ville. »", ["habitais", "habite", "habiterai", "habiter"], "Une situation qui durait dans le passé : imparfait, j'habitais.",
 ["“When I was a child, I ___ in a small town.” (to live)", null, "A situation that lasted in the past: imperfect, j'habitais."], ["“Cuando era niño, ___ en un pueblo pequeño.” (vivir)", null, "Una situación que duraba en el pasado: imperfecto, j'habitais."]],
[["Futur simple", "Simple future (will)", "Futuro simple"], "« Dans deux ans, elle ___ ses études. »", ["finira", "a fini", "finissait", "finir"], "« Dans deux ans » parle du futur : elle finira.",
 ["“In two years, she ___ her studies.” (to finish)", null, "« Dans deux ans » is about the future: elle finira."], ["“Dentro de dos años, ella ___ sus estudios.” (terminar)", null, "« Dans deux ans » habla del futuro: elle finira."]]],
accords: [
[["Quantité + « de »", "Quantity + « de »", "Cantidad + « de »"], "« Elle achète beaucoup ___ légumes. »", ["de", "des", "les", "du"], "Après une quantité (beaucoup, un kilo, un peu) : « de » tout seul.",
 ["“She buys a lot ___ vegetables.”", null, "After a quantity (beaucoup, un kilo, un peu): just « de »."], ["“Ella compra ___ verduras.” (muchas)", null, "Después de una cantidad (beaucoup, un kilo, un peu): « de » solo."]],
[["Beau, bel, belle", "Beau, bel, belle", "Beau, bel, belle"], "« Quelle ___ maison ! »", ["belle", "beau", "bel", "beaux"], "« Maison » est féminin : une belle maison.",
 ["“What a ___ house!” (beautiful)", null, "« Maison » is feminine: une belle maison."], ["“¡Qué casa tan ___!” (bonita)", null, "« Maison » es femenino: une belle maison. « Beau » va delante del nombre."]],
[["Mon devant une voyelle", "Mon before a vowel", "Mon delante de vocal"], "« Je te présente ___ amie Laura. »", ["mon", "ma", "mes", "me"], "Devant une voyelle, « ma » devient « mon », même au féminin : mon amie.",
 ["“This is ___ friend Laura.” (my)", null, "Before a vowel, « ma » becomes « mon », even for a woman: mon amie."], ["“Te presento a ___ amiga Laura.”", null, "Delante de vocal, « ma » se convierte en « mon », también en femenino: mon amie."]]],
pronoms: [
[["Le, la, les", "Le, la, les (him, her, it, them)", "Le, la, les (lo, la, los, las)"], "« Tu as les billets ? — Oui, je ___ ai. »", ["les", "leur", "lui", "la"], "« Les billets » → les : je les ai.",
 ["“Do you have the tickets? — Yes, I have ___.”", null, "« Les billets » → les, before the verb: je les ai."], ["“¿Tienes los billetes? — Sí, ___ tengo.”", null, "« Les billets » → les: je les ai."]],
[["Lui, leur", "Lui, leur (to him, to her, to them)", "Lui, leur (le, les)"], "« Tu téléphones à ta mère ? — Oui, je ___ téléphone tous les jours. »", ["lui", "la", "elle", "y"], "Téléphoner à quelqu'un → lui, pour un homme ou une femme.",
 ["“Do you phone your mother? — Yes, I phone ___ every day.”", null, "Téléphoner À quelqu'un → lui, for a man or a woman."], ["“¿Llamas a tu madre? — Sí, ___ llamo todos los días.”", null, "Téléphoner À quelqu'un → lui, para un hombre o una mujer."]],
[["« En » pour une quantité", "« En » for a quantity", "« En » para una cantidad"], "« Des pommes ? Oui, j'___ ai acheté trois. »", ["en", "y", "les", "leur"], "Une quantité (trois) → en : j'en ai acheté trois.",
 ["“Apples? Yes, I bought three.” Fill in: j'___ ai acheté trois.", null, "A quantity (three) → en (of them): j'en ai acheté trois."], ["“¿Manzanas? Sí, he comprado tres.” Completa: j'___ ai acheté trois.", null, "Una cantidad (tres) → en: j'en ai acheté trois. En español no se dice nada, en francés es obligatorio."]]],
phrases: [
[["Depuis, il y a, dans", "Depuis, il y a, dans (for, ago, in)", "Depuis, il y a, dans (desde hace, hace, dentro de)"], "« J'habite ici ___ six mois, et j'aime beaucoup. »", ["depuis", "il y a", "dans", "en"], "La situation continue : depuis + présent.",
 ["“I have been living here ___ six months, and I love it.”", null, "It is still going on: depuis + present tense."], ["“Vivo aquí ___ seis meses, y me gusta mucho.”", null, "La situación continúa: depuis + presente."]],
[["Comparer", "Comparing", "Comparar"], "« Ce quartier est ___ cher que le centre. »", ["moins", "très", "trop", "beaucoup"], "Comparer : plus / moins / aussi + adjectif + que.",
 ["“This area is ___ expensive than the centre.”", null, "To compare: plus / moins / aussi + adjective + que."], ["“Este barrio es ___ caro que el centro.”", null, "Para comparar: plus / moins / aussi + adjetivo + que."]],
[["Qui, que, où", "Qui, que, où (who, that, where)", "Qui, que, où (que, donde)"], "« Le restaurant ___ on a mangé hier est fermé. »", ["où", "que", "qui", "quand"], "Un lieu → où : on a mangé dans ce restaurant.",
 ["“The restaurant ___ we ate yesterday is closed.”", null, "A place → où: we ate in this restaurant."], ["“El restaurante ___ comimos ayer está cerrado.”", null, "Un lugar → où: comimos en ese restaurante."]]],
mots: [
[["Rester (faux ami)", "Rester (false friend)", "Rester (falso amigo)"], "« Dimanche, je suis resté à la maison. » Ça veut dire :", ["Je ne suis pas sorti.", "Je me suis reposé.", "Je suis rentré tard.", "J'ai rangé la maison."], "« Rester » = ne pas partir. « Se reposer » = dormir, se détendre.",
 ["« Dimanche, je suis resté à la maison. » What does it mean?", ["I didn't go out.", "I rested.", "I came home late.", "I tidied the house."], "« Rester » = to stay. “To rest” is « se reposer »."], ["« Dimanche, je suis resté à la maison. » ¿Qué quiere decir?", ["No salí.", "Descansé.", "Volví tarde.", "Ordené la casa."], "« Rester » = quedarse. « Restar » no tiene nada que ver, y descansar es « se reposer »."]],
[["Le travail", "Work", "El trabajo"], "« Mon frère est au chômage. » Ça veut dire :", ["Il n'a pas de travail.", "Il est en vacances.", "Il est malade.", "Il travaille chez lui."], "« Être au chômage » = ne plus avoir de travail et en chercher un.",
 ["« Mon frère est au chômage. » What does it mean?", ["He has no job.", "He is on holiday.", "He is ill.", "He works from home."], "« Être au chômage » = to be unemployed."], ["« Mon frère est au chômage. » ¿Qué quiere decir?", ["No tiene trabajo.", "Está de vacaciones.", "Está enfermo.", "Trabaja en casa."], "« Être au chômage » = estar en paro."]],
[["Dire où on a mal", "Saying where it hurts", "Decir dónde duele"], "Tu as un problème de dos. Tu dis au médecin :", ["J'ai mal au dos.", "Je suis mal au dos.", "Mon dos est mal.", "Je fais mal au dos."], "Avoir mal à + partie du corps : j'ai mal au dos.",
 ["Your back hurts. You tell the doctor:", null, "Avoir mal à + part of the body: j'ai mal au dos."], ["Te duele la espalda. Le dices al médico:", null, "Avoir mal à + parte del cuerpo: j'ai mal au dos."]]],
oral: [
[["« T'inquiète », « j'arrive »", "« T'inquiète », « j'arrive »", "« T'inquiète », « j'arrive »"], "Écoute. Que dit cette personne ?", ["Elle sera là très bientôt.", "Elle est inquiète.", "Elle part dans cinq minutes.", "Elle ne viendra pas."], "On entend : « T'inquiète, j'arrive dans cinq minutes ! » T'inquiète = ne t'inquiète pas.",
 ["Listen. What is this person saying?", ["They will be here very soon.", "They are worried.", "They are leaving in five minutes.", "They won't come."], "You hear: “Don't worry, I'll be there in five minutes!” T'inquiète = ne t'inquiète pas."], ["Escucha. ¿Qué dice esta persona?", ["Llegará muy pronto.", "Está preocupada.", "Se va dentro de cinco minutos.", "No vendrá."], "Se oye: “Tranquilo, ¡llego en cinco minutos!” T'inquiète = ne t'inquiète pas."], "T'inquiète, j'arrive dans cinq minutes !"],
[["Comprendre une annonce", "Understanding an announcement", "Entender un anuncio"], "Écoute. Qu'est-ce qu'il faut faire ?", ["prendre le train d'après", "attendre quarante minutes", "aller dans une autre gare", "monter vite dans le train"], "On entend : « Le train de dix-sept heures quarante est annulé. Prenez le suivant. »",
 ["Listen. What do you have to do?", ["take the next train", "wait forty minutes", "go to another station", "get on the train quickly"], "You hear: “The 5:40 pm train is cancelled. Take the next one.”"], ["Escucha. ¿Qué hay que hacer?", ["coger el tren siguiente", "esperar cuarenta minutos", "ir a otra estación", "subir rápido al tren"], "Se oye: “El tren de las diecisiete cuarenta está cancelado. Tomen el siguiente.”"], "Le train de dix-sept heures quarante est annulé. Prenez le suivant."],
[["« Y a plus », « en »", "« Y a plus », « en »", "« Y a plus », « en »"], "Écoute. Que demande cette personne ?", ["d'acheter du pain", "de rentrer tout de suite", "de manger moins de pain", "de couper le pain"], "On entend : « Y a plus de pain, tu peux en acheter en rentrant ? » Y a plus = il n'y a plus.",
 ["Listen. What is this person asking for?", ["to buy some bread", "to come home right now", "to eat less bread", "to cut the bread"], "You hear: “There's no bread left, can you buy some on your way home?” Y a plus = il n'y a plus."], ["Escucha. ¿Qué pide esta persona?", ["comprar pan", "volver ahora mismo", "comer menos pan", "cortar el pan"], "Se oye: “Ya no queda pan, ¿puedes comprar de camino a casa?” Y a plus = il n'y a plus."], "Y a plus de pain, tu peux en acheter en rentrant ?"]]
},
B1: {
verbes: [
[["Subjonctif après « il faut que »", "Subjunctive after « il faut que »", "Subjuntivo después de « il faut que »"], "« Il faut que nous ___ tôt demain. »", ["partions", "partons", "partirons", "partir"], "Il faut que + subjonctif : que nous partions.",
 ["“We have to ___ early tomorrow.” (to leave)", null, "Il faut que + subjunctive: que nous partions."], ["“Tenemos que ___ temprano mañana.” (il faut que + salir)", null, "Il faut que + subjuntivo: que nous partions."]],
[["Hypothèse : si + imparfait", "If + imperfect, conditional", "Si + imperfecto, condicional"], "« Si j'étais riche, je ___ le tour du monde. »", ["ferais", "ferai", "faisais", "fais"], "Si + imparfait → conditionnel : je ferais.",
 ["“If I were rich, I ___ travel round the world.” (would: faire)", null, "Si + imperfect → conditional: je ferais."], ["“Si fuera rico, ___ la vuelta al mundo.” (hacer / dar)", null, "Si + imperfecto (no subjuntivo) → condicional: je ferais."]],
[["Plus-que-parfait", "Past perfect (had done)", "Pluscuamperfecto"], "« Quand je suis arrivé à la gare, le train ___. »", ["était déjà parti", "avait déjà parti", "part déjà", "partira déjà"], "Une action avant une autre action passée : plus-que-parfait, avec « être » pour « partir ».",
 ["“When I got to the station, the train ___.” (had already left)", null, "An action before another past action: past perfect, with « être » for « partir »."], ["“Cuando llegué a la estación, el tren ___.” (ya había salido)", null, "Una acción anterior a otra acción pasada: pluscuamperfecto, con « être » para « partir »."]]],
accords: [
[["Accord du participe passé avec « avoir »", "Past participle agreement with « avoir »", "Concordancia del participio con « avoir »"], "À l'écrit : « Tes clés ? Je les ai ___ sur la table. »", ["laissées", "laissé", "laissés", "laisser"], "« Les » (= les clés, féminin pluriel) est avant le verbe : laissées. À l'oral, on n'entend pas la différence.",
 ["In writing: “Your keys? I ___ them on the table.” (left)", null, "« Les » (= les clés, feminine plural) comes before the verb: laissées. You can't hear the difference in speech."], ["Por escrito: “¿Tus llaves? Las he ___ en la mesa.” (dejar)", null, "« Les » (= les clés, femenino plural) va antes del verbo: laissées. Al hablar no se oye la diferencia."]],
[["Tout, tous, toute, toutes", "Tout, tous, toute, toutes (all)", "Tout, tous, toute, toutes (todo)"], "« ___ les étudiants sont arrivés. »", ["Tous", "Tout", "Toutes", "Toute"], "« Les étudiants » est masculin pluriel : tous les étudiants.",
 ["“___ the students have arrived.” (all)", null, "« Les étudiants » is masculine plural: tous les étudiants."], ["“___ los estudiantes han llegado.”", null, "« Les étudiants » es masculino plural: tous les étudiants."]],
[["Pluriel en -aux", "Plurals in -aux", "Plurales en -aux"], "« Ce sont des journaux ___. »", ["régionaux", "régionals", "régionales", "régional"], "Un journal régional → des journaux régionaux.",
 ["“They are ___ newspapers.” (regional)", null, "Un journal régional → des journaux régionaux."], ["“Son periódicos ___.” (regionales)", null, "Un journal régional → des journaux régionaux."]]],
pronoms: [
[["Avec qui, pour qui…", "With whom, for whom…", "Con quien, para quien…"], "« Le collègue ___ je travaille est italien. »", ["avec qui", "que", "dont", "qui"], "Travailler AVEC quelqu'un → le collègue avec qui je travaille. La préposition ne va pas à la fin.",
 ["“The colleague I work with is Italian.” Fill in: Le collègue ___ je travaille…", null, "Travailler AVEC → avec qui. In French the preposition can't go at the end."], ["“El compañero ___ trabajo es italiano.”", null, "Travailler AVEC → avec qui."]],
[["« Y » avec penser à…", "« Y » with penser à…", "« Y » con penser à…"], "« Tu penses à ton avenir ? — Oui, j'___ pense souvent. »", ["y", "en", "le", "lui"], "Penser À quelque chose → y : j'y pense.",
 ["“Do you think about your future? — Yes, I often think about it.” Fill in: j'___ pense souvent.", null, "Penser À something → y: j'y pense."], ["“¿Piensas en tu futuro? — Sí, lo pienso a menudo.” Completa: j'___ pense souvent.", null, "Penser À algo → y: j'y pense."]],
[["Celui, celle, ceux", "Celui, celle, ceux (the one)", "Celui, celle, ceux (el de, la de)"], "« Ce sac est à toi ? — Non, c'est ___ de Léa. »", ["celui", "celle", "ceux", "ce"], "« Le sac » est masculin singulier : celui de Léa.",
 ["“Is this bag yours? — No, it's Léa's.” Fill in: c'est ___ de Léa.", null, "« Le sac » is masculine singular: celui de Léa (the one belonging to Léa)."], ["“¿Este bolso es tuyo? — No, es ___ de Léa.”", null, "« Le sac » es masculino singular: celui de Léa (el de Léa)."]]],
phrases: [
[["Cause et conséquence", "Cause and result", "Causa y consecuencia"], "« J'ai raté le bus, ___ je suis arrivé en retard. »", ["c'est pourquoi", "pourtant", "même si", "afin que"], "Le retard est la conséquence : c'est pourquoi. À l'oral, on dit surtout « du coup ».",
 ["“I missed the bus, ___ I was late.”", null, "Being late is the result: c'est pourquoi. In speech people mostly say « du coup »."], ["“Perdí el autobús, ___ llegué tarde.”", null, "El retraso es la consecuencia: c'est pourquoi. Al hablar se dice sobre todo « du coup »."]],
[["Gérondif (en faisant)", "« En » + -ant (by / while doing)", "Gerundio (en faisant)"], "« Il s'est cassé le bras ___ faisant du ski. »", ["en", "par", "à", "de"], "Deux actions en même temps, ou la manière : en + -ant.",
 ["“He broke his arm skiing.” Fill in: …le bras ___ faisant du ski.", null, "While doing or by doing: en + -ant."], ["“Se rompió el brazo esquiando.” Completa: …le bras ___ faisant du ski.", null, "El gerundio francés lleva siempre « en »: en faisant."]],
[["Question indirecte", "Reported questions", "Pregunta indirecta"], "« Il m'a demandé ___ j'étais libre samedi. »", ["si", "que", "quoi", "est-ce que"], "« Es-tu libre ? » → il m'a demandé si j'étais libre.",
 ["“He asked me ___ I was free on Saturday.”", null, "Reported yes/no question → si."], ["“Me preguntó ___ estaba libre el sábado.”", null, "Pregunta de sí o no → si, sin « que »."]]],
mots: [
[["Passer un examen (faux ami)", "Passer un examen (false friend)", "Passer un examen (falso amigo)"], "« Elle a passé un examen hier. » On sait que :", ["elle a fait l'examen", "elle a réussi l'examen", "elle a raté l'examen", "elle a oublié l'examen"], "« Passer un examen » = le faire. « Réussir un examen » = avoir un bon résultat.",
 ["« Elle a passé un examen hier. » What do we know?", ["she took the exam", "she passed the exam", "she failed the exam", "she forgot the exam"], "« Passer un examen » = to take it. To pass is « réussir »."], ["« Elle a passé un examen hier. » ¿Qué sabemos?", ["hizo el examen", "aprobó el examen", "suspendió el examen", "olvidó el examen"], "« Passer un examen » = hacerlo. Aprobar es « réussir »."]],
[["Actuellement (faux ami)", "Actuellement (false friend)", "Actuellement"], "« Actuellement, il travaille à Lyon. » « Actuellement » veut dire :", ["en ce moment", "en réalité", "bientôt", "autrefois"], "« Actuellement » = maintenant. « En fait » = en réalité.",
 ["« Actuellement », he works in Lyon. What does « Actuellement » mean?", ["at the moment", "actually", "soon", "in the past"], "« Actuellement » = currently. “Actually” is « en fait »."], ["« Actuellement », trabaja en Lyon. ¿Qué quiere decir « Actuellement »?", ["en este momento", "en realidad", "pronto", "en otros tiempos"], "« Actuellement » = actualmente. « En fait » = en realidad."]],
[["S'occuper de", "S'occuper de", "S'occuper de"], "« Et le gâteau ? — Je m'en occupe. » Ça veut dire :", ["C'est moi qui le fais.", "Je suis trop occupé.", "Je n'en veux pas.", "Je l'ai déjà mangé."], "« S'occuper de » quelque chose = en être responsable.",
 ["“What about the cake? — « Je m'en occupe. »” What does the answer mean?", ["I'll take care of it.", "I'm too busy.", "I don't want any.", "I've already eaten it."], "« S'occuper de » = to take care of. “I'm busy” is « je suis occupé »."], ["“¿Y el pastel? — « Je m'en occupe. »” ¿Qué quiere decir la respuesta?", ["Me encargo yo.", "Estoy demasiado ocupado.", "No quiero.", "Ya me lo he comido."], "« S'occuper de » = encargarse de. Estar ocupado es « être occupé »."]]],
oral: [
[["« Crevé », « avoir envie de »", "« Crevé », « avoir envie de »", "« Crevé », « avoir envie de »"], "Écoute. Que veut cette personne ?", ["rester chez elle, parce qu'elle est fatiguée", "réparer un pneu avant de partir", "sortir un peu plus tard", "finir son travail ce soir"], "On entend : « Franchement, j'ai pas trop envie de sortir ce soir, je suis crevé. » Crevé = très fatigué.",
 ["Listen. What does this person want?", ["to stay in, because they are tired", "to fix a tyre before leaving", "to go out a bit later", "to finish their work tonight"], "You hear: “Honestly, I don't really feel like going out tonight, I'm exhausted.” Crevé = very tired."], ["Escucha. ¿Qué quiere esta persona?", ["quedarse en casa, porque está cansada", "arreglar una rueda antes de salir", "salir un poco más tarde", "terminar su trabajo esta noche"], "Se oye: “La verdad, no tengo muchas ganas de salir esta noche, estoy reventado.” Crevé = muy cansado."], "Franchement, j'ai pas trop envie de sortir ce soir, je suis crevé."],
[["« Du coup », « ça te va »", "« Du coup », « ça te va »", "« Du coup », « ça te va »"], "Écoute. Que propose cette personne ?", ["de se rejoindre sur place", "de faire la route ensemble", "d'annuler le rendez-vous", "de changer de jour"], "On entend : « Du coup, on se retrouve directement là-bas, ça te va ? »",
 ["Listen. What is this person suggesting?", ["to meet there", "to travel there together", "to cancel the meeting", "to change the day"], "You hear: “So let's just meet there, is that OK with you?”"], ["Escucha. ¿Qué propone esta persona?", ["encontrarse allí", "hacer el camino juntos", "anular la cita", "cambiar de día"], "Se oye: “Entonces nos vemos directamente allí, ¿te parece bien?”"], "Du coup, on se retrouve directement là-bas, ça te va ?"],
[["« Laisse tomber », « se débrouiller »", "« Laisse tomber », « se débrouiller »", "« Laisse tomber », « se débrouiller »"], "Écoute. Que dit cette personne ?", ["Elle n'a plus besoin d'aide.", "Elle a fait tomber un objet.", "Elle demande un coup de main.", "Elle ne sait pas quoi faire."], "On entend : « Laisse tomber, je vais me débrouiller tout seul. » Se débrouiller = trouver une solution soi-même.",
 ["Listen. What is this person saying?", ["They no longer need help.", "They dropped something.", "They are asking for a hand.", "They don't know what to do."], "You hear: “Forget it, I'll manage on my own.” Se débrouiller = to manage."], ["Escucha. ¿Qué dice esta persona?", ["Ya no necesita ayuda.", "Se le ha caído algo.", "Pide que le echen una mano.", "No sabe qué hacer."], "Se oye: “Déjalo, me las arreglo solo.” Se débrouiller = arreglárselas."], "Laisse tomber, je vais me débrouiller tout seul."]]
},
B2: {
verbes: [
[["Subjonctif après un doute", "Subjunctive after doubt", "Subjuntivo después de una duda"], "« Je doute qu'il ___ la vérité. »", ["dise", "dit", "dira", "disait"], "Douter que + subjonctif : qu'il dise.",
 ["“I doubt that he ___ the truth.” (to tell)", null, "Douter que + subjunctive: qu'il dise."], ["“Dudo que ___ la verdad.” (decir)", null, "Douter que + subjuntivo: qu'il dise."]],
[["Hypothèse dans le passé", "Unreal past (would have)", "Hipótesis en el pasado"], "« Si tu m'avais prévenu, je ___ plus tôt. »", ["serais venu", "aurais venu", "suis venu", "viendrai"], "Si + plus-que-parfait → conditionnel passé, avec « être » pour « venir » : je serais venu.",
 ["“If you had told me, I ___ earlier.” (would have come)", null, "Si + past perfect → past conditional, with « être » for « venir »: je serais venu."], ["“Si me hubieras avisado, ___ antes.” (habría venido)", null, "Si + pluscuamperfecto → condicional compuesto, con « être » para « venir »: je serais venu."]],
[["Infinitif passé", "Past infinitive (having done)", "Infinitivo compuesto"], "« Elle regrette de ne pas ___ plus tôt. »", ["être partie", "avoir parti", "est partie", "partie"], "De + infinitif passé, avec « être » pour « partir » : de ne pas être partie.",
 ["“She regrets not ___ earlier.” (having left)", null, "De + past infinitive, with « être » for « partir »: de ne pas être partie."], ["“Se arrepiente de no ___ antes.” (haberse ido)", null, "De + infinitivo compuesto, con « être » para « partir »: de ne pas être partie."]]],
accords: [
[["Participe passé des verbes en « se »", "Past participle of « se » verbs", "Participio de los verbos con « se »"], "À l'écrit : « Elles se sont ___ les mains. »", ["lavé", "lavées", "lavés", "laver"], "Le complément « les mains » est après le verbe : pas d'accord. Mais : elles se sont lavées.",
 ["In writing: “They (women) washed their hands.” Fill in: elles se sont ___ les mains.", null, "The object « les mains » comes after the verb: no agreement. But: elles se sont lavées."], ["Por escrito: “Ellas se han ___ las manos.” (lavar)", null, "El complemento « les mains » va después del verbo: sin concordancia. Pero: elles se sont lavées."]],
[["Accord avec « la plupart »", "Agreement with « la plupart »", "Concordancia con « la plupart »"], "« La plupart des gens ___ d'accord. »", ["sont", "est", "soit", "ont"], "« La plupart des » + pluriel → verbe au pluriel : sont.",
 ["“Most people ___ agree.” (être d'accord)", null, "« La plupart des » + plural → plural verb: sont."], ["“La mayoría de la gente ___ de acuerdo.”", null, "« La plupart des » + plural → verbo en plural: sont. « Gens » es plural en francés."]],
[["Accord après « une des… les plus »", "Agreement after « une des… les plus »", "Concordancia después de « une des… les plus »"], "« C'est une des décisions les plus ___ de sa vie. »", ["importantes", "importante", "importants", "important"], "« Les plus » reprend « les décisions » : féminin pluriel.",
 ["“It's one of the most ___ decisions of their life.” (important)", null, "« Les plus » refers to « les décisions »: feminine plural."], ["“Es una de las decisiones más ___ de su vida.”", null, "« Les plus » se refiere a « les décisions »: femenino plural."]]],
pronoms: [
[["Auquel, à laquelle…", "Auquel, à laquelle… (to which)", "Auquel, à laquelle… (al que)"], "« C'est un projet ___ je tiens beaucoup. »", ["auquel", "que", "dont", "lequel"], "Tenir À quelque chose → auquel.",
 ["“It's a project I care about a lot.” (tenir à) Fill in: un projet ___ je tiens…", null, "Tenir À something → auquel."], ["“Es un proyecto que me importa mucho.” (tenir à) Completa: un projet ___ je tiens…", null, "Tenir À algo → auquel."]],
[["Deux pronoms ensemble", "Two pronouns together", "Dos pronombres juntos"], "« Paul voulait des conseils, alors je ___ ai donné. »", ["lui en", "en lui", "les lui", "y en"], "« Des conseils » → en, « à Paul » → lui. Ordre : lui en.",
 ["“Paul wanted some advice, so I gave him some.” Fill in: je ___ ai donné.", null, "« Des conseils » → en, « à Paul » → lui. Order: lui en."], ["“Paul quería consejos, así que le di algunos.” Completa: je ___ ai donné.", null, "« Des conseils » → en, « à Paul » → lui. Orden: lui en."]],
[["Ce qui, ce que, ce dont", "Ce qui, ce que, ce dont (what)", "Ce qui, ce que, ce dont (lo que)"], "« ___ m'étonne, c'est son silence. »", ["Ce qui", "Ce que", "Ce dont", "Qui"], "Sujet du verbe « étonner » → ce qui.",
 ["“___ surprises me is their silence.”", null, "Subject of the verb → ce qui. (Object → ce que.)"], ["“___ me sorprende es su silencio.”", null, "Sujeto del verbo → ce qui. (Complemento → ce que.) En español las dos son « lo que »."]]],
phrases: [
[["Opposition : bien que", "Contrast: bien que", "Oposición: bien que"], "« ___ soit malade, il est venu travailler. »", ["Bien qu'il", "Même s'il", "Parce qu'il", "Puisqu'il"], "« Soit » est un subjonctif : seul « bien que » convient. « Même si » + indicatif.",
 ["“___ is ill, he came to work.” (the verb is « soit »)", null, "« Soit » is a subjunctive: only « bien que » works. « Même si » takes the indicative."], ["“___ enfermo, vino a trabajar.” (el verbo es « soit »)", null, "« Soit » es subjuntivo: solo sirve « bien que ». « Même si » lleva indicativo."]],
[["But : pour que", "Purpose: pour que", "Finalidad: pour que"], "« Je te le dis ___ tu ne sois pas surpris. »", ["pour que", "parce que", "puisque", "dès que"], "Un but, avec deux sujets différents : pour que + subjonctif.",
 ["“I'm telling you ___ you won't be surprised.”", null, "A purpose with two different subjects: pour que + subjunctive."], ["“Te lo digo ___ no te sorprendas.”", null, "Una finalidad con dos sujetos distintos: pour que + subjuntivo."]],
[["Cause : en raison de", "Cause: en raison de", "Causa: en raison de"], "« ___ grève, les trains sont annulés aujourd'hui. »", ["En raison d'une", "Au lieu d'une", "Malgré une", "Afin d'une"], "La grève est la cause : en raison de. Courant dans les annonces.",
 ["“___ strike, the trains are cancelled today.”", null, "The strike is the cause: en raison de. Common in announcements."], ["“___ huelga, los trenes están cancelados hoy.”", null, "La huelga es la causa: en raison de. Habitual en los anuncios."]]],
mots: [
[["Finir par", "Finir par", "Finir par"], "« Il a fini par accepter. » Ça veut dire :", ["Il a dit oui, mais pas tout de suite.", "Il a arrêté de dire oui à tout.", "Il a dit non à la fin.", "Il a accepté avec plaisir."], "« Finir par » + infinitif = faire quelque chose après un moment.",
 ["« Il a fini par accepter. » What does it mean?", ["He said yes, but not straight away.", "He stopped saying yes to everything.", "He said no in the end.", "He was happy to accept."], "« Finir par » + infinitive = to end up doing something."], ["« Il a fini par accepter. » ¿Qué quiere decir?", ["Dijo que sí, pero no enseguida.", "Dejó de decir que sí a todo.", "Al final dijo que no.", "Aceptó con gusto."], "« Finir par » + infinitivo = acabar haciendo algo."]],
[["« Ça m'étonnerait »", "« Ça m'étonnerait »", "« Ça m'étonnerait »"], "« Il va s'excuser ? — Ça m'étonnerait. » La réponse veut dire :", ["Je ne crois pas.", "J'en suis sûr.", "J'aimerais bien.", "Il l'a déjà fait."], "« Ça m'étonnerait » = c'est peu probable.",
 ["“Is he going to apologise? — « Ça m'étonnerait. »” What does the answer mean?", ["I don't think so.", "I'm sure he will.", "I wish he would.", "He already has."], "« Ça m'étonnerait » = I'd be surprised, it's unlikely."], ["“¿Va a pedir perdón? — « Ça m'étonnerait. »” ¿Qué quiere decir la respuesta?", ["No creo.", "Estoy seguro.", "Ojalá.", "Ya lo ha hecho."], "« Ça m'étonnerait » = me extrañaría, es poco probable."]],
[["« Faute de »", "« Faute de »", "« Faute de »"], "« Faute de temps, on n'a pas tout visité. » Pourquoi ?", ["On a manqué de temps.", "Il a fait mauvais.", "On s'est trompés d'heure.", "On n'avait plus envie."], "« Faute de » = parce qu'on n'a pas assez de.",
 ["« Faute de temps », we didn't visit everything. Why?", ["We ran out of time.", "The weather was bad.", "We got the time wrong.", "We didn't feel like it any more."], "« Faute de » = for lack of."], ["« Faute de temps », no lo visitamos todo. ¿Por qué?", ["Nos faltó tiempo.", "Hizo mal tiempo.", "Nos equivocamos de hora.", "Ya no teníamos ganas."], "« Faute de » = por falta de."]]],
oral: [
[["« Poser un lapin »", "« Poser un lapin »", "« Poser un lapin »"], "Écoute. Que s'est-il passé ?", ["L'autre personne n'est pas venue.", "L'autre personne a eu une heure de retard.", "On lui a offert un animal.", "Elle s'est trompée d'adresse."], "On entend : « Il m'a posé un lapin, j'ai attendu une heure pour rien. » Poser un lapin = ne pas venir à un rendez-vous.",
 ["Listen. What happened?", ["The other person didn't come.", "The other person was an hour late.", "Someone gave them a pet.", "They went to the wrong address."], "You hear: “He stood me up, I waited an hour for nothing.” Poser un lapin = to stand someone up."], ["Escucha. ¿Qué ha pasado?", ["La otra persona no vino.", "La otra persona llegó una hora tarde.", "Le regalaron un animal.", "Se equivocó de dirección."], "Se oye: “Me dio plantón, esperé una hora para nada.” Poser un lapin = dar plantón."], "Il m'a posé un lapin, j'ai attendu une heure pour rien."],
[["Le regret : « j'aurais mieux fait de »", "Regret: « j'aurais mieux fait de »", "Arrepentimiento: « j'aurais mieux fait de »"], "Écoute. Que pense cette personne ?", ["Elle regrette d'avoir parlé.", "Elle regrette de n'avoir rien dit.", "Elle est fière de sa réponse.", "Elle veut un peu de silence."], "On entend : « J'aurais mieux fait de me taire. » Se taire = ne pas parler.",
 ["Listen. What does this person think?", ["They regret speaking.", "They regret saying nothing.", "They are proud of their answer.", "They want some quiet."], "You hear: “I should have kept my mouth shut.” Se taire = to say nothing."], ["Escucha. ¿Qué piensa esta persona?", ["Se arrepiente de haber hablado.", "Se arrepiente de no haber dicho nada.", "Está orgullosa de su respuesta.", "Quiere un poco de silencio."], "Se oye: “Mejor me hubiera callado.” Se taire = callarse."], "J'aurais mieux fait de me taire."],
[["Comprendre ce qui n'est pas dit", "Reading between the lines", "Entender lo que no se dice"], "Écoute. Que pense cette personne ?", ["C'est trop cher pour elle.", "C'est vraiment moche.", "C'est une bonne affaire.", "C'est exactement ce qu'elle cherche."], "On entend : « C'est pas que ça me plaît pas, mais bon, à ce prix-là… » Ça lui plaît, mais pas le prix.",
 ["Listen. What does this person think?", ["It's too expensive for them.", "It's really ugly.", "It's a bargain.", "It's exactly what they want."], "You hear: “It's not that I don't like it, but well, at that price…” They like it, but not the price."], ["Escucha. ¿Qué piensa esta persona?", ["Es demasiado caro para ella.", "Es feo de verdad.", "Es una ganga.", "Es justo lo que busca."], "Se oye: “No es que no me guste, pero bueno, a ese precio…” Le gusta, pero no el precio."], "C'est pas que ça me plaît pas, mais bon, à ce prix-là…"]]
}
};

const NIV_BANK = { id: "niveau", g: "Test", t: "Test de niveau", q: [] };
XL.niveau = [];
for (const lv of NIV_LEVELS) for (const [sk] of NIV_SKILLS) NIV_RAW[lv][sk].forEach(([pt, q, o, e, en, es, audio], k) => {
  NIV_BANK.q.push([q, o, 0, e, { lv, sk, k, pt, audio }]);
  XL.niveau.push([...en, ...es]);
});
const NIV_IDK = "Je ne sais pas";
const NIV_PASS = 2 / 3;   // part de bonnes réponses qui valide un niveau

// Questions d'une étape : d'abord une par compétence, puis une deuxième
function nivBlock(lv, oral) {
  const r = [];
  for (const k of [0, 1]) for (const [sk] of NIV_SKILLS) if (sk !== "oral" || oral) r.push(NIV_BANK.q.findIndex(q => q[4].lv === lv && q[4].sk === sk && q[4].k === k));
  return r;
}
// Niveau d'une étape terminée : true = validé, false = non validé, undefined = pas fait
function nivPassed(rows, lv) {
  const b = rows.filter(r => { const m = NIV_BANK.q[r.i][4]; return m.lv === lv && m.k < 2; });
  return b.length ? b.filter(r => r.ok).length / b.length >= NIV_PASS : undefined;
}
// Étape suivante : on monte tant que l'élève valide, on descend tant qu'il ne valide pas. null = niveau trouvé
function nivNext(rows) {
  const p = NIV_LEVELS.map(l => nivPassed(rows, l)), top = p.lastIndexOf(true);
  if (top >= 0) return top < 3 && p[top + 1] === undefined ? NIV_LEVELS[top + 1] : null;
  const low = p.indexOf(false);
  return low > 0 ? NIV_LEVELS[low - 1] : null;
}
// rows = [{ i, ok }] → niveau validé (null = pas encore A1), état de chaque compétence, notions ratées
function nivResult(rows) {
  const p = NIV_LEVELS.map(l => nivPassed(rows, l)), top = p.lastIndexOf(true);
  const meta = r => NIV_BANK.q[r.i][4], at = r => NIV_LEVELS.indexOf(meta(r).lv) <= Math.max(top, 0);
  const skills = NIV_SKILLS.map(([id]) => {
    const all = rows.filter(r => meta(r).sk === id), own = all.filter(at), n = own.length, ok = own.filter(r => r.ok).length;
    return { id, n, ok, state: !n ? "none" : ok / n < .5 ? "weak" : ok / n < .75 ? "mid" : "good",
      miss: own.filter(r => !r.ok).map(r => r.i), next: all.filter(r => !at(r) && !r.ok).map(r => r.i) };
  });
  return { level: top < 0 ? null : NIV_LEVELS[top], skills, blocks: NIV_LEVELS.filter((l, k) => p[k] !== undefined).map(l => {
    const b = rows.filter(r => meta(r).lv === l && meta(r).k < 2); return { l, n: b.length, ok: b.filter(r => r.ok).length }; }) };
}
// Questions de confirmation : une de plus, au niveau de l'élève, pour chaque compétence où il s'est trompé
function nivConfirm(rows) {
  const r = nivResult(rows), lv = r.level || "A1";
  return r.skills.filter(s => s.miss.length).map(s => NIV_BANK.q.findIndex(q => q[4].lv === lv && q[4].sk === s.id && q[4].k === 2));
}

const nivPick = a => a[uiLang === "en" ? 1 : uiLang === "es" ? 2 : 0];
const nivSkill = id => nivPick(NIV_SKILLS.find(s => s[0] === id).slice(1));
const nivPoint = i => nivPick(NIV_BANK.q[i][4].pt);
const nivTitle = r => r.level === "B2" ? L("B2 ou plus") : r.level || L("Débutant (A1 en cours)");
const NIV_STATE = { weak: "Point faible", mid: "À consolider", good: "Solide", none: "Non mesuré" };

function nivHtml(r) {
  const order = { weak: 0, mid: 1, good: 2, none: 3 };
  const list = a => a.length ? `<ul class="nvl">${a.map(i => `<li>${esc(nivPoint(i))} <span class="muted">(${NIV_BANK.q[i][4].lv})</span></li>`).join("")}</ul>` : "";
  const next = r.skills.flatMap(s => s.next);
  return `<div class="nvs">${r.skills.slice().sort((a, b) => order[a.state] - order[b.state]).map(s => `<div class="nvr ${s.state}"><div class="row" style="justify-content:space-between"><b>${esc(nivSkill(s.id))}</b><span class="nvt">${L(NIV_STATE[s.state])}${s.n ? ` · ${s.ok}/${s.n}` : ""}</span></div>${list(s.miss)}</div>`).join("")}</div>
    ${next.length && r.level ? `<h3 style="font-size:17px;margin:16px 0 4px">${L("À apprendre pour passer au niveau suivant")}</h3>${list(next)}` : ""}`;
}
// Résumé en français, à coller dans le chat Preply
function nivText(r, name) {
  const lang = uiLang; uiLang = "fr";
  const by = st => r.skills.filter(s => s.state === st).map(s => nivSkill(s.id) + (s.miss.length ? " : " + s.miss.map(nivPoint).join(", ") : ""));
  const part = (t, a) => a.length ? `\n${t}\n` + a.map(x => "- " + x).join("\n") : "";
  const txt = `Test de niveau${name ? " de " + name : ""} : ${nivTitle(r)}\n` + r.blocks.map(b => `${b.l} ${b.ok}/${b.n}`).join(" · ") + part("Points faibles :", by("weak")) + part("À consolider :", by("mid")) + part("Solide :", by("good")) + part("Non mesuré :", by("none"));
  uiLang = lang; return txt;
}

Object.assign(UI, {
"Test de niveau":["Level test","Test de nivel"],
"Trouve ton niveau de français et les points à travailler.":["Find your level in French and what to work on.","Descubre tu nivel de francés y qué tienes que trabajar."],
"Le test s'adapte à tes réponses : le plus souvent, entre 20 et 40 questions.":["The test adapts to your answers: usually 20 to 40 questions.","El test se adapta a tus respuestas: normalmente entre 20 y 40 preguntas."],
"Si tu ne sais pas, dis-le : ne réponds pas au hasard. Les corrections viennent à la fin.":["If you don't know, say so: don't guess. You will see the corrections at the end.","Si no lo sabes, dilo: no respondas al azar. Las correcciones llegan al final."],
"Prépare le son : il y a des phrases à écouter.":["Turn your sound on: there are sentences to listen to.","Activa el sonido: hay frases para escuchar."],
"Ton prénom":["Your first name","Tu nombre"],
"Ton prof verra ton résultat. Laisse vide pour faire le test sans rien enregistrer.":["Your teacher will see your result. Leave it empty to take the test without saving anything.","Tu profe verá tu resultado. Déjalo vacío para hacer el test sin guardar nada."],
"Où en es-tu en français ?":["How much French do you know?","¿Cuánto francés sabes?"],
"Je débute":["I'm a beginner","Estoy empezando"],"Je me débrouille un peu":["I can get by a little","Me defiendo un poco"],"Je parle déjà bien":["I already speak quite well","Ya hablo bastante bien"],
"Choisis au plus proche : le test corrige si tu te trompes.":["Pick the closest: the test will correct it if you're wrong.","Elige lo más parecido: el test lo corrige si te equivocas."],
"Je ne sais pas":["I don't know","No lo sé"],"Je n'entends rien":["I can't hear anything","No oigo nada"],
"Écouter la phrase":["Play the sentence","Escuchar la frase"],
"Les réponses restent en français : c'est le français qu'on évalue.":["The answers stay in French: that is what we are testing.","Las respuestas están en francés: es lo que se evalúa."],
"Quelques questions de plus pour vérifier tes points faibles":["A few more questions to check your weak points","Unas preguntas más para comprobar tus puntos débiles"],
"Ton niveau estimé":["Your estimated level","Tu nivel estimado"],
"B2 ou plus":["B2 or above","B2 o más"],"Débutant (A1 en cours)":["Beginner (working towards A1)","Principiante (camino del A1)"],
"Point faible":["Weak point","Punto débil"],"À consolider":["Needs practice","Por reforzar"],"Solide":["Solid","Sólido"],"Non mesuré":["Not measured","No evaluado"],
"Tes points faibles et tes points forts":["Your weak and strong points","Tus puntos débiles y fuertes"],
"À apprendre pour passer au niveau suivant":["To learn to reach the next level","Lo que te falta para el nivel siguiente"],
"Ce test mesure la compréhension, la grammaire et le vocabulaire. Il ne mesure pas comment tu parles : ton prof l'évaluera en cours.":["This test measures understanding, grammar and vocabulary. It does not measure how you speak: your teacher will check that in the lesson.","Este test mide la comprensión, la gramática y el vocabulario. No mide cómo hablas: tu profe lo evaluará en clase."],
"L'écoute n'a pas été mesurée, car le son ne marchait pas.":["Listening was not measured because the sound did not work.","La comprensión oral no se ha evaluado porque el sonido no funcionaba."],
"Envoi du résultat à ton prof…":["Sending your result to your teacher…","Enviando el resultado a tu profe…"],
"Résultat envoyé à ton prof ✓":["Result sent to your teacher ✓","Resultado enviado a tu profe ✓"],
"Résultat non envoyé. Copie-le et colle-le dans le chat Preply.":["Result not sent. Copy it and paste it in the Preply chat.","Resultado no enviado. Cópialo y pégalo en el chat de Preply."],
"Résultat non enregistré, car tu n'as pas donné de prénom.":["Result not saved, because you gave no name.","Resultado no guardado, porque no has puesto tu nombre."],
"Copier le résultat pour mon prof":["Copy the result for my teacher","Copiar el resultado para mi profe"],"Copié : colle-le dans le chat Preply.":["Copied: paste it in the Preply chat.","Copiado: pégalo en el chat de Preply."],
"Réessayer l'envoi":["Try sending again","Volver a enviar"],"Refaire le test":["Take the test again","Repetir el test"],"Réviser →":["Practise →","Repasar →"],
"Corrections":["Corrections","Correcciones"],"Aucune erreur, bravo !":["No mistakes, well done!","Sin errores, ¡enhorabuena!"]
});
