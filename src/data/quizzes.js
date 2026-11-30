// types : qcm (une bonne réponse), multi (plusieurs), vf (vrai/faux), ordre, assoc
// opts : [texte, correct, pourquoi] ; f : formule affichée ; hl : variable mise en évidence ; ref : section du cours
export const QUIZ_THEMES = { donnees: 'Données et généralisation', optim: 'Optimisation', archi: 'Architectures', formules: 'Lecture de formules', generatif: 'Modèles génératifs', sequences: 'Séquences et RNN', attention: 'Attention et Transformers' };
/** @type {import('../types.js').Question[]} */
export const QUESTIONS = [
    // ---------- Chapitre 1 ----------
    {
        id: 'c1-01', ch: 1, th: ['archi'], type: 'qcm', ref: 'ch1-ml-dl', q: 'Qu\'est-ce qui distingue fondamentalement l\'approche « deep » de l\'approche « shallow » selon le cours ?',
        opts: [['Les caractéristiques sont apprises par une pile de couches linéaires entrecoupées de non-linéarités', true, 'C\'est la définition du cours : on empile des prédicteurs linéaires avec des non-linéarités, et les représentations sont apprises.'],
        ['Le classifieur final n\'est plus linéaire', false, 'Dans les deux approches, la dernière étape peut être un classifieur linéaire ; ce qui change, c\'est la façon d\'obtenir les caractéristiques.'],
        ['On n\'a plus besoin de données étiquetées', false, 'Le DL peut être supervisé ; la profondeur ne dit rien sur le besoin d\'étiquettes.'],
        ['Les caractéristiques sont conçues à la main par des experts', false, 'C\'est précisément l\'approche « shallow » (handcrafted features).']],
        expl: 'ML classique : extraction manuelle + classifieur linéaire. DL : Input → Layer 1 → … → Layer L → Output, avec des représentations hiérarchiques apprises.'
    },
    {
        id: 'c1-02', ch: 1, th: ['archi'], type: 'ordre', ref: 'ch1-ml-dl', q: 'Remettez dans l\'ordre la hiérarchie de représentations apprise par un réseau profond en vision.',
        items: ['Pixels de l\'image', 'Contours', 'Textures', 'Parties', 'Objets'], expl: 'Le cours décrit des caractéristiques de bas, moyen puis haut niveau : pixels → edges → textures → parts → objects, puis un classifieur entraînable.'
    },
    {
        id: 'c1-03', ch: 1, th: ['donnees'], type: 'assoc', ref: 'ch1-types', q: 'Associez chaque type d\'apprentissage à ce qui est fourni.',
        pairs: [['Supervisé', 'Données + sorties désirées (étiquettes)'], ['Non / auto-supervisé', 'Données sans sorties désirées'], ['Semi-supervisé', 'Données + quelques sorties désirées'], ['Par renforcement', 'Récompenses issues d\'une séquence d\'actions']],
        expl: 'Ce sont les quatre familles listées en cours. L\'auto-supervision (pretext task) réapparaît au chapitre 4 avec BERT et GPT.'
    },
    {
        id: 'c1-04', ch: 1, th: ['donnees'], type: 'multi', ref: 'ch1-types', q: 'Quels sont les trois ingrédients essentiels de l\'apprentissage, selon le cours ?',
        opts: [['Des données (entrées – sorties)', true, 'Premier ingrédient.'], ['Une structure approximative du modèle (un ensemble de fonctions)', true, 'La classe d\'hypothèses f₁, f₂, …'], ['Un critère de performance (la perte)', true, 'Il permet de dire qu\'une fonction est meilleure qu\'une autre.'], ['Un GPU', false, 'Utile en pratique, mais ce n\'est pas un ingrédient conceptuel.'], ['Un ensemble de test consulté pendant l\'entraînement', false, 'Le test ne doit justement pas intervenir pendant l\'entraînement.']],
        expl: '1) Données, 2) structure du modèle (ensemble de fonctions), 3) critère de performance (loss).'
    },
    {
        id: 'c1-05', ch: 1, th: ['donnees'], type: 'qcm', ref: 'ch1-splits', q: 'Pendant la recherche d\'hyperparamètres, sur quel ensemble mesure-t-on les scores pour choisir ?',
        opts: [['L\'ensemble de validation (held-out)', true, 'On apprend sur l\'entraînement, on compare sur la validation.'], ['L\'ensemble de test', false, 'Le test ne doit pas être consulté pendant la recherche : il représente des données jamais vues.'], ['L\'ensemble d\'entraînement', false, 'Le score d\'entraînement favoriserait systématiquement les modèles qui surapprennent.'], ['Indifféremment validation ou test', false, 'Utiliser le test pour choisir revient à « regarder » le test : son score devient optimiste.']],
        expl: 'Itérer : apprendre sur train, mesurer sur validation ; à la fin seulement, mesurer sur test. « Do not peek at test set during hyperparameter search! »'
    },
    {
        id: 'c1-06', ch: 1, th: ['donnees'], type: 'vf', ref: 'ch1-splits', q: 'L\'image moyenne de la classe « mouton » de PASCAL ressemble à une tache blanche sur fond vert : cela illustre un biais du jeu de données que le modèle peut exploiter.', ans: true,
        expl: 'Le fond (herbe) est fortement corrélé à la classe. Un modèle peut apprendre ce contexte plutôt que l\'objet, d\'où l\'importance de données représentatives (biais de point de vue, d\'apparence, de forme).'
    },
    {
        id: 'c1-07', ch: 1, th: ['donnees'], type: 'multi', ref: 'ch1-splits', q: 'Face à un jeu de données déséquilibré (distribution à longue traîne), quelles pistes le cours mentionne-t-il ?',
        opts: [['La focal loss', true, 'Elle repondère les exemples difficiles / rares.'], ['L\'augmentation de données', true, 'Elle enrichit les classes peu représentées.'], ['Supprimer les classes rares', false, 'Ce n\'est pas une solution : la tâche exige de les reconnaître.'], ['Évaluer uniquement sur les classes fréquentes', false, 'Cela masquerait le problème au lieu de le traiter.']],
        expl: 'Exemples cités : BABEL, PlantNet. Pistes : focal loss, data augmentation, …'
    },
    {
        id: 'c1-08', ch: 1, th: ['donnees'], type: 'qcm', ref: 'ch1-bias-var', q: 'Erreur d\'entraînement faible, erreur de validation élevée. Quel diagnostic ?',
        opts: [['Surapprentissage (variance forte)', true, 'Le modèle colle aux données d\'entraînement, bruit compris, et généralise mal.'], ['Sous-apprentissage (biais fort)', false, 'En sous-apprentissage, les deux erreurs sont élevées.'], ['Bon ajustement', false, 'Un bon ajustement a une erreur de validation proche de celle d\'entraînement.'], ['Le pas d\'apprentissage est trop petit', false, 'Un pas trop petit ralentit la baisse de l\'erreur d\'entraînement elle-même.']],
        expl: 'Règle du cours : sous-apprentissage = les deux erreurs élevées ; surapprentissage = entraînement faible, validation élevée.'
    },
    {
        id: 'c1-09', ch: 1, th: ['donnees'], type: 'assoc', ref: 'ch1-bias-var', q: 'Associez chaque source d\'erreur à sa définition.',
        pairs: [['Biais', 'Erreur due aux hypothèses simplificatrices du modèle'], ['Variance', 'Erreur due au caractère aléatoire de l\'ensemble d\'entraînement'], ['Modèle « simple »', 'Biais fort, variance faible'], ['Modèle « complexe »', 'Biais faible, variance forte']],
        expl: 'L\'erreur de généralisation a deux composantes principales ; la complexité arbitre entre les deux.'
    },
    {
        id: 'c1-10', ch: 1, th: ['donnees', 'optim'], type: 'qcm', ref: 'ch1-splits', q: 'On trace l\'erreur MSE de validation au fil des époques. Quels poids retenir ?',
        opts: [['Ceux de l\'époque où l\'erreur de validation est minimale', true, 'La validation sert à sélectionner le modèle le plus probablement bon au test.'], ['Ceux de la dernière époque', false, 'Si le modèle a commencé à surapprendre, les derniers poids sont moins bons.'], ['Ceux où l\'erreur d\'entraînement est minimale', false, 'Elle décroît presque toujours : ce critère mène au surapprentissage.'], ['Ceux de la première époque', false, 'Le modèle n\'a alors presque rien appris.']],
        expl: 'C\'est le principe de l\'early stopping : sélectionner l\'itération qui minimise l\'erreur sur des données non vues pendant l\'entraînement.'
    },
    {
        id: 'c1-11', ch: 1, th: ['optim', 'formules'], type: 'qcm', ref: 'ch1-optim', f: 'gd', hl: 'eta', q: 'Dans la mise à jour ci-dessus, quel est le rôle du terme mis en évidence ?',
        opts: [['Il fixe la taille du pas dans la direction opposée au gradient', true, 'η est le pas d\'apprentissage : « step size plays a crucial role ».'], ['Il indique la direction de descente', false, 'La direction est donnée par −∇L̂(w).'], ['Il régularise les poids pour éviter le surapprentissage', false, 'Ce serait un terme de pénalité ajouté à la perte, pas le facteur du gradient.'], ['Il normalise le gradient pour qu\'il soit de norme 1', false, 'η est un scalaire fixé, il ne dépend pas de la norme du gradient.']],
        expl: 'Trop grand : oscillations ou divergence ; trop petit : convergence lente. Essayez dans la visualisation du chapitre 1.'
    },
    {
        id: 'c1-12', ch: 1, th: ['optim', 'formules'], type: 'qcm', ref: 'ch1-optim', f: 'gd', hl: 'grad', q: 'Pourquoi ce terme est-il précédé d\'un signe moins ?',
        opts: [['Le gradient pointe vers la plus forte montée de la perte ; on veut la faire descendre', true, 'On fait un petit pas dans la direction opposée au gradient.'], ['Pour que les poids restent positifs', false, 'Les poids peuvent être de n\'importe quel signe.'], ['Parce que la perte est négative', false, 'Le signe de la perte n\'a pas d\'importance, seule sa variation compte.'], ['C\'est une convention sans effet', false, 'Avec un +, on maximiserait la perte (montée de gradient, comme pour D dans un GAN).']],
        expl: 'w ← w − η∇L̂(w). La montée de gradient (signe +) apparaît au chapitre 3 pour le discriminateur du GAN.'
    },
    {
        id: 'c1-13', ch: 1, th: ['optim', 'formules'], type: 'qcm', ref: 'ch1-optim', f: 'emp-loss', hl: 'n', q: 'Quel est l\'effet du facteur mis en évidence dans la perte empirique ?',
        opts: [['Il transforme la somme sur les exemples en moyenne', true, 'La perte ne dépend alors pas mécaniquement de la taille n du jeu de données.'], ['Il pondère davantage les derniers exemples', false, 'Tous les exemples ont le même poids 1/n.'], ['Il garantit la convexité de la perte', false, 'Multiplier par une constante positive ne change pas la convexité.'], ['Il sert de pas d\'apprentissage', false, 'Le pas est η, dans la règle de mise à jour.']],
        expl: 'L̂(w) = −(1/n) Σᵢ E(f_w(yᵢ|xᵢ)) : moyenne sur les n exemples. Le signe − fait d\'un score à maximiser une perte à minimiser.'
    },
    {
        id: 'c1-14', ch: 1, th: ['optim'], type: 'multi', ref: 'ch1-optim', q: 'Quelles affirmations sur SGD sont exactes ?',
        opts: [['On mélange aléatoirement les exemples avant de boucler', true, 'Étape explicite du cours (« to prevent cycles »).'], ['Avec un seul exemple à la fois, la trajectoire est plus bruitée qu\'en descente batch', true, 'Le gradient d\'un exemple est une estimation bruitée du vrai gradient.'], ['Le mini-batch utilise n exemples par itération', true, 'Et dans le cours, « SGD » désigne la descente par mini-batch.'], ['SGD garantit d\'atteindre le minimum global', false, 'Rien ne le garantit sur une perte non convexe.']],
        expl: 'SGD : shuffle, puis mise à jour exemple par exemple (ou par mini-batch). Chemin plus bruité mais itérations bien moins coûteuses.'
    },
    {
        id: 'c1-15', ch: 1, th: ['optim'], type: 'qcm', ref: 'ch1-optim', q: 'Pourquoi n\'utilise-t-on généralement pas directement la métrique (accuracy, IoU) comme perte d\'entraînement ?',
        opts: [['Elle n\'est en général pas différentiable (ou fournit un gradient inutilisable)', true, 'Une perte doit idéalement être une distance métrique, mais elle doit être différentiable pour la descente de gradient.'], ['Parce que la métrique est toujours convexe', false, 'C\'est plutôt l\'inverse : les métriques comme l\'accuracy sont constantes par morceaux.'], ['Parce que la métrique dépend de l\'ensemble de test', false, 'On peut calculer une métrique sur n\'importe quel ensemble.'], ['Parce que la métrique est trop lente à calculer', false, 'Le coût n\'est pas l\'argument du cours.']],
        expl: 'Exigences d\'une perte : termes convexes, pas de dépendance aux statistiques, idéalement une distance métrique mais différentiable.'
    },
    {
        id: 'c1-16', ch: 1, th: ['optim'], type: 'multi', ref: 'ch1-optim', q: 'Quels problèmes le cours cite-t-il pour la descente de gradient sur une perte non convexe ?',
        opts: [['Minima locaux', true, 'Surveiller la norme du gradient au fil du temps.'], ['Points-selles', true, 'Le gradient y est nul sans que ce soit un minimum.'], ['Mauvais conditionnement', true, 'La courbure très différente selon les directions ralentit la descente.'], ['Gradients qui explosent ou s\'évanouissent', true, 'Problème central des réseaux profonds et des RNN.'], ['Absence de données de validation', false, 'C\'est un problème de méthodologie, pas d\'optimisation.']],
        expl: '« Neural net training is using gradient descent on a non-convex loss » : un sac d\'astuces qui fonctionne la plupart du temps.'
    },
    {
        id: 'c1-17', ch: 1, th: ['optim'], type: 'vf', ref: 'ch1-optim', q: 'Pour minimiser L̂(w), on dispose en général d\'une expression en forme close du minimum.', ans: false,
        expl: 'Au contraire : « In general, there is no closed-form expression for the minimum », d\'où le recours à la descente de gradient.'
    },
    {
        id: 'c1-18', ch: 1, th: ['optim', 'formules'], type: 'qcm', ref: 'ch1-optim', f: 'sgd', hl: 'yh', q: 'Dans la règle SGD, que se passe-t-il quand le terme mis en évidence est égal à y_i ?',
        opts: [['Le paramètre θ_j n\'est pas modifié', true, 'L\'écart (ŷ_i − y_i) est nul : la prédiction est déjà correcte.'], ['Le paramètre est remis à zéro', false, 'La mise à jour soustrait α·0·x_j = 0.'], ['Le pas α est doublé', false, 'α est fixé indépendamment de l\'erreur.'], ['La mise à jour diverge', false, 'Une erreur nulle donne une correction nulle.']],
        expl: 'θ_j = θ_j − α(ŷ_i − y_i)x_jⁱ : la correction est proportionnelle à l\'erreur et à l\'entrée.'
    },
    {
        id: 'c1-19', ch: 1, th: ['optim'], type: 'qcm', ref: 'ch1-optim', q: 'Le cours compare les paysages de perte d\'un ConvNet et d\'un ResNet. Quelle conclusion générale en tire-t-il ?',
        opts: [['Plus le modèle ou la perte sont complexes, plus des minima locaux risquent d\'apparaître : commencer simple', true, 'Conclusion de la diapositive : « Can we effectively optimize this? Start simple… ».'], ['Les ResNet n\'ont aucun minimum local', false, 'Leur paysage est plus lisse, pas dépourvu de minima.'], ['La forme du paysage ne dépend pas de l\'architecture', false, 'C\'est précisément ce que la comparaison réfute.'], ['Il faut toujours utiliser la perte la plus complexe possible', false, 'C\'est l\'inverse du conseil donné.']],
        expl: 'Prérequis théorique d\'une perte : être au moins convexe ; en pratique, la complexité du modèle multiplie les minima locaux.'
    },
    {
        id: 'c1-20', ch: 1, th: ['donnees'], type: 'qcm', ref: 'ch1-bias-var', q: 'Avec un jeu de données fixe, on augmente progressivement la complexité du modèle. Comment évolue typiquement l\'erreur de validation ?',
        opts: [['Elle baisse puis remonte (courbe en U)', true, 'Le creux correspond au meilleur compromis biais-variance.'], ['Elle baisse continuellement', false, 'C\'est le comportement de l\'erreur d\'entraînement.'], ['Elle augmente continuellement', false, 'Au début, plus de complexité réduit le biais et donc l\'erreur.'], ['Elle reste constante', false, 'La complexité a un effet direct sur la généralisation.']],
        expl: 'High bias / low variance à gauche, low bias / high variance à droite ; on cherche les hyperparamètres au creux de la validation.'
    },

    // ---------- Chapitre 2 ----------
    {
        id: 'c2-01', ch: 2, th: ['archi'], type: 'qcm', ref: 'ch2-nonlin', q: 'Pourquoi a-t-on besoin d\'une non-linéarité entre les couches ?',
        opts: [['Sans elle, une composition de couches linéaires reste une fonction linéaire', true, 'h = Wx + b laisse des points non séparables… non séparables.'], ['Pour accélérer le calcul de la passe avant', false, 'La non-linéarité ajoute un coût, elle ne l\'accélère pas.'], ['Pour réduire le nombre de paramètres', false, 'Les activations usuelles n\'ont pas (ou peu) de paramètres et n\'en retirent pas.'], ['Pour normaliser les sorties entre 0 et 1', false, 'ReLU, par exemple, n\'est pas bornée.']],
        expl: 'Avec h = ReLU(Wx + b), des points non séparables dans l\'espace d\'origine deviennent séparables dans l\'espace des caractéristiques.'
    },
    {
        id: 'c2-02', ch: 2, th: ['archi'], type: 'vf', ref: 'ch2-nonlin', q: 'Un réseau à deux couches est un approximateur universel, avec une couche cachée de taille raisonnable dans tous les cas.', ans: false,
        expl: 'Il est bien approximateur universel, mais « the hidden layer may need to be huge » : la taille requise peut être énorme.'
    },
    {
        id: 'c2-03', ch: 2, th: ['archi'], type: 'assoc', ref: 'ch2-neuron', q: 'Associez chaque activation à sa définition.',
        pairs: [['Sigmoïde', '1 / (1 + e⁻ˣ)'], ['ReLU', 'max(0, x)'], ['Leaky ReLU', 'max(0.1x, x)'], ['ELU', 'x si x ≥ 0, α(eˣ − 1) sinon'], ['Maxout', 'max(w₁ᵀx + b₁, w₂ᵀx + b₂)']],
        expl: 'Les définitions sont celles de la diapositive « Common nonlinearities ».'
    },
    {
        id: 'c2-04', ch: 2, th: ['archi', 'optim'], type: 'qcm', ref: 'ch2-archis', q: 'Quel avantage de ReLU le cours met-il en avant parmi les nouveautés depuis les années 90 ?',
        opts: [['Son gradient ne s\'évanouit pas (pour x > 0)', true, '« Gradient doesn\'t vanish », contrairement à la sigmoïde ou tanh qui saturent.'], ['Elle est bornée entre 0 et 1', false, 'ReLU n\'est pas bornée supérieurement.'], ['Elle est dérivable partout', false, 'Elle n\'est pas dérivable en 0.'], ['Elle produit des sorties centrées', false, 'Ses sorties sont toutes positives ou nulles.']],
        expl: 'Nouveautés : plus de couches, ReLU, beaucoup plus de données.'
    },
    {
        id: 'c2-05', ch: 2, th: ['formules'], type: 'qcm', ref: 'ch2-neuron', f: 'linear', hl: 'W', q: 'Que contient la matrice mise en évidence ?',
        opts: [['Ses lignes sont les vecteurs de poids w⁽ⁱ⁾ des unités de sortie', true, 'Chaque y⁽ⁱ⁾ = w⁽ⁱ⁾ · x est le produit d\'une ligne de W par x.'], ['Ses colonnes sont les exemples d\'entraînement', false, 'W contient des paramètres, pas des données.'], ['Les activations de la couche précédente', false, 'Elles sont dans le vecteur x.'], ['Les gradients de la perte', false, 'Les gradients servent à mettre W à jour mais ne sont pas W.']],
        expl: 'Couche linéaire y = Wx puis activation z = g(y).'
    },
    {
        id: 'c2-06', ch: 2, th: ['formules', 'optim'], type: 'qcm', ref: 'ch2-training', f: 'ce', hl: 'y', q: 'Pour un exemple dont la vraie classe est « chien », que vaut le terme mis en évidence pour la classe « chat » et quelle conséquence ?',
        opts: [['0 : le terme log(h(x)_chat) ne contribue pas à la perte', true, 'La vérité terrain est one-hot ; seule la probabilité de la vraie classe compte.'], ['1 : la perte pénalise aussi la probabilité du chat', false, 'y_k = 1 seulement pour la vraie classe.'], ['0,6 : c\'est la probabilité prédite pour le chat', false, '0,6 est h(x)_chat, la prédiction, pas y_k.'], ['−1 : il inverse le signe de la perte', false, 'Les étiquettes one-hot valent 0 ou 1.']],
        expl: 'Exemple du cours : l = −(1 × log(0,3) + 0 × log(0,6)). (La valeur 0,52 de la diapositive correspond à un logarithme en base 10.)'
    },
    {
        id: 'c2-07', ch: 2, th: ['optim', 'formules'], type: 'qcm', ref: 'ch2-backprop', f: 'chain', hl: 'up', q: 'Comment s\'appelle le produit mis en évidence et d\'où vient-il ?',
        opts: [['Le gradient amont ∂e/∂h_k, accumulé depuis les couches situées après k', true, 'Il arrive « d\'en haut » pendant la passe arrière.'], ['Le gradient local de la couche k', false, 'Le gradient local est ∂h_k/∂w_k, le dernier facteur.'], ['Le gradient aval envoyé à la couche k − 1', false, 'Le gradient aval est ∂e/∂h_{k−1} = ∂e/∂h_k · ∂h_k/∂h_{k−1}.'], ['La perte elle-même', false, 'C\'est un produit de dérivées, pas une valeur de perte.']],
        expl: 'Gradient des paramètres = gradient amont × gradient local.'
    },
    {
        id: 'c2-08', ch: 2, th: ['optim'], type: 'ordre', ref: 'ch2-backprop', q: 'Remettez dans l\'ordre les étapes d\'une itération d\'entraînement par rétropropagation.',
        items: ['Passe avant : calculer et mémoriser toutes les sorties h_k', 'Calculer l\'erreur e = l(h_K, y)', 'Passe arrière : propager ∂e/∂h_k de la sortie vers l\'entrée', 'Pour chaque couche : gradient amont × gradient local = ∂e/∂w_k', 'Mettre à jour w_k ← w_k − η ∂e/∂w_k'],
        expl: 'La passe arrière réutilise les valeurs mémorisées pendant la passe avant pour calculer les gradients locaux.'
    },
    {
        id: 'c2-09', ch: 2, th: ['optim'], type: 'qcm', ref: 'ch2-backprop', q: 'Dans un graphe de calcul général (ResNet, ResNeXt), une sortie alimente deux branches. Que se passe-t-il pour son gradient pendant la passe arrière ?',
        opts: [['Les gradients venant des deux branches s\'additionnent', true, '« Gradients add at branches. »'], ['On garde le plus grand des deux', false, 'C\'est le comportement du max pooling pour ses entrées, pas d\'une bifurcation.'], ['On en fait la moyenne', false, 'La règle de la chaîne multivariée donne une somme.'], ['On les multiplie', false, 'La multiplication se fait le long d\'un chemin, pas entre chemins.']],
        expl: 'Dérivée totale : somme des contributions de chaque chemin.'
    },
    {
        id: 'c2-10', ch: 2, th: ['optim'], type: 'qcm', ref: 'ch2-backprop', q: 'Dans l\'exemple détaillé, quel est le gradient local d\'un nœud de multiplication a·b par rapport à a ?',
        opts: [['b, la valeur de l\'autre entrée', true, '∂(ab)/∂a = b : la multiplication « échange » les valeurs.'], ['a', false, 'Ce serait la dérivée de a²/2.'], ['1', false, 'C\'est le gradient local d\'un nœud d\'addition.'], ['a·b', false, 'C\'est la valeur du nœud, pas sa dérivée.']],
        expl: 'Dans l\'exemple : ∂/∂w₀ = x₀ × 0,2 et ∂/∂x₀ = w₀ × 0,2.'
    },
    {
        id: 'c2-11', ch: 2, th: ['archi'], type: 'multi', ref: 'ch2-cnn-why', q: 'Quels biais inductifs justifient les réseaux convolutifs pour les images ?',
        opts: [['Localité spatiale', true, 'Des caractéristiques proches ont des causes communes → connectivité locale.'], ['Homogénéité de position', true, 'Ce qui compte à un endroit compte ailleurs → poids partagés.'], ['Homogénéité d\'échelle', true, 'Ces propriétés valent sur plusieurs échelles → hiérarchie de couches et de pooling.'], ['Indépendance temporelle des pixels', false, 'Notion sans rapport avec le cours.']],
        expl: 'Le cours parle de biais adaptés au domaine (domain-appropriate bias) : localité spatiale, homogénéité de position et homogénéité d\'échelle. Le temps n\'a rien à voir avec une image fixe.'
    },
    {
        id: 'c2-12', ch: 2, th: ['archi'], type: 'qcm', ref: 'ch2-cnn-why', q: 'Pourquoi un MLP peu profond fonctionne-t-il correctement sur MNIST mais pas sur des images réalistes comme PASCAL ?',
        opts: [['Les chiffres MNIST sont alignés : l\'image moyenne de chaque classe est un prototype net, ce qui n\'est pas le cas de PASCAL', true, 'La moyenne des chiens PASCAL est floue : aucun alignement entre exemples.'], ['MNIST est en couleur', false, 'MNIST est en niveaux de gris.'], ['PASCAL a moins de classes', false, 'Le nombre de classes n\'est pas l\'argument.'], ['Les MLP ne peuvent pas traiter plus de 784 entrées', false, 'Un MLP peut prendre une entrée de n\'importe quelle taille fixe.']],
        expl: 'Sans alignement, il faut des caractéristiques locales et invariantes à la position : d\'où les CNN.'
    },
    {
        id: 'c2-13', ch: 2, th: ['formules', 'archi'], type: 'qcm', ref: 'ch2-conv', f: 'xcorr', hl: 'plus', q: 'En quoi le signe mis en évidence distingue-t-il l\'opération des CNN de la convolution mathématique ?',
        opts: [['Le noyau n\'est pas retourné : c\'est une corrélation croisée', true, 'La convolution utilise x − m (noyau retourné) ; les CNN utilisent x + m.'], ['Il ajoute un biais à chaque pixel', false, 'Le biais est ajouté après la somme, ce n\'est pas ce signe.'], ['Il fait du zero-padding', false, 'Le padding est un choix séparé (P).'], ['Il rend l\'opération non linéaire', false, 'L\'opération reste linéaire en f et en h.']],
        expl: 'Comme les poids sont appris, retourner ou non le noyau ne change rien à ce que le réseau peut représenter.'
    },
    {
        id: 'c2-14', ch: 2, th: ['formules', 'archi'], type: 'qcm', ref: 'ch2-conv', f: 'conv-out', hl: 'P', q: 'Avec F = 3 et S = 1, quelle valeur du terme mis en évidence conserve la résolution spatiale ?',
        opts: [['P = 1', true, '(W₁ − 3 + 2)/1 + 1 = W₁ : c\'est le réglage courant F = 3, S = 1, P = 1.'], ['P = 0', false, 'On perdrait 2 pixels en largeur et en hauteur (valid padding).'], ['P = 3', false, 'La sortie serait plus grande que l\'entrée.'], ['P n\'a pas d\'effet sur la taille', false, 'Le padding entre directement dans la formule.']],
        expl: 'Réglages courants : F=3,S=1,P=1 ; F=5,S=1,P=2 ; F=1,S=1,P=0. (Raisonnement qualitatif : il faut compenser les F − 1 positions perdues.)'
    },
    {
        id: 'c2-15', ch: 2, th: ['archi', 'formules'], type: 'qcm', ref: 'ch2-conv', f: 'conv-params', q: 'De quoi le nombre de paramètres d\'une couche convolutive NE dépend-il PAS ?',
        opts: [['De la taille spatiale W₁ × H₁ de l\'image d\'entrée', true, 'Grâce au partage des poids, le même noyau sert à toutes les positions.'], ['Du nombre de filtres K', false, 'Chaque filtre apporte F·F·D₁ poids et un biais.'], ['De la profondeur d\'entrée D₁', false, 'Chaque filtre couvre toute la profondeur.'], ['De la taille du filtre F', false, 'Le nombre de poids croît en F².']],
        expl: '(F·F·D₁)·K poids + K biais : indépendant de la résolution, contrairement à une couche entièrement connectée.'
    },
    {
        id: 'c2-16', ch: 2, th: ['archi'], type: 'assoc', ref: 'ch2-conv', q: 'Associez chaque type de padding à sa définition.',
        pairs: [['Full padding', 'p = k − 1 lignes/colonnes de zéros'], ['Same padding', 'p = ceil(k/2), résolution conservée avec un stride 1'], ['Valid padding', 'Le noyau ne visite que les positions où il est entièrement dans l\'entrée']],
        expl: 'Sans padding, la sortie rétrécit et l\'information des bords est moins vue.'
    },
    {
        id: 'c2-17', ch: 2, th: ['archi'], type: 'multi', ref: 'ch2-layers', q: 'Quelles affirmations sur le pooling sont exactes ?',
        opts: [['C\'est un sous-échantillonnage spatial', true, 'Il réduit la résolution des cartes.'], ['Il n\'a pas de paramètres entraînables', true, 'Max ou moyenne sont des opérations fixes.'], ['Un réglage courant est F = 2, S = 2', true, 'Il divise la résolution par 2.'], ['Il augmente la profondeur des cartes', false, 'Il agit sur chaque carte indépendamment, la profondeur est inchangée.']],
        expl: 'Exemple du cours : max pool 2×2 stride 2 sur une tranche 4×4 donne [[6, 8], [3, 4]].'
    },
    {
        id: 'c2-18', ch: 2, th: ['archi'], type: 'multi', ref: 'ch2-layers', q: 'Quelles affirmations sur le dropout sont exactes ?',
        opts: [['Chaque unité cachée est omise avec probabilité p à chaque exemple d\'entraînement', true, 'Définition du cours.'], ['Pour p = 0,5 et H unités, on échantillonne parmi 2^H architectures qui partagent leurs poids', true, 'Chaque masque définit un sous-réseau.'], ['Il est actif uniquement pendant l\'entraînement', true, 'Au test, toutes les unités sont utilisées.'], ['Il réduit le temps d\'entraînement', false, 'Il évite le surapprentissage mais « requires longer time to train ».']],
        expl: 'Le dropout agit comme un ensemble implicite de sous-réseaux.'
    },
    {
        id: 'c2-19', ch: 2, th: ['archi'], type: 'qcm', ref: 'ch2-archis', q: 'Qu\'est-ce qui distingue U-Net de FCN pour fusionner les cartes ?',
        opts: [['U-Net fusionne par concaténation et prédit à la fin', true, 'FCN additionne des prédictions intermédiaires ; U-Net concatène les cartes haute résolution.'], ['U-Net utilise des couches d\'unpooling', false, 'Les specs originales n\'ont pas d\'unpooling (c\'est DeconvNet/SegNet).'], ['U-Net n\'a pas de décodeur', false, 'C\'est un encodeur-décodeur.'], ['U-Net reprend les 13 couches de VGG16', false, 'C\'est la caractéristique de l\'encodeur de SegNet.']],
        expl: 'DeconvNet : premier encodeur-décodeur symétrique avec convolutions transposées et unpooling.'
    },
    {
        id: 'c2-20', ch: 2, th: ['archi'], type: 'ordre', ref: 'ch2-archis', q: 'Remettez ces jalons historiques dans l\'ordre chronologique.',
        items: ['Architecture inspirée de Hubel et Wiesel, sans apprentissage supervisé (1980)', 'Rétropropagation de l\'erreur pour entraîner des réseaux (1986)', 'Rétropropagation appliquée aux codes postaux manuscrits (1989)', 'ConvNets pratiques pour la reconnaissance de documents, LeNet (1998)', 'Domination du DL sur ImageNet (années 2010)'],
        expl: 'Les idées des CNN sont anciennes ; ce qui a changé : plus de couches, ReLU et beaucoup plus de données.'
    },
    {
        id: 'c2-21', ch: 2, th: ['optim', 'formules'], type: 'qcm', ref: 'ch2-training', f: 'sgd-layer', hl: 'grad', q: 'Pourquoi a-t-on besoin de la rétropropagation pour appliquer cette mise à jour ?',
        opts: [['Pour obtenir efficacement le gradient de l\'erreur par rapport aux paramètres de chaque couche', true, 'La règle de la chaîne, appliquée de la sortie vers l\'entrée, réutilise les gradients amont.'], ['Pour choisir la valeur de η', false, 'η est un hyperparamètre choisi sur la validation.'], ['Pour calculer la sortie du réseau', false, 'C\'est le rôle de la passe avant.'], ['Pour mélanger les exemples', false, 'Le mélange concerne SGD, pas le calcul des gradients.']],
        expl: '« To train the network, we need to find the gradient of the error w.r.t. the parameters of each layer. »'
    },
    // ---------- Chapitre 3 ----------
    {
        id: 'c3-01', ch: 3, th: ['generatif', 'formules'], type: 'qcm', ref: 'ch3-ae', f: 'ae', hl: 'z', q: 'Pourquoi le terme mis en évidence est-il généralement de dimension plus petite que x ?',
        opts: [['Pour forcer le réseau à compresser l\'information utile au lieu de recopier l\'entrée', true, '« Large → small, learn to compress. »'], ['Pour accélérer la descente de gradient', false, 'Ce n\'est pas l\'objectif principal.'], ['Parce que le décodeur ne peut pas produire de grandes sorties', false, 'Le décodeur reconstruit justement une sortie de la taille de x.'], ['Pour que z suive une loi normale', false, 'C\'est l\'idée du VAE, pas une conséquence de la taille du code.']],
        expl: 'z = E(x), x′ = D(E(x)) avec x′ aussi proche que possible de x.'
    },
    {
        id: 'c3-02', ch: 3, th: ['generatif'], type: 'multi', ref: 'ch3-ae', q: 'Quels sont les trois choix de conception d\'un autoencodeur listés en cours ?',
        opts: [['L\'architecture de l\'encodeur et du décodeur', true, 'Premier choix.'], ['La taille du code (dimension de z)', true, 'Deuxième choix.'], ['La perte de reconstruction (L2, L1, SSIM, perceptuelle…)', true, 'Troisième choix, éventuellement combiné.'], ['Le discriminateur', false, 'C\'est un composant des GAN.']],
        expl: '1) Design E et D, 2) code size, 3) reconstruction loss.'
    },
    {
        id: 'c3-03', ch: 3, th: ['generatif'], type: 'assoc', ref: 'ch3-ae', q: 'Associez chaque perte de reconstruction à sa caractéristique principale.',
        pairs: [['MSE / L2', 'Pénalise fortement les grandes erreurs ; reconstructions lisses / floues'], ['MAE / L1', 'Plus robuste aux valeurs aberrantes ; souvent plus net'], ['Smooth L1 / Huber', 'Quadratique pour les petites erreurs, linéaire au-delà'], ['Charbonnier', 'Approximation lisse de L1, robuste et différentiable']],
        expl: 'Tableau « Pixel-wise losses » du cours. On peut combiner plusieurs pertes (ex. L2 + LPIPS dans le TP).'
    },
    {
        id: 'c3-04', ch: 3, th: ['generatif'], type: 'qcm', ref: 'ch3-ae', q: 'Comment entraîne-t-on un autoencodeur de débruitage ?',
        opts: [['Entrée : image propre + bruit ; cible : l\'image propre', true, 'Le réseau apprend à retirer le bruit.'], ['Entrée et cible : la même image bruitée', false, 'Il apprendrait à reproduire le bruit.'], ['Entrée : image propre ; cible : image bruitée', false, 'C\'est l\'inverse.'], ['Sans cible, uniquement avec la KL', false, 'La KL concerne le VAE.']],
        expl: 'Même logique pour la colorisation (noir et blanc → couleur), l\'inpainting ou la suppression de filigrane.'
    },
    {
        id: 'c3-05', ch: 3, th: ['generatif', 'formules'], type: 'qcm', ref: 'ch3-ae-gen', f: 'interp', hl: 'a', q: 'Avec un autoencodeur classique, que risque-t-il de se passer pour des valeurs intermédiaires du terme mis en évidence ?',
        opts: [['Le code interpolé tombe dans un « trou » de l\'espace latent et le décodage est incohérent', true, 'L\'autoencodeur classique laisse des zones vides entre les codes appris (« gaps in the feature space ») : le décodeur n\'a jamais rien vu de tel.'], ['Le décodeur renvoie toujours x₁', false, 'Seulement pour α = 1.'], ['L\'interpolation est impossible à calculer', false, 'Le calcul est trivial ; c\'est le résultat qui pose problème.'], ['Le résultat est garanti réaliste', false, 'C\'est justement ce que le VAE cherche à améliorer.']],
        expl: 'Les AE peuvent aussi mémoriser les données : faible variabilité en génération.'
    },
    {
        id: 'c3-06', ch: 3, th: ['generatif'], type: 'assoc', ref: 'ch3-ae-gen', q: 'Associez chaque famille de modèles génératifs à son principe.',
        pairs: [['GAN', 'Entraînement adversarial entre D(x) et G(z)'], ['VAE', 'Maximiser une borne inférieure variationnelle'], ['Flots normalisants', 'Transformation inversible f(x) des distributions'], ['Diffusion', 'Ajouter progressivement du bruit gaussien puis l\'inverser']],
        expl: 'Diapositive « Classes of generative models ». Objectif commun : p_model ≈ p_data.'
    },
    {
        id: 'c3-07', ch: 3, th: ['generatif'], type: 'qcm', ref: 'ch3-vae', q: 'Quelle est l\'idée clé du VAE ?',
        opts: [['Rendre l\'encodeur et le décodeur probabilistes : z est une variable latente tirée d\'une distribution dépendant de x', true, 'Encodeur q_ϕ(z|x), décodeur p_θ(x|z).'], ['Ajouter un discriminateur au décodeur', false, 'C\'est le principe du GAN.'], ['Supprimer l\'encodeur', false, 'L\'encodeur prédit μ et σ.'], ['Utiliser une perte L1 au lieu de L2', false, 'La perte de reconstruction n\'est pas l\'idée clé.']],
        expl: 'Le code devient probabiliste, et on pousse q(z|x) vers une loi normale standard.'
    },
    {
        id: 'c3-08', ch: 3, th: ['generatif', 'formules'], type: 'qcm', ref: 'ch3-vae', f: 'vae-kl', hl: 'm', q: 'Quel est l\'effet du terme −(μ_j)² dans cette expression ?',
        opts: [['Il pousse les moyennes des codes vers l\'origine, ce qui rend l\'espace latent compact et sans trous', true, 'Combiné aux termes en σ, il rapproche q(z|x) de 𝒩(0, 1).'], ['Il augmente la variance des codes', false, 'Ce sont les termes en σ qui concernent la variance.'], ['Il mesure l\'erreur de reconstruction', false, 'La reconstruction est un terme séparé de la perte du VAE.'], ['Il n\'a d\'effet qu\'au test', false, 'Il intervient pendant l\'entraînement.']],
        expl: 'L\'expression du cours vaut −KL(𝒩(μ, σ²) ‖ 𝒩(0, 1)) : maximale (0) pour μ = 0 et σ = 1.'
    },
    {
        id: 'c3-09', ch: 3, th: ['generatif', 'formules'], type: 'qcm', ref: 'ch3-vae', f: 'reparam', hl: 'eps', q: 'Pourquoi le terme mis en évidence rend-il l\'entraînement possible par rétropropagation ?',
        opts: [['Il est tiré de 𝒩(0, 1) indépendamment des paramètres : z devient une fonction dérivable de μ et Σ', true, 'L\'aléa est sorti du chemin du gradient.'], ['Il annule la variance', false, 'ε ∼ 𝒩(0,1) est aléatoire, il ne vaut pas 0.'], ['Il remplace le décodeur', false, 'Le décodeur reste nécessaire.'], ['Il rend la perte convexe', false, 'La reparamétrisation ne change pas la convexité.']],
        expl: 'Problème : échantillonner z ∼ 𝒩(μ, Σ) n\'est pas dérivable par rapport à θ et ϕ. Solution : z = μ(xᵢ) + √Σ(xᵢ) ε.'
    },
    {
        id: 'c3-10', ch: 3, th: ['generatif'], type: 'multi', ref: 'ch3-vae', q: 'Quelles limites des VAE sont présentées en cours ?',
        opts: [['Générations floues, qui manquent de détails fins', true, 'Problème central.'], ['La perte du décodeur moyenne sur tous les x associés au même μ_z', true, 'C\'est l\'explication du flou.'], ['Une sortie décalée d\'un pixel coûte autant qu\'une sortie moins réaliste', true, 'Le VAE n\'essaie pas vraiment de générer des images réalistes.'], ['Un espace latent impossible à interpréter', false, 'Au contraire : espace latent interprétable et démêlé.']],
        expl: 'D\'où la leçon pour les GAN : optimiser la distribution elle-même plutôt qu\'une borne.'
    },
    {
        id: 'c3-11', ch: 3, th: ['generatif', 'formules'], type: 'qcm', ref: 'ch3-vae', f: 'kl', q: 'Quelle propriété de la divergence KL est exacte ?',
        opts: [['Elle est nulle quand les deux distributions sont identiques', true, 'log(p/q) = 0 partout.'], ['Elle est symétrique : KL(P‖Q) = KL(Q‖P)', false, 'Elle n\'est pas symétrique : ce n\'est pas une vraie distance.'], ['Elle peut être négative', false, 'Elle est toujours ≥ 0.'], ['Elle ne dépend que des moyennes', false, 'Elle dépend de toute la distribution (ici μ et σ pour des gaussiennes).']],
        expl: 'Le cours la présente comme « une mesure de distance entre deux distributions ».'
    },
    {
        id: 'c3-12', ch: 3, th: ['generatif', 'formules'], type: 'qcm', ref: 'ch3-gan', f: 'gan-v', hl: 'DGz', q: 'Que cherchent respectivement D et G à faire du terme mis en évidence ?',
        opts: [['D veut le rapprocher de 0, G veut le rapprocher de 1', true, 'D veut détecter le faux ; G veut que son échantillon passe pour réel.'], ['Les deux veulent le rapprocher de 1', false, 'D et G ont des objectifs opposés.'], ['D veut le rapprocher de 1, G de 0', false, 'C\'est l\'inverse.'], ['Il ne dépend que de D', false, 'Il dépend de G via G(z).']],
        expl: 'D* = arg max_D V(G,D), G* = arg min_G V(G,D) : un jeu minimax.'
    },
    {
        id: 'c3-13', ch: 3, th: ['generatif'], type: 'qcm', ref: 'ch3-gan', q: 'Avec une capacité et des données illimitées, à quoi l\'objectif min_G max_D V(G, D) est-il équivalent, et quel est l\'optimum ?',
        opts: [['À la divergence de Jensen-Shannon entre p_data et p_gen ; optimum (équilibre de Nash) pour p_data = p_gen', true, 'Propriété théorique du cours.'], ['À la divergence KL ; optimum pour D = 1', false, 'C\'est la JS, et à l\'optimum D vaut ½ partout.'], ['À la MSE ; optimum pour G = D', false, 'Pas de MSE dans l\'objectif GAN.'], ['À la variation totale ; optimum pour p_gen = 0', false, 'p_gen = 0 n\'a pas de sens pour une distribution.']],
        expl: 'Si D atteint son optimum à chaque pas et que G diminue V, p_gen converge vers p_data.'
    },
    {
        id: 'c3-14', ch: 3, th: ['generatif', 'formules'], type: 'qcm', ref: 'ch3-gan-train', f: 'gan-ns', q: 'Pourquoi, en pratique, maximise-t-on log D(G(z)) plutôt que de minimiser log(1 − D(G(z))) ?',
        opts: [['Pour avoir de forts gradients quand les échantillons sont mauvais (D(G(z)) ≈ 0), là où log(1 − D) est presque plat', true, 'On veut apprendre des échantillons confiamment rejetés.'], ['Parce que log(1 − D) n\'est pas défini', false, 'Il est défini pour D < 1.'], ['Pour ralentir l\'apprentissage de G', false, 'L\'objectif est l\'inverse.'], ['Parce que D devient une boîte noire', false, 'G a besoin des gradients de D, qui n\'est donc pas une boîte noire.']],
        expl: 'Petits gradients pour les échantillons de haute qualité, grands pour les mauvais : c\'est ce qu\'on souhaite.'
    },
    {
        id: 'c3-15', ch: 3, th: ['generatif'], type: 'ordre', ref: 'ch3-gan-train', q: 'Remettez dans l\'ordre une itération de l\'algorithme d\'entraînement du GAN.',
        items: ['Tirer m exemples réels {x¹, …, xᵐ}', 'Tirer m bruits {z¹, …, zᵐ} et générer x̃ⁱ = G(zⁱ)', 'Mettre à jour θ_d par montée de gradient sur Ṽ', 'Tirer m nouveaux bruits', 'Mettre à jour θ_g pour maximiser (1/m) Σ log D(G(zⁱ))'],
        expl: 'Bloc « Learning D » puis bloc « Learning G », à chaque itération.'
    },
    {
        id: 'c3-16', ch: 3, th: ['generatif'], type: 'multi', ref: 'ch3-gan-train', q: 'Quelles recommandations DCGAN pour le discriminateur sont données en cours ?',
        opts: [['Pas de pooling, seulement des convolutions à pas (strided)', true, 'Le sous-échantillonnage est appris.'], ['Activations Leaky ReLU', true, 'Les gradients clairsemés posent problème.'], ['Batch normalization après la plupart des couches', true, 'Aussi dans le générateur.'], ['Plusieurs couches entièrement connectées avant la sortie', false, 'Une seule couche FC avant la sortie.']],
        expl: 'Générateur DCGAN : linéaire, quatre convolutions transposées de stride 2, ReLU, tanh en sortie.'
    },
    {
        id: 'c3-17', ch: 3, th: ['generatif'], type: 'qcm', ref: 'ch3-gan', q: 'Comment le générateur « voit »-il les vraies données ?',
        opts: [['Uniquement via la sortie du discriminateur et ses gradients', true, 'Point souligné dans « GAN overview ».'], ['En lisant directement les images réelles', false, 'G ne reçoit que du bruit z en entrée.'], ['Via une perte de reconstruction', false, 'Pas de reconstruction dans un GAN standard.'], ['Il ne les voit jamais, même indirectement', false, 'Les gradients de D portent l\'information sur les vraies données.']],
        expl: 'Pour mettre G à jour, on rétropropage à travers le réseau composé G–D.'
    },
    {
        id: 'c3-18', ch: 3, th: ['generatif'], type: 'qcm', ref: 'ch3-gan-issues', q: 'Qu\'est-ce que l\'effondrement de modes (mode collapse) ?',
        opts: [['Le générateur ne couvre qu\'un ou quelques modes de la distribution des données', true, 'Il produit par exemple toujours les mêmes visages.'], ['Le discriminateur ne converge pas', false, 'C\'est une autre difficulté d\'entraînement.'], ['Les images générées sont floues', false, 'C\'est la limite typique des VAE.'], ['L\'espace latent contient des trous', false, 'C\'est la limite des autoencodeurs.']],
        expl: 'Difficile à repérer : on voit ce qui est généré, pas ce qui manque.'
    },
    {
        id: 'c3-19', ch: 3, th: ['generatif'], type: 'multi', ref: 'ch3-gan-issues', q: 'Quelles astuces le cours propose-t-il pour stabiliser l\'entraînement d\'un GAN ?',
        opts: [['Ajouter du bruit artificiel aux entrées réelles du discriminateur', true, 'Les distributions se recouvrent davantage.'], ['Rendre certaines étiquettes bruitées (réel ↔ faux)', true, 'Même objectif.'], ['Faire décroître ces perturbations au cours du temps', true, 'Elles servent surtout au début.'], ['Supprimer le discriminateur après quelques époques', false, 'G a besoin de D pendant tout l\'entraînement.']],
        expl: 'P_data(x) et P_G(x) ont ainsi un recouvrement.'
    },
    {
        id: 'c3-20', ch: 3, th: ['generatif'], type: 'multi', ref: 'ch3-gan-issues', q: 'D\'après le tableau comparatif du cours, quelles propriétés caractérisent les GAN (par rapport aux VAE) ?',
        opts: [['Génération nette', true, 'Le VAE produit des générations bruitées / floues.'], ['Recherche fastidieuse d\'hyperparamètres', true, 'Le VAE est facile à entraîner.'], ['Métrique difficile à interpréter', true, 'Le VAE dispose d\'une perte de reconstruction simple.'], ['Espace latent interprétable et démêlé', false, 'C\'est un atout du VAE ; le GAN a une faible interprétabilité.']],
        expl: 'VAE : métrique facile, latent interprétable, facile à entraîner, génération bruitée. GAN : métrique difficile, faible interprétabilité, réglages fastidieux, génération nette.'
    },
    {
        id: 'c3-21', ch: 3, th: ['generatif'], type: 'vf', ref: 'ch3-gan', q: 'À la fin de l\'entraînement d\'un GAN, c\'est le discriminateur que l\'on conserve pour générer des images.', ans: false,
        expl: '« At the end, we don\'t care about D » : son rôle est de forcer G à mieux travailler. On garde G pour générer.'
    },

    // ---------- Chapitre 4 ----------
    {
        id: 'c4-01', ch: 4, th: ['sequences'], type: 'assoc', ref: 'ch4-seq-tasks', q: 'Associez chaque scénario entrée-sortie à un exemple.',
        pairs: [['Un → plusieurs', 'Légende d\'image'], ['Plusieurs → un', 'Analyse de sentiment'], ['Plusieurs → plusieurs', 'Traduction anglais → français'], ['Plusieurs → plusieurs synchronisé', 'Étiqueter chaque image d\'une vidéo']],
        expl: 'Un → un correspond au réseau feedforward classique (classification d\'image).'
    },
    {
        id: 'c4-02', ch: 4, th: ['sequences', 'formules'], type: 'qcm', ref: 'ch4-rnn', f: 'rnn', hl: 'f', q: 'Que signifie le fait que la même fonction mise en évidence soit utilisée à chaque pas de temps ?',
        opts: [['Les poids W sont partagés dans le temps', true, 'Shared weights : le nombre de paramètres ne dépend pas de la longueur de la séquence.'], ['Chaque pas a ses propres poids', false, 'C\'est le contraire du partage.'], ['L\'état caché est réinitialisé à chaque pas', false, 'h_{t−1} transporte l\'information du passé.'], ['La séquence doit être de longueur fixe', false, 'Le partage permet justement des longueurs variables.']],
        expl: 'h_t = f_W(x_t, h_{t−1}) = tanh(W_x x_t + W_h h_{t−1}).'
    },
    {
        id: 'c4-03', ch: 4, th: ['sequences', 'formules'], type: 'qcm', ref: 'ch4-rnn', f: 'rnn', hl: 'Wh', q: 'Quelle est la taille de la matrice mise en évidence, si x_t est de dimension n et h_t de dimension m ?',
        opts: [['m × m', true, 'Elle transforme l\'état (dimension m) en état (dimension m).'], ['m × n', false, 'C\'est la taille de W_x.'], ['n × n', false, 'Elle ne s\'applique pas à x_t.'], ['m × (n + m)', false, 'C\'est la taille de la matrice concaténée W = [W_x W_h].']],
        expl: 'W multiplie le vecteur empilé (x_t ; h_{t−1}) de dimension n + m.'
    },
    {
        id: 'c4-04', ch: 4, th: ['sequences'], type: 'multi', ref: 'ch4-rnn', q: 'Quelles affirmations sur la rétropropagation dans le temps (BPTT) sont exactes ?',
        opts: [['Le réseau déplié est traité comme un grand réseau feedforward', true, 'Il prend toute la série en entrée.'], ['Les mises à jour de chaque copie sont sommées (ou moyennées) puis appliquées aux poids partagés', true, 'Une seule matrice W est réellement mise à jour.'], ['Elle demande beaucoup de mémoire pour les longues séquences', true, 'Il faut garder tous les états de la passe avant.'], ['Elle ne nécessite pas de passe avant complète', false, 'On fait la passe avant sur toute la séquence, puis la passe arrière.']],
        expl: '« Forward through entire sequence to compute loss, then backward to compute gradient. »'
    },
    {
        id: 'c4-05', ch: 4, th: ['sequences', 'formules'], type: 'qcm', ref: 'ch4-vanish', f: 'rnn-grad', hl: 'Wh', q: 'Que se passe-t-il si la plus grande valeur singulière du terme mis en évidence est inférieure à 1 ?',
        opts: [['Les gradients s\'évanouissent en remontant vers les premiers pas', true, 'On multiplie de nombreuses fois par un facteur < 1.'], ['Les gradients explosent', false, 'C\'est le cas où elle est supérieure à 1.'], ['Rien : W_h n\'intervient pas dans le gradient', false, 'Il est multiplié à chaque pas.'], ['L\'apprentissage devient plus rapide', false, 'Les premiers pas reçoivent une correction « non informée ».']],
        expl: 'Les facteurs 1 − tanh² ∈ ]0, 1] aggravent encore l\'évanouissement.'
    },
    {
        id: 'c4-06', ch: 4, th: ['sequences', 'formules'], type: 'qcm', ref: 'ch4-rnn', f: 'tanh', hl: 'd', q: 'Pourquoi le terme mis en évidence contribue-t-il à l\'évanouissement du gradient dans un RNN ?',
        opts: [['Il est toujours compris entre 0 et 1, donc chaque pas rééchelonne le gradient vers le bas', true, 'Et il est proche de 0 quand tanh sature.'], ['Il est toujours supérieur à 1', false, 'Son maximum est 1, en a = 0.'], ['Il est négatif', false, '1 − tanh² ≥ 0.'], ['Il vaut exactement 1 partout', false, 'Seulement en a = 0.']],
        expl: 'tanh′(a) = 1 − tanh²(a). Rappel : tanh(a) = 2σ(2a) − 1.'
    },
    {
        id: 'c4-07', ch: 4, th: ['sequences'], type: 'multi', ref: 'ch4-vanish', q: 'Quelles affirmations sur LSTM et GRU sont exactes ?',
        opts: [['Ils traitent l\'information de façon additive, avec des portes', true, 'Contrairement au RNN vanilla, multiplicatif.'], ['Le GRU a nettement moins de paramètres et s\'entraîne plus vite', true, 'Point du cours.'], ['Les comparaisons expérimentales sont souvent non concluantes : il faut essayer les deux', true, 'Conseil du cours.'], ['Le LSTM est toujours meilleur que le GRU', false, 'Les résultats sont souvent équivalents.']],
        expl: 'LSTM : Hochreiter & Schmidhuber, 1997. GRU : Cho et al., 2014.'
    },
    {
        id: 'c4-08', ch: 4, th: ['sequences'], type: 'multi', ref: 'ch4-vanish', q: 'Quels éléments entrent dans le calcul du score BLEU ?',
        opts: [['La précision n-gramme du candidat par rapport aux références', true, 'Matches / nombre de n-grammes du candidat.'], ['L\'écrêtage des comptes au maximum d\'occurrences dans une référence', true, 'Évite de récompenser la répétition.'], ['Une pénalité de brièveté', true, 'Pénalise les traductions trop courtes.'], ['La perplexité du modèle', false, 'BLEU n\'utilise que les textes produits et de référence.']],
        expl: 'Mesure la plus utilisée en traduction et en légende d\'image, malgré ses défauts.'
    },
    {
        id: 'c4-09', ch: 4, th: ['sequences', 'attention'], type: 'multi', ref: 'ch4-encdec', q: 'Quels problèmes pose le vecteur de contexte fixe c de l\'encodeur-décodeur RNN ?',
        opts: [['Goulot d\'information : un vecteur de taille fixe pour une entrée de longueur quelconque', true, 'Les premiers tokens sont « oubliés ».'], ['Dépendances longues difficiles à cause des gradients évanescents', true, 'Relier des tokens distants est difficile.'], ['Pas d\'alignement : le décodeur ne peut pas revenir sur une position précise', true, 'Il n\'a que c.'], ['Le décodeur ne peut produire qu\'un seul token', false, 'Il déroule c token par token.']],
        expl: 'La solution : laisser le décodeur porter attention à tous les états de l\'encodeur à chaque pas.'
    },
    {
        id: 'c4-10', ch: 4, th: ['attention', 'formules'], type: 'qcm', ref: 'ch4-attention', f: 'bahdanau', hl: 'U', q: 'Pourquoi parle-t-on d\'attention « additive » ?',
        opts: [['W·s(t−1) et U·h(i) sont projetés dans le même espace de dimension d_a, ce qui permet de les additionner', true, 'C\'est l\'explication donnée en cours.'], ['Parce que les poids α s\'additionnent à 1', false, 'C\'est vrai mais ce n\'est pas l\'origine du nom.'], ['Parce qu\'on additionne les sorties de plusieurs têtes', false, 'Les têtes sont concaténées, et c\'est le Transformer.'], ['Parce qu\'on ajoute un encodage positionnel', false, 'Sans rapport avec Bahdanau.']],
        expl: 'Luong (2015) remplace ce petit réseau par un produit scalaire s⊤Wh ou s⊤h : plus rapide, base du Transformer.'
    },
    {
        id: 'c4-11', ch: 4, th: ['attention', 'formules'], type: 'qcm', ref: 'ch4-attention', f: 'align', hl: 'c', q: 'Qu\'apporte le terme mis en évidence par rapport au modèle encodeur-décodeur simple ?',
        opts: [['Un contexte différent, pondéré par l\'alignement, pour chaque mot de sortie', true, 'Fin du goulot du vecteur fixe.'], ['Un contexte unique pour toute la phrase', false, 'C\'est le c de l\'encodeur-décodeur simple.'], ['Il remplace les états de l\'encodeur', false, 'Il en est une moyenne pondérée.'], ['Il sert d\'encodage positionnel', false, 'Aucun rapport.']],
        expl: 'α(t,i) = softmax_i e(t,i), c(t) = Σᵢ α(t,i) h(i). Exemple : « cat » puise 0,8 de son contexte dans « chat ».'
    },
    {
        id: 'c4-12', ch: 4, th: ['attention'], type: 'ordre', ref: 'ch4-attention', q: 'Remettez cette chronologie dans l\'ordre.',
        items: ['Bahdanau : attention additive pour la NMT (2014)', 'Luong : score par produit scalaire (2015)', 'Transformer : l\'attention seule (2017)', 'BERT / GPT : pré-entraînement à grande échelle (2018)', 'ViT : Transformers pour la vision (2020+)'],
        expl: 'ConvS2S (2017) s\'intercale aussi, juste avant le Transformer.'
    },
    {
        id: 'c4-13', ch: 4, th: ['attention'], type: 'multi', ref: 'ch4-transformer', q: 'Qu\'est-ce que le Transformer a retiré et ajouté par rapport aux modèles précédents ?',
        opts: [['Retiré : la récurrence', true, 'Plus de lecture pas à pas.'], ['Retiré : la convolution', true, 'Plus de fenêtres locales comme dans ConvS2S.'], ['Ajouté : l\'encodage positionnel', true, 'Indispensable puisque l\'attention ignore l\'ordre.'], ['Retiré : les connexions résiduelles et la normalisation de couche', false, 'Elles sont conservées, avec les FFN position par position.']],
        expl: '« Not literally only attention » : le reste de la boîte à outils du DL demeure.'
    },
    {
        id: 'c4-14', ch: 4, th: ['attention', 'formules'], type: 'qcm', ref: 'ch4-transformer', f: 'attn', hl: 'dk', q: 'À quoi sert le terme mis en évidence ?',
        opts: [['Éviter que les produits scalaires, qui grandissent avec d_k, poussent le softmax dans une zone saturée aux gradients minuscules', true, 'Étape 2 : Scale.'], ['Normaliser les poids pour qu\'ils somment à 1', false, 'C\'est le rôle du softmax (étape 3).'], ['Réduire la dimension des valeurs', false, 'V garde sa dimension.'], ['Encoder la position des tokens', false, 'C\'est le rôle de l\'encodage positionnel.']],
        expl: 'Essayez dans la visualisation : sans division et avec d_k grand, la distribution devient quasi one-hot.'
    },
    {
        id: 'c4-15', ch: 4, th: ['attention'], type: 'assoc', ref: 'ch4-transformer', q: 'Associez chaque élément de l\'auto-attention à sa description.',
        pairs: [['Requête Q', '« Que suis-je en train de chercher ? »'], ['Clé K', '« Que contiens-je ? »'], ['Valeur V', 'L\'information effectivement mélangée'], ['QKᵀ', 'Matrice de compatibilité n × n']],
        expl: 'Q = X·W_Q, K = X·W_K, V = X·W_V ; Attention = softmax(QKᵀ/√d_k) V.'
    },
    {
        id: 'c4-16', ch: 4, th: ['attention'], type: 'ordre', ref: 'ch4-transformer', q: 'Remettez dans l\'ordre les quatre étapes de l\'attention par produit scalaire.',
        items: ['Score : QKᵀ', 'Échelle : diviser par √d_k', 'Normalisation : softmax ligne par ligne', 'Agrégation : multiplier par V'],
        expl: 'Chaque token devient une moyenne pondérée de toutes les valeurs.'
    },
    {
        id: 'c4-17', ch: 4, th: ['attention'], type: 'vf', ref: 'ch4-mha-pe', q: 'L\'auto-attention sans encodage positionnel est équivariante par permutation : mélanger les tokens d\'entrée mélange les sorties de la même façon.', ans: true,
        expl: 'D\'où la nécessité d\'injecter explicitement la position dans les plongements.'
    },
    {
        id: 'c4-18', ch: 4, th: ['attention', 'formules'], type: 'qcm', ref: 'ch4-mha-pe', f: 'pe', hl: 'i', q: 'Comment évolue la fréquence de la sinusoïde quand l\'indice mis en évidence augmente ?',
        opts: [['Elle diminue : les dernières dimensions oscillent très lentement', true, 'Le dénominateur 10000^(2i/d) grandit avec i.'], ['Elle augmente', false, 'C\'est l\'inverse.'], ['Elle est la même pour toutes les dimensions', false, 'Chaque dimension a sa propre fréquence.'], ['Elle dépend de la position pos', false, 'pos est l\'argument, la fréquence ne dépend que de i et d.']],
        expl: 'Les dimensions paires utilisent sin, les impaires cos. L\'encodage est ajouté (pas concaténé) au plongement.'
    },
    {
        id: 'c4-19', ch: 4, th: ['attention', 'formules'], type: 'qcm', ref: 'ch4-mha-pe', f: 'mha', hl: 'WO', q: 'Quel est le rôle du terme mis en évidence ?',
        opts: [['Projection de sortie apprise, appliquée après la concaténation des têtes', true, 'Elle se trouve tout à la fin de la sous-couche multi-têtes.'], ['La projection des requêtes de la tête i', false, 'C\'est W_i^Q.'], ['Le masque causal', false, 'Le masque agit avant le softmax.'], ['L\'encodage positionnel', false, 'Aucun rapport.']],
        expl: 'MultiHead = Concat(head₁ … head_H) W^O, avec d_k = d_model / H.'
    },
    {
        id: 'c4-20', ch: 4, th: ['attention'], type: 'qcm', ref: 'ch4-mha-pe', q: 'Pourquoi utiliser plusieurs têtes d\'attention ?',
        opts: [['Chaque tête travaille dans son sous-espace et peut se spécialiser (syntaxe, n-grammes…), au lieu d\'une moyenne floue', true, 'Plusieurs « representation subspaces ».'], ['Pour augmenter d_model', false, 'd_model est fixé ; chaque tête a d_k = d_model / H.'], ['Pour remplacer l\'encodage positionnel', false, 'Les têtes restent insensibles à l\'ordre.'], ['Pour rendre l\'inférence parallèle', false, 'L\'inférence autorégressive reste séquentielle.']],
        expl: '« A single attention averages everything into one representation. »'
    },
    {
        id: 'c4-21', ch: 4, th: ['attention'], type: 'multi', ref: 'ch4-families', q: 'Quelles affirmations sur l\'entraînement par teacher forcing sont exactes ?',
        opts: [['On fournit la vraie cible décalée d\'un cran vers la droite', true, 'Shifted right by one.'], ['Toutes les positions sont prédites en une passe parallèle', true, 'C\'est ce qui rend l\'entraînement rapide.'], ['Un masque causal empêche chaque position de voir le futur', true, '« Keeps each position honest ».'], ['À l\'inférence, on génère aussi tous les tokens en parallèle', false, 'L\'inférence est strictement séquentielle : le pas t a besoin du pas t − 1.']],
        expl: 'Perte = entropie croisée sur toutes les positions à la fois.'
    },
    {
        id: 'c4-22', ch: 4, th: ['attention'], type: 'assoc', ref: 'ch4-families', q: 'Associez chaque famille de Transformers à un modèle et un usage.',
        pairs: [['Encodeur seul', 'BERT : compréhension, classification, extraction'], ['Décodeur seul', 'GPT : génération ouverte, apprentissage en contexte'], ['Encodeur-décodeur', 'T5 : traduction, résumé, seq2seq']],
        expl: 'Une architecture, trois grandes familles de modèles de langage.'
    },
    {
        id: 'c4-23', ch: 4, th: ['attention'], type: 'qcm', ref: 'ch4-families', q: 'Sur quelle tâche prétexte BERT est-il pré-entraîné ?',
        opts: [['Masked Language Modeling : masquer des tokens et les prédire à partir des contextes gauche et droit', true, 'Il utilise des blocs encodeurs, qui voient toute la séquence.'], ['Prédire uniquement le token suivant', false, 'C\'est l\'objectif des décodeurs (GPT).'], ['Traduire de l\'anglais vers le français', false, 'C\'est une tâche supervisée seq2seq.'], ['Reconstruire des patchs d\'image', false, 'C\'est l\'idée des Masked Autoencoders en vision.']],
        expl: 'Exemple : « The cat sat on the [MASK] because it was tired. » Puis fine-tuning avec des têtes spécifiques.'
    },
    {
        id: 'c4-24', ch: 4, th: ['attention'], type: 'qcm', ref: 'ch4-families', q: 'Comment un Vision Transformer (ViT) traite-t-il une image ?',
        opts: [['Il la découpe en patchs, projette linéairement chaque patch et donne la séquence à un encodeur Transformer standard', true, 'Avec des patchs 14×14, une image 224×224 donne 16×16 = 256 patchs.'], ['Il applique d\'abord un ResNet complet puis un RNN', false, 'ViT n\'utilise pas de CNN ni de récurrence.'], ['Il traite chaque pixel comme un token', false, 'Ce serait beaucoup trop long : l\'attention est en n².'], ['Il convertit l\'image en légende puis la traite comme du texte', false, 'Les patchs sont des vecteurs, pas des mots.']],
        expl: '« An image is worth 16x16 words » (Dosovitskiy et al., ICLR 2021).'
    },
    {
        id: 'c4-25', ch: 4, th: ['attention'], type: 'multi', ref: 'ch4-transformer', q: 'Quelles propriétés de l\'auto-attention sont présentées en cours ?',
        opts: [['Champ réceptif global : un token atteint n\'importe quel autre en une étape', true, 'Chaque token peut regarder tous les autres directement : son champ de vision couvre toute la phrase.'], ['Poids fondés sur le contenu, pas sur des distances fixes', true, 'Le poids dépend de la ressemblance entre requête et clé, pas de la distance entre les mots.'], ['L\'ordre ne vient que de l\'encodage positionnel', true, 'Sans encodage positionnel, mélanger les mots ne changerait rien au calcul de l\'attention.'], ['Une fenêtre locale de largeur fixe', false, 'C\'est la convolution, que le Transformer a retirée.']],
        expl: 'Exemple : « it » place un poids élevé sur « animal » pour résoudre la référence.'
    },
    {
        id: 'c1-21', ch: 1, th: ['donnees'], type: 'qcm', ref: 'ch1-types', q: 'Dans un problème d\'apprentissage, à quoi sert la fonction de perte ?',
        opts: [['À dire si une fonction de la classe d\'hypothèses est meilleure qu\'une autre sur les données d\'entraînement', true, 'C\'est le troisième ingrédient du cours : le critère qui note chaque fonction candidate.'],
        ['À choisir la forme du modèle (linéaire, réseau à deux couches…)', false, 'Ça, c\'est la classe d\'hypothèses, le deuxième ingrédient.'],
        ['À séparer les données en entraînement, validation et test', false, 'Le découpage des données est une étape de préparation, pas le rôle de la perte.'],
        ['À fournir les étiquettes manquantes en apprentissage non supervisé', false, 'La perte évalue des prédictions ; elle ne crée pas d\'étiquettes.']],
        expl: 'Trois ingrédients : des données, une famille de fonctions possibles, et une perte qui permet de les comparer. Apprendre, c\'est garder la fonction de perte minimale.'
    },
    {
        id: 'c2-22', ch: 2, th: ['archi'], type: 'qcm', ref: 'ch2-layers', q: 'Que se passe-t-il avec le dropout au moment de l\'inférence (prédiction sur de nouvelles données) ?',
        opts: [['Il est désactivé : tous les neurones sont utilisés', true, 'Le dropout n\'est actif qu\'à l\'entraînement, pour éviter que le réseau dépende d\'un seul neurone.'],
        ['On continue d\'éteindre des neurones au hasard avec la même probabilité p', false, 'Les prédictions deviendraient aléatoires d\'un appel à l\'autre ; le cours précise qu\'il est actif seulement à l\'entraînement.'],
        ['On supprime définitivement les neurones éteints pendant l\'entraînement', false, 'Les neurones éteints changent à chaque exemple : aucun n\'est supprimé.'],
        ['On remplace le dropout par une couche de pooling', false, 'Pooling et dropout n\'ont pas le même rôle ; l\'un ne remplace pas l\'autre.']],
        expl: 'Pendant l\'entraînement, chaque unité est omise avec probabilité p, ce qui revient à entraîner beaucoup de sous-réseaux qui partagent les poids. À l\'inférence, on utilise le réseau complet.'
    },
    {
        id: 'c4-26', ch: 4, th: ['sequences'], type: 'qcm', ref: 'ch4-seq-tasks', q: 'Classer un avis de film comme positif ou négatif correspond à quelle forme de tâche séquentielle ?',
        opts: [['Plusieurs → un', true, 'On lit une séquence de mots et on produit une seule sortie à la fin.'],
        ['Un → plusieurs', false, 'C\'est par exemple décrire une image par une phrase.'],
        ['Plusieurs → plusieurs', false, 'C\'est par exemple la traduction : la sortie est elle aussi une séquence.'],
        ['Un → un', false, 'C\'est la classification d\'une entrée de taille fixe, comme une image.']],
        expl: 'Le RNN lit l\'avis mot à mot en mettant à jour son état caché h, puis décide à partir du dernier état.'
    },
    {
        id: 'c4-27', ch: 4, th: ['sequences', 'attention'], type: 'qcm', ref: 'ch4-encdec', q: 'Quelle est la principale faiblesse de l\'encodeur-décodeur sans attention ?',
        opts: [['Toute la phrase source doit tenir dans un seul vecteur de taille fixe', true, 'C\'est le goulot d\'étranglement : pour une longue phrase, les détails et les premiers mots se perdent.'],
        ['Il ne peut traiter que des phrases de longueur fixe', false, 'Les RNN lisent justement des phrases de longueur quelconque ; le problème est le résumé de taille fixe.'],
        ['Il n\'utilise pas de réseau récurrent', false, 'Encodeur et décodeur sont des RNN dans le modèle de base.'],
        ['Il traduit mot à mot sans tenir compte du contexte', false, 'Au contraire, il résume tout le contexte… mais dans un seul vecteur.']],
        expl: 'L\'attention lève ce goulot : à chaque mot écrit, le décodeur peut regarder tous les états de l\'encodeur avec des poids différents.'
    }
];

