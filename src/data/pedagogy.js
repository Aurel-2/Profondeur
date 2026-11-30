export const READ = {
  'emp-loss': {
    c: "On regarde chaque exemple d'entraînement, on note à quel point le modèle se trompe dessus, puis on fait la moyenne. Plus ce nombre est petit, meilleur est le modèle sur ses données d'entraînement.",
    ex: "Avec 4 exemples dont les erreurs valent 0,1 ; 0,3 ; 0,2 et 0,4, la perte empirique vaut leur moyenne : 0,25."
  },
  'gd': {
    c: "Le gradient indique dans quelle direction la perte monte le plus vite. On fait donc un petit pas dans la direction opposée, et η fixe la longueur de ce pas.",
    ex: "Imaginez-vous dans le brouillard sur une colline : vous tâtez la pente sous vos pieds et vous descendez d'un pas. Puis vous recommencez."
  },
  'sgd': {
    c: "Après chaque exemple, on corrige chaque poids proportionnellement à l'erreur commise (ŷ − y) et à l'entrée qui lui est associée.",
    ex: "Si le modèle prédit 0,9 alors que la réponse est 1, l'erreur est petite (−0,1) : le poids bouge à peine. S'il prédit 0,2, l'erreur est grande et la correction aussi."
  },
  'linear': {
    c: "Une couche fait deux choses : elle mélange les entrées avec des poids (W x), puis elle passe le résultat dans une petite fonction g qui ajoute de la non-linéarité."
  },
  'relu-feat': {
    c: "ReLU garde les valeurs positives telles quelles et remplace les valeurs négatives par 0. C'est un interrupteur : le neurone s'allume ou reste éteint.",
    ex: "Si W x + b vaut (−2 ; 0,5 ; 3), alors h vaut (0 ; 0,5 ; 3)."
  },
  'two-layer': {
    c: "On lit de l'intérieur vers l'extérieur : première couche linéaire, activation, deuxième couche linéaire, activation. Un réseau profond, c'est cette recette répétée."
  },
  'ce': {
    c: "On regarde la probabilité que le modèle donne à la bonne classe, et on prend son logarithme avec un signe moins. Si le modèle est sûr et a raison, la perte est proche de 0 ; s'il donne une faible probabilité à la bonne réponse, la perte est grande.",
    ex: "Comme y vaut 1 pour la bonne classe et 0 ailleurs, la somme se réduit à un seul terme : −log(probabilité de la bonne classe)."
  },
  'sgd-layer': {
    c: "C'est la même descente de gradient, appliquée aux poids d'une seule couche k : il faut savoir comment l'erreur e change quand on bouge ces poids-là."
  },
  'chain': {
    c: "Pour savoir comment un poids du début influence l'erreur finale, on multiplie les effets de proche en proche, couche après couche, comme des engrenages.",
    ex: "Si tourner la roue A d'un cran fait tourner B de 2 crans, et B fait tourner C de 3 crans, alors A fait tourner C de 2 × 3 = 6 crans."
  },
  'downstream': {
    c: "Chaque couche reçoit « l'effet sur l'erreur » de la couche suivante, le multiplie par sa propre sensibilité, et transmet le résultat à la couche d'avant."
  },
  'sigmoid': {
    c: "La sigmoïde écrase n'importe quel nombre entre 0 et 1, ce qui permet de le lire comme une probabilité.",
    ex: "σ(0) = 0,5 ; un grand nombre positif donne presque 1 ; un grand nombre négatif donne presque 0."
  },
  'conv': {
    c: "On fait glisser un petit filtre h sur l'image f. À chaque position, on multiplie les valeurs qui se superposent et on additionne. La convolution « retourne » le filtre (signe moins)."
  },
  'xcorr': {
    c: "Même idée que la convolution, mais sans retourner le filtre (signe plus). C'est ce que calculent réellement les CNN, même si on parle de « convolution »."
  },
  'conv-out': {
    c: "La taille de sortie dépend de quatre choses : la taille d'entrée, la taille du filtre, le bord ajouté (padding) et le saut entre deux positions (stride). La profondeur de sortie est le nombre de filtres.",
    ex: "Une image de largeur 32, un filtre de 5, aucun padding, un stride de 1 : (32 − 5 + 0) / 1 + 1 = 28."
  },
  'conv-params': {
    c: "Chaque filtre a F × F × D₁ poids (sa largeur, sa hauteur et la profondeur de l'entrée) plus un biais. On multiplie par le nombre de filtres K.",
    ex: "Le nombre de paramètres ne dépend pas de la taille de l'image : c'est tout l'intérêt du partage des poids."
  },
  'ae': {
    c: "L'encodeur E résume l'entrée x en un petit code z. Le décodeur D essaie de reconstruire x à partir de ce code. On entraîne les deux pour que x' ressemble le plus possible à x."
  },
  'interp': {
    c: "On encode deux images, on prend un point entre leurs deux codes (α règle le dosage), puis on décode ce point mélangé.",
    ex: "Avec α = 0,5, on décode le point situé exactement à mi-chemin entre les deux codes."
  },
  'mse': {
    c: "On prend l'écart entre l'original et la reconstruction pour chaque valeur, on le met au carré et on fait la moyenne. Les grosses erreurs comptent beaucoup plus que les petites."
  },
  'mae': {
    c: "Même idée, mais on prend la valeur absolue de l'écart au lieu du carré. Les grosses erreurs ne sont plus amplifiées, ce qui rend la perte moins sensible aux valeurs aberrantes."
  },
  'charb': {
    c: "Un compromis entre L1 et L2 : la racine se comporte comme L1 pour les grands écarts, et le petit ε arrondit la courbe autour de 0 pour qu'on puisse dériver partout."
  },
  'kl': {
    c: "La divergence KL mesure à quel point la distribution Q est différente de la distribution P. Elle vaut 0 quand les deux sont identiques, et elle n'est pas symétrique : KL(P‖Q) ≠ KL(Q‖P)."
  },
  'vae-kl': {
    c: "Ce terme pousse chaque petit nuage du VAE (moyenne μ, écart σ) à ressembler à la loi normale standard : centré en 0 et d'écart 1. Il vaut 0 quand μ = 0 et σ = 1 (c'est −KL, à maximiser).",
    ex: "Sans ce terme, l'encodeur ferait des nuages minuscules et éloignés : on retomberait sur un autoencodeur classique, avec des trous dans l'espace latent."
  },
  'reparam': {
    c: "Au lieu de tirer z au hasard directement (ce qui bloque le gradient), on tire un bruit ε, puis on le déplace et on l'étire avec μ et σ. Le hasard est mis de côté, et le gradient peut passer par μ et σ."
  },
  'tv': {
    c: "On compare les deux distributions point par point et on additionne les écarts. Plus le nombre est petit, plus le modèle génère des données proches des vraies."
  },
  'gan-v': {
    c: "Le premier terme est grand quand D reconnaît bien les vraies images. Le second est grand quand D repère bien les fausses. D veut rendre V grand ; G veut le rendre petit."
  },
  'gan-minmax': {
    c: "Un jeu à deux joueurs : le discriminateur D maximise V (bien trier le vrai du faux), le générateur G minimise V (tromper D). L'équilibre est atteint quand D ne fait pas mieux que le hasard."
  },
  'gan-ns': {
    c: "En pratique, au lieu de minimiser log(1 − D(G(z))), G maximise log D(G(z)) : il cherche à ce que D croie ses images vraies. Le but est le même, mais le gradient reste fort au début, quand G est encore mauvais."
  },
  'gan-d-step': {
    c: "On prend m vraies images et m fausses, on calcule à quel point D les trie bien, puis on fait un pas de montée de gradient (signe +) sur les poids de D."
  },
  'rnn': {
    c: "À chaque mot, le RNN mélange l'entrée du moment x_t avec sa mémoire précédente h_{t−1}, puis passe le tout dans tanh. Le résultat devient la nouvelle mémoire h_t. Les mêmes poids W servent à chaque pas."
  },
  'rnn-out': {
    c: "À chaque pas, on transforme la mémoire en probabilités sur le vocabulaire (softmax), puis on mesure l'erreur avec −log de la probabilité donnée au bon mot."
  },
  'tanh': {
    c: "tanh écrase les valeurs entre −1 et 1. Sa dérivée vaut au plus 1, et elle devient presque nulle quand tanh est saturée (près de −1 ou 1)."
  },
  'rnn-grad': {
    c: "Pour remonter d'un pas dans le temps, le gradient est multiplié par W_h et par la dérivée de tanh. En remontant de nombreux pas, on multiplie ces facteurs encore et encore : le gradient peut s'éteindre ou exploser."
  },
  'bahdanau': {
    c: "Pour chaque mot source i, on calcule un score : à quel point ce mot est utile pour produire le prochain mot, sachant l'état actuel du décodeur s(t−1)."
  },
  'align': {
    c: "Le softmax transforme les scores en poids positifs qui somment à 1. Le contexte c(t) est la moyenne des états sources, pondérée par ces poids : on « regarde » surtout les mots utiles.",
    ex: "Si α vaut (0,7 ; 0,2 ; 0,1), le contexte est fait à 70 % du premier mot source."
  },
  'qkv': {
    c: "Chaque mot produit trois vecteurs à partir de son embedding : une requête (ce que je cherche), une clé (ce que je propose) et une valeur (ce que je transmets si on me choisit)."
  },
  'attn': {
    c: "On compare chaque requête à toutes les clés (produit scalaire), on divise par √d_k pour garder des nombres raisonnables, on transforme en poids avec softmax, puis on fait la moyenne pondérée des valeurs.",
    ex: "Comme un moteur de recherche : la requête est votre question, les clés sont les titres des pages, et les valeurs sont leur contenu."
  },
  'mha': {
    c: "On fait plusieurs attentions en parallèle, chacune avec ses propres projections : chaque tête peut se concentrer sur un type de relation différent. On recolle ensuite les résultats et on les mélange avec W^O."
  },
  'pe': {
    c: "L'attention ne connaît pas l'ordre des mots. On ajoute donc à chaque position un motif unique fait de sinus et de cosinus à différentes fréquences, comme les aiguilles d'une horloge qui tournent à des vitesses différentes."
  }
};

