export const CHAPTERS_3_4 = [
{
 id:'ch3', n:3, title:"Autoencodeurs et modèles génératifs", short:"Génératifs",
 intro:"Compresser puis reconstruire une image, rendre ce code assez régulier pour inventer de nouvelles images, puis faire s'affronter un faussaire et un expert pour obtenir des images nettes.",
 sections:[
 {id:'ae', title:"Autoencodeurs", lead:"Résumer une image en quelques nombres, puis la reconstruire.",
 html:`
<p class="idea">Un autoencodeur apprend à compresser une image en un petit code, puis à la reconstruire à partir de ce code seul.</p>
<div class="flow"><span>Image $x$</span><i></i><span class="k">Encodeur E</span><i></i><span>Petit code $z$</span><i></i><span class="k">Décodeur D</span><i></i><span>Reconstruction $\\hat{x}$</span></div>
<div class="analogy"><h4>Image mentale</h4><p>Résumez un film en trois phrases, puis faites-le raconter par quelqu'un qui n'a que ces trois phrases. Si son récit ressemble au film, votre résumé avait gardé l'essentiel.</p></div>
{{F:ae}}
<p>Le code étant plus petit que l'image, le réseau est obligé de <strong>compresser</strong>. Trois choix à faire : l'architecture de E et D, la taille de $z$, et la perte de reconstruction.</p>
<h3>Mesurer la reconstruction</h3>
{{F:mse}}
{{F:mae}}
<div class="duo-t">
 <div><h4>Code trop petit</h4><p>Reconstructions pauvres, les détails disparaissent.</p></div>
 <div><h4>Code plus grand</h4><p>Plus de détails préservés, mais moins de compression.</p></div>
</div>
<h3>À quoi ça sert ?</h3>
<div class="duo-t">
 <div><h4>Restaurer</h4><p>Colorisation, débruitage, suppression de filigrane, inpainting.</p></div>
 <div><h4>Représenter</h4><p>Pré-entraînement : on entraîne l'AE, puis on ne garde que l'encodeur pour une autre tâche.</p></div>
</div>
<div class="keep warn"><h4>Piège classique</h4><p>Ce que le modèle encode n'est pas forcément ce que l'on croit. Dans l'étude « Clever Hans » (Nature 2019), un classifieur reconnaissait des chevaux grâce à un filigrane.</p></div>
<details class="more"><summary>Pour aller plus loin : pertes robustes et exemple de TP</summary>
<p><strong>Smooth L1 / Huber</strong> : quadratique pour les petites erreurs ($\\frac{1}{2}(x_i - \\hat{x}_i)^2$ si $|x_i - \\hat{x}_i| \\lt \\delta$), linéaire au-delà. Elle combine la douceur de la MSE et la robustesse de L1. Variante lisse :</p>
{{F:charb}}
<p><strong>TP</strong> : encodeur Conv(32, 3×3, padding 'same') + ReLU + MaxPool(2, stride 2), puis Conv(64) et Conv(128) de même structure, puis MLP(256) et MLP(2) linéaires : un code en 2D. Pertes L2 pixel à pixel et LPIPS. Le décodeur est symétrique.</p>
</details>`},

 {id:'ae-gen', title:"Générer avec un autoencodeur ?", lead:"Décoder un point au hasard… et tomber dans un trou.",
 html:`
<p class="idea">Décoder un point pris au hasard dans l'espace des codes d'un autoencodeur donne souvent n'importe quoi : cet espace est plein de trous.</p>
<div class="analogy"><h4>Image mentale</h4><p>Une carte où seules quelques villes existent. Entre deux villes, il n'y a parfois que du vide : si vous posez le doigt au hasard, vous tombez au milieu de nulle part.</p></div>
{{F:interp}}
<div class="keep"><h4>Bilan des autoencodeurs</h4><ul><li>Très utiles pour le pré-entraînement et l'initialisation.</li><li>Mauvais générateurs : <strong>trous</strong> dans l'espace latent et <strong>mémorisation</strong> des entrées, donc peu de variété.</li></ul></div>
<h3>Ce que veut dire « générer »</h3>
<p>Générer, c'est apprendre à <strong>tirer de nouveaux exemples</strong> qui ressemblent aux données : on cherche $p_{model}$ tel que $p_{data} \\approx p_{model}$, puis on tire $x \\sim p_{model}$.</p>
<div class="duo-t">
 <div><h4>GAN</h4><p>Un générateur G(z) contre un discriminateur D(x).</p></div>
 <div><h4>VAE</h4><p>Maximiser une borne inférieure ; encodeur $q_\\phi(z|x)$, décodeur $p_\\theta(x|z)$.</p></div>
 <div><h4>Flots normalisants</h4><p>Une transformation inversible f ; on génère avec $f^{-1}(z)$.</p></div>
 <div><h4>Diffusion</h4><p>Ajouter du bruit petit à petit, puis apprendre à l'enlever.</p></div>
</div>`},

 {id:'vae', title:"Autoencodeurs variationnels (VAE)", lead:"Encoder un petit nuage plutôt qu'un point (Kingma & Welling, 2014).",
 html:`
<p class="idea">Le VAE n'encode plus un point mais un petit nuage (une moyenne μ et un écart-type σ), et oblige tous ces nuages à rester près de l'origine. L'espace latent devient continu, sans trous.</p>
<div class="flow"><span>$x$</span><i></i><span class="k">Encodeur $q_\\phi(z|x)$</span><i></i><span>μ, σ</span><i></i><span>tirage de $z$</span><i></i><span class="k">Décodeur $p_\\theta(x|z)$</span><i></i><span>$\\hat{x}$</span></div>
<div class="analogy"><h4>Image mentale</h4><p>Reprenons la carte : au lieu de villes ponctuelles, chaque exemple occupe maintenant une petite région floue, et toutes les régions sont tassées autour du centre. Elles se chevauchent et comblent les trous : n'importe quel point de la carte tombe sur quelque chose de plausible.</p></div>
<p>Ce qui tasse les nuages vers le centre, c'est un terme de <strong>divergence KL</strong> qui mesure l'écart avec une loi normale standard :</p>
{{F:kl}}
{{F:vae-kl}}
<p>Réglez μ et σ : le terme atteint son meilleur score pour μ = 0 et σ = 1.</p>
{{V:kl}}
<h3>L'astuce de reparamétrisation</h3>
<p>Problème : on ne peut pas dériver à travers un tirage au sort. Solution : tirer le hasard à part, puis le déformer avec μ et σ.</p>
{{F:reparam}}
<p>Le bruit ε ne dépend d'aucun paramètre : le gradient peut traverser μ et σ jusqu'à l'encodeur.</p>
<p>Basculez entre autoencodeur et VAE, puis interpolez entre deux codes : avec le VAE, le chemin ne traverse plus de trous.</p>
{{V:latent}}
<div class="duo-t">
 <div><h4>Limite 1 : le flou</h4><p>Le décodeur fait la moyenne de tous les x qui partagent le même code : les détails fins disparaissent.</p></div>
 <div><h4>Limite 2 : pas de réalisme</h4><p>Une image décalée d'un pixel et une image abîmée d'un pixel coûtent autant, alors que l'une est bien plus réaliste.</p></div>
</div>
<details class="more"><summary>Pour aller plus loin</summary>
<p>Pourquoi forcer la loi normale ? Sans contrainte, le décodeur peut mémoriser les images via z, et des entrées similaires peuvent se retrouver très éloignées dans l'espace latent. Avec un code 2D, on peut parcourir une grille de −1,5 à 1,5 et décoder chaque point ; une projection t-SNE sur MNIST montre des interpolations plus significatives qu'avec un AE.</p>
<p>Le terme du cours vaut exactement −KL : on le maximise.</p>
</details>`},

 {id:'gan', title:"Réseaux antagonistes génératifs (GAN)", lead:"Un faussaire contre un expert (Goodfellow et al., 2014).",
 html:`
<p class="idea">Deux réseaux s'affrontent : un générateur qui fabrique des images, et un discriminateur qui essaie de distinguer les vraies des fausses.</p>
<div class="analogy"><h4>Image mentale</h4><p>Un faussaire fabrique des billets, un expert les inspecte. Chaque fois que l'expert repère un faux, le faussaire s'améliore ; chaque fois qu'il se fait berner, l'expert affine son œil. À la fin, les faux sont indiscernables des vrais.</p></div>
<div class="flow"><span>Bruit $z$</span><i></i><span class="k">Générateur G</span><i></i><span>Image fausse</span><i></i><span class="k">Discriminateur D</span><i></i><span>Vrai ou faux ?</span></div>
<div class="duo-t">
 <div><h4>D apprend</h4><p>À donner $D(x)$ proche de 1 pour une vraie image, et $D(G(z))$ proche de 0 pour une fausse.</p></div>
 <div><h4>G apprend</h4><p>À faire monter $D(G(z))$. Il ne voit jamais les vraies images : il apprend uniquement grâce aux gradients qui traversent D.</p></div>
</div>
<h3>Le jeu, en formule</h3>
{{F:gan-v}}
{{F:gan-minmax}}
<p>D veut faire monter V, G veut la faire baisser. Déplacez la distribution générée et regardez comment réagit le discriminateur optimal :</p>
{{V:gan1d}}
<div class="keep"><h4>À retenir</h4><ul><li>À l'optimum, l'objectif revient à la <strong>divergence de Jensen-Shannon</strong> entre $p_{data}$ et $p_{gen}$.</li><li>L'équilibre (<strong>équilibre de Nash</strong>) est atteint pour $p_{gen} = p_{data}$, où D répond 1/2 partout.</li><li>Une fois l'entraînement terminé, on jette D : il n'a servi qu'à faire progresser G.</li></ul></div>
<details class="more"><summary>Pour aller plus loin</summary>
<p>Leçon tirée du VAE : plutôt que de maximiser une borne, optimiser directement la distribution du modèle.</p>
{{F:tv}}
<p>Le générateur s'écrit $G_\\theta(z|\\ell)$ et le discriminateur $D_\\psi(x, \\ell)$. Pour D, G est une boîte noire ; pour G, D ne peut pas en être une, car il faut rétropropager à travers le réseau composé G–D. La convergence suppose qu'à chaque pas D atteint son optimum étant donné G.</p>
</details>`},

 {id:'gan-train', title:"Entraînement adversarial en pratique", lead:"Alterner les deux joueurs, et éviter que G reste bloqué.",
 html:`
<p class="idea">On alterne : un pas pour améliorer le discriminateur, puis un pas pour améliorer le générateur.</p>
<ol class="steps"><li><span><strong>Entraîner D</strong> : tirer m vraies images et m bruits, générer m fausses images, puis faire monter :</span></li></ol>
{{F:gan-d-step}}
<ol class="steps" start="2" style="counter-reset:st 1"><li><span><strong>Entraîner G</strong> : tirer m nouveaux bruits, puis faire monter $\\log D(G(z))$.</span></li></ol>
<h3>Pourquoi pas simplement minimiser log(1 − D(G(z))) ?</h3>
<p>Au début, G est mauvais et D le repère sans peine. La courbe $\\log(1 - D(G(z)))$ est alors toute plate : le gradient est presque nul et G n'apprend rien. On maximise donc plutôt $\\log D(G(z))$, qui est raide justement là.</p>
{{F:gan-ns}}
{{V:gansat}}
<details class="more"><summary>Pour aller plus loin : DCGAN et ses descendants</summary>
<p><strong>DCGAN</strong> (Radford et al., ICLR 2016). Générateur : entrée uniforme, transformation linéaire, quatre convolutions transposées de stride 2, ReLU, et <strong>tanh</strong> en dernière couche. Discriminateur : pas de pooling mais des convolutions à pas, <strong>Leaky ReLU</strong>, une seule couche FC avant la sortie. <strong>Batch normalization</strong> après la plupart des couches, des deux côtés. Les interpolations dans l'espace z donnent des transitions continues entre images.</p>
<p>Mise à jour de G : $\\theta_g \\gets \\theta_g + \\eta \\nabla \\tilde{V}(\\theta_g)$ avec $\\tilde{V} = \\frac{1}{m}\\sum_{i=1}^{m} \\log(D(G(z^i)))$.</p>
<p>Descendants : BigGAN, StyleGAN, GigaGAN (texte vers image), vid2vid (vidéo), CycleGAN (photos vers peintures).</p>
</details>`},

 {id:'gan-issues', title:"Limites des GAN et comparaison", lead:"Des images nettes, au prix d'un équilibre fragile.",
 html:`
<p class="idea">Un GAN bien réglé produit des images nettes, mais l'équilibre entre les deux joueurs est fragile et difficile à surveiller.</p>
<div class="duo-t">
 <div><h4>Instable</h4><p>Optimisation min-max : si l'un des joueurs prend trop d'avance, l'autre n'apprend plus.</p></div>
 <div><h4>Pas de perte unique</h4><p>Aucune courbe ne dit clairement si l'entraînement progresse ni s'il y aura un équilibre.</p></div>
</div>
<h3>L'effondrement de modes</h3>
<p>Le générateur trouve quelques images qui trompent D et ne produit plus qu'elles : toujours les mêmes visages. C'est difficile à repérer, car on voit ce qui est généré, pas ce qui manque.</p>
{{V:modecollapse}}
<div class="keep"><h4>Deux astuces du cours</h4><ol><li>Ajouter du bruit aux images réelles données au discriminateur.</li><li>Rendre certaines étiquettes bruitées (réel ↔ faux).</li></ol><p>Les deux distributions se recouvrent ainsi davantage ; on réduit ces perturbations au fil de l'entraînement.</p></div>
<h3>VAE ou GAN ?</h3>
<table class="t"><thead><tr><th>VAE</th><th>GAN</th></tr></thead><tbody>
<tr><td>Perte simple : la reconstruction</td><td>Métrique difficile à interpréter</td></tr>
<tr><td>Espace latent interprétable</td><td>Faible interprétabilité</td></tr>
<tr><td>Facile à entraîner</td><td>Réglage fastidieux des hyperparamètres</td></tr>
<tr><td>Images floues</td><td>Images nettes</td></tr></tbody></table>
<details class="more"><summary>Pour aller plus loin</summary>
<p>L'entraînement ressemble à de l'apprentissage par renforcement : G sait quand il réussit à tromper D, sans signal supervisé direct ; la rétropropagation à travers D lui en fournit un, d'autant meilleur que D est bon. Les images générées montrent aussi des problèmes de comptage et de perspective.</p>
</details>`}
 ]},

{
 id:'ch4', n:4, title:"Séquences, RNN et Transformers", short:"Séquences & attention",
 intro:"Lire des phrases mot à mot avec une mémoire, comprendre pourquoi cette mémoire s'efface, puis découvrir l'attention : chaque mot regarde directement tous les autres. C'est la base des modèles de langage actuels.",
 sections:[
 {id:'seq-tasks', title:"Tâches de prédiction séquentielle", lead:"Quand ni l'entrée ni la sortie n'ont une taille fixe.",
 html:`
<p class="idea">Phrases, sons, vidéos : la longueur varie d'un exemple à l'autre. Il faut des réseaux capables de lire et d'écrire pas à pas.</p>
<p>Un réseau classique prend un vecteur de taille fixe et rend un vecteur de taille fixe, en un nombre fixe d'étapes. Les <strong>RNN</strong> ont été introduits pour les séquences.</p>
<table class="t stack"><thead><tr><th>Forme</th><th>Exemple</th></tr></thead><tbody>
<tr><td>Un → un</td><td>Classer une image</td></tr>
<tr><td>Un → plusieurs</td><td>Décrire une image par une phrase</td></tr>
<tr><td>Plusieurs → un</td><td>Dire si un avis est positif ou négatif</td></tr>
<tr><td>Plusieurs → plusieurs</td><td>Traduire de l'anglais vers le français</td></tr>
<tr><td>Plusieurs → plusieurs, synchronisé</td><td>Étiqueter chaque image d'une vidéo</td></tr></tbody></table>
<div class="analogy"><h4>Image mentale</h4><p>Pour juger « The food was really good », on lit mot à mot en gardant un résumé en tête. Ce résumé, c'est l'état caché h ; on décide à la fin, à partir du dernier résumé. La difficulté : la négation, l'ordre des mots, et les indices lointains (« slow parts, but overall worth watching »).</p></div>
<details class="more"><summary>Pour aller plus loin</summary>
<p><strong>Traduction (NMT)</strong> : apprendre $\\b{x} = (x_1, …, x_n) \\to \\b{y} = (y_1, …, y_m)$.</p>
<p><strong>Génération de texte</strong> : on tire un mot (ou un caractère) à la fois, de « START » à « STOP », chaque mot étant réinjecté en entrée. Pour décrire une image, l'état initial h0 vient d'un CNN.</p>
<p>Variantes : RNN multicouches, et RNN <strong>bidirectionnels</strong> qui lisent dans les deux sens (fréquent en reconnaissance vocale). Applications : reconnaissance d'activité, questions-réponses, parole, écriture manuscrite, opinion, séries temporelles.</p>
</details>`},

 {id:'rnn', title:"RNN « vanilla » et rétropropagation dans le temps", lead:"Une mémoire mise à jour à chaque mot.",
 html:`
<p class="idea">Un RNN lit une séquence un élément à la fois et met à jour une mémoire, l'état caché h, avec les mêmes poids à chaque pas.</p>
<div class="flow"><span>$h_{t-1}$ (mémoire)</span><i></i><span class="k">même fonction $f_W$</span><i></i><span>$h_t$ (mémoire mise à jour)</span></div>
<p style="margin-top:-8px" class="small muted">avec l'entrée $x_t$ ajoutée à chaque pas.</p>
{{F:rnn}}
{{F:tanh}}
{{F:rnn-out}}
<p>Avancez mot par mot pour voir la mémoire se mettre à jour :</p>
{{V:rnn}}
<h3>Apprendre : la rétropropagation dans le temps (BPTT)</h3>
<div class="analogy"><h4>Image mentale</h4><p>On « déroule » le RNN dans le temps, comme on déplie un accordéon : on obtient un long réseau classique, une copie par pas de temps, toutes avec les mêmes poids.</p></div>
<ul><li>On calcule le gradient pour chaque copie, puis on les <strong>additionne (ou moyenne)</strong> sur les poids partagés.</li><li>Il faut garder toute la séquence en mémoire : <strong>coûteux</strong> pour les longues séquences.</li></ul>`},

 {id:'vanish', title:"Gradients qui s'évanouissent ou explosent", lead:"Multiplier encore et encore par la même matrice.",
 html:`
<p class="idea">Remonter le temps, c'est multiplier encore et encore par la même matrice : le gradient finit par disparaître ou par exploser.</p>
<div class="analogy"><h4>Image mentale</h4><p>Faites une photocopie de photocopie, cinquante fois de suite. Si chaque copie est un peu trop claire, la dernière est blanche. Si elle est un peu trop foncée, tout est noir.</p></div>
{{F:rnn-grad}}
{{V:vanish}}
<div class="duo-t">
 <div><h4>Plus grande valeur singulière &gt; 1</h4><p><strong>Explosion</strong> : une petite erreur à la fin provoque des mises à jour énormes au début. Apprentissage instable.</p></div>
 <div><h4>Plus grande valeur singulière &lt; 1</h4><p><strong>Évanouissement</strong> : le gradient qui arrive aux premiers pas est presque nul. Le début de la phrase n'apprend rien.</p></div>
</div>
<h3>La parade : LSTM et GRU</h3>
<p>Le RNN classique transforme sa mémoire par <strong>multiplications</strong> répétées. Le LSTM et le GRU la mettent à jour par <strong>additions</strong>, avec des <strong>portes</strong> qui décident quoi garder, quoi oublier et quoi ajouter.</p>
<div class="duo-t">
 <div><h4>LSTM</h4><p>Hochreiter & Schmidhuber, 1997.</p></div>
 <div><h4>GRU</h4><p>Cho et al., 2014 : moins de paramètres, entraînement plus rapide.</p></div>
</div>
<p>Les comparaisons expérimentales ne tranchent pas : il faut essayer les deux.</p>
<details class="more"><summary>Pour aller plus loin : évaluer une traduction avec BLEU</summary>
<ul><li><strong>Précision n-gramme</strong> : part des n-grammes du candidat présents dans la référence.</li><li>Comptes <strong>écrêtés</strong> au nombre maximal d'occurrences dans une référence.</li><li>Multiplié par une <strong>pénalité de brièveté</strong> contre les traductions trop courtes.</li><li>Très utilisé en traduction et en description d'images, malgré ses défauts (exemple du cours : « A dog is hiding » face à cinq références).</li></ul>
</details>`},

 {id:'encdec', title:"Encodeur-décodeur et goulot d'étranglement", lead:"Toute une phrase résumée dans un seul vecteur.",
 html:`
<p class="idea">Un encodeur lit toute la phrase source et la résume dans un seul vecteur ; un décodeur écrit la traduction à partir de ce seul résumé.</p>
<div class="flow"><span>$x_1 … x_S$</span><i></i><span class="k">Encodeur RNN</span><i></i><span>Contexte $c$ (taille fixe)</span><i></i><span class="k">Décodeur RNN</span><i></i><span>$y_1 … y_T$</span></div>
<div class="analogy"><h4>Image mentale</h4><p>Traduire un long paragraphe après l'avoir lu une seule fois, sans pouvoir y jeter un nouveau coup d'œil. Pour une phrase courte, ça passe ; pour un long texte, le début s'efface.</p></div>
<div class="duo-t">
 <div><h4>Goulot d'information</h4><p>Un vecteur de taille fixe pour une phrase de longueur quelconque : les détails se perdent, les premiers mots s'oublient.</p></div>
 <div><h4>Pas d'alignement</h4><p>Le décodeur ne peut pas revenir sur un mot précis de la source, et les gradients évanescents gênent les liens lointains.</p></div>
</div>
<div class="keep"><h4>L'idée qui débloque tout</h4><p>Laisser le décodeur <strong>regarder tous les états de l'encodeur</strong> à chaque mot qu'il écrit, avec une pondération différente à chaque fois. C'est l'attention.</p></div>
<details class="more"><summary>Pour aller plus loin : des mots aux vecteurs</summary>
<p>La traduction peut se voir comme une <strong>complétion de phrase</strong> : un modèle de langage sur source + cible (« there lived a hobbit &lt;/s&gt; vivait un hobbit &lt;/s&gt; »), chaque mot conditionné par les précédents.</p>
<p>Le texte est d'abord <strong>tokenisé</strong> (souvent en sous-mots), puis chaque token sélectionne une ligne d'une matrice de plongement E de taille $|V| \\times d_{model}$. Entraînés de bout en bout, des tokens de sens proche ont des vecteurs proches. On obtient $X$ ($n \\times d_{model}$), auquel on ajoute l'encodage positionnel.</p>
<p>Limites du modèle de base : encodeur et décodeur de même structure, et le contexte n'est fourni qu'une fois, comme état initial du décodeur.</p>
</details>`},

 {id:'attention', title:"Naissance de l'attention", lead:"À chaque mot écrit, regarder à nouveau la phrase source (Bahdanau et al., 2014).",
 html:`
<p class="idea">À chaque mot qu'il écrit, le décodeur relit toute la phrase source et décide sur quels mots porter son attention.</p>
<div class="analogy"><h4>Image mentale</h4><p>Un traducteur garde le texte original sous les yeux et pointe du doigt les mots qu'il est en train de traduire. Son doigt bouge à chaque mot écrit.</p></div>
<ol class="steps"><li><span>Donner un <strong>score</strong> à chaque mot source : à quel point est-il utile maintenant ?</span></li><li><span>Transformer les scores en <strong>poids</strong> qui somment à 1 (softmax).</span></li><li><span>Faire la <strong>moyenne pondérée</strong> des états de l'encodeur : c'est le contexte du moment.</span></li></ol>
{{F:bahdanau}}
{{F:align}}
<p>Cliquez sur un mot de la traduction pour voir où le modèle regarde :</p>
{{V:align}}
<div class="duo-t">
 <div><h4>Bahdanau (2014), additive</h4><p>score = $v^{\\top} \\tanh(W s + U h)$ : un petit réseau, expressif mais plus lent.</p></div>
 <div><h4>Luong (2015), multiplicative</h4><p>score = $s^{\\top} W h$ (ou $s^{\\top} h$) : un produit scalaire, rapide. C'est la base du Transformer.</p></div>
</div>
<details class="more"><summary>Pour aller plus loin : la chronologie</summary>
<ol class="steps"><li><span>2014 : Bahdanau, l'attention pour la traduction.</span></li><li><span>2015 : Luong, l'attention par produit scalaire.</span></li><li><span>2017 : ConvS2S (seq2seq convolutif), puis le Transformer (attention seule).</span></li><li><span>2018 : BERT et GPT, le pré-entraînement à grande échelle.</span></li><li><span>2020 et après : ViT, la vision et le multimodal.</span></li></ol>
</details>`},

 {id:'transformer', title:"Le Transformer et l'auto-attention", lead:"« Attention is all you need » (Vaswani et al., 2017).",
 html:`
<p class="idea">Plus de lecture mot à mot : chaque mot regarde directement tous les autres, et toute la phrase est traitée en parallèle.</p>
<h3>Requête, clé, valeur</h3>
<div class="analogy"><h4>Image mentale</h4><p>Dans une bibliothèque, votre <strong>requête</strong> est ce que vous cherchez, la <strong>clé</strong> est l'étiquette sur le dos de chaque livre, la <strong>valeur</strong> est son contenu. Plus une étiquette correspond à votre requête, plus vous puisez dans ce livre. Chaque mot de la phrase fait cette recherche auprès de tous les autres.</p></div>
{{F:qkv}}
{{F:attn}}
<ol class="steps"><li><span><strong>Score</strong> : comparer chaque requête à chaque clé ($QK^{\\top}$, une matrice n×n).</span></li><li><span><strong>Échelle</strong> : diviser par $\\sqrt{d_k}$ pour éviter un softmax saturé.</span></li><li><span><strong>Normalisation</strong> : softmax ligne par ligne, chaque ligne somme à 1.</span></li><li><span><strong>Agrégation</strong> : moyenne pondérée des valeurs V.</span></li></ol>
<p>Jouez avec $d_k$ : sans la division par $\\sqrt{d_k}$, l'attention se concentre sur un seul mot.</p>
{{V:selfattn}}
<h3>Ce que le Transformer change</h3>
<div class="duo-t">
 <div><h4>Retiré</h4><p>La récurrence (lecture pas à pas) et la convolution (fenêtres locales).</p></div>
 <div><h4>Ajouté</h4><p>L'<strong>encodage positionnel</strong>, car l'attention seule ne connaît pas l'ordre des mots.</p></div>
</div>
<p>Il garde aussi des réseaux feed-forward appliqués à chaque position, des connexions résiduelles et une normalisation de couche :</p>
{{V:stack}}
<div class="keep"><h4>Trois propriétés à connaître</h4><ul><li><strong>L'ordre ne compte que via l'encodage positionnel</strong> : sinon, l'entrée est vue comme un ensemble.</li><li><strong>Champ réceptif global</strong> : n'importe quel mot atteint n'importe quel autre en une étape.</li><li><strong>Fondé sur le contenu</strong> : « it » peut pointer vers « animal » parce que leur sens correspond, pas à cause de leur distance.</li></ul></div>`},

 {id:'mha-pe', title:"Multi-têtes et encodage positionnel", lead:"Plusieurs regards sur la phrase, et un rappel de l'ordre des mots.",
 html:`
<p class="idea">Plusieurs têtes d'attention regardent la phrase sous des angles différents, et un encodage positionnel rappelle à chaque mot sa place.</p>
<h3>Plusieurs têtes</h3>
<div class="analogy"><h4>Image mentale</h4><p>Un comité de relecteurs : l'un vérifie la grammaire, un autre suit qui fait quoi, un troisième repère les expressions toutes faites. On rassemble ensuite leurs notes.</p></div>
{{F:mha}}
<p>Chaque tête travaille dans un espace plus petit, avec $d_k = d_{model} / H$. On obtient plusieurs « sous-espaces de représentation » au lieu d'une seule moyenne floue.</p>
<h3>Rendre l'ordre aux mots</h3>
<p>« Le chien mord l'homme » et « l'homme mord le chien » contiennent les mêmes mots. Sans information de position, l'attention les traiterait exactement de la même façon : elle est <strong>équivariante par permutation</strong>.</p>
{{F:pe}}
{{V:pe}}
<div class="keep"><h4>À retenir</h4><ul><li>L'encodage positionnel est <strong>ajouté</strong> aux plongements, pas concaténé.</li><li>Chaque dimension est une sinusoïde de fréquence différente : chaque position a une signature unique.</li></ul></div>`},

 {id:'families', title:"Entraînement, familles et passage à l'échelle", lead:"Teacher forcing, BERT, GPT, ViT.",
 html:`
<p class="idea">Une même architecture sert trois usages : comprendre un texte (BERT), en générer (GPT), ou transformer une séquence en une autre (T5).</p>
<h3>Entraîner vite, générer lentement</h3>
<div class="duo-t">
 <div><h4>Entraînement : teacher forcing</h4><p>On donne la vraie phrase cible, décalée d'un cran, et on prédit tous les mots suivants <strong>en une seule passe parallèle</strong>. Perte : entropie croisée sur toutes les positions.</p></div>
 <div><h4>Inférence : mot après mot</h4><p>On part d'un prompt, on prédit un mot, on l'ajoute, on recommence. Le pas t attend le pas t − 1 : la latence croît avec la longueur.</p></div>
</div>
<p>Pendant l'entraînement, un <strong>masque causal</strong> empêche chaque position de voir les mots qui la suivent :</p>
{{V:mask}}
<h3>Trois familles</h3>
<table class="t stack"><thead><tr><th>Famille</th><th>Exemple</th><th>Pour quoi faire</th></tr></thead><tbody>
<tr><td>Encodeur seul</td><td>BERT</td><td>Comprendre : classification, extraction</td></tr>
<tr><td>Décodeur seul</td><td>GPT</td><td>Générer : prédire le mot suivant, apprentissage en contexte</td></tr>
<tr><td>Encodeur-décodeur</td><td>T5, Transformer original</td><td>Transformer une séquence : traduction, résumé</td></tr></tbody></table>
<p><strong>BERT</strong> s'entraîne en devinant des mots cachés (« The cat sat on the [MASK] because it was tired ») à partir du contexte <strong>gauche et droit</strong>, puis on l'affine sur la tâche voulue.</p>
<ol class="steps"><li><span>Rassembler énormément de texte.</span></li><li><span>Entraîner un Transformer géant sur une tâche prétexte, sans étiquettes.</span></li><li><span>L'affiner (fine-tuning) sur la tâche visée.</span></li></ol>
<h3>Et pour les images : ViT</h3>
<p>Le Vision Transformer découpe l'image en patchs, transforme chaque patch en vecteur, et donne cette suite de vecteurs à un encodeur Transformer standard.</p>
{{V:vit}}
<details class="more"><summary>Pour aller plus loin : passage à l'échelle et vision</summary>
<div class="scroll"><table class="t"><thead><tr><th>Modèle</th><th>Couches</th><th>Dim. cachée</th><th>Têtes</th><th>Params</th><th>Données</th></tr></thead><tbody>
<tr><td>Transformer-Base</td><td class="n">12</td><td class="n">512</td><td class="n">8</td><td class="n">65M</td><td></td></tr>
<tr><td>BERT-Base</td><td class="n">12</td><td class="n">768</td><td class="n">12</td><td class="n">110M</td><td class="n">13 GB</td></tr>
<tr><td>BERT-Large</td><td class="n">24</td><td class="n">1024</td><td class="n">16</td><td class="n">340M</td><td class="n">13 GB</td></tr>
<tr><td>GPT-2</td><td class="n">48</td><td class="n">1600</td><td class="n">?</td><td class="n">1.5B</td><td class="n">40 GB</td></tr>
<tr><td>Megatron-LM</td><td class="n">72</td><td class="n">3072</td><td class="n">32</td><td class="n">8.3B</td><td class="n">174 GB</td></tr>
<tr><td>GPT-3</td><td class="n">96</td><td class="n">12 288</td><td class="n">96</td><td class="n">175B</td><td class="n">694 GB</td></tr>
<tr><td>Gopher</td><td class="n">80</td><td class="n">16 384</td><td class="n">128</td><td class="n">280B</td><td class="n">10.55 TB</td></tr></tbody></table></div>
<p><strong>ViT</strong> : avec des patchs de 14×14 pixels, une image 224×224 donne 16×16 = 256 patchs. ViT dépasse BiT (ResNet) quand les données de pré-entraînement sont très nombreuses.</p>
<p><strong>Image GPT</strong> (OpenAI, ICML 2020) : pré-entraînement génératif sur des pixels. <strong>Masked Autoencoders</strong> (He et al., 2021) : masquer une grande partie des patchs et les reconstruire.</p>
</details>`}
 ]}];

