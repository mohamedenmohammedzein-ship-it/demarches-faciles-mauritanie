# Module IA

La classification utilise des vecteurs TF-IDF de mots et trigrammes de caractères, puis compare la saisie à des exemples étiquetés par similarité cosinus. Le corpus embarqué est fictif et comprend un exemple français et un exemple arabe par domaine couvert et par catégorie couverte. Le modèle s’abstient avec un score inférieur à 0,15 ou une marge inférieure à 0,03. La priorité est une règle transparente fondée sur la catégorie suggérée. Elle ne détermine pas le traitement réel d’un dossier.

La similarité administrative compare localement les vecteurs lexicaux des 100 derniers autres signalements. Elle renvoie jusqu’à cinq références internes au-dessus de 0,28. Le score est un indice lexical. Des paraphrases ou des traductions peuvent obtenir un score faible.

La classification n’utilise ni clé, ni GPU, ni service externe. Les exemples sont éditables dans ai.mjs. En cas d’abstention ou d’erreur, les champs restent saisissables manuellement. L’arabe standard est couvert par quelques exemples. Le hassaniya doit faire l’objet d’un corpus annoté avec des locuteurs et d’un test séparé, incluant l’oral retranscrit et le mélange de langues. Sa prise en charge n’est pas validée.

Les tests automatisés portent sur quelques formulations fictives, dont le français, l’arabe, l’abstention et la similarité. Ils ne donnent aucune estimation représentative de précision, rappel ou biais. Avant pilote, constituer un jeu d’évaluation indépendant, anonymisé et distinct de l’entraînement, avec des scores séparés par langue et domaine. Les tendances du tableau sont des agrégats descriptifs. Aucun assistant conversationnel ne fait partie du MVP.

L’indicateur de hausse compare les deux derniers mois clôturés pour un même couple domaine/catégorie, uniquement si les deux cellules sont publiables et visibles dans le filtre courant. Il signale un écart d’au moins cinq signalements et de 50 %. Ce seuil descriptif sert à choisir les séries à examiner. Aucun modèle statistique d’anomalie n’a été validé.

Microbenchmark local Node 24.22.3, après 100 appels de chauffe, 1 000 appels alternés sur trois textes courts fictifs. Médiane 0,059 ms et p95 0,198 ms pour la fonction de classification seule. Ces mesures excluent HTTP et l’interface.
