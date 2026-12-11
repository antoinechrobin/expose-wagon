// Contenu des slides. s = [texte original, version simplifiée, version très simplifiée].
// r = importance (1 = essentiel) : « Raccourcir » retire d'abord les blocs de rang élevé.
// e = émoji ajouté par « Plus fun ». live:false = slide affichée telle quelle, jamais transformée.
export const SLIDES = [
  {n:1, kick:"", title:["Gwenola Wagon : L'Art Technocritique","Gwenola Wagon et la technocritique","Wagon x la tech"], imgs:["c1"], stock:"🏔️", fun:"Abonnez-vous pour plus d'art 🔔", blocks:[
    {r:1,e:"💻",s:["Programmation et Langages","Cours de programmation","Le cours"]},
    {r:2,e:"👥",s:["Adèle Baijot, Marie Lepas, Éva Loywick, Antoine Robin","Un exposé à quatre","Nous 4"]}]},
  {n:2, live:false},
  {n:3, kick:"", title:["Sommaire","Le plan","Le programme 👇"], imgs:["c3"], stock:"📋", blocks:[
    {r:1,e:"🧠",s:["1. L'Art technocritique","1. La technocritique","1. La critique de la tech"]},
    {r:2,e:"👩‍🎨",s:["2. Présentation de l'Artiste","2. Qui est Gwenola Wagon","2. L'artiste"]},
    {r:3,e:"🖼️",s:["3. Expositions","3. Ses expos","3. Expos"]},
    {r:2,e:"✨",s:["4. Œuvres","4. Ses œuvres","4. Œuvres"]},
    {r:4,e:"📚",s:["5. Bibliographie","5. Sources","5. Sources"]}]},
  {n:4, kick:"1. L'Art technocritique", title:["L'Art technocritique","C'est quoi la technocritique ?","La technocritique en bref"], stock:"⚙️", fun:"La tech c'est trop bien en vrai 😍", blocks:[
    {r:3,e:"📖",s:["« Le développement technique est source d'incertitude parce qu'il complexifie le monde et le rend donc difficile à penser. Le développement technique porte en lui une logique propre, qui échappe à l'humain et qui fait qu'on ne peut jamais parfaitement l'appréhender. » Ellul, 1965","Pour Ellul (1965), la technique a sa propre logique et nous échappe.","La tech, c'est compliqué."]},
    {r:1,e:"🔧",s:["Technocritique : « Celles et ceux qui reconnaissent que l'outil est parvenu à imposer sa loi propre à ceux qui s'imaginent en être les maîtres. » Dupuy, 1975","Pour Dupuy (1975), l'outil impose ses règles à ceux qui pensent le contrôler.","L'outil décide."]},
    {r:2,e:"📢",s:["La technocritique aujourd'hui : « Tradition critique, intellectuelle et militante, qui problématise les tendances inhérentes à la technologie indépendamment de leurs usages, cosmologies et orientations politiques. » Terrestres","Aujourd'hui, la technocritique étudie les effets propres des technologies, quel que soit leur usage.","On critique la tech."]}]},
  {n:5, kick:"1. L'Art technocritique", title:["Les grandes préoccupations de l'Art technocritique","Les sujets de la technocritique","4 sujets 👇"], stock:"🔍", blocks:[
    {r:1,e:"👁️",s:["La surveillance et la protection de la vie privée","La surveillance","On est surveillés"]},
    {r:1,e:"🤖",s:["L'intelligence artificielle et la création artistique","L'IA et l'art","L'IA crée"]},
    {r:2,e:"🌍",s:["L'environnement et le coût matériel du numérique","Le coût écologique du numérique","Ça pollue"]},
    {r:2,e:"🏛️",s:["La société, la liberté et les rapports de pouvoir","La liberté et le pouvoir","Qui contrôle ?"]},
    {r:3,e:"💡",s:["L'art technocritique ne rejette pas nécessairement la technologie ou le progrès mais cherche à rendre visibles ses conséquences parfois invisibles.","Elle ne rejette pas la technologie, elle montre ses effets cachés.","Pas anti-tech, juste lucide."]}]},
  {n:6, kick:"1. L'Art technocritique", title:["Des artistes technocritiques","Trois artistes","3 artistes à connaître"], imgs:["c6a","c6b","c6c"], stock:"🎨", blocks:[
    {r:1,e:"😴",s:["Dasha Ilina, Technosommeil (2023), coussin interactif et brodé : la fatigue liée aux écrans","Dasha Ilina : la fatigue des écrans","Dasha : trop d'écrans"]},
    {r:2,e:"🎬",s:["Gala Hernández López, La Mécanique des Fluides, court métrage, César 2024 : les espaces virtuels masculins","Gala Hernández López : les communautés masculines en ligne","Gala : les incels en ligne"]},
    {r:1,e:"🔥",s:["Gwenola Wagon et Pierre Cassou-Noguès, Les Images Pyromanes, théorie-fiction des IA génératives","Gwenola Wagon : les images créées par IA","Wagon : les images IA"]}]},
  {n:7, kick:"2. Présentation de l'Artiste", title:["Parcours de formation et premières recherches","Son parcours","Son parcours en 3 étapes"], imgs:["c7a","c7b","c7c"], stock:"🎓", blocks:[
    {r:2,e:"🎨",s:["ENSAD : formation artistique","Études d'art à l'ENSAD","École d'art"]},
    {r:3,e:"🎓",s:["Thèse (2006) : Utopies d'un cinéma interactif, accessibilité des images en mouvement","Une thèse sur le cinéma interactif (2006)","Une thèse"]},
    {r:1,e:"🌍",s:["Globodrome (2011) : tour du monde virtuel sur Google Earth","Globodrome : un tour du monde sur Google Earth (2011)","Le tour du monde sans bouger"]}]},
  {n:8, kick:"2. Présentation de l'Artiste", title:["Une identité artistique construite autour de la recherche et du collectif","Recherche et travail collectif","Chercheuse et artiste"], imgs:["c8a","c8b"], stock:"🧠", blocks:[
    {r:1,e:"👩‍🏫",s:["Une double activité : artiste et professeure des universités à la Sorbonne","Artiste et professeure à la Sorbonne","Artiste + prof"]},
    {r:2,e:"🔬",s:["Recherche-création : la recherche produit des savoirs, la création les expérimente artistiquement","Elle mélange recherche et art","Recherche + art"]},
    {r:3,e:"🤝",s:["Un travail collectif : collaborations avec Stéphane Degoutin, Pierre Cassou-Noguès et Jeff Guess","Elle travaille souvent en équipe","Travail d'équipe"]}]},
  {n:9, kick:"2. Présentation de l'Artiste", title:["Une artiste au croisement de plusieurs champs","Une artiste aux multiples talents","Elle fait tout"], imgs:["c9"], stock:"⭐", blocks:[
    {r:1,e:"🎭",s:["Une pluralité de pratiques : artiste, réalisatrice, autrice, enseignante et commissaire d'exposition","Artiste, réalisatrice, autrice, enseignante et commissaire","Multi-casquettes"]},
    {r:2,e:"🏛️",s:["Une diffusion dans des réseaux variés : centres d'art, musées, festivals, revues et télévision (Gaîté Lyrique, Jeu de Paume, Musée des Arts et Métiers…)","Exposée dans des musées et des festivals","Vue partout"]},
    {r:3,e:"⭐",s:["Une reconnaissance institutionnelle : soutiens du CNAP et du CNC, artiste professeure invitée au Fresnoy (2025-2026)","Reconnue par les institutions","Reconnue"]}]},
  {n:10, kick:"3. Expositions", title:["Média Médiums, galerie Ygrec (4 avril – 31 mai 2014)","Média Médiums (2014)","Média Médiums"], imgs:["c10"], stock:"🔮", fun:"Les fantômes c'est trop stylé 👻", blocks:[
    {r:1,e:"📡",s:["Histoire de la transmission à distance : objets techniques et machines qui ont permis de communiquer sans déplacement","L'histoire des machines pour communiquer à distance","Communiquer à distance"]},
    {r:2,e:"🔮",s:["Phénomènes mystérieux : télépathie, téléportation et autres pratiques moins connues","Des phénomènes mystérieux comme la télépathie","Télépathie"]},
    {r:3,e:"📚",s:["Une recherche transdisciplinaire : archéologie des médias, histoire des techniques, science-fiction et sciences occultes","Un projet qui mélange histoire, science-fiction et occultisme","Plein de domaines"]}]},
  {n:11, kick:"3. Expositions", title:["Haunted by Algorithms, galerie Ygrec (21 janvier – 5 mars 2017)","Haunted by Algorithms (2017)","Hanté par les algos"], imgs:["c11"], stock:"👻", fun:"Les algos te connaissent mieux que toi 😏", blocks:[
    {r:1,e:"💻",s:["Transposition de la réflexion aux réseaux numériques et aux intelligences artificielles","La même idée appliquée à Internet et à l'IA","Des fantômes dans l'IA"]},
    {r:2,e:"🕸️",s:["Média Médiums et Haunted by Algorithms sont deux parties d'un projet de recherche explorant les multiples possibilités au travers desquelles le vivant, le machinique et le spectral s'entrelacent dans des réseaux de communication et d'attention.","Les deux expos explorent comment humains, machines et fantômes se mêlent dans nos réseaux et notre attention.","Humains + machines + fantômes"]}]},
  {n:12, kick:"4. Œuvres - Livre", title:["Les images pyromanes","Les images pyromanes (2025)","Les images pyromanes"], imgs:["c12a","c12b"], stock:"🔥", fun:"L'IA fait des images trop belles 😍", blocks:[
    {r:2,e:"📕",s:["Théorie-fiction sur l'IA générative, par Gwenola Wagon et Pierre Cassou-Noguès (2025)","Un livre sur l'IA qui crée des images","Un livre sur l'IA"]},
    {r:1,e:"🎨",s:["Remise en question de la création artistique à l'ère de l'IA","Que devient l'art avec l'IA ?","L'IA et l'art"]},
    {r:1,e:"🤖",s:["Frontière entre création humaine et génération algorithmique","Qui crée : l'humain ou la machine ?","Humain ou machine ?"]},
    {r:3,e:"👀",s:["Conséquences de l'utilisation de l'IA sur notre rapport aux images","L'IA change notre façon de voir les images","On voit autrement"]}]},
  {n:13, kick:"4. Œuvres - Installations", title:["La Maison qui vous veut du bien","La Maison qui vous veut du bien (2023)","La maison qui veille sur vous"], imgs:["c13"], stock:"🏠", fun:"Votre maison veille sur vous 🏠💖", blocks:[
    {r:3,e:"🎬",s:["Films et installations, par Gwenola Wagon et Stéphane Degoutin (2023)","Une installation de Wagon et Degoutin","Une installation"]},
    {r:1,e:"📊",s:["Collecte permanente de données personnelles","La maison collecte vos données","Vos données"]},
    {r:1,e:"👀",s:["Surveillance qui s'installe dans l'espace privé","On est surveillé chez soi","Surveillé chez soi"]},
    {r:2,e:"🔒",s:["Paradoxe d'une technologie présentée comme pratique mais qui devient un outil de contrôle","Une technologie pratique qui devient un outil de contrôle","Pratique… mais contrôlant"]}]},
  {n:14, kick:"4. Œuvres - Installations", title:["SHELTER : La Maison qui vous veut du bien","Extrait : Shelter","Vidéo"], imgs:["c14"], stock:"🎬", fun:"Votre maison veille sur vous 🏠💖", blocks:[
    {r:1,e:"🏠",s:["Installation de Gwenola Wagon et Stéphane Degoutin, Zoo centre d'art contemporain","Installation au centre d'art Zoo","Au Zoo galerie"]}]},
  {n:15, kick:"4. Œuvres - Installations", title:["Everything is Real","Everything is Real (2025)","Everything is Real"], imgs:["c15"], stock:"🖼️", fun:"Tout est réel ✨ promis", blocks:[
    {r:3,e:"💻",s:["Installation vidéo et site internet, 2025","Vidéo et site web (2025)","Un site"]},
    {r:1,e:"⚖️",s:["Exploration des biais des IA","Les biais de l'IA","L'IA a des biais"]},
    {r:2,e:"📸",s:["Contenu alimenté par des images de stocks et des micro-stocks comme Shutterstock ou Getty Images","Fait à partir d'images de banques d'images","Des images toutes faites"]},
    {r:2,e:"🏭",s:["« On peut imaginer des plateformes génératives comme des usines produisant sans discontinuer des images dans une telle profusion que cela saturerait l'espace médiatique. »","Les IA pourraient produire tellement d'images qu'elles satureraient nos écrans.","Trop d'images"]}]},
  {n:16, live:false, kick:"Conclusion", title:["On croit piloter la machine, mais c'est elle qui nous dessine.","La machine nous influence plus qu'on ne le pense.","La tech nous dessine"], stock:"✏️", blocks:[
    {r:2,e:"🕰️",s:["Média Médiums (2014), les machines vues comme magiques. Haunted by Algorithms (2017), les fantômes se logent dans les algorithmes. Œuvres récentes (2023-2025), dans nos maisons et dans nos images.","De 2014 à 2025, Wagon suit l'emprise des machines, des algorithmes, puis de nos maisons et de nos images.","2014 → 2025 : toujours plus de tech"]},
    {r:1,e:"🧠",s:["Le constat : les technologies façonnent nos comportements, nos espaces et nos imaginaires.","Les technologies changent nos habitudes et nos idées.","La tech nous change."]},
    {r:1,e:"🎨",s:["La démarche de Wagon : détourner les outils qu'elle critique pour nous faire éprouver ce qui nous échappe.","Wagon détourne la technologie pour nous faire réagir.","Wagon hacke la tech."]}]},
  {n:17, kick:"Bibliographie", title:["Bibliographie","Nos sources","Sources"], stock:"📚", fun:"Sources : trust me bro 😎", blocks:[
    {r:2,e:"📘",s:["Démarche technocritique (réflexivité) [Conception technocritique (vers des nos-tech)]. (1973). librecours.net","Un cours en ligne sur la technocritique","Un site"]},
    {r:1,e:"📰",s:["Lapière-Bourrély, S. A. (2026, 7 novembre). Qu'est-ce que la technocritique ? Terrestres.","Un article de Terrestres sur la technocritique","Un article"]},
    {r:3,e:"📻",s:["Magnaval, A. (2023, 13 octobre). Gala Hernández López, des enquêtes féministes et techno-critiques. France Culture.","Une émission de France Culture","La radio"]},
    {r:2,e:"📕",s:["UV Éditions. Les Images pyromanes. Théorie-fiction des IA génératives.","Le site de l'éditeur du livre","Un livre"]},
    {r:3,e:"🌐",s:["Gwenola Wagon. gwenolawagon.com","Le site de l'artiste","Son site"]}]}
];

export const LABELS = {
  simple:{l:"Simplifier", i:"🧩", h:"Des phrases plus faciles à comprendre"},
  court:{l:"Raccourcir", i:"⏩", h:"Moins de texte à lire"},
  visuel:{l:"Plus visuel", i:"🎨", h:"Une mise en page plus attrayante"},
  fun:{l:"Plus fun", i:"🎉", h:"Un ton plus léger et des émojis"},
  fond:{l:"Plus de fond", i:"📚", h:"Revenir à un contenu plus complet"}
};
export const MAX = {simple:3, court:3, visuel:4, fun:4};
