export const CHAPTERS_1_2 = [
{
 id:'ch1', n:1, title:"Introduction au Deep Learning", short:"Introduction",
 intro:"Ce qu'apprendre veut dire pour une machine, comment on organise ses données, comment on repère qu'un modèle apprend mal, et comment on le fait progresser pas à pas.",
 sections:[
 {id:'ml-dl', title:"Machine Learning et Deep Learning", lead:"Qui choisit ce que le modèle regarde : vous, ou le modèle lui-même ?",
 html:`
<p class="idea">Le Deep Learning laisse le modèle découvrir lui-même quelles caractéristiques regarder, au lieu de les lui dicter.</p>
<p>Tout algorithme d'apprentissage vit en deux temps. D'abord il <strong>apprend</strong> sur des exemples du passé, puis il <strong>prédit</strong> sur des données nouvelles : c'est l'inférence.</p>
<div class="flow"><span>Données d'entraînement</span><i></i><span class="k">Apprentissage</span><i></i><span>Modèle</span><i></i><span>Prédiction sur des données nouvelles</span></div>
<div class="analogy"><h4>Image mentale</h4><p>Pour reconnaître un chat, l'approche classique fait appel à un expert qui écrit des critères : oreilles pointues, moustaches. L'approche deep montre des milliers de photos de chats et laisse le réseau trouver ses propres critères, couche après couche.</p></div>
<div class="duo-t">
 <div><h4>ML classique (« shallow »)</h4><p>Caractéristiques conçues à la main, puis un classifieur linéaire.</p></div>
 <div><h4>Deep Learning</h4><p>Une pile de couches linéaires séparées par des non-linéarités. Les caractéristiques sont apprises.</p></div>
</div>
<p>En empilant les couches, le réseau construit une <strong>hiérarchie</strong> : chaque couche combine ce que la précédente a trouvé.</p>
<div class="flow"><span>Pixels</span><i></i><span>Contours</span><i></i><span>Textures</span><i></i><span>Parties</span><i></i><span>Objets</span></div>
<div class="keep"><h4>À retenir</h4><ul><li>ML classique : caractéristiques manuelles + classifieur linéaire.</li><li>DL : caractéristiques apprises par une pile de couches linéaires + non-linéarités.</li><li>La profondeur produit des représentations de plus en plus abstraites.</li></ul></div>
<details class="more"><summary>Pour aller plus loin</summary>
<p>Avant 2012, les pipelines de reconnaissance reposaient sur des extracteurs conçus à la main. Depuis environ 2010, le DL surpasse les autres techniques : d'abord en traitement du langage et en parole, puis en vision.</p>
<p>Le déclic vient d'<strong>ImageNet</strong> : environ <strong>15 millions d'images</strong> en <strong>~22 000 catégories</strong>. Le challenge ILSVRC a montré la percée du DL, jusqu'à passer sous le taux d'erreur humain.</p>
</details>`},

 {id:'types', title:"Types d'apprentissage et ingrédients", lead:"Ce qu'on donne au modèle, et ce qu'il faut pour l'entraîner.",
 html:`
<p class="idea">D'un type d'apprentissage à l'autre, ce qui change, c'est la quantité de « réponses » qu'on donne au modèle.</p>
<div class="duo-t">
 <div><h4>Supervisé</h4><p>Chaque exemple vient avec sa réponse : une photo et l'étiquette « chat ».</p></div>
 <div><h4>Non supervisé / auto-supervisé</h4><p>Des exemples sans réponse : le modèle cherche la structure seul.</p></div>
 <div><h4>Semi-supervisé</h4><p>Beaucoup d'exemples, quelques réponses seulement.</p></div>
 <div><h4>Par renforcement</h4><p>Pas de réponse, mais une récompense après une suite d'actions, comme dans un jeu.</p></div>
</div>
<h3>Trois ingrédients</h3>
<ol class="steps"><li><span><strong>Des données</strong> : des entrées et leurs sorties.</span></li><li><span><strong>Une famille de fonctions possibles</strong> $f_1, f_2, …$ : la classe d'hypothèses, c'est-à-dire la forme du modèle.</span></li><li><span><strong>Une perte</strong> (loss) : le critère qui dit si une fonction est meilleure qu'une autre sur les données d'entraînement.</span></li></ol>
<div class="analogy"><h4>Image mentale</h4><p>Apprendre, c'est feuilleter un catalogue de fonctions et garder celle qui se trompe le moins sur les exemples. La perte est la note attribuée à chaque fonction du catalogue.</p></div>
<h3>La recette du supervisé</h3>
<ol class="steps"><li><span>Collecter et préparer les données.</span></li><li><span>Choisir le modèle.</span></li><li><span>Entraîner : trouver la fonction qui <strong>minimise la perte sur les données d'entraînement</strong>.</span></li><li><span>Sélectionner le modèle grâce aux métriques sur les données de <strong>validation</strong>.</span></li></ol>`},

 {id:'splits', title:"Données et découpages (data splits)", lead:"On apprend sur l'un, on choisit sur l'autre, on juge sur le dernier.",
 html:`
<p class="idea">Trois ensembles, trois rôles : on apprend sur l'entraînement, on règle sur la validation, et on mesure une seule fois sur le test.</p>
<div class="analogy"><h4>Image mentale</h4><p>L'entraînement, ce sont les exercices corrigés. La validation, ce sont les examens blancs qui vous aident à choisir votre méthode de révision. Le test, c'est le vrai examen. Si vous avez vu le sujet à l'avance, votre note ne dit plus rien de votre niveau.</p></div>
{{V:splits}}
<div class="keep warn"><h4>Piège classique</h4><p>Ne jamais regarder le test pendant la recherche d'hyperparamètres. Il doit représenter des données jamais vues.</p></div>
<h3>Quand arrêter l'entraînement ?</h3>
<p>On garde les poids de l'époque où l'<strong>erreur de validation est la plus basse</strong>. Changez de scénario pour voir où se place ce point.</p>
{{V:curves}}
<details class="more"><summary>Pour aller plus loin : des données représentatives</summary>
<p><strong>Biais des jeux de données.</strong> Point de vue canonique, apparence, contexte : l'image moyenne des « moutons » de PASCAL est une tache blanche sur fond vert, celle des vélos garde une silhouette de vélo. Le modèle peut apprendre le fond plutôt que l'objet.</p>
<ul><li><strong>Checkpoint 1</strong> : quelles conditions compteront à l'inférence ? Construire l'entraînement et la validation en conséquence.</li><li><strong>Checkpoint 2</strong> : vérifier les distributions des données.</li></ul>
<p><strong>Données déséquilibrées.</strong> Avec une distribution à longue traîne (BABEL, PlantNet), certaines classes ont très peu d'exemples. Pistes du cours : <strong>focal loss</strong> et <strong>augmentation de données</strong>.</p>
<p><strong>Lire les courbes.</strong> Si entraînement et validation suivent des distributions différentes, les courbes deviennent incohérentes. Pour un GAN, les pertes oscillent sans refléter clairement la qualité.</p>
</details>`},

 {id:'bias-var', title:"Biais, variance et généralisation", lead:"Trop simple, trop complexe, ou juste ce qu'il faut ?",
 html:`
<p class="idea">Un modèle trop simple rate l'essentiel, un modèle trop complexe apprend le bruit. Le bon modèle se situe entre les deux.</p>
<div class="analogy"><h4>Image mentale</h4><p>Le <strong>biais</strong>, c'est l'étudiant qui a retenu une seule règle grossière et l'applique partout. La <strong>variance</strong>, c'est celui qui a appris les corrigés par cœur, fautes de frappe comprises : parfait sur les exercices déjà vus, perdu devant un nouveau sujet.</p></div>
<div class="duo-t">
 <div><h4>Biais trop fort → sous-apprentissage</h4><p>Hypothèses trop simplificatrices : le modèle ne capture pas ce qui compte.</p></div>
 <div><h4>Variance trop forte → surapprentissage</h4><p>Le modèle colle au hasard de l'échantillon d'entraînement et apprend le bruit.</p></div>
</div>
{{V:biasvar}}
<div class="keep"><h4>Diagnostic : toujours regarder les deux erreurs</h4>
<table class="t"><thead><tr><th>Entraînement</th><th>Validation</th><th>Diagnostic</th></tr></thead><tbody>
<tr><td>Élevée</td><td>Élevée</td><td>Sous-apprentissage</td></tr>
<tr><td>Faible</td><td>Élevée</td><td>Surapprentissage</td></tr>
<tr><td>Faible</td><td>Faible</td><td>Bon compromis : le creux de la courbe de validation</td></tr></tbody></table></div>`},

 {id:'optim', title:"Perte et optimisation", lead:"On ne voit pas le minimum, alors on suit la pente.",
 html:`
<p class="idea">On ne sait pas calculer directement les meilleurs poids, alors on descend la pente de la perte, un petit pas à la fois.</p>
<p>On dispose d'exemples $(x_i, y_i)$ avec $y_i \\in \\lbrace -1, 1 \\rbrace$. On cherche les poids $w$ qui rendent la perte moyenne la plus petite possible :</p>
{{F:emp-loss}}
<p>Il n'existe en général <strong>pas de formule fermée</strong> pour ce minimum. On part donc d'un $w$ quelconque et on le corrige à chaque pas dans la direction opposée au gradient.</p>
<div class="analogy"><h4>Image mentale</h4><p>Un randonneur dans le brouillard ne voit pas la vallée, mais il sent la pente sous ses pieds. Il fait un pas vers le bas, puis recommence. Le pas $\\eta$ est la longueur de ses enjambées.</p></div>
{{F:gd}}
{{V:landscape}}
<div class="duo-t">
 <div><h4>$\\eta$ trop petit</h4><p>On avance, mais très lentement.</p></div>
 <div><h4>$\\eta$ trop grand</h4><p>On saute par-dessus la vallée, on oscille, voire on diverge.</p></div>
</div>
<h3>Combien d'exemples par pas ?</h3>
<div class="duo-t">
 <div><h4>Batch</h4><p>Tous les exemples : direction précise, mais chaque pas coûte cher.</p></div>
 <div><h4>SGD</h4><p>Un exemple à la fois : rapide, mais le chemin est bruité.</p></div>
 <div><h4>Mini-batch</h4><p>Quelques exemples : le compromis utilisé en pratique. Dans le cours, « SGD » désigne le mini-batch.</p></div>
 <div><h4>Avant chaque passage</h4><p>On mélange aléatoirement les exemples.</p></div>
</div>
{{F:sgd}}
<div class="keep"><h4>À retenir</h4><ul><li>$w \\gets w - \\eta \\nabla \\hat{L}(w)$ : le pas $\\eta$ est déterminant.</li><li>Le mini-batch donne une estimation bruitée mais bon marché du gradient.</li><li>On minimise une perte différentiable, pas directement la métrique.</li></ul></div>
<details class="more"><summary>Pour aller plus loin : non-convexité et choix de la perte</summary>
<p><strong>Pourquoi ça marche malgré tout ?</strong> Les pertes des réseaux ne sont pas convexes et la descente peut s'arrêter dans un minimum local. En pratique, ces minima locaux sont souvent presque aussi bons que le minimum global (question « maison » du cours). Entraîner un réseau reste un « sac d'astuces » qui marche la plupart du temps.</p>
<p>Problèmes connus : <strong>minima locaux</strong>, <strong>points-selles</strong> (surveiller la norme du gradient au cours du temps), <strong>mauvais conditionnement</strong>, <strong>gradients qui explosent ou s'évanouissent</strong>.</p>
<p><strong>Perte ≠ métrique.</strong> On entraîne par exemple avec une MSE et on évalue avec l'accuracy ou l'IoU, car la métrique n'est en général pas différentiable. Une bonne perte a des termes d'erreur <strong>convexes</strong>, <strong>ne dépend pas de statistiques</strong>, est idéalement une <strong>distance</strong>, et <strong>doit être différentiable</strong>.</p>
<p>Plus le modèle ou la perte sont complexes, plus les minima locaux se multiplient (paysages ConvNet contre ResNet) : commencer simple.</p>
</details>`}
 ]},

{
 id:'ch2', n:2, title:"Réseaux de neurones et CNN", short:"Réseaux & CNN",
 intro:"Du neurone isolé au réseau convolutif : comment un réseau calcule, pourquoi il lui faut des non-linéarités, comment il apprend de ses erreurs, et pourquoi les images demandent une architecture à part.",
 sections:[
 {id:'neuron', title:"Couches linéaires et activations", lead:"Une somme pondérée, puis une petite fonction qui décide combien le neurone s'allume.",
 html:`
<p class="idea">Un neurone fait une somme pondérée de ses entrées, puis la passe dans une fonction non linéaire : l'activation.</p>
<div class="flow"><span>Entrées $\\b{x}$</span><i></i><span class="k">Somme pondérée $\\b{W}\\b{x}$</span><i></i><span class="k">Activation</span><i></i><span>Sortie</span></div>
<div class="analogy"><h4>Image mentale</h4><p>Chaque neurone organise un vote pondéré : certaines entrées pèsent lourd, d'autres presque rien. L'activation décide ensuite à quel point le neurone s'allume.</p></div>
{{F:linear}}
<p>Survolez les courbes : ce qui compte pour l'apprentissage, c'est surtout la <strong>dérivée</strong>. Là où elle est nulle, le gradient ne passe plus.</p>
{{V:activations}}
<div class="keep"><h4>À retenir</h4><ul><li><strong>Sigmoïde et tanh</strong> saturent : leur dérivée tombe à presque 0 pour |x| grand.</li><li><strong>ReLU</strong> garde une dérivée de 1 pour x &gt; 0 : le gradient ne s'évanouit pas.</li><li><strong>Leaky ReLU et ELU</strong> évitent un gradient nul pour x &lt; 0.</li></ul></div>
<details class="more"><summary>Pour aller plus loin : le tableau des activations</summary>
<table class="t stack"><thead><tr><th>Activation</th><th>Définition</th><th>Remarque</th></tr></thead><tbody>
<tr><td>Sigmoïde</td><td>$\\sigma(x) = \\frac{1}{1+e^{-x}}$</td><td>Sortie dans ]0,1[, sature aux extrémités</td></tr>
<tr><td>tanh</td><td>$\\tanh(x)$</td><td>Centrée, sortie dans ]−1,1[, sature aussi</td></tr>
<tr><td>ReLU</td><td>$\\max(0, x)$</td><td>Le gradient ne s'évanouit pas pour x &gt; 0</td></tr>
<tr><td>Leaky ReLU</td><td>$\\max(0.1x, x)$</td><td>Petite pente pour x &lt; 0</td></tr>
<tr><td>Maxout</td><td>$\\max(w_1^{\\top} x + b_1, w_2^{\\top} x + b_2)$</td><td>Maximum de plusieurs fonctions linéaires</td></tr>
<tr><td>ELU</td><td>$x$ si $x \\ge 0$, $\\alpha(e^x - 1)$ si $x \\lt 0$</td><td>Lisse, valeurs négatives bornées</td></tr></tbody></table>
</details>`},

 {id:'nonlin', title:"La puissance des non-linéarités", lead:"Sans elles, empiler des couches ne sert à rien.",
 html:`
<p class="idea">Sans non-linéarité, dix couches ne valent pas mieux qu'une : une suite de fonctions linéaires reste une fonction linéaire.</p>
<p>En effet, $W_2(W_1 x) = (W_2 W_1) x$ : deux couches linéaires se résument à une seule matrice.</p>
<div class="analogy"><h4>Image mentale</h4><p>Imaginez des points rouges et bleus mélangés sur une feuille. Une transformation linéaire peut étirer ou tourner la feuille, jamais la plier. La ReLU, elle, plie la feuille : une ligne droite peut alors séparer les couleurs.</p></div>
{{F:relu-feat}}
{{V:separability}}
<p>Une frontière droite dans l'espace transformé correspond à une <strong>frontière courbe dans l'espace d'origine</strong>.</p>
<h3>Le réseau à deux couches</h3>
{{F:two-layer}}
<div class="keep"><h4>À retenir</h4><ul><li>Plus la couche cachée est large, plus la frontière de décision peut être complexe.</li><li>Un réseau à deux couches est un <strong>approximateur universel</strong>… mais la couche cachée peut devoir être énorme.</li><li>La <strong>passe avant</strong> propage l'entrée couche par couche jusqu'à la sortie.</li></ul></div>`},

 {id:'training', title:"Entraîner un réseau : perte et optimisation", lead:"Mesurer l'erreur, puis corriger chaque poids.",
 html:`
<p class="idea">Entraîner, c'est deux choses : mesurer à quel point le réseau se trompe (la perte), puis ajuster tous ses poids pour qu'il se trompe moins.</p>
<h3>1. Mesurer l'erreur : l'entropie croisée</h3>
{{F:ce}}
<p>Seule la vraie classe compte : la perte vaut −log de la probabilité donnée à la bonne réponse. Plus le réseau est sûr de la bonne réponse, plus la perte est proche de 0. Exemple du cours : « chien » est la vraie classe, mais le réseau ne lui donne que 0,3.</p>
{{V:softmax}}
<h3>2. Corriger les poids</h3>
<p>Un réseau est une chaîne de fonctions, chacune avec ses propres poids :</p>
<div class="flow"><span>$x$</span><i></i><span>$f_1(x, w_1)$</span><i></i><span>$f_2(h_1, w_2)$</span><i></i><span>…</span><i></i><span>$f_K(h_{K-1}, w_K)$</span><i></i><span class="k">perte $e$</span></div>
<p>Chaque couche est mise à jour par descente de gradient :</p>
{{F:sgd-layer}}
<p>Il faut donc connaître l'effet de chaque poids, même tout au début de la chaîne, sur l'erreur finale. C'est exactement ce que calcule la rétropropagation.</p>`},

 {id:'backprop', title:"Rétropropagation", lead:"Remonter la chaîne en multipliant des dérivées locales.",
 html:`
<p class="idea">La rétropropagation calcule tous les gradients en une seule passe arrière, en multipliant des dérivées locales de proche en proche.</p>
<div class="analogy"><h4>Image mentale</h4><p>Sur une chaîne de montage, le produit final est raté. Chaque poste reçoit du poste suivant une information : « si ta sortie bouge un peu, voilà de combien le résultat bouge ». Il la multiplie par sa propre sensibilité et transmet le résultat au poste d'avant.</p></div>
<ol class="steps"><li><span><strong>Passe avant</strong> : calculer et mémoriser toutes les sorties intermédiaires $h_k$.</span></li><li><span><strong>Passe arrière</strong> : chaque nœud reçoit le gradient amont, le multiplie par son gradient local, et envoie le résultat (le gradient aval) au nœud précédent.</span></li></ol>
{{F:chain}}
{{F:downstream}}
<p>Avancez pas à pas dans l'exemple du cours, avec $w_0 = 2$, $x_0 = -1$, $w_1 = -3$, $x_1 = -2$ et $w_2 = -3$ :</p>
{{V:backprop}}
<div class="keep"><h4>À retenir</h4><ul><li>Gradient aval = gradient local × gradient amont.</li><li>Quand un nœud alimente plusieurs branches (ResNet, ResNeXt), <strong>les gradients s'additionnent</strong>.</li></ul></div>
<details class="more"><summary>Pour aller plus loin : les deux exemples du cours</summary>
<p><strong>Une couche</strong>, avec $e = (y - w_1^{\\top} x)^2$ : on pose $h_1 = w_1^{\\top} x$, d'où $\\frac{\\partial h_1}{\\partial w_1} = x$ et $\\frac{\\partial e}{\\partial h_1} = -2(y - h_1)$. Au final, $\\frac{\\partial e}{\\partial w_1} = -2x(y - w_1^{\\top} x)$.</p>
<p><strong>Deux couches</strong> : $\\frac{\\partial e}{\\partial w_1} = \\frac{\\partial e}{\\partial h_2} \\frac{\\partial h_2}{\\partial h_1} \\frac{\\partial h_1}{\\partial w_1}$, par exemple avec $e = -\\log(\\sigma(w_1^{\\top} x))$ et $y = 1$.</p>
<p>Fonction de l'exemple détaillé : $f(x, w) = \\frac{1}{1 + \\exp[-(w^{(0)} x^{(0)} + w^{(1)} x^{(1)} + w^{(2)})]}$.</p>
</details>`},

 {id:'cnn-why', title:"Des MLP aux réseaux convolutifs", lead:"Une image a une structure : autant s'en servir.",
 html:`
<p class="idea">Dans une image, ce qui compte est local, et un motif reste le même où qu'il apparaisse. Le CNN est construit sur ces deux idées.</p>
<p>Un réseau entièrement connecté fonctionne sur MNIST parce que les chiffres sont centrés : l'image moyenne de chaque classe forme un prototype net. Sur de vraies photos, rien n'est aligné, et l'image moyenne des « chiens » de PASCAL n'est qu'une tache floue.</p>
<div class="analogy"><h4>Image mentale</h4><p>Pour trouver un bec d'oiseau dans une photo, inutile de regarder toute l'image d'un coup. On promène une petite loupe, et c'est la même loupe qui sert partout.</p></div>
<div class="duo-t">
 <div><h4>Connectivité locale</h4><p>La petite loupe : chaque unité ne regarde que quelques voisines de la couche précédente.</p></div>
 <div><h4>Poids partagés</h4><p>La même loupe partout : toutes les unités d'une carte utilisent les mêmes poids. Plusieurs cartes, plusieurs loupes.</p></div>
</div>
<div class="keep"><h4>À retenir</h4><p>Un filtre appris agit comme un <strong>détecteur</strong> (un « détecteur de bec ») : ses poids sont un gabarit local qu'on cherche partout dans l'image.</p></div>
<details class="more"><summary>Pour aller plus loin : les biais inductifs</summary>
<p>Le système visuel des primates transforme des caractéristiques simples et dépendantes de la position en caractéristiques complexes et <strong>invariantes à la position</strong>.</p>
<ul><li><strong>Localité spatiale</strong> : des caractéristiques proches ont probablement des causes communes.</li><li><strong>Homogénéité de position</strong> : ce qui est significatif à un endroit l'est probablement ailleurs.</li><li><strong>Homogénéité d'échelle</strong> : ces deux propriétés valent sur une gamme d'échelles.</li></ul>
</details>`},

 {id:'conv', title:"Convolution, padding et stride", lead:"Faire glisser un petit filtre sur l'image.",
 html:`
<p class="idea">Une convolution fait glisser un petit filtre sur l'image et mesure, à chaque position, à quel point la zone ressemble au filtre.</p>
{{F:conv}}
<p>Les CNN utilisent en réalité la <strong>corrélation croisée</strong> : la même somme, sans retourner le noyau ($x + m$ au lieu de $x - m$).</p>
{{F:xcorr}}
<p>Faites varier le padding et le stride, et regardez la taille de la sortie changer :</p>
{{V:conv}}
<div class="duo-t">
 <div><h4>Padding</h4><p>Des zéros ajoutés autour de l'image, pour traiter les bords et garder la taille.</p></div>
 <div><h4>Stride</h4><p>La longueur du saut entre deux positions. Avec S = 2, la résolution est divisée par 2.</p></div>
</div>
{{F:conv-out}}
{{F:conv-params}}
<div class="keep"><h4>À retenir</h4><ul><li>Connectivité locale et poids partagés.</li><li>Chaque noyau produit une carte de caractéristiques.</li><li>Pour réduire la taille : stride ou pooling.</li></ul></div>
<details class="more"><summary>Pour aller plus loin : types de padding et réglages courants</summary>
<ul><li><strong>Full</strong> : p = k − 1 lignes et colonnes de zéros pour un noyau de taille k.</li><li><strong>Same</strong> : p = ceil(k/2) ; la résolution est conservée avec un stride de 1.</li><li><strong>Valid</strong> : le noyau ne visite que les positions où il tient entièrement dans l'entrée.</li></ul>
<p>Réglages courants, avec K = 32, 64, 128 ou 512 : F = 3, S = 1, P = 1 ; F = 5, S = 1, P = 2 ; F = 5, S = 2, P = ce qui convient ; F = 1, S = 1, P = 0.</p>
</details>`},

 {id:'layers', title:"Pooling et dropout", lead:"Résumer l'image, et empêcher le réseau de dépendre d'un seul neurone.",
 html:`
<h3>Pooling : résumer chaque zone</h3>
<p class="idea">Le pooling remplace chaque petite zone par une seule valeur (le maximum ou la moyenne) : l'image rétrécit, et la couche n'a aucun paramètre à apprendre.</p>
{{V:pool}}
<p>Réglages courants : F = 2, S = 2, ou F = 3, S = 2.</p>
<h3>Dropout : éteindre au hasard</h3>
<p class="idea">À l'entraînement, on éteint des neurones au hasard pour qu'aucun ne devienne indispensable.</p>
<div class="analogy"><h4>Image mentale</h4><p>Dans une équipe où, chaque jour, des membres sont absents au hasard, chacun doit savoir un peu tout faire. L'équipe devient plus robuste.</p></div>
{{V:dropout}}
<div class="keep"><h4>À retenir</h4><ul><li>Chaque unité cachée est omise avec une probabilité <strong>p</strong>, à chaque exemple.</li><li>Avec p = 0,5, on échantillonne parmi $2^H$ architectures qui partagent les mêmes poids.</li><li>Actif <strong>seulement à l'entraînement</strong>.</li><li>Réduit le surapprentissage, mais allonge l'entraînement.</li></ul></div>`},

 {id:'archis', title:"Architectures de référence et histoire", lead:"Les mêmes briques, empilées de façons astucieuses.",
 html:`
<p class="idea">Les grandes architectures recombinent les mêmes briques : convolutions, pooling, et des chemins qui raccourcissent ou recopient l'information.</p>
<div class="duo-t">
 <div><h4>VGG-16</h4><p>Un empilement régulier de convolutions 3×3.</p></div>
 <div><h4>ResNet</h4><p>Des connexions résiduelles qui court-circuitent des couches : on peut en empiler beaucoup plus.</p></div>
 <div><h4>DeconvNet et SegNet</h4><p>Encodeur-décodeur symétrique pour la segmentation, avec dé-pooling. SegNet reprend les 13 premières convolutions de VGG16.</p></div>
 <div><h4>U-Net</h4><p>Fusionne les cartes du décodeur avec celles de l'encodeur <strong>par concaténation</strong>, sans unpooling.</p></div>
</div>
<h3>Des idées pas si nouvelles</h3>
<ol class="steps"><li><span><strong>1980</strong> : une architecture inspirée de Hubel et Wiesel, déjà convolutive, mais sans apprentissage supervisé.</span></li><li><span><strong>1986</strong> : la rétropropagation de l'erreur permet d'entraîner des réseaux.</span></li><li><span><strong>1989</strong> : LeCun et al. l'appliquent aux codes postaux manuscrits.</span></li><li><span><strong>1998</strong> : LeNet, des ConvNets pratiques pour lire des documents.</span></li></ol>
<div class="keep"><h4>Ce qui a changé depuis les années 90</h4><ul><li>Plus de couches : 3 à 5 pour LeNet, 8 à plus de 20 aujourd'hui.</li><li>La ReLU $g(a) = \\max(0, a)$ : le gradient ne s'évanouit plus.</li><li>Beaucoup, beaucoup plus de données.</li></ul></div>
<details class="more"><summary>Pour aller plus loin : détails des encodeurs-décodeurs</summary>
<p><strong>DeconvNet</strong> (Noh et al., ICCV 2015) : premier encodeur-décodeur entièrement symétrique, avec convolutions transposées et unpooling ; il a surpassé FCN. <strong>SegNet</strong> (PAMI 2017) en est très proche. <strong>U-Net</strong> (MICCAI 2015) fusionne, comme FCN, des cartes haut niveau sur-échantillonnées et des cartes bas niveau haute résolution, mais par concaténation, avec une prédiction à la fin et un softmax en sortie.</p>
</details>`}
 ]}];