export const BASES = [
  {
    id: 'derivee',
    t: 'Dérivée',
    one: "La dérivée d'une fonction en un point, c'est sa pente : de combien la sortie bouge quand on bouge un tout petit peu l'entrée.",
    ex: "Pour f(x) = x², la dérivée vaut 2x. En x = 3, la pente vaut 6 : si x passe de 3 à 3,01, f augmente d'environ 0,06.",
    use: "Toute l'optimisation repose sur les pentes : on descend la perte en suivant sa dérivée.",
    tex: "f'(x) = \\frac{df}{dx}"
  },
  {
    id: 'partielle',
    t: 'Dérivée partielle et gradient',
    one: "Quand une fonction dépend de plusieurs variables, la dérivée partielle regarde l'effet d'une seule variable à la fois. Le gradient range toutes ces dérivées partielles dans un vecteur.",
    ex: "Pour L(w₁, w₂) = w₁² + 3w₂, on a ∂L/∂w₁ = 2w₁ et ∂L/∂w₂ = 3. Le gradient est le vecteur (2w₁ ; 3).",
    use: "∇L̂(w) dans la descente de gradient, ∂e/∂w_k dans la rétropropagation.",
    tex: "\\nabla L = \\left( \\frac{\\partial L}{\\partial w_1} , \\dots , \\frac{\\partial L}{\\partial w_n} \\right)"
  },
  {
    id: 'chaine',
    t: 'Règle de la chaîne',
    one: "Si y dépend de u, et u dépend de x, alors l'effet de x sur y est le produit des deux effets.",
    ex: "Si u = 3x et y = u², alors dy/dx = (dy/du)·(du/dx) = 2u · 3 = 18x.",
    use: "C'est le moteur de la rétropropagation, et la raison des gradients qui s'évanouissent dans les RNN.",
    tex: "\\frac{dy}{dx} = \\frac{dy}{du} \\frac{du}{dx}"
  },
  {
    id: 'vecteur',
    t: 'Vecteurs, matrices et produit matrice-vecteur',
    one: "Un vecteur est une liste de nombres. Une matrice est un tableau de nombres. Multiplier une matrice par un vecteur produit un nouveau vecteur : chaque sortie est une somme pondérée des entrées.",
    ex: "Une couche à 3 entrées et 2 sorties utilise une matrice W de taille 2 × 3 : chaque ligne contient les poids d'un neurone.",
    use: "W x dans chaque couche linéaire, Q = X W_Q dans l'attention.",
    tex: "y_i = \\sum_j W_{ij} x_j"
  },
  {
    id: 'scalaire',
    t: 'Produit scalaire',
    one: "On multiplie deux vecteurs terme à terme et on additionne. Le résultat est grand si les vecteurs pointent dans la même direction, proche de 0 s'ils sont perpendiculaires, négatif s'ils sont opposés.",
    ex: "(1 ; 2) · (3 ; 1) = 1×3 + 2×1 = 5.",
    use: "Q Kᵀ dans l'attention mesure la ressemblance entre requêtes et clés.",
    tex: "a \\cdot b = \\sum_i a_i b_i"
  },
  {
    id: 'logexp',
    t: 'Exponentielle et logarithme',
    one: "L'exponentielle transforme n'importe quel nombre en nombre positif, et grandit très vite. Le logarithme fait l'inverse, et il transforme les produits en sommes.",
    ex: "log(1) = 0, et log(p) est très négatif quand p est proche de 0. C'est pour cela que −log(p) punit fortement une faible probabilité donnée à la bonne réponse.",
    use: "Sigmoïde, softmax, entropie croisée, objectif des GAN, divergence KL.",
    tex: "\\log(ab) = \\log a + \\log b"
  },
  {
    id: 'softmax',
    t: 'Softmax',
    one: "Softmax prend une liste de scores quelconques et la transforme en probabilités : toutes positives, et de somme 1. Le plus grand score obtient la plus grande probabilité.",
    ex: "Les scores (2 ; 1 ; 0) donnent environ (0,67 ; 0,24 ; 0,09).",
    use: "Sortie des classifieurs, poids d'attention, prédiction du mot suivant.",
    tex: "\\softmax(z)_k = \\frac{e^{z_k}}{\\sum_j e^{z_j}}"
  },
  {
    id: 'proba',
    t: 'Probabilités, espérance et loi normale',
    one: "Une distribution décrit quelles valeurs sont probables. L'espérance 𝔼 est la moyenne qu'on obtiendrait en tirant un très grand nombre de fois. La loi normale 𝒩(μ, σ²) est la courbe en cloche centrée en μ, de largeur σ.",
    ex: "𝔼 sur x ~ p_data se lit « en moyenne sur les vraies données ».",
    use: "Objectif des GAN, espace latent du VAE (𝒩(0, 1)), divergence KL.",
    tex: "\\E_{x \\sim p} [ f(x) ] \\approx \\frac{1}{m} \\sum_{i=1}^{m} f(x^i)"
  }
];

