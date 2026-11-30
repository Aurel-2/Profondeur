import { defineFormula } from '../math/formulas.js';

export function registerFormulas() {
  // Chapitre 1
  defineFormula('emp-loss', 1, 'Perte empirique à minimiser',
    '[\\hat{L}(w)|L] = - [\\frac{1}{n}|n] [\\sum_{i=1}^{n}|sum] [\\t{E}|E]\\left( [f_w|f]([y_i|y] \\vert [x_i|x]) \\right)',
    {
      L: ['\\hat{L}(w)', 'Perte empirique', "Moyenne de l'erreur sur les n exemples d'entraînement : c'est la quantité que l'on cherche à rendre minimale en ajustant w."],
      n: ['\\frac{1}{n}', "Normalisation par le nombre d'exemples", 'Transforme la somme en moyenne : la perte ne grandit pas mécaniquement avec la taille du jeu de données.'],
      sum: ['\\sum_{i=1}^{n}', 'Somme sur les exemples', "Chaque couple (x_i, y_i) du jeu d'entraînement apporte sa contribution à la perte."],
      E: ['\\t{E}', "Terme d'erreur", 'Mesure à quel point la prédiction est bonne pour l\'exemple i ; le signe − transforme un score à maximiser en perte à minimiser.'],
      f: ['f_w', 'Modèle paramétré par w', "La fonction choisie dans la classe d'hypothèses ; w sont ses paramètres (poids)."],
      y: ['y_i', "Étiquette de l'exemple i", 'Sortie désirée ; ici y_i ∈ {−1, 1} (classification binaire).'],
      x: ['x_i', "Entrée de l'exemple i", 'Donnée observée sur laquelle le modèle fait sa prédiction.']
    });

  defineFormula('gd', 1, 'Descente de gradient',
    '[w|w] \\gets [w|w] - [\\eta|eta] [\\nabla \\hat{L}(w)|grad]',
    {
      w: ['w', 'Paramètres du modèle', 'Vecteur des poids mis à jour à chaque itération.'],
      eta: ['\\eta', "Pas d'apprentissage (step size)", 'Fixe la longueur du pas. Trop grand : oscillations ou divergence ; trop petit : convergence très lente. « Step size plays a crucial role ».'],
      grad: ['\\nabla \\hat{L}(w)', 'Gradient de la perte par rapport à w', 'Indique la direction de plus forte montée de la perte ; on se déplace dans la direction opposée (signe −).']
    });

  defineFormula('sgd', 1, 'SGD — mise à jour pour un exemple i',
    '[\\theta_j|th] = [\\theta_j|th] - [\\alpha|a] ([\\hat{y_i}|yh] - [y_i|y]) [x^i_j|x]',
    {
      th: ['\\theta_j', 'j-ième paramètre', 'Composante du vecteur de paramètres mise à jour après chaque exemple (ou mini-batch).'],
      a: ['\\alpha', "Pas d'apprentissage", 'Même rôle que η : longueur du pas de mise à jour.'],
      yh: ['\\hat{y_i}', "Prédiction pour l'exemple i", 'Sortie actuelle du modèle sur x_i.'],
      y: ['y_i', 'Vérité terrain', "Valeur attendue ; l'écart (ŷ_i − y_i) pilote l'amplitude de la correction."],
      x: ['x^i_j', "j-ième composante de l'entrée i", "Pondère la correction : un paramètre lié à une entrée nulle n'est pas modifié."]
    });

  // Chapitre 2
  defineFormula('linear', 2, 'Couche linéaire puis activation',
    '[\\b{y}|y] = [\\b{W}|W] [\\b{x}|x] ,\\quad [\\b{z}|z] = [g|g]([\\b{y}|y])',
    {
      y: ['\\b{y}', 'Sorties linéaires (pré-activations)', "Chaque composante y^{(i)} = w^{(i)}·x est un produit scalaire entre l'entrée et les poids du neurone i."],
      W: ['\\b{W}', 'Matrice de poids', 'Matrice dont les lignes sont les poids w^{(i)} des unités de sortie.'],
      x: ['\\b{x}', "Vecteur d'entrée", 'Données (ou sortie de la couche précédente).'],
      z: ['\\b{z}', 'Activations', 'Sortie de la couche après la non-linéarité.'],
      g: ['g', "Fonction d'activation", "Non-linéarité appliquée élément par élément (ReLU, sigmoïde, tanh…). Sans elle, empiler des couches resterait linéaire."]
    });

  defineFormula('relu-feat', 2, 'Transformation de caractéristiques non linéaire',
    '[h|h] = \\ReLU([W|W] [x|x] + [b|b]) = \\max(0, [W|W] [x|x] + [b|b])',
    {
      h: ['h', 'Nouvelle représentation (features)', 'Espace dans lequel les points deviennent linéairement séparables.'],
      W: ['W', 'Poids de la transformation', "Transformation linéaire (rotation, étirement) de l'espace d'entrée."],
      x: ['x', "Point d'entrée (2D ici)", "Coordonnées (x^{(1)}, x^{(2)}) dans l'espace d'origine."],
      b: ['b', 'Biais', 'Translation : décale l\'endroit où ReLU « coupe ».']
    });

  defineFormula('two-layer', 2, 'Réseau à deux couches',
    '[\\b{g}|g]\\left( [\\b{W}_2|W2] \\b{g}( [\\b{W}_1|W1] [\\b{x}|x] ) \\right)',
    {
      g: ['\\b{g}', 'Activation', 'Non-linéarité appliquée après chaque couche linéaire.'],
      W2: ['\\b{W}_2', 'Poids de la couche de sortie', 'Combine les unités cachées pour produire la sortie finale.'],
      W1: ['\\b{W}_1', 'Poids de la couche cachée', 'Construit les caractéristiques intermédiaires g(W_1 x). Plus la couche cachée est grande, plus la frontière peut être complexe.'],
      x: ['\\b{x}', 'Entrée', 'Vecteur des dimensions individuelles de x.']
    });

  defineFormula('ce', 2, "Perte d'entropie croisée (classification)",
    '[l|l] = - [\\sum_k|sum] [y_k|y] \\log( [h(x)_k|h] )',
    {
      l: ['l', 'Perte pour un exemple', 'Faible quand la probabilité prédite de la bonne classe est proche de 1.'],
      sum: ['\\sum_k', 'Somme sur les classes', 'Parcourt toutes les classes k.'],
      y: ['y_k', 'Vérité terrain one-hot', 'Vaut 1 pour la vraie classe, 0 sinon : seul le terme de la bonne classe compte.'],
      h: ['h(x)_k', 'Probabilité prédite pour la classe k', 'Sortie du réseau (après softmax). Exemple du cours : chien 0,3 → l = −log(0,3).']
    });

  defineFormula('sgd-layer', 2, 'Mise à jour SGD des paramètres de la couche k',
    '[w_k|w] \\gets [w_k|w] - [\\eta|eta] [\\frac{\\partial e}{\\partial w_k}|grad]',
    {
      w: ['w_k', 'Paramètres de la k-ième couche', 'Poids de la fonction f_k(h_{k−1}, w_k).'],
      eta: ['\\eta', "Pas d'apprentissage", 'Longueur du pas.'],
      grad: ['\\frac{\\partial e}{\\partial w_k}', "Gradient de l'erreur par rapport à w_k", "Calculé par rétropropagation : c'est ce qu'il faut obtenir pour chaque couche."]
    });

  defineFormula('chain', 2, 'Règle de la chaîne — cas général',
    '[\\frac{\\partial e}{\\partial w_k}|lhs] = [\\frac{\\partial e}{\\partial h_K} \\frac{\\partial h_K}{\\partial h_{K-1}} \\cdots \\frac{\\partial h_{k+1}}{\\partial h_k}|up] [\\frac{\\partial h_k}{\\partial w_k}|loc]',
    {
      lhs: ['\\frac{\\partial e}{\\partial w_k}', 'Gradient recherché', "Sensibilité de l'erreur e aux paramètres de la couche k."],
      up: ['\\frac{\\partial e}{\\partial h_k}', 'Gradient amont (upstream)', 'Produit des dérivées de toutes les couches situées après k : il arrive « d\'en haut » pendant la passe arrière.'],
      loc: ['\\frac{\\partial h_k}{\\partial w_k}', 'Gradient local', 'Dérivée de la sortie de la couche k par rapport à ses propres paramètres ; ne dépend que de f_k.']
    });

  defineFormula('downstream', 2, 'Gradient aval transmis à la couche précédente',
    '[\\frac{\\partial e}{\\partial h_{k-1}}|down] = [\\frac{\\partial e}{\\partial h_k}|up] [\\frac{\\partial h_k}{\\partial h_{k-1}}|loc]',
    {
      down: ['\\frac{\\partial e}{\\partial h_{k-1}}', 'Gradient aval (downstream)', 'Ce que la couche k renvoie à la couche k−1 : il deviendra son gradient amont.'],
      up: ['\\frac{\\partial e}{\\partial h_k}', 'Gradient amont', 'Reçu de la couche suivante.'],
      loc: ['\\frac{\\partial h_k}{\\partial h_{k-1}}', "Gradient local par rapport à l'entrée", "Dérivée de f_k par rapport à son entrée. Aux bifurcations du graphe, les gradients s'additionnent."]
    });

  defineFormula('sigmoid', 2, 'Sigmoïde',
    '[\\sigma|s]([x|x]) = \\frac{1}{1 + e^{-[x|x]}}',
    {
      s: ['\\sigma', 'Sigmoïde', 'Écrase ℝ dans ]0, 1[ ; utile pour une probabilité, mais sature (gradient ≈ 0) pour |x| grand.'],
      x: ['x', 'Pré-activation', 'Entrée du neurone.']
    });

  defineFormula('conv', 2, 'Convolution discrète',
    '[h|h](x,y) \\otimes [f|f](x,y) = \\sum_{m=0}^{[M|M]-1} \\sum_{n=0}^{[N|N]-1} h(m,n) f(x [-|minus] m, y [-|minus] n)',
    {
      h: ['h', 'Noyau (filtre)', 'Petite grille de poids de taille M × N.'],
      f: ['f', "Image d'entrée", 'Signal 2D sur lequel on fait glisser le noyau.'],
      M: ['M', 'Hauteur du noyau', 'Bornes de la somme sur m.'],
      N: ['N', 'Largeur du noyau', 'Bornes de la somme sur n.'],
      minus: ['-', 'Retournement du noyau', "Le signe − retourne le filtre : c'est ce qui distingue la convolution de la corrélation croisée."]
    });

  defineFormula('xcorr', 2, 'Corrélation croisée (utilisée par les CNN)',
    '[h|h](x,y) \\star [f|f](x,y) = \\sum_{m=0}^{M-1} \\sum_{n=0}^{N-1} h(m,n) f(x [+|plus] m, y [+|plus] n)',
    {
      h: ['h', 'Noyau appris', 'Ses poids sont partagés sur toutes les positions (shared / tied weights).'],
      f: ['f', 'Entrée', 'Image ou carte de caractéristiques.'],
      plus: ['+', 'Pas de retournement', "Le noyau est appliqué tel quel ; comme ses poids sont appris, retourner ou non ne change rien à l'expressivité."]
    });

  defineFormula('conv-out', 2, "Taille de sortie d'une couche convolutive",
    '[W_2|W2] = ([W_1|W1] - [F|F] + 2[P|P]) / [S|S] + 1 ,\\quad [D_2|D2] = [K|K]',
    {
      W2: ['W_2', 'Largeur de sortie', 'Idem pour H_2 (calcul symétrique en hauteur).'],
      W1: ['W_1', "Largeur d'entrée", "Volume d'entrée W_1 × H_1 × D_1."],
      F: ['F', 'Taille spatiale du filtre', 'Étendue du noyau (ex. 3 ou 5).'],
      P: ['P', 'Zero-padding', 'Nombre de lignes/colonnes de zéros ajoutées de chaque côté ; F = 3, P = 1, S = 1 conserve la résolution.'],
      S: ['S', 'Pas (stride)', 'Avec S > 1, la résolution est divisée par environ S.'],
      D2: ['D_2', 'Profondeur de sortie', 'Une carte de caractéristiques par filtre.'],
      K: ['K', 'Nombre de filtres', 'Souvent une puissance de 2 (32, 64, 128, 512).']
    });

  defineFormula('conv-params', 2, "Nombre de paramètres d'une couche convolutive",
    '([F|F] \\cdot [F|F] \\cdot [D_1|D1]) \\cdot [K|K] \\text{poids} + [K|K] \\text{biais}',
    {
      F: ['F', 'Taille du filtre', 'Chaque filtre couvre F × F positions…'],
      D1: ['D_1', "Profondeur d'entrée", "…sur toute la profondeur du volume d'entrée."],
      K: ['K', 'Nombre de filtres', "Un jeu de F·F·D_1 poids et un biais par filtre. Ce nombre ne dépend pas de la taille de l'image : c'est l'effet du partage de poids."]
    });

  // Chapitre 3
  defineFormula('ae', 3, 'Autoencodeur',
    "[z|z] = [E|E]([x|x]) ,\\quad [x'|xp] = [D|D]([E|E]([x|x]))",
    {
      z: ['z', 'Code (représentation latente)', 'Généralement de dimension plus petite que x : le réseau apprend à compresser.'],
      E: ['E', 'Encodeur', "Compresse l'entrée en un code."],
      x: ['x', 'Entrée', 'Image (ou autre donnée) à reconstruire.'],
      xp: ["x'", 'Reconstruction', 'Doit être aussi proche que possible de x (mesuré par la perte de reconstruction).'],
      D: ['D', 'Décodeur', "Reconstruit l'entrée à partir du code."]
    });

  defineFormula('interp', 3, "Génération par interpolation dans l'espace latent",
    "[x'|xp] = [D|D]\\left( [\\alpha|a] E([x_1|x1]) + (1 - [\\alpha|a]) E([x_2|x2]) \\right)",
    {
      xp: ["x'", 'Nouvel échantillon', "Décodage d'un point intermédiaire entre deux codes."],
      D: ['D', 'Décodeur', 'Transforme le code mélangé en donnée.'],
      a: ['\\alpha', "Coefficient d'interpolation (0 à 1)", "α = 1 donne x_1, α = 0 donne x_2. Avec un AE classique, les points intermédiaires peuvent tomber dans des « trous » de l'espace latent."],
      x1: ['x_1', 'Premier exemple', 'Encodé en E(x_1).'],
      x2: ['x_2', 'Second exemple', 'Encodé en E(x_2).']
    });

  defineFormula('mse', 3, 'MSE / L2',
    '\\frac{1}{[N|N]} \\Vert [x|x] - [\\hat{x}|xh] \\Vert^2_2',
    {
      N: ['N', 'Nombre de pixels / dimensions', 'x, x̂ ∈ ℝ^N.'],
      x: ['x', 'Entrée originale', 'Cible de reconstruction.'],
      xh: ['\\hat{x}', 'Reconstruction', 'Sortie du décodeur. L2 pénalise fortement les grosses erreurs → reconstructions lisses / floues.']
    });

  defineFormula('mae', 3, 'MAE / L1',
    '\\frac{1}{N} \\Vert [x|x] - [\\hat{x}|xh] \\Vert_1',
    {
      x: ['x', 'Entrée', 'Cible.'],
      xh: ['\\hat{x}', 'Reconstruction', 'L1 est plus robuste aux valeurs aberrantes et souvent plus net que MSE.']
    });

  defineFormula('charb', 3, 'Charbonnier',
    '\\frac{1}{N} \\sum_i \\sqrt{(x_i - \\hat{x}_i)^2 + [\\epsilon|eps]^2}',
    {
      eps: ['\\epsilon', 'Petite constante', 'Rend la perte dérivable en 0 : approximation lisse de L1, robuste et différentiable.']
    });

  defineFormula('kl', 3, 'Divergence de Kullback-Leibler',
    '[D_{\\t{KL}}|D](P \\Vert Q) = \\int_{-\\infty}^{\\infty} [p(x)|p] \\log \\frac{p(x)}{[q(x)|q]} dx',
    {
      D: ['D_{KL}', 'Divergence KL', "Mesure l'écart entre deux distributions (nulle si elles sont identiques ; non symétrique)."],
      p: ['p(x)', 'Densité de P', "Distribution de référence qui pondère l'intégrale."],
      q: ['q(x)', 'Densité de Q', 'Distribution comparée à P.']
    });

  defineFormula('vae-kl', 3, 'Terme KL du VAE (vers 𝒩(0,1))',
    '\\frac{1}{2} \\sum_{j=1}^{[J|J]} \\left( 1 + \\log [\\sigma_j^{(i)}|s]^{2} - [\\mu_j^{(i)}|m]^{2} - [\\sigma_j^{(i)}|s]^{2} \\right)',
    {
      J: ['J', "Dimension de l'espace latent", 'Une contribution par dimension j du code.'],
      s: ['\\sigma^{(i)}_j', "Écart-type prédit par l'encodeur", "Pour l'exemple i et la dimension j. Le terme pousse σ vers 1."],
      m: ['\\mu^{(i)}_j', "Moyenne prédite par l'encodeur", "Le terme −μ² pousse les codes vers l'origine : l'espace latent devient compact, sans trous. Cette expression vaut −KL : on la maximise (ou on minimise son opposé)."]
    });

  defineFormula('reparam', 3, 'Astuce de reparamétrisation',
    '[z|z] = [\\mu(x_i)|mu] + \\sqrt{[\\Sigma(x_i)|Sig]} \\, [\\epsilon|eps]',
    {
      z: ['z', 'Code échantillonné', 'z ∼ 𝒩(μ(x_i), Σ(x_i)), mais écrit comme une fonction déterministe de μ, Σ et ε.'],
      mu: ['\\mu(x_i)', "Moyenne (sortie de l'encodeur)", 'Paramètre appris : le gradient peut le traverser.'],
      Sig: ['\\Sigma(x_i)', "Variance (sortie de l'encodeur)", "Sa racine joue le rôle d'écart-type."],
      eps: ['\\epsilon', 'Bruit ∼ 𝒩(0, 1)', "Tiré indépendamment des paramètres θ et ϕ : l'aléa est sorti du chemin du gradient, ce qui rend l'échantillonnage différentiable."]
    });

  defineFormula('tv', 3, 'Distance en variation totale',
    '[TV|TV]([p_\\theta|pt], [p^\\star|ps]) = \\int \\vert p_\\theta(x \\vert [\\ell|l]) - p^\\star(x \\vert \\ell) \\vert dx',
    {
      TV: ['TV', 'Variation totale', "Écart entre la distribution modélisée et celle des données ; leçon tirée du VAE : optimiser la distribution elle-même plutôt qu'une borne."],
      pt: ['p_\\theta', 'Distribution du modèle', 'Induite par le générateur G_θ.'],
      ps: ['p^\\star', 'Distribution des données', "Celle que l'on veut imiter."],
      l: ['\\ell', 'Condition (étiquette)', 'Conditionnement optionnel.']
    });

  defineFormula('gan-v', 3, 'Fonction objectif du GAN',
    '[V(G,D)|V] = [\\E_{x \\sim p_{data}}|Ed] \\log [D(x)|Dx] + [\\E_{z \\sim p}|Ez] \\log(1 - [D(G(z))|DGz])',
    {
      V: ['V(G,D)', 'Valeur du jeu minimax', 'D veut la maximiser, G veut la minimiser.'],
      Ed: ['\\E_{x \\sim p_{data}}', 'Espérance sur les vraies données', 'Moyenne sur des exemples réels.'],
      Dx: ['D(x)', 'Probabilité « réel » donnée par D', 'Doit être proche de 1 pour une vraie donnée.'],
      Ez: ['\\E_{z \\sim p}', 'Espérance sur le bruit', "z est tiré d'une loi simple (gaussienne ou uniforme) qui alimente le générateur."],
      DGz: ['D(G(z))', 'Score de D sur un échantillon généré', 'D veut le rapprocher de 0 ; G veut le rapprocher de 1 (tromper D).']
    });

  defineFormula('gan-minmax', 3, 'Jeu minimax',
    '[\\min_G|minG] [\\max_D|maxD] V(D,G) = \\E_{x \\sim p_{data}(x)} [\\log D(x)] + \\E_{z \\sim p_z(z)} [\\log(1 - D(G(z)))]',
    {
      minG: ['\\min_G', 'Le générateur minimise', 'G* = arg min_G V(G,D) : tromper le discriminateur.'],
      maxD: ['\\max_D', 'Le discriminateur maximise', 'D* = arg max_D V(G,D) : bien distinguer réel et faux.']
    });

  defineFormula('gan-ns', 3, 'Objectif non saturant du générateur (en pratique)',
    '[G^*|G] = \\arg\\max_G \\; \\E_{z \\sim p} \\log( [D(G(z))|DGz] )',
    {
      G: ['G^*', 'Générateur optimal', 'On fait une montée de gradient sur G.'],
      DGz: ['D(G(z))', 'Score des échantillons générés', 'Maximiser log D(G(z)) donne de forts gradients quand les échantillons sont mauvais (D(G(z)) ≈ 0), là où log(1 − D(G(z))) est presque plat.']
    });

  defineFormula('gan-d-step', 3, 'Mise à jour du discriminateur (algorithme)',
    '[\\tilde{V}|V] = \\frac{1}{m} \\sum_{i=1}^{m} \\log D([x^i|x]) + \\frac{1}{m} \\sum_{i=1}^{m} \\log(1 - D([\\tilde{x}^i|xt])) ,\\quad [\\theta_d|td] \\gets \\theta_d + [\\eta|eta] \\nabla \\tilde{V}(\\theta_d)',
    {
      V: ['\\tilde{V}', 'Estimation de V sur un mini-batch', 'Moyenne sur m exemples réels et m générés.'],
      x: ['x^i', 'Exemple réel', 'Tiré de la base de données.'],
      xt: ['\\tilde{x}^i', 'Exemple généré', '\\tilde{x}^i = G(z^i).'],
      td: ['\\theta_d', 'Paramètres du discriminateur', 'Mis à jour par montée de gradient (signe +).'],
      eta: ['\\eta', "Pas d'apprentissage", 'Longueur du pas.']
    });

  // Chapitre 4
  defineFormula('rnn', 4, 'Cellule RNN « vanilla »',
    '[h_t|h] = [f_W|f]([x_t|x], [h_{t-1}|hp]) = \\tanh [W|W] \\pmat{x_t}{h_{t-1}} = \\tanh( [W_x|Wx] x_t + [W_h|Wh] h_{t-1} )',
    {
      h: ['h_t', 'Nouvel état caché', "« Mémoire / contexte » à l'instant t."],
      f: ['f_W', 'Fonction de récurrence', 'La même fonction, avec les mêmes poids W, est appliquée à chaque pas de temps (poids partagés).'],
      x: ['x_t', "Entrée à l'instant t", 'Vecteur de dimension n.'],
      hp: ['h_{t-1}', 'Ancien état', "Vecteur de dimension m qui transporte l'information du passé."],
      W: ['W', 'Matrice de poids concaténée', 'W = [W_x  W_h], de taille m × (n + m).'],
      Wx: ['W_x', 'Poids entrée → état', 'Taille m × n.'],
      Wh: ['W_h', 'Poids état → état', "Taille m × m ; c'est elle qui est multipliée de nombreuses fois lors de la rétropropagation dans le temps."]
    });

  defineFormula('rnn-out', 4, 'Sortie et perte à chaque pas',
    '[y_t|y] = \\softmax( [W_y|Wy] h_t ) ,\\quad [e_t|e] = - \\log( y_t([GT_t|gt]) )',
    {
      y: ['y_t', 'Distribution prédite', "Probabilités sur le vocabulaire (ou les classes) à l'instant t."],
      Wy: ['W_y', 'Poids de sortie', "Projettent l'état caché vers les scores."],
      e: ['e_t', 'Perte au pas t', 'Entropie croisée ; la perte totale L somme les e_t.'],
      gt: ['GT_t', 'Vérité terrain au pas t', 'Indice du bon token / de la bonne classe.']
    });

  defineFormula('tanh', 4, 'Tangente hyperbolique et sa dérivée',
    "\\tanh(a) = \\frac{e^a - e^{-a}}{e^a + e^{-a}} = 2[\\sigma|s](2a) - 1 ,\\quad [\\tanh'(a)|d] = 1 - \\tanh^2(a)",
    {
      s: ['\\sigma', 'Sigmoïde', 'tanh est une sigmoïde recentrée et étirée, à valeurs dans ]−1, 1[.'],
      d: ["\\tanh'(a)", 'Dérivée', 'Toujours dans ]0, 1] : chaque pas de temps « rééchelonne » le gradient par un facteur ≤ 1.']
    });

  defineFormula('rnn-grad', 4, 'Gradient à travers un pas de temps',
    '[\\frac{\\partial e}{\\partial h_{t-1}}|lhs] = [W_h^{\\top}|Wh] \\left( [1 - \\tanh^2(W_x x_t + W_h h_{t-1})|d] \\right) \\odot [\\frac{\\partial e}{\\partial h_t}|up]',
    {
      lhs: ['\\frac{\\partial e}{\\partial h_{t-1}}', 'Gradient vers le passé', "Pour remonter jusqu'à h_0 on enchaîne ce calcul sur tous les pas."],
      Wh: ['W_h^{\\top}', 'Transposée des poids récurrents', "Multipliée à chaque pas : si sa plus grande valeur singulière est < 1 le gradient s'évanouit, si elle est > 1 il explose."],
      d: ['1 - \\tanh^2(\\cdot)', 'Dérivée de tanh', 'Facteurs entre 0 et 1 qui réduisent encore le gradient.'],
      up: ['\\frac{\\partial e}{\\partial h_t}', 'Gradient venant du pas suivant', 'Gradient amont.']
    });

  defineFormula('bahdanau', 4, "Score d'alignement additif (Bahdanau, 2014)",
    '[e(t,i)|e] = [v^{\\top}|v] \\tanh( [W|W] [s(t-1)|s] + [U|U] [h(i)|h] )',
    {
      e: ['e(t,i)', 'Score scalaire', 'Pertinence de la position source i pour produire le mot de sortie t.'],
      v: ['v^{\\top}', 'Vecteur appris (longueur d_a)', 'Réduit le vecteur caché du petit réseau à un seul scalaire.'],
      W: ['W', 'Matrice d_a × d_s', "Projette l'état du décodeur dans l'espace d'alignement ; W·s(t−1) n'est calculé qu'une fois par pas."],
      s: ['s(t-1)', 'État du décodeur au pas précédent', 'Joue le rôle de requête (query).'],
      U: ['U', 'Matrice d_a × d_h', "Projette l'état de l'encodeur dans le même espace : comme les deux projections ont la même dimension d_a, on peut les additionner → attention additive."],
      h: ['h(i)', "Annotation de l'encodeur à la position i", 'Seul U·h(i) varie avec i.']
    });

  defineFormula('align', 4, "Poids d'attention et contexte",
    '[\\alpha(t,i)|a] = [\\softmax_i|sm] \\, e(t,i) ,\\quad [c(t)|c] = \\sum_i \\alpha(t,i) [h(i)|h]',
    {
      a: ['\\alpha(t,i)', "Poids d'attention", 'Positifs et de somme 1 sur i.'],
      sm: ['\\softmax_i', 'Normalisation sur les positions source', 'Transforme les scores en distribution.'],
      c: ['c(t)', 'Vecteur de contexte au pas t', "Différent pour chaque mot de sortie : fin du goulot d'étranglement à vecteur fixe."],
      h: ['h(i)', "États de l'encodeur", "Les valeurs que l'on moyenne."]
    });

  defineFormula('qkv', 4, 'Projections requête / clé / valeur',
    '[Q|Q] = [X|X] \\cdot [W_Q|WQ] ,\\quad [K|K] = X \\cdot [W_K|WK] ,\\quad [V|V] = X \\cdot [W_V|WV]',
    {
      Q: ['Q', 'Requêtes (queries)', '« Que suis-je en train de chercher ? »'],
      K: ['K', 'Clés (keys)', '« Que contiens-je ? »'],
      V: ['V', 'Valeurs (values)', "L'information effectivement mélangée."],
      X: ['X', "Plongements d'entrée", "Matrice n tokens × d_model (après ajout de l'encodage positionnel)."],
      WQ: ['W_Q', 'Projection apprise', 'Matrice d_model × d_k.'],
      WK: ['W_K', 'Projection apprise', 'Matrice d_model × d_k.'],
      WV: ['W_V', 'Projection apprise', 'Matrice d_model × d_v.']
    });

  defineFormula('attn', 4, "Attention par produit scalaire mis à l'échelle",
    '\\Attention(Q,K,V) = \\softmax \\left( \\frac{[Q K^{\\top}|QK]}{[\\sqrt{d_k}|dk]} \\right) [V|V]',
    {
      QK: ['QK^{\\top}', 'Matrice de compatibilité n × n', 'Produit scalaire de chaque requête avec chaque clé (étape 1 : Score).'],
      dk: ['\\sqrt{d_k}', "Facteur d'échelle", 'Étape 2 : sans cette division, les produits scalaires grandissent avec d_k et poussent le softmax dans une zone saturée aux gradients minuscules.'],
      V: ['V', 'Valeurs', 'Étape 4 : chaque token devient une moyenne pondérée de toutes les valeurs. (Étape 3 : softmax ligne par ligne, poids de somme 1.)']
    });

  defineFormula('mha', 4, 'Attention multi-têtes',
    '[\\t{head}_i|hi] = \\Attention(Q\\,[W_i^Q|Wq] ,\\; K\\,W_i^K ,\\; V\\,W_i^V) ,\\quad \\MultiHead = \\Concat(\\t{head}_1 \\,\\dots\\, \\t{head}_{[H|H]}) \\,[W^O|WO]',
    {
      hi: ['\\t{head}_i', 'Tête i', 'Une attention complète dans un sous-espace de dimension d_k = d_model / H.'],
      Wq: ['W_i^Q', 'Projections propres à la tête i', 'Chaque tête a ses propres matrices : elle peut se spécialiser (syntaxe, n-grammes…).'],
      H: ['H', 'Nombre de têtes', 'Elles tournent en parallèle.'],
      WO: ['W^O', 'Projection de sortie', 'Matrice apprise placée tout à la fin, après la concaténation des têtes.']
    });

  defineFormula('pe', 4, 'Encodage positionnel sinusoïdal',
    '\\t{PE}([pos|pos], 2[i|i]) = \\sin \\left( \\frac{pos}{10000^{2i/[d|d]}} \\right) ,\\quad \\t{PE}(pos, 2i+1) = \\cos \\left( \\frac{pos}{10000^{2i/d}} \\right)',
    {
      pos: ['pos', 'Position du token', '0, 1, 2… dans la séquence.'],
      i: ['i', 'Indice de dimension', 'Les dimensions paires utilisent sin, les impaires cos ; chaque paire a sa propre fréquence (de plus en plus lente quand i augmente).'],
      d: ['d', 'd_model', "Taille des plongements : PE est un vecteur de longueur d par position, ajouté (et non concaténé) au plongement du token."]
    });
}