export const GLOSSARY = [
  [['hyperparamètres', 'hyperparamètre'], "Réglage choisi avant l'entraînement (pas d'apprentissage, profondeur…), non appris par le modèle."],
  [['époques', 'époque'], "Un passage complet sur l'ensemble du jeu d'entraînement."],
  [['mini-batch', 'mini-batchs'], "Sous-ensemble d'exemples utilisé pour estimer le gradient à chaque itération."],
  [['surapprentissage', 'overfitting'], "Le modèle mémorise les données d'entraînement, bruit compris, et généralise mal."],
  [['sous-apprentissage', 'underfitting'], "Le modèle est trop simple pour capter la structure des données."],
  [['inférence'], "Utilisation du modèle entraîné pour prédire sur des données nouvelles."],
  [['softmax'], "Transforme des scores bruts en probabilités positives de somme égale à 1."],
  [['logits', 'logit'], "Scores bruts avant normalisation en probabilités."],
  [['embedding', 'embeddings', 'plongement', 'plongements'], "Représentation vectorielle apprise d'un token ou d'un objet."],
  [['espace latent'], "Espace des représentations compressées produites par un encodeur."],
  [['tokens', 'token', 'jetons'], "Unités élémentaires (mots ou sous-mots) traitées par le modèle."],
  [['padding'], "Zéros ajoutés autour de l'entrée pour contrôler la taille de sortie."],
  [['stride'], "Pas de déplacement du filtre entre deux positions."],
  [['carte de caractéristiques', 'feature map', 'cartes de caractéristiques'], "Sortie spatiale produite par un filtre convolutif."],
  [['régularisation'], "Technique limitant la capacité effective du modèle pour éviter le surapprentissage."],
  [['vérité terrain', 'ground truth'], "Réponse attendue pour un exemple dans un jeu de données étiqueté."],
  [['mode collapse'], "Défaut des GAN où le générateur ne produit plus qu'un petit sous-ensemble de motifs."],
  [['teacher forcing'], "À l'entraînement, le décodeur reçoit le vrai token précédent plutôt que sa propre prédiction."],
  [['auto-régressif', 'autorégressif'], "Génération pas à pas où chaque token dépend des précédents."],
  [['dérivée partielle', 'dérivées partielles'], "Dérivée par rapport à une seule variable, les autres restant fixes."],
  [['fine-tuning', 'affinage'], "Spécialisation d'un modèle pré-entraîné sur une tâche cible."],
  [['pré-entraînement', 'pré-entraîné'], "Entraînement initial sur un vaste corpus avant spécialisation."]
];

export const GLOSS = {
  eta: ['\\eta', "Pas d'apprentissage", "Longueur du pas de descente de gradient."],
  w: ['w', 'Paramètres', 'Poids du modèle.'],
  dk: ['d_k', 'Dimension des clés / requêtes', "d_k = d_model / H dans l'attention multi-têtes."],
  dmodel: ['d_{model}', 'Largeur du modèle', 'Taille des plongements (ex. 512).'],
  z: ['z', 'Code latent', "Représentation compacte produite par l'encodeur."],
  p: ['p', 'Probabilité de dropout', "Chaque unité cachée est omise avec probabilité p pendant l'entraînement."],
  H: ['H', "Nombre d'unités / de têtes", 'Selon le contexte.']
};
