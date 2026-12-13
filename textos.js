// Traduções do TipsPro. Cada linha: português ¦ espanhol ¦ francês ¦ inglês.
// Marcas: {n} número, {h} hora, {t} equipa, {l} liga, {d} data, {s} "neste sábado", {w} número por extenso, {r} ordinal,
// {c} vitórias/empates/derrotas, {k} país, {p} próximos jogos, {x} texto que também se traduz, {y} texto que fica igual.
// ~o ~O ~do ~ao apanham o artigo no masculino e no feminino.
// As outras línguas (alemão, italiano, chinês…) são geradas a partir deste ficheiro: node linguas/gera.js
(function(){
var X=null,G=window.LANG,I={es:1,fr:2,en:3}[G];if(!I)return;
var FIXOS=`
Prognósticos¦Pronósticos¦Pronostics¦Tips
Notícias¦Noticias¦Actualités¦News
Histórico¦Historial¦Historique¦History
Moedas¦Monedas¦Pièces¦Coins
moedas¦monedas¦pièces¦coins
+ Moedas¦+ Monedas¦+ Pièces¦+ Coins
Entrar¦Entrar¦Entrer¦Log in
Juntar-me¦Únete¦Rejoindre¦Join
Sair¦Salir¦Sortir¦Log out
App TipsPro grátis¦App TipsPro gratis¦App TipsPro gratuite¦Free TipsPro app
App grátis¦App gratis¦App gratuite¦Free app
Descarregar a app¦Descargar la app¦Télécharger l'app¦Get the app
TipsPro, início¦TipsPro, inicio¦TipsPro, accueil¦TipsPro, home
Secções¦Secciones¦Sections¦Sections
Caminho¦Ruta¦Fil d'Ariane¦Breadcrumb
Prognósticos de Futebol e Hóquei¦Pronósticos de fútbol y hockey¦Pronostics foot et hockey¦Football and hockey tips
Prognósticos de futebol para hoje e amanhã¦Pronósticos de fútbol para hoy y mañana¦Pronostics foot pour aujourd'hui et demain¦Football tips for today and tomorrow
Sobre o TipsPro¦Sobre TipsPro¦À propos de TipsPro¦About TipsPro
O TipsPro publica todos os dias às 8h prognósticos de futebol e hóquei no gelo para os jogos de hoje e de amanhã: Liga Portugal, Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, Eredivisie, Championship, Liga dos Campeões e NHL. Cada prognóstico mostra a análise, a probabilidade e a confiança, e todos os resultados ficam no histórico público de acertos. Começa com 5 moedas grátis.¦TipsPro publica todos los días a las 8 h pronósticos de fútbol y hockey sobre hielo para los partidos de hoy y de mañana: Liga Portugal, Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, Eredivisie, Championship, Liga de Campeones y NHL. Cada pronóstico muestra el análisis, la probabilidad y la confianza, y todos los resultados quedan en el historial público de aciertos. Empieza con 5 monedas gratis.¦TipsPro publie chaque jour à 8 h des pronostics de football et de hockey sur glace pour les matchs d'aujourd'hui et de demain : Liga Portugal, Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, Eredivisie, Championship, Ligue des champions et NHL. Chaque pronostic indique l'analyse, la probabilité et la confiance, et tous les résultats restent dans l'historique public. Commence avec 5 pièces gratuites.¦Every day at 8am (French time) TipsPro publishes football and ice hockey tips for today's and tomorrow's games: Liga Portugal, Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, Eredivisie, Championship, Champions League and NHL. Each tip shows the analysis, the probability and the confidence, and every result stays in the public history. Start with 5 free coins.
Prognósticos por liga¦Pronósticos por liga¦Pronostics par championnat¦Tips by league
18+ | Joga com responsabilidade.¦18+ | Juega con responsabilidad.¦18+ | Joue de façon responsable.¦18+ | Gamble responsibly.
Os prognósticos do TipsPro são opiniões baseadas em estatística e análise e não garantem resultados. O TipsPro não aceita apostas nem tem ligação a casas de apostas. Se o jogo deixou de ser diversão, procura ajuda (em França: Joueurs Info Service, 09 74 75 13 13; em Portugal: SICAD, linha 1414).¦Los pronósticos de TipsPro son opiniones basadas en estadística y análisis y no garantizan resultados. TipsPro no acepta apuestas ni tiene relación con casas de apuestas. Si el juego ha dejado de ser diversión, busca ayuda (en España: FEJAR, 900 200 225).¦Les pronostics de TipsPro sont des avis fondés sur les statistiques et l'analyse et ne garantissent aucun résultat. TipsPro n'accepte pas de paris et n'a aucun lien avec les bookmakers. Si le jeu n'est plus un plaisir, demande de l'aide (Joueurs Info Service : 09 74 75 13 13, appel non surtaxé).¦TipsPro tips are opinions based on statistics and analysis and do not guarantee results. TipsPro does not accept bets and has no link to any bookmaker. If gambling has stopped being fun, get help (in the UK: National Gambling Helpline, 0808 8020 133).
Os prognósticos são opiniões baseadas em estatística e não garantem resultados. O TipsPro não aceita apostas nem tem ligação a casas de apostas. Ajuda: em França, Joueurs Info Service, 09 74 75 13 13; em Portugal, SICAD, linha 1414.¦Los pronósticos son opiniones basadas en estadística y no garantizan resultados. TipsPro no acepta apuestas ni tiene relación con casas de apuestas. Ayuda: en España, FEJAR, 900 200 225.¦Les pronostics sont des avis fondés sur les statistiques et ne garantissent aucun résultat. TipsPro n'accepte pas de paris et n'a aucun lien avec les bookmakers. Aide : Joueurs Info Service, 09 74 75 13 13 (appel non surtaxé).¦Tips are opinions based on statistics and do not guarantee results. TipsPro does not accept bets and has no link to any bookmaker. Help: in the UK, National Gambling Helpline, 0808 8020 133.
Segue-nos:¦Síguenos:¦Suis-nous :¦Follow us:
As moedas ficam guardadas na tua conta e não têm valor monetário.¦Las monedas se guardan en tu cuenta y no tienen valor monetario.¦Les pièces restent sur ton compte et n'ont aucune valeur monétaire.¦Coins are kept in your account and have no monetary value.
Privacidade¦Privacidad¦Confidentialité¦Privacy
Apagar a conta¦Borrar la cuenta¦Supprimer le compte¦Delete account
Tens 18 anos ou mais?¦¿Tienes 18 años o más?¦As-tu 18 ans ou plus ?¦Are you 18 or over?
O TipsPro é só para maiores de idade. Os prognósticos são opiniões e não garantem resultados.¦TipsPro es solo para mayores de edad. Los pronósticos son opiniones y no garantizan resultados.¦TipsPro est réservé aux majeurs. Les pronostics sont des avis et ne garantissent aucun résultat.¦TipsPro is for adults only. Tips are opinions and do not guarantee results.
Sim, tenho 18+¦Sí, tengo 18+¦Oui, j'ai 18+¦Yes, I'm 18+
Não¦No¦Non¦No
Até breve¦Hasta pronto¦À bientôt¦See you soon
O TipsPro é só para maiores de 18 anos.¦TipsPro es solo para mayores de 18 años.¦TipsPro est réservé aux plus de 18 ans.¦TipsPro is only for people over 18.
Futebol¦Fútbol¦Football¦Football
⚽ Futebol¦⚽ Fútbol¦⚽ Football¦⚽ Football
Basquetebol¦Baloncesto¦Basket¦Basketball
🏀 Basquetebol¦🏀 Baloncesto¦🏀 Basket¦🏀 Basketball
Hóquei no gelo¦Hockey sobre hielo¦Hockey sur glace¦Ice hockey
🏒 Hóquei no gelo¦🏒 Hockey sobre hielo¦🏒 Hockey sur glace¦🏒 Ice hockey
Ténis¦Tenis¦Tennis¦Tennis
🎾 Ténis¦🎾 Tenis¦🎾 Tennis¦🎾 Tennis
Simples¦Simple¦Simple¦Single
Combinada¦Combinada¦Combiné¦Acca
Tip do dia¦Tip del día¦Tip du jour¦Tip of the day
Mais escolhido¦Más elegido¦Le plus choisi¦Most popular
+20% bónus¦+20% extra¦+20 % offerts¦+20% bonus
VIP: tudo desbloqueado¦VIP: todo desbloqueado¦VIP : tout débloqué¦VIP: everything unlocked
9,99 €/mês¦9,99 €/mes¦9,99 €/mois¦9,99 €/month
Não foi possível carregar os prognósticos¦No se han podido cargar los pronósticos¦Impossible de charger les pronostics¦Could not load the tips
Cotas médias¦Cuotas medias¦Cotes moyennes¦Average odds
Cota total¦Cuota total¦Cote totale¦Total odds
Confiança¦Confianza¦Confiance¦Confidence
Prognóstico¦Pronóstico¦Pronostic¦Tip
Prognóstico bloqueado¦Pronóstico bloqueado¦Pronostic bloqué¦Tip locked
Equipa vence e golos¦Gana el equipo y goles¦Victoire et buts¦Team to win and goals
Acertou¦Acertado¦Gagné¦Won
Falhou¦Fallado¦Perdu¦Lost
Desbloqueado¦Desbloqueado¦Débloqué¦Unlocked
Quero o VIP¦Quiero el VIP¦Je veux le VIP¦Get VIP
Entrar ou criar conta¦Entrar o crear cuenta¦Se connecter ou créer un compte¦Log in or sign up
Últimas notícias¦Últimas noticias¦Dernières actus¦Latest news
Ver todas as notícias¦Ver todas las noticias¦Voir toutes les actus¦See all news
Escritas pelo TipsPro ao longo do dia, logo depois dos jogos.¦Escritas por TipsPro a lo largo del día, justo después de los partidos.¦Écrites par TipsPro tout au long de la journée, juste après les matchs.¦Written by TipsPro throughout the day, right after the games.
Todas¦Todas¦Toutes¦All
Todos¦Todos¦Tous¦All
Liga¦Liga¦Championnat¦League
Dia¦Día¦Jour¦Day
As notícias aparecem aqui depois dos jogos.¦Las noticias aparecen aquí después de los partidos.¦Les actus apparaissent ici après les matchs.¦News appears here after the games.
A carregar as notícias…¦Cargando las noticias…¦Chargement des actus…¦Loading news…
Fotografias ilustrativas,¦Fotos ilustrativas,¦Photos d'illustration,¦Illustrative photos,
Fotografias ilustrativas.¦Fotos ilustrativas.¦Photos d'illustration.¦Illustrative photos.
Fotografia ilustrativa.¦Foto ilustrativa.¦Photo d'illustration.¦Illustrative photo.
créditos¦créditos¦crédits¦credits
Créditos¦Créditos¦Crédits¦Credits
A dar agora¦En emisión ahora¦En ce moment¦On now
Agora não há nenhum jogo a dar. Os próximos estão aqui em baixo.¦Ahora no se emite ningún partido. Los próximos están aquí abajo.¦Aucun match en ce moment. Les prochains sont juste en dessous.¦No match is on right now. The next ones are below.
Agora não há jogos para ver. Assim que um canal abrir a transmissão, o jogo aparece aqui sozinho.¦Ahora no hay partidos para ver. En cuanto un canal abra la emisión, el partido aparecerá aquí solo.¦Aucun match à regarder pour l'instant. Dès qu'une chaîne ouvre la diffusion, le match apparaît ici tout seul.¦There are no matches to watch right now. As soon as a channel opens its stream, the match shows up here by itself.
Os jogos que aparecem dependem do país onde estás. Os das grandes ligas costumam aparecer só perto da hora.¦Los partidos que aparecen dependen del país en el que estás. Los de las grandes ligas suelen aparecer poco antes de la hora.¦Les matchs affichés dépendent du pays où tu te trouves. Ceux des grands championnats n'apparaissent souvent que peu avant l'heure.¦The matches shown depend on the country you are in. Those from the big leagues usually appear only shortly before kick-off.
Escolhe o desporto¦Elige el deporte¦Choisis le sport¦Choose a sport
Combinadas¦Combinadas¦Combinés¦Accas
Ver todos¦Ver todos¦Tout voir¦See all
Ver em direto¦Ver en directo¦Regarder en direct¦Watch live
Jogo em direto¦Partido en directo¦Match en direct¦Live match
Jogos inteiros e grátis, passados por canais com os direitos de transmissão.¦Partidos completos y gratis, emitidos por canales con los derechos de retransmisión.¦Matchs complets et gratuits, diffusés par des chaînes qui ont les droits.¦Full matches, free, from channels that hold the broadcast rights.
Resumos em vídeo¦Resúmenes en vídeo¦Résumés en vidéo¦Video highlights
Resumo em vídeo¦Resumen en vídeo¦Résumé en vidéo¦Video highlights
Ver todos os vídeos¦Ver todos los vídeos¦Voir toutes les vidéos¦See all videos
Fechar¦Cerrar¦Fermer¦Close
Cancelar¦Cancelar¦Annuler¦Cancel
Golo!¦¡Gol!¦But !¦Goal!
Intervalo¦Descanso¦Mi-temps¦HT
Prolong.¦Prórroga¦Prolong.¦ET
Penáltis¦Penaltis¦T. au but¦Pens
Parado¦Suspendido¦Arrêté¦Stopped
Em jogo¦En juego¦En cours¦Live
Fim¦Final¦Terminé¦FT
Adiado¦Aplazado¦Reporté¦Postponed
Cancelado¦Cancelado¦Annulé¦Cancelled
Ver resumo¦Ver resumen¦Voir le résumé¦Watch highlights
A atualização está atrasada.¦La actualización va con retraso.¦La mise à jour a du retard.¦Updates are running late.
Atualiza sozinho.¦Se actualiza solo.¦Mise à jour automatique.¦Updates by itself.
Os golos podem aparecer com alguns minutos de atraso, e os jogos de outros países com mais.¦Los goles pueden aparecer con unos minutos de retraso, y los partidos de otros países con más.¦Les buts peuvent s'afficher avec quelques minutes de retard, et davantage pour les matchs des autres pays.¦Goals may show a few minutes late, and games from other countries later still.
Nenhum jogo encontrado com esse nome.¦No hay ningún partido con ese nombre.¦Aucun match trouvé avec ce nom.¦No game found with that name.
Não há jogos a decorrer noutros países agora.¦Ahora no hay partidos en juego en otros países.¦Aucun match en cours dans les autres pays pour le moment.¦No live games in other countries right now.
Não há jogos de outros países neste dia.¦No hay partidos de otros países este día.¦Aucun match des autres pays ce jour-là.¦No games from other countries on this day.
Ontem¦Ayer¦Hier¦Yesterday
Hoje¦Hoy¦Aujourd'hui¦Today
Amanhã¦Mañana¦Demain¦Tomorrow
Os resultados de futebol em direto do TipsPro.¦Los resultados de fútbol en directo de TipsPro.¦Les résultats de football en direct de TipsPro.¦Live football scores by TipsPro.
Em direto¦En directo¦En direct¦Live
em direto¦en directo¦en direct¦live
Vídeos¦Vídeos¦Vidéos¦Videos
Resumos¦Resúmenes¦Résumés¦Highlights
Os resumos aparecem aqui sozinhos, normalmente algumas horas depois do jogo. Fotografias ilustrativas:¦Los resúmenes aparecen aquí solos, normalmente unas horas después del partido. Fotos ilustrativas:¦Les résumés apparaissent ici tout seuls, en général quelques heures après le match. Photos d'illustration :¦Highlights show up here by themselves, usually a few hours after the game. Illustrative photos:
Todas as ligas¦Todas las ligas¦Tous les championnats¦All leagues
Não consegui carregar os jogos. Vou tentar outra vez daqui a pouco.¦No he podido cargar los partidos. Lo intentaré de nuevo en un momento.¦Impossible de charger les matchs. Nouvel essai dans un instant.¦Could not load the games. Trying again shortly.
A carregar os jogos…¦Cargando los partidos…¦Chargement des matchs…¦Loading games…
A carregar…¦Cargando…¦Chargement…¦Loading…
A carregar prognósticos¦Cargando pronósticos¦Chargement des pronostics¦Loading tips
Não há jogos a decorrer agora. Vê os jogos de hoje e de amanhã.¦Ahora no hay partidos en juego. Mira los partidos de hoy y de mañana.¦Aucun match en cours. Regarde les matchs d'aujourd'hui et de demain.¦No live games right now. Check today's and tomorrow's games.
Não há jogos das principais ligas neste dia.¦No hay partidos de las grandes ligas este día.¦Aucun match des grands championnats ce jour-là.¦No games from the top leagues on this day.
A decorrer agora¦En juego ahora¦En cours¦Live now
Próximos jogos de hoje¦Próximos partidos de hoy¦Prochains matchs du jour¦Coming up today
Próximos jogos¦Próximos partidos¦Prochains matchs¦Upcoming games
Ver todos no GoloPro¦Ver todos en GoloPro¦Tout voir sur GoloPro¦See all on GoloPro
GoloPro, resultados em direto¦GoloPro, resultados en directo¦GoloPro, résultats en direct¦GoloPro, live scores
Jogos em direto¦Partidos en directo¦Matchs en direct¦Live games
Todos os países¦Todos los países¦Tous les pays¦All countries
Procurar país, liga ou equipa¦Buscar país, liga o equipo¦Chercher un pays, un championnat, une équipe¦Search country, league or team
Notícias de futebol¦Noticias de fútbol¦Actualités football¦Football news
Canal grátis no Telegram¦Canal gratis en Telegram¦Canal Telegram gratuit¦Free Telegram channel
Os jogos do dia no teu telemóvel¦Los partidos del día en tu móvil¦Les matchs du jour sur ton téléphone¦The day's games on your phone
Atualizado todos os dias às 8h¦Actualizado cada día a las 8 h¦Mis à jour chaque jour à 8 h¦Updated every morning
Prognósticos para¦Pronósticos para¦Pronostics pour¦Tips for
hoje e amanhã¦hoy y mañana¦aujourd'hui et demain¦today and tomorrow
Escolhidos por um modelo estatístico a partir dos golos marcados e sofridos, da forma em casa e fora e da classificação. Cada resultado é verificado automaticamente.¦Elegidos por un modelo estadístico a partir de los goles marcados y encajados, la forma en casa y fuera y la clasificación. Cada resultado se verifica automáticamente.¦Choisis par un modèle statistique à partir des buts marqués et encaissés, de la forme à domicile et à l'extérieur et du classement. Chaque résultat est vérifié automatiquement.¦Picked by a statistical model from goals scored and conceded, home and away form and the table. Every result is checked automatically.
Criar conta grátis · 5 moedas¦Crear cuenta gratis · 5 monedas¦Compte gratuit · 5 pièces¦Free account · 5 coins
Ver histórico de acertos¦Ver historial de aciertos¦Voir l'historique¦See our record
prognósticos ativos¦pronósticos activos¦pronostics actifs¦active tips
Novo¦Nuevo¦Nouveau¦New
histórico a começar¦historial recién empezado¦historique tout neuf¦record just starting
ligas hoje¦ligas hoy¦championnats du jour¦leagues today
Destaques do dia¦Destacados del día¦À la une du jour¦Today's highlights
Todos os prognósticos¦Todos los pronósticos¦Tous les pronostics¦All tips
Simples 1 moeda¦Simple 1 moneda¦Simple 1 pièce¦Single 1 coin
Tip do dia 3¦Tip del día 3¦Tip du jour 3¦Tip of the day 3
Combinada: o preço depende dos jogos¦Combinada: el precio depende de los partidos¦Combiné : le prix dépend des matchs¦Acca: price depends on the games
Horas do teu país¦Horas de tu país¦Heures de ton pays¦Times in your time zone
Modelo estatístico, sem garantia de ganhos¦Modelo estadístico, sin garantía de ganancias¦Modèle statistique, sans garantie de gain¦Statistical model, no guaranteed winnings
Cotas: média de várias casas, só para referência, mudam até ao jogo. Não temos ligação a casas de apostas.¦Cuotas: media de varias casas, solo como referencia, cambian hasta el partido. No tenemos relación con casas de apuestas.¦Cotes : moyenne de plusieurs bookmakers, à titre indicatif, elles changent jusqu'au match. Nous n'avons aucun lien avec les bookmakers.¦Odds: average of several bookmakers, for reference only, they change until kick-off. We have no link to any bookmaker.
O ténis está em pausa de fim de época. Os prognósticos voltam em janeiro, com o arranque da época na Austrália.¦El tenis está en pausa de final de temporada. Los pronósticos vuelven en enero, con el inicio de la temporada en Australia.¦Le tennis est en pause de fin de saison. Les pronostics reviennent en janvier, avec la reprise en Australie.¦Tennis is on its end-of-season break. Tips return in January, when the season starts in Australia.
Futebol americano¦Fútbol americano¦Football américain¦American football
Andebol¦Balonmano¦Handball¦Handball
Basebol¦Béisbol¦Baseball¦Baseball
Râguebi¦Rugby¦Rugby¦Rugby
No basquetebol e nos outros desportos escolhemos os favoritos pela cota média de várias casas.¦En baloncesto y en los demás deportes elegimos a los favoritos según la cuota media de varias casas.¦Pour le basket et les autres sports, nous choisissons les favoris selon la cote moyenne de plusieurs bookmakers.¦In basketball and the other sports we pick favourites from the average odds of several bookmakers.
Prognóstico baseado nas cotas, não garante ganhos.¦Pronóstico basado en las cuotas, no garantiza ganancias.¦Pronostic basé sur les cotes, sans garantie de gain.¦Tip based on the odds, winnings not guaranteed.
Ainda não há prognósticos para este desporto. Os próximos saem amanhã às 8h.¦Todavía no hay pronósticos para este deporte. Los próximos salen mañana a las 8 h.¦Pas encore de pronostics pour ce sport. Les prochains sortent demain à 8 h.¦No tips for this sport yet. The next ones are out tomorrow morning.
Jogo dos penáltis¦Juego de penaltis¦Jeu des penalties¦Penalty game
Três falhas e acaba. Quanto mais marcas, mais rápido fica.¦Tres fallos y se acaba. Cuanto más marcas, más rápido va.¦Trois échecs et c'est fini. Plus tu marques, plus ça va vite.¦Three misses and it's over. The more you score, the faster it gets.
Treinar grátis¦Entrenar gratis¦S'entraîner gratuitement¦Practice for free
Jogar a sério · 1 moeda¦Jugar en serio · 1 moneda¦Jouer pour de vrai · 1 pièce¦Play for real · 1 coin
Rematar¦Chutar¦Tirer¦Shoot
Falhas¦Fallos¦Échecs¦Misses
Treino¦Entrenamiento¦Entraînement¦Practice
Escolhe o lado¦Elige el lado¦Choisis le côté¦Pick your side
Escolhe a altura¦Elige la altura¦Choisis la hauteur¦Pick the height
Na gaveta!¦¡Por la escuadra!¦Pleine lucarne !¦Top corner!
Defendeu!¦¡Paró!¦Arrêté !¦Saved!
Ao poste!¦¡Al palo!¦Sur le poteau !¦Off the post!
Para fora!¦¡Fuera!¦À côté !¦Off target!
Fim do jogo¦Fin del juego¦Fin de la partie¦Game over
Os melhores da semana¦Los mejores de la semana¦Les meilleurs de la semaine¦This week's best
Ainda ninguém jogou esta semana.¦Nadie ha jugado todavía esta semana.¦Personne n'a encore joué cette semaine.¦Nobody has played yet this week.
Tu¦Tú¦Toi¦You
Craque¦Crack¦Crack¦Star
Treino: os pontos não contam para a classificação.¦Entrenamiento: los puntos no cuentan para la clasificación.¦Entraînement : les points ne comptent pas pour le classement.¦Practice: points don't count for the ranking.
Como se joga¦Cómo se juega¦Comment jouer¦How to play
Carrega uma vez para parar a mira no lado e outra vez para parar na altura.¦Pulsa una vez para fijar el lado y otra para fijar la altura.¦Appuie une fois pour fixer le côté, puis une autre pour fixer la hauteur.¦Tap once to lock the side and again to lock the height.
Um golo vale 1 ponto. Junto ao poste ou à barra vale 2. No canto de cima vale 3.¦Un gol vale 1 punto. Junto al palo o al larguero vale 2. En la escuadra vale 3.¦Un but vaut 1 point. Près du poteau ou de la barre, 2. Dans la lucarne, 3.¦A goal is worth 1 point. Near the post or the bar, 2. In the top corner, 3.
O jogo é só por diversão: não dá moedas nem prémios. A classificação recomeça todas as segundas-feiras.¦El juego es solo por diversión: no da monedas ni premios. La clasificación empieza de nuevo cada lunes.¦Le jeu est juste pour s'amuser : il ne donne ni pièces ni prix. Le classement repart à zéro chaque lundi.¦The game is just for fun: it gives no coins or prizes. The ranking restarts every Monday.
Não foi possível começar o jogo¦No se pudo empezar el juego¦Impossible de lancer la partie¦Couldn't start the game
Não foi possível guardar os pontos¦No se pudieron guardar los puntos¦Impossible d'enregistrer les points¦Couldn't save your points
Gastar moedas¦Gastar monedas¦Dépenser des pièces¦Spend coins
Jogar¦Jugar¦Jouer¦Play
Cada jogo custa 1 moeda. Recebe moedas grátis com o bónus diário.¦Cada partida cuesta 1 moneda. Consigue monedas gratis con el bono diario.¦Chaque partie coûte 1 pièce. Reçois des pièces gratuites avec le bonus quotidien.¦Each game costs 1 coin. Get free coins with the daily bonus.
Minijogos¦Minijuegos¦Mini-jeux¦Minigames
Escolhe um jogo. O treino é grátis e cada jogo a contar custa 1 moeda.¦Elige un juego. Entrenar es gratis y cada partida que cuenta cuesta 1 moneda.¦Choisis un jeu. L'entraînement est gratuit et chaque partie classée coûte 1 pièce.¦Pick a game. Practice is free and each ranked game costs 1 coin.
Todos os minijogos¦Todos los minijuegos¦Tous les mini-jeux¦All minigames
Jogo dos toques¦Juego de toques¦Jeu des jongles¦Keepy-uppy
Mantém a bola no ar. Três quedas e acaba.¦Mantén el balón en el aire. Tres caídas y se acaba.¦Garde le ballon en l'air. Trois chutes et c'est fini.¦Keep the ball in the air. Three drops and it's over.
Toca na bola quando ela vem a cair. Se tocares de lado, ela foge para o outro lado.¦Toca el balón cuando viene cayendo. Si lo tocas de lado, se va hacia el otro.¦Touche le ballon quand il retombe. Si tu le touches sur un côté, il part de l'autre.¦Tap the ball as it comes down. Tap one side and it flies off to the other.
Cada toque vale 1 ponto. Um toque quase na relva vale 2.¦Cada toque vale 1 punto. Un toque casi en el césped vale 2.¦Chaque touche vaut 1 point. Une touche au ras de la pelouse vaut 2.¦Each touch is worth 1 point. A touch just above the grass is worth 2.
Jogo das fintas¦Juego de regates¦Jeu des dribbles¦Dribble run
Passa pelos defesas sem perder a bola. Três choques e acaba.¦Supera a los defensas sin perder el balón. Tres choques y se acaba.¦Passe les défenseurs sans perdre le ballon. Trois chocs et c'est fini.¦Get past the defenders without losing the ball. Three collisions and it's over.
Usa os botões, as setas do teclado ou toca no lado do campo para onde queres ir.¦Usa los botones, las flechas del teclado o toca el lado del campo al que quieres ir.¦Utilise les boutons, les flèches du clavier ou touche le côté du terrain où tu veux aller.¦Use the buttons, the arrow keys or tap the side of the pitch you want to go to.
Cada linha de defesas que passas vale 1 ponto. Cada estrela vale mais 2.¦Cada línea de defensas que superas vale 1 punto. Cada estrella vale 2 más.¦Chaque ligne de défenseurs passée vaut 1 point. Chaque étoile en vaut 2 de plus.¦Each line of defenders you pass is worth 1 point. Each star adds 2 more.
Jogo das camisolas¦Juego de las camisetas¦Jeu des maillots¦Shirt memory
Decora a ordem das camisolas e repete. Três erros e acaba.¦Memoriza el orden de las camisetas y repítelo. Tres errores y se acaba.¦Mémorise l'ordre des maillots et répète-le. Trois erreurs et c'est fini.¦Memorise the order of the shirts and repeat it. Three mistakes and it's over.
Vê as camisolas que acendem e toca nelas pela mesma ordem.¦Mira las camisetas que se iluminan y tócalas en el mismo orden.¦Regarde les maillots qui s'allument et touche-les dans le même ordre.¦Watch the shirts light up and tap them in the same order.
Cada ronda junta mais uma camisola e vale tantos pontos como as camisolas que tem.¦Cada ronda suma una camiseta más y vale tantos puntos como camisetas tiene.¦Chaque manche ajoute un maillot et vaut autant de points qu'elle a de maillots.¦Each round adds one more shirt and is worth as many points as it has shirts.
Esquerda¦Izquierda¦Gauche¦Left
Direita¦Derecha¦Droite¦Right
Decora¦Memoriza¦Mémorise¦Memorise
Agora tu!¦¡Ahora tú!¦À toi !¦Your turn!
Certo!¦¡Bien!¦Bravo !¦Correct!
Errado!¦¡Mal!¦Raté !¦Wrong!
Caiu!¦¡Se cayó!¦Par terre !¦Dropped!
Perdeste a bola!¦¡Perdiste el balón!¦Ballon perdu !¦Lost the ball!
Golfe¦Golf¦Golf¦Golf
Bowling¦Bolos¦Bowling¦Bowling
Voleibol¦Voleibol¦Volley¦Volleyball
Bola diferente¦Balón diferente¦Balle différente¦Odd ball out
Corrida de barreiras¦Carrera de vallas¦Course de haies¦Hurdles
Natação¦Natación¦Natation¦Swimming
Tiro com arco¦Tiro con arco¦Tir à l'arc¦Archery
Boxe¦Boxeo¦Boxe¦Boxing
Partida rápida¦Salida rápida¦Départ éclair¦Quick start
Esqui¦Esquí¦Ski¦Skiing
Halterofilia¦Halterofilia¦Haltérophilie¦Weightlifting
Surf¦Surf¦Surf¦Surfing
Outros desportos com bola¦Otros deportes con balón¦Autres sports de balle¦Other ball sports
Outros desportos¦Otros deportes¦Autres sports¦Other sports
Três falhas e o jogo acaba.¦Tres fallos y se acaba el juego.¦Trois échecs et la partie est finie.¦Three misses and the game is over.
Boa!¦¡Bien hecho!¦Bien joué !¦Nice!
Perfeito!¦¡Perfecto!¦Parfait !¦Perfect!
Falhou!¦¡Fallo!¦Manqué !¦Missed!
Cedo demais!¦¡Demasiado pronto!¦Trop tôt !¦Too early!
Tarde demais!¦¡Demasiado tarde!¦Trop tard !¦Too late!
Liga de palpites¦Liga de predicciones¦Ligue des pronos¦Prediction league
Adivinha os resultados das grandes ligas e sobe na classificação. É grátis.¦Adivina los resultados de las grandes ligas y sube en la clasificación. Es gratis.¦Devine les scores des grands championnats et grimpe au classement. C'est gratuit.¦Guess the scores in the big leagues and climb the ranking. It's free.
Dar palpites¦Hacer predicciones¦Pronostiquer¦Make predictions
Guardar palpite¦Guardar predicción¦Enregistrer¦Save prediction
Mudar palpite¦Cambiar predicción¦Modifier¦Change prediction
Palpite guardado¦Predicción guardada¦Prono enregistré¦Prediction saved
Menos um golo¦Un gol menos¦Un but de moins¦One goal less
Mais um golo¦Un gol más¦Un but de plus¦One goal more
Os meus palpites¦Mis predicciones¦Mes pronos¦My predictions
O teu palpite¦Tu predicción¦Ton prono¦Your prediction
À espera¦En espera¦En attente¦Waiting
Os teus pontos esta semana¦Tus puntos esta semana¦Tes points cette semaine¦Your points this week
O teu lugar¦Tu puesto¦Ta place¦Your place
Ainda ninguém tem pontos esta semana.¦Nadie tiene puntos todavía esta semana.¦Personne n'a encore de points cette semaine.¦Nobody has points yet this week.
Acertar no resultado certo vale 3 pontos. Acertar só em quem ganha, ou no empate, vale 1 ponto.¦Acertar el resultado exacto vale 3 puntos. Acertar solo quién gana, o el empate, vale 1 punto.¦Le score exact vaut 3 points. Trouver seulement le vainqueur, ou le match nul, vaut 1 point.¦The exact score is worth 3 points. Getting only the winner, or the draw, is worth 1 point.
Podes mudar o teu palpite até à hora do jogo.¦Puedes cambiar tu predicción hasta la hora del partido.¦Tu peux modifier ton prono jusqu'à l'heure du match.¦You can change your prediction until kick-off.
Conta o resultado no fim do jogo, com prolongamento mas sem os penáltis.¦Cuenta el resultado al final del partido, con prórroga pero sin los penaltis.¦C'est le score à la fin du match qui compte, prolongation comprise mais sans les tirs au but.¦The score at the end of the match counts, including extra time but not the shootout.
É só por diversão: não dá moedas nem prémios. A classificação recomeça todas as segundas-feiras.¦Es solo por diversión: no da monedas ni premios. La clasificación vuelve a empezar todos los lunes.¦C'est juste pour le plaisir : pas de pièces ni de lots. Le classement repart à zéro tous les lundis.¦It's just for fun: no coins and no prizes. The ranking starts again every Monday.
Agora não há jogos para dar palpites. Os próximos aparecem aqui sozinhos.¦Ahora no hay partidos para predecir. Los próximos aparecerán aquí solos.¦Aucun match à pronostiquer pour l'instant. Les prochains apparaîtront ici tout seuls.¦There are no matches to predict right now. The next ones will show up here on their own.
Este jogo já começou¦Este partido ya empezó¦Ce match a déjà commencé¦This match has already started
Não foi possível guardar o palpite¦No se pudo guardar la predicción¦Impossible d'enregistrer le prono¦Couldn't save your prediction
Não foi possível abrir a página¦No se pudo abrir la página¦Impossible d'ouvrir la page¦Couldn't open the page
Tipo de jogo¦Tipo de juego¦Type de jeu¦Game type
Aventura e gestão¦Aventura y gestión¦Aventure et gestion¦Adventure and management
Cartas e tabuleiro¦Cartas y tablero¦Cartes et plateau¦Cards and board
Carreira de craque¦Carrera de crack¦Carrière de star¦Star career
Treina, joga e chega a um clube maior em três épocas.¦Entrena, juega y llega a un club mayor en tres temporadas.¦Entraîne-toi, joue et rejoins un plus grand club en trois saisons.¦Train, play and reach a bigger club in three seasons.
Antes de cada jogo escolhes o que treinar. Nos jogos decides se rematas, fintas ou passas.¦Antes de cada partido eliges qué entrenar. En los partidos decides si chutas, regateas o pasas.¦Avant chaque match, tu choisis ton entraînement. En match, tu décides de tirer, dribbler ou passer.¦Before each match you choose what to train. In matches you decide to shoot, dribble or pass.
Os golos valem mais nos clubes maiores. Uma assistência vale 1 ponto e subir de clube vale 5.¦Los goles valen más en los clubes mayores. Una asistencia vale 1 punto y subir de club vale 5.¦Les buts valent plus dans les grands clubs. Une passe décisive vaut 1 point et changer pour un plus grand club en vaut 5.¦Goals are worth more at bigger clubs. An assist is worth 1 point and moving up a club is worth 5.
Campeão do ringue¦Campeón del ring¦Champion du ring¦Ring champion
Combates por turnos, com um lutador que vai ficando mais forte.¦Combates por turnos, con un luchador cada vez más fuerte.¦Des combats au tour par tour avec un boxeur de plus en plus fort.¦Turn-based fights with a fighter who keeps getting stronger.
Vês sempre o que o rival vai fazer a seguir. Ataca, defende ou recupera na altura certa.¦Siempre ves lo que hará el rival. Ataca, defiende o recupérate en el momento justo.¦Tu vois toujours ce que l'adversaire va faire. Attaque, défends ou récupère au bon moment.¦You always see the rival's next move. Attack, defend or recover at the right time.
Cada combate ganho vale 3 pontos e dá uma melhoria. O jogo acaba quando ficas sem vida.¦Cada combate ganado vale 3 puntos y da una mejora. El juego acaba cuando te quedas sin vida.¦Chaque combat gagné vaut 3 points et donne une amélioration. La partie s'arrête quand tu n'as plus de vie.¦Each fight won is worth 3 points and gives an upgrade. The game ends when you run out of health.
Treinador¦Entrenador¦Entraîneur¦Manager
Compra reforços, escolhe a tática e ganha o campeonato.¦Compra refuerzos, elige la táctica y gana la liga.¦Achète des renforts, choisis la tactique et gagne le championnat.¦Buy players, choose the tactics and win the league.
São 14 jornadas contra 7 equipas. Com as vitórias ganhas dinheiro para reforçar a equipa.¦Son 14 jornadas contra 7 equipos. Con las victorias ganas dinero para reforzar el equipo.¦14 journées contre 7 équipes. Les victoires rapportent de l'argent pour renforcer l'équipe.¦There are 14 rounds against 7 teams. Wins earn money to strengthen your team.
Contam os pontos do campeonato. O campeão recebe mais 10, o segundo mais 6 e o terceiro mais 3.¦Cuentan los puntos de la liga. El campeón recibe 10 más, el segundo 6 más y el tercero 3 más.¦Ce sont les points du championnat qui comptent. Le champion reçoit 10 de plus, le deuxième 6 et le troisième 3.¦League points count. The champion gets 10 extra, second place 6 and third place 3.
Duelo de cartas¦Duelo de cartas¦Duel de cartes¦Card duel
Escolhe a melhor carta para bater o rival.¦Elige la mejor carta para ganar al rival.¦Choisis la meilleure carte pour battre l'adversaire.¦Pick the best card to beat your rival.
Cada ronda conta uma qualidade diferente. Joga uma carta com um número maior do que a do rival.¦Cada ronda cuenta una cualidad distinta. Juega una carta con un número mayor que la del rival.¦À chaque manche, une qualité différente compte. Joue une carte plus forte que celle de l'adversaire.¦Each round a different skill counts. Play a card with a higher number than your rival's.
Ganhar vale 1 ponto, ou 2 se for por 20 ou mais. À terceira derrota o jogo acaba.¦Ganar vale 1 punto, o 2 si es por 20 o más. A la tercera derrota se acaba.¦Gagner vaut 1 point, ou 2 avec 20 d'écart ou plus. À la troisième défaite, c'est fini.¦A win is worth 1 point, or 2 if by 20 or more. The third defeat ends the game.
Paciência das bolas¦Solitario de balones¦Solitaire des ballons¦Ball solitaire
Limpa a mesa com cartas de número acima ou abaixo.¦Limpia la mesa con cartas de un número más o menos.¦Vide la table avec des cartes d'un rang au-dessus ou au-dessous.¦Clear the table with cards one higher or one lower.
Toca numa carta que tenha um número logo acima ou logo abaixo da carta de baixo. Se não houver, vira uma do baralho.¦Toca una carta con un número justo por encima o por debajo de la carta de abajo. Si no hay, gira una del mazo.¦Touche une carte juste au-dessus ou juste en dessous de celle du bas. S'il n'y en a pas, retourne une carte de la pioche.¦Tap a card one number above or below the card at the bottom. If there is none, turn one from the deck.
Cada carta vale 1 ponto. A partir da quarta seguida vale 2. Limpar a mesa vale mais 10. São três mãos.¦Cada carta vale 1 punto. Desde la cuarta seguida vale 2. Limpiar la mesa vale 10 más. Son tres manos.¦Chaque carte vaut 1 point, et 2 à partir de la quatrième d'affilée. Vider la table rapporte 10 de plus. Il y a trois manches.¦Each card is worth 1 point, or 2 from the fourth in a row. Clearing the table gives 10 more. There are three hands.
Damas¦Damas¦Dames¦Checkers
O jogo clássico, contra o computador.¦El juego clásico, contra el ordenador.¦Le jeu classique, contre l'ordinateur.¦The classic game, against the computer.
Toca numa peça com círculo amarelo e depois na casa para onde queres ir. É obrigatório comer.¦Toca una ficha con círculo amarillo y luego la casilla a la que quieres ir. Es obligatorio comer.¦Touche un pion cerclé de jaune puis la case où tu veux aller. La prise est obligatoire.¦Tap a piece with a yellow circle, then the square you want. Captures are mandatory.
Cada peça comida vale 1 ponto e ganhar o jogo vale mais 20.¦Cada ficha comida vale 1 punto y ganar la partida vale 20 más.¦Chaque pion pris vaut 1 point et gagner la partie rapporte 20 de plus.¦Each captured piece is worth 1 point and winning gives 20 more.
Quatro em linha¦Cuatro en raya¦Puissance quatre¦Four in a row
Junta quatro bolas seguidas antes do computador.¦Junta cuatro balones seguidos antes que el ordenador.¦Aligne quatre ballons avant l'ordinateur.¦Line up four balls before the computer.
Toca na coluna onde queres largar a bola. Vale na horizontal, na vertical e na diagonal.¦Toca la columna donde quieres soltar el balón. Vale en horizontal, vertical y diagonal.¦Touche la colonne où lâcher le ballon. Ça compte à l'horizontale, à la verticale et en diagonale.¦Tap the column where you want to drop the ball. Horizontal, vertical and diagonal lines count.
Cada vitória vale 3 pontos e um empate vale 1. O computador joga cada vez melhor. À terceira derrota acaba.¦Cada victoria vale 3 puntos y un empate 1. El ordenador juega cada vez mejor. A la tercera derrota se acaba.¦Une victoire vaut 3 points et un nul 1. L'ordinateur joue de mieux en mieux. À la troisième défaite, c'est fini.¦Each win is worth 3 points and a draw 1. The computer keeps getting better. The third defeat ends the game.
Três bolas¦Tres balones¦Trois ballons¦Match three balls
Troca bolas vizinhas e junta três iguais.¦Cambia balones vecinos y junta tres iguales.¦Échange des ballons voisins et aligne trois identiques.¦Swap neighbouring balls and match three.
Arrasta uma bola para o lado, para cima ou para baixo. Só conta se juntares três ou mais iguais.¦Arrastra un balón a un lado, arriba o abajo. Solo cuenta si juntas tres o más iguales.¦Fais glisser un ballon sur le côté, vers le haut ou vers le bas. Ça compte seulement si tu en alignes trois ou plus.¦Drag a ball sideways, up or down. It only counts if you match three or more.
Cada bola vale 1 ponto e as que caem a seguir multiplicam os pontos. Tens 30 jogadas.¦Cada balón vale 1 punto y los que caen después multiplican los puntos. Tienes 30 jugadas.¦Chaque ballon vaut 1 point et les réactions en chaîne multiplient les points. Tu as 30 coups.¦Each ball is worth 1 point and chain reactions multiply the points. You have 30 moves.
Bilhar¦Billar¦Billard¦Pool
Mete as bolas todas nos buracos.¦Mete todas las bolas en las troneras.¦Rentre toutes les billes.¦Pot all the balls.
Puxa para trás, aponta e larga. A linha mostra para onde vai a bola.¦Tira hacia atrás, apunta y suelta. La línea muestra adónde va la bola.¦Tire en arrière, vise et lâche. La ligne montre où va la bille.¦Pull back, aim and release. The line shows where the ball goes.
Cada bola vale 1 ponto e limpar a mesa vale mais 5. É falha meter a bola branca ou dar duas tacadas seguidas sem meter nenhuma.¦Cada bola vale 1 punto y limpiar la mesa vale 5 más. Es fallo meter la bola blanca o dar dos golpes seguidos sin meter ninguna.¦Chaque bille vaut 1 point et vider la table en rapporte 5 de plus. C'est une faute de rentrer la blanche ou de jouer deux coups de suite sans rien rentrer.¦Each ball is worth 1 point and clearing the table gives 5 more. Potting the white ball or two shots in a row without potting is a miss.
Futebol de botões¦Fútbol de botones¦Foot de table à boutons¦Button football
Puxa, aponta e marca golos, uma vez cada um.¦Tira, apunta y marca goles, una vez cada uno.¦Tire, vise et marque, chacun son tour.¦Pull, aim and score, taking turns.
Puxa um dos teus botões para trás, aponta e larga. Depois joga o computador.¦Tira hacia atrás uno de tus botones, apunta y suelta. Luego juega el ordenador.¦Tire un de tes boutons en arrière, vise et lâche. Ensuite, l'ordinateur joue.¦Pull one of your buttons back, aim and release. Then the computer plays.
Cada golo vale 3 pontos. O jogo acaba ao terceiro golo do rival ou ao fim de 30 jogadas.¦Cada gol vale 3 puntos. El juego acaba con el tercer gol del rival o tras 30 jugadas.¦Chaque but vaut 3 points. La partie s'arrête au troisième but adverse ou après 30 coups.¦Each goal is worth 3 points. The game ends at the rival's third goal or after 30 moves.
Assistência!¦¡Asistencia!¦Passe décisive !¦Assist!
Passe cortado!¦¡Pase cortado!¦Passe interceptée !¦Pass intercepted!
Passaste por ele!¦¡Le has regateado!¦Dribble réussi !¦You got past!
Remate¦Disparo¦Tir¦Shooting
Velocidade¦Velocidad¦Vitesse¦Speed
Técnica¦Técnica¦Technique¦Technique
Energia¦Energía¦Énergie¦Energy
Treinar remate¦Entrenar disparo¦Travailler le tir¦Train shooting
Treinar velocidade¦Entrenar velocidad¦Travailler la vitesse¦Train speed
Treinar técnica¦Entrenar técnica¦Travailler la technique¦Train technique
Descansar¦Descansar¦Se reposer¦Rest
Subiste para um clube maior!¦¡Has subido a un club mayor!¦Tu passes dans un plus grand club !¦You moved up to a bigger club!
Fim da época. Escolhe uma ajuda.¦Fin de la temporada. Elige una ayuda.¦Fin de la saison. Choisis un bonus.¦End of the season. Choose a boost.
Botas novas¦Botas nuevas¦Nouvelles chaussures¦New boots
Ginásio¦Gimnasio¦Salle de sport¦Gym
Treinador pessoal¦Entrenador personal¦Coach personnel¦Personal coach
Estás sozinho à frente da baliza!¦¡Estás solo ante la portería!¦Tu es seul face au but !¦You're through on goal!
Tens a bola. O que fazes?¦Tienes el balón. ¿Qué haces?¦Tu as le ballon. Que fais-tu ?¦You have the ball. What do you do?
Fintar¦Regatear¦Dribbler¦Dribble
Passar¦Pasar¦Passer¦Pass
Mais força¦Más fuerza¦Plus de force¦More strength
Mais defesa¦Más defensa¦Plus de défense¦More defence
Mais vida¦Más vida¦Plus de vie¦More health
O rival vai¦Próximo golpe del rival:¦Prochain coup de l'adversaire :¦Rival's next move:
dar um soco¦puñetazo¦coup de poing¦punch
dar um gancho¦gancho¦crochet¦hook
defender-se¦defenderse¦défense¦defend
Soco¦Puñetazo¦Coup de poing¦Punch
Gancho¦Gancho¦Crochet¦Hook
Defender¦Defender¦Défendre¦Defend
Recuperar¦Recuperar¦Récupérer¦Recover
Defesa¦Defensa¦Défense¦Defence
Meio-campo¦Centro del campo¦Milieu¦Midfield
Ataque¦Ataque¦Attaque¦Attack
Atacar¦Atacar¦Attaquer¦Attack
Equilibrar¦Equilibrar¦Équilibrer¦Balance
Derrota!¦¡Derrota!¦Défaite !¦Defeat!
Vitória!¦¡Victoria!¦Victoire !¦Victory!
Empate!¦¡Empate!¦Match nul !¦Draw!
Ver o fim da época¦Ver el final de la temporada¦Voir la fin de la saison¦See the end of the season
Próxima jornada¦Próxima jornada¦Journée suivante¦Next round
Época¦Temporada¦Saison¦Season
Clube¦Club¦Club¦Club
Assistências¦Asistencias¦Passes décisives¦Assists
O que treinas antes do jogo?¦¿Qué entrenas antes del partido?¦Que travailles-tu avant le match ?¦What do you train before the match?
Venceste o combate!¦¡Has ganado el combate!¦Tu as gagné le combat !¦You won the fight!
Escolhe uma melhoria.¦Elige una mejora.¦Choisis une amélioration.¦Choose an upgrade.
Combate¦Combate¦Combat¦Fight
Força¦Fuerza¦Force¦Strength
Fôlego¦Aliento¦Souffle¦Stamina
Jornada¦Jornada¦Journée¦Round
Dinheiro¦Dinero¦Argent¦Money
Lugar¦Puesto¦Place¦Place
A tua equipa¦Tu equipo¦Ton équipe¦Your team
Reforços para a equipa¦Refuerzos para el equipo¦Renforts pour l'équipe¦Signings for your team
Escolhe a tática para começar o jogo.¦Elige la táctica para empezar el partido.¦Choisis la tactique pour commencer le match.¦Choose a tactic to start the match.
O jogo está a decorrer…¦El partido está en juego…¦Le match est en cours…¦The match is being played…
Nesta ronda conta¦En esta ronda cuenta:¦Cette manche se joue sur :¦This round counts:
A carta do rival tem entre¦La carta del rival tiene entre¦La carte adverse vaut entre¦The rival's card is between
e¦y¦et¦and
Limpaste a mesa!¦¡Has limpiado la mesa!¦Table vidée !¦Table cleared!
Sem jogadas¦Sin jugadas¦Plus de coups¦No more moves
Mão¦Mano¦Manche¦Hand
Ganhaste!¦¡Has ganado!¦Gagné !¦You won!
Perdeste!¦¡Has perdido!¦Perdu !¦You lost!
Jogadas¦Jugadas¦Coups¦Moves
Bola branca!¦¡Bola blanca!¦Bille blanche !¦White ball!
Golo do rival!¦¡Gol del rival!¦But adverse !¦Rival scores!
Avisos no telemóvel¦Avisos en el móvil¦Notifications sur le téléphone¦Phone notifications
Sabe quando as tuas equipas jogam e marcam, mesmo com a app fechada. É grátis.¦Entérate cuando tus equipos juegan y marcan, incluso con la app cerrada. Es gratis.¦Sache quand tes équipes jouent et marquent, même avec l'app fermée. C'est gratuit.¦Know when your teams play and score, even with the app closed. It's free.
Escolher equipas¦Elegir equipos¦Choisir mes équipes¦Choose teams
Primeiro, põe o TipsPro no ecrã principal¦Primero, pon TipsPro en la pantalla de inicio¦D'abord, ajoute TipsPro à l'écran d'accueil¦First, add TipsPro to your home screen
No iPhone, os avisos só funcionam com a app no ecrã principal.¦En el iPhone, los avisos solo funcionan con la app en la pantalla de inicio.¦Sur iPhone, les notifications marchent seulement avec l'app sur l'écran d'accueil.¦On iPhone, notifications only work with the app on the home screen.
Depois abre o TipsPro pelo ícone novo e volta a esta página para ligar os avisos.¦Después abre TipsPro con el icono nuevo y vuelve a esta página para activar los avisos.¦Ensuite, ouvre TipsPro avec la nouvelle icône et reviens sur cette page pour activer les notifications.¦Then open TipsPro from the new icon and come back to this page to turn on notifications.
Este navegador não recebe avisos. Experimenta no Chrome, no Edge ou no Firefox.¦Este navegador no recibe avisos. Prueba con Chrome, Edge o Firefox.¦Ce navigateur ne reçoit pas de notifications. Essaie avec Chrome, Edge ou Firefox.¦This browser can't receive notifications. Try Chrome, Edge or Firefox.
Os avisos do TipsPro estão bloqueados neste aparelho. Autoriza-os nas definições e volta a esta página.¦Los avisos de TipsPro están bloqueados en este dispositivo. Permítelos en los ajustes y vuelve a esta página.¦Les notifications de TipsPro sont bloquées sur cet appareil. Autorise-les dans les réglages et reviens sur cette page.¦TipsPro notifications are blocked on this device. Allow them in the settings and come back to this page.
Avisos ligados neste aparelho¦Avisos activados en este dispositivo¦Notifications activées sur cet appareil¦Notifications are on for this device
Podes mudar as equipas quando quiseres. Fica tudo guardado sozinho.¦Puedes cambiar los equipos cuando quieras. Todo se guarda solo.¦Tu peux changer les équipes quand tu veux. Tout s'enregistre tout seul.¦You can change your teams any time. Everything saves by itself.
Desligar avisos¦Desactivar avisos¦Désactiver les notifications¦Turn off notifications
Avisos desligados¦Avisos desactivados¦Notifications désactivées¦Notifications are off
Escolhe as tuas equipas e carrega no botão. O telemóvel pergunta se autorizas.¦Elige tus equipos y pulsa el botón. El móvil te pedirá permiso.¦Choisis tes équipes et appuie sur le bouton. Le téléphone te demandera l'autorisation.¦Choose your teams and tap the button. Your phone will ask for permission.
Ligar avisos¦Activar avisos¦Activer les notifications¦Turn on notifications
O que queres receber¦Qué quieres recibir¦Ce que tu veux recevoir¦What you want to receive
Prognósticos novos, uma vez por dia¦Pronósticos nuevos, una vez al día¦Nouveaux pronostics, une fois par jour¦New tips, once a day
Das equipas que escolheres: jogo quase a começar, golos e resultado final. Os golos podem chegar com alguns minutos de atraso.¦De los equipos que elijas: partido a punto de empezar, goles y resultado final. Los goles pueden llegar con unos minutos de retraso.¦Pour tes équipes : match sur le point de commencer, buts et score final. Les buts peuvent arriver avec quelques minutes de retard.¦For the teams you choose: match about to start, goals and final score. Goals may arrive a few minutes late.
As minhas equipas¦Mis equipos¦Mes équipes¦My teams
Ainda não escolheste nenhuma equipa.¦Todavía no has elegido ningún equipo.¦Tu n'as pas encore choisi d'équipe.¦You haven't chosen any team yet.
Procurar equipa¦Buscar equipo¦Chercher une équipe¦Search for a team
A carregar as equipas…¦Cargando los equipos…¦Chargement des équipes…¦Loading teams…
Avisos ligados. O primeiro chega dentro de um minuto.¦Avisos activados. El primero llega en un minuto.¦Notifications activées. La première arrive d'ici une minute.¦Notifications on. The first one arrives within a minute.
Não foi possível ligar os avisos¦No se han podido activar los avisos¦Impossible d'activer les notifications¦Couldn't turn on notifications
Não foi possível desligar os avisos¦No se han podido desactivar los avisos¦Impossible de désactiver les notifications¦Couldn't turn off notifications
Escolhas guardadas¦Cambios guardados¦Choix enregistrés¦Choices saved
Não foi possível guardar as escolhas¦No se han podido guardar los cambios¦Impossible d'enregistrer les choix¦Couldn't save your choices
Podes escolher até 30 equipas¦Puedes elegir hasta 30 equipos¦Tu peux choisir jusqu'à 30 équipes¦You can choose up to 30 teams
Jogos de desporto, aventura, cartas e tabuleiro para jogares aqui no site. Cada jogo custa 1 moeda e o treino é grátis.¦Juegos de deporte, aventura, cartas y tablero para jugar aquí en la web. Cada partida cuesta 1 moneda y entrenar es gratis.¦Des jeux de sport, d'aventure, de cartes et de plateau à jouer ici sur le site. Chaque partie coûte 1 pièce et l'entraînement est gratuit.¦Sports, adventure, card and board games to play right here on the site. Each game costs 1 coin and practice is free.
Mundos 3D¦Mundos 3D¦Mondes 3D¦3D worlds
Percurso maluco¦Circuito loco¦Parcours fou¦Crazy course
Salta de plataforma em plataforma sem cair.¦Salta de plataforma en plataforma sin caerte.¦Saute de plateforme en plateforme sans tomber.¦Jump from platform to platform without falling.
A lava sobe¦La lava sube¦La lave monte¦Rising lava
Sobe a torre antes que a lava te apanhe.¦Sube la torre antes de que te alcance la lava.¦Grimpe la tour avant que la lave te rattrape.¦Climb the tower before the lava gets you.
Chão de cores¦Suelo de colores¦Sol de couleurs¦Colour floor
Corre para a cor certa antes que o chão caia.¦Corre al color correcto antes de que caiga el suelo.¦Cours vers la bonne couleur avant que le sol tombe.¦Run to the right colour before the floor falls.
Foge dos zombies¦Huye de los zombis¦Fuis les zombies¦Escape the zombies
Apanha as bolas douradas e não te deixes apanhar.¦Coge las bolas doradas y no te dejes atrapar.¦Attrape les boules dorées et ne te fais pas attraper.¦Grab the golden balls and don't get caught.
Constrói o teu estádio¦Construye tu estadio¦Construis ton stade¦Build your stadium
Junta bilhetes e faz crescer o teu estádio.¦Reúne entradas y haz crecer tu estadio.¦Récolte des billets et agrandis ton stade.¦Collect tickets and grow your stadium.
Anda com o comando da esquerda e salta com o botão verde. Arrasta do lado direito para rodar a câmara. No computador usa as setas e a barra de espaço.¦Muévete con el mando de la izquierda y salta con el botón verde. Arrastra en el lado derecho para girar la cámara. En el ordenador usa las flechas y la barra espaciadora.¦Déplace-toi avec la manette de gauche et saute avec le bouton vert. Glisse du côté droit pour tourner la caméra. Sur ordinateur, utilise les flèches et la barre d'espace.¦Move with the stick on the left and jump with the green button. Drag on the right side to turn the camera. On a computer use the arrow keys and the space bar.
Cada plataforma nova vale 1 ponto e cada ponto seguro vale 2. O vermelho elimina e o amarelo desaparece.¦Cada plataforma nueva vale 1 punto y cada punto seguro vale 2. El rojo elimina y el amarillo desaparece.¦Chaque nouvelle plateforme vaut 1 point et chaque point sûr en vaut 2. Le rouge élimine et le jaune disparaît.¦Each new platform is worth 1 point and each safe point is worth 2. Red knocks you out and yellow disappears.
Cada plataforma nova vale 1 ponto e cada plataforma branca vale 2. A lava sobe cada vez mais depressa.¦Cada plataforma nueva vale 1 punto y cada plataforma blanca vale 2. La lava sube cada vez más rápido.¦Chaque nouvelle plateforme vaut 1 point et chaque plateforme blanche en vaut 2. La lave monte de plus en plus vite.¦Each new platform is worth 1 point and each white platform is worth 2. The lava rises faster and faster.
Cada ronda vale 1 ponto e, a partir da décima primeira, vale 2. Tens cada vez menos tempo.¦Cada ronda vale 1 punto y, a partir de la undécima, vale 2. Tienes cada vez menos tiempo.¦Chaque manche vaut 1 point et, à partir de la onzième, 2 points. Tu as de moins en moins de temps.¦Each round is worth 1 point, and 2 from the eleventh on. You get less and less time.
Cada bola dourada vale 1 ponto. Saltar em cima de um zombie vale 2.¦Cada bola dorada vale 1 punto. Saltar encima de un zombi vale 2.¦Chaque boule dorée vaut 1 point. Sauter sur un zombie en vaut 2.¦Each golden ball is worth 1 point. Jumping on a zombie is worth 2.
Tens 2 minutos e meio. Recolhe os bilhetes no círculo amarelo e pisa os círculos verdes para construir. Cada obra vale mais pontos do que a anterior.¦Tienes 2 minutos y medio. Recoge las entradas en el círculo amarillo y pisa los círculos verdes para construir. Cada obra vale más puntos que la anterior.¦Tu as 2 minutes et demie. Récupère les billets dans le cercle jaune et marche sur les cercles verts pour construire. Chaque construction rapporte plus de points que la précédente.¦You have two and a half minutes. Collect tickets on the yellow circle and step on the green circles to build. Each build is worth more points than the last.
Anda à esquerda e salta no botão verde¦Muévete a la izquierda y salta con el verde¦Bouge à gauche, saute avec le bouton vert¦Move on the left, jump with the green button
Corre para esta cor¦Corre a este color¦Cours vers cette couleur¦Run to this colour
Recolhe os bilhetes no amarelo, constrói no verde¦Recoge en el amarillo, construye en el verde¦Récupère sur le jaune, construis sur le vert¦Collect on yellow, build on green
Cuidado com o vermelho!¦¡Cuidado con el rojo!¦Attention au rouge !¦Watch out for red!
Caíste!¦¡Te has caído!¦Tu es tombé !¦You fell!
Ponto seguro!¦¡Punto seguro!¦Point sûr !¦Safe point!
A lava apanhou-te!¦¡La lava te ha alcanzado!¦La lave t'a eu !¦The lava got you!
Apanharam-te!¦¡Te han atrapado!¦Ils t'ont eu !¦They got you!
Lava¦Lava¦Lave¦Lava
Na bilheteira¦En taquilla¦Au guichet¦At the box office
Relvado¦Césped¦Pelouse¦Pitch
Balizas¦Porterías¦Buts¦Goals
Bancada norte¦Grada norte¦Tribune nord¦North stand
Bancada este¦Grada este¦Tribune est¦East stand
Bancada oeste¦Grada oeste¦Tribune ouest¦West stand
Holofotes¦Focos¦Projecteurs¦Floodlights
Loja¦Tienda¦Boutique¦Shop
Ecrã gigante¦Pantalla gigante¦Écran géant¦Giant screen
Estátua¦Estatua¦Statue¦Statue
Cobertura¦Cubierta¦Toit¦Roof
Fogo de artifício¦Fuegos artificiales¦Feux d'artifice¦Fireworks
Mais adeptos¦Más aficionados¦Plus de supporters¦More fans
Molas¦Muelles¦Ressorts¦Springs
Saltas mais alto e mais longe nos Mundos 3D.¦Saltas más alto y más lejos en los Mundos 3D.¦Tu sautes plus haut et plus loin dans les Mondes 3D.¦You jump higher and further in the 3D worlds.
O meu craque¦Mi crack¦Mon champion¦My star player
Evolui o teu equipamento e fica mais forte nos jogos.¦Mejora tu equipamiento y sé más fuerte en los juegos.¦Améliore ton équipement et deviens plus fort dans les jeux.¦Upgrade your gear and get stronger in the games.
Evolui as botas, as luvas, o carro e muito mais com as tuas moedas.¦Mejora las botas, los guantes, el coche y mucho más con tus monedas.¦Améliore les chaussures, les gants, la voiture et bien plus avec tes pièces.¦Upgrade your boots, gloves, car and much more with your coins.
Entra na tua conta para evoluir o teu craque.¦Entra en tu cuenta para mejorar a tu crack.¦Connecte-toi pour améliorer ton champion.¦Log in to upgrade your star player.
Evoluir¦Mejorar¦Améliorer¦Upgrade
Evoluir o craque¦Mejorar a tu crack¦Améliorer ton champion¦Upgrade your player
Botas¦Botas¦Chaussures¦Boots
O guarda-redes rival chega a menos bolas nos livres.¦El portero rival llega a menos balones en los tiros libres.¦Le gardien adverse touche moins de ballons sur les coups francs.¦The rival keeper reaches fewer balls on free kicks.
Luvas¦Guantes¦Gants¦Gloves
Defendes bolas que passam mais longe das mãos.¦Paras balones que pasan más lejos de las manos.¦Tu arrêtes des ballons qui passent plus loin des mains.¦You save balls that pass further from your hands.
Bola de basquete¦Balón de baloncesto¦Ballon de basket¦Basketball
O lançamento perdoa mais os erros de força e de pontaria.¦El tiro perdona más los errores de fuerza y puntería.¦Le tir pardonne mieux les erreurs de force et de visée.¦Your shot forgives more mistakes in power and aim.
Sapatilhas¦Zapatillas¦Baskets¦Running shoes
Ficas protegido mais tempo depois de um choque e a velocidade sobe mais devagar.¦Estás protegido más tiempo tras un choque y la velocidad sube más despacio.¦Tu es protégé plus longtemps après un choc et la vitesse monte plus lentement.¦You stay protected longer after a crash and the speed rises more slowly.
Carro¦Coche¦Voiture¦Car
Passas em espaços mais apertados e ficas protegido mais tempo depois de um choque.¦Pasas por espacios más estrechos y estás protegido más tiempo tras un choque.¦Tu passes dans des espaces plus étroits et tu es protégé plus longtemps après un choc.¦You fit through tighter gaps and stay protected longer after a crash.
Mão firme¦Pulso firme¦Main sûre¦Steady hand
É mais fácil acertar um bloco perfeito.¦Es más fácil acertar un bloque perfecto.¦Il est plus facile de réussir un bloc parfait.¦It is easier to land a perfect block.
Talento¦Talento¦Talent¦Talent
Começas a carreira com mais remate, velocidade e técnica.¦Empiezas la carrera con más tiro, velocidad y técnica.¦Tu commences ta carrière avec plus de tir, de vitesse et de technique.¦You start your career with more shooting, pace and technique.
Começas no ringue com mais força e mais vida.¦Empiezas en el ring con más fuerza y más vida.¦Tu commences sur le ring avec plus de force et de vie.¦You start in the ring with more strength and health.
Nível¦Nivel¦Niveau¦Level
Confirmar¦Confirmar¦Confirmer¦Confirm
No máximo¦Al máximo¦Au maximum¦Maxed out
Usar¦Usar¦Utiliser¦Use
A usar¦En uso¦Utilisée¦In use
As tuas cores¦Tus colores¦Tes couleurs¦Your colours
Para a camisola e o carro dos jogos 3D.¦Para la camiseta y el coche de los juegos 3D.¦Pour le maillot et la voiture des jeux 3D.¦For the shirt and car in the 3D games.
Verde¦Verde¦Vert¦Green
Azul¦Azul¦Bleu¦Blue
Vermelho¦Rojo¦Rouge¦Red
Amarelo¦Amarillo¦Jaune¦Yellow
Roxo¦Morado¦Violet¦Purple
Branco¦Blanco¦Blanc¦White
Preto¦Negro¦Noir¦Black
Dourado¦Dorado¦Doré¦Gold
O preço é sempre o que vês no botão, sem sorte nem surpresas. O que compras fica na tua conta, vale no treino e nas partidas a sério, e não se troca por moedas nem por dinheiro.¦El precio es siempre el que ves en el botón, sin suerte ni sorpresas. Lo que compras se queda en tu cuenta, vale en el entrenamiento y en las partidas en serio, y no se cambia por monedas ni dinero.¦Le prix est toujours celui affiché sur le bouton, sans hasard ni surprise. Ce que tu achètes reste sur ton compte, compte à l'entraînement et en vraie partie, et ne s'échange ni contre des pièces ni contre de l'argent.¦The price is always the one on the button, with no luck and no surprises. What you buy stays in your account, works in practice and ranked games, and can't be exchanged for coins or money.
No pacote mais pequeno, 1 moeda custa cerca de 0,10 €.¦En el paquete más pequeño, 1 moneda cuesta unos 0,10 €.¦Dans le plus petit pack, 1 pièce coûte environ 0,10 €.¦In the smallest pack, 1 coin costs about €0.10.
Não tens moedas suficientes para esta compra.¦No tienes monedas suficientes para esta compra.¦Tu n'as pas assez de pièces pour cet achat.¦You don't have enough coins for this purchase.
Não foi possível comprar¦No se ha podido comprar¦Achat impossible¦The purchase didn't go through
Cor nova!¦¡Color nuevo!¦Nouvelle couleur !¦New colour!
Subiste de nível!¦¡Has subido de nivel!¦Niveau supérieur !¦Level up!
Última falha!¦¡Último fallo!¦Dernière erreur !¦Last miss!
Com a vida extra continuas com os mesmos pontos.¦Con la vida extra sigues con los mismos puntos.¦Avec la vie supplémentaire, tu continues avec les mêmes points.¦With the extra life you carry on with the same points.
Continuar · 1 moeda¦Continuar · 1 moneda¦Continuer · 1 pièce¦Continue · 1 coin
Terminar o jogo¦Terminar el juego¦Finir la partie¦End the game
Evolução nos minijogos¦Mejora en los minijuegos¦Amélioration dans les mini-jeux¦Minigame upgrade
Vida extra¦Vida extra¦Vie supplémentaire¦Extra life
Jogos em 3D¦Juegos en 3D¦Jeux en 3D¦3D games
Jogos da moda¦Juegos de moda¦Jeux à la mode¦Trending games
Livres diretos 3D¦Tiros libres 3D¦Coups francs 3D¦3D free kicks
Passa a barreira e mete a bola ao ângulo.¦Supera la barrera y pon el balón en la escuadra.¦Passe le mur et mets le ballon dans la lucarne.¦Beat the wall and put the ball in the top corner.
Desliza o dedo da bola até ao sítio da baliza onde queres marcar. Se fizeres uma curva, a bola também faz.¦Desliza el dedo desde el balón hasta el punto de la portería donde quieres marcar. Si haces una curva, el balón también.¦Glisse le doigt du ballon jusqu'à l'endroit du but que tu vises. Si tu fais une courbe, le ballon aussi.¦Swipe from the ball to the spot in the goal you are aiming for. If you draw a curve, the ball curves too.
Um golo vale 1 ponto, junto ao poste ou à barra vale 2 e ao ângulo vale 3.¦Un gol vale 1 punto, junto al poste o al larguero vale 2 y en la escuadra vale 3.¦Un but vaut 1 point, près du poteau ou de la barre 2 et dans la lucarne 3.¦A goal is worth 1 point, close to the post or bar 2, and in the top corner 3.
Guarda-redes 3D¦Portero 3D¦Gardien de but 3D¦3D goalkeeper
Tu és o guarda-redes. Defende com as luvas.¦Tú eres el portero. Para con los guantes.¦Tu es le gardien. Arrête les tirs avec les gants.¦You are the goalkeeper. Save with your gloves.
Arrasta as luvas para o sítio por onde a bola vai entrar.¦Arrastra los guantes hasta donde va a entrar el balón.¦Fais glisser les gants là où le ballon va entrer.¦Drag the gloves to where the ball is going in.
Cada defesa vale 1 ponto e agarrar a bola vale 2. Os remates ficam cada vez mais rápidos.¦Cada parada vale 1 punto y atrapar el balón vale 2. Los tiros son cada vez más rápidos.¦Chaque arrêt vaut 1 point et capter le ballon 2. Les tirs sont de plus en plus rapides.¦Each save is worth 1 point and catching the ball 2. The shots get faster and faster.
Basquetebol 3D¦Baloncesto 3D¦Basket 3D¦3D basketball
Lança com força certa, com tabela e aro a sério.¦Lanza con la fuerza justa, con tablero y aro de verdad.¦Tire avec la bonne force, avec un vrai panneau et un vrai cercle.¦Shoot with the right power, with a real backboard and rim.
Desliza para cima e larga. Quanto mais longo, mais força. A zona verde da barra mostra a força certa.¦Desliza hacia arriba y suelta. Cuanto más largo, más fuerza. La zona verde de la barra marca la fuerza justa.¦Glisse vers le haut et relâche. Plus c'est long, plus c'est fort. La zone verte de la barre montre la bonne force.¦Swipe up and let go. The longer the swipe, the more power. The green zone on the bar shows the right power.
Um cesto vale 2 pontos. Se entrar sem tocar em nada, vale 3.¦Una canasta vale 2 puntos. Si entra sin tocar nada, vale 3.¦Un panier vaut 2 points. S'il rentre sans rien toucher, il en vaut 3.¦A basket is worth 2 points. If it goes in without touching anything, 3.
Corrida no estádio 3D¦Carrera en el estadio 3D¦Course au stade 3D¦3D stadium run
Corre, salta e escorrega sem parar.¦Corre, salta y deslízate sin parar.¦Cours, saute et glisse sans t'arrêter.¦Run, jump and slide without stopping.
Desliza para os lados para mudar de faixa, para cima para saltar e para baixo para escorregar.¦Desliza a los lados para cambiar de carril, hacia arriba para saltar y hacia abajo para deslizarte.¦Glisse sur les côtés pour changer de couloir, vers le haut pour sauter et vers le bas pour glisser.¦Swipe sideways to change lanes, up to jump and down to slide.
Cada obstáculo passado vale 1 ponto e cada bola dourada também. À terceira queda o jogo acaba.¦Cada obstáculo superado vale 1 punto y cada balón dorado también. A la tercera caída se acaba el juego.¦Chaque obstacle passé vaut 1 point et chaque ballon doré aussi. À la troisième chute, la partie est finie.¦Each obstacle passed is worth 1 point and so is each golden ball. The third crash ends the game.
Corrida de carros 3D¦Carrera de coches 3D¦Course de voitures 3D¦3D car racing
Ultrapassa todos no meio do trânsito.¦Adelanta a todos en medio del tráfico.¦Double tout le monde dans la circulation.¦Overtake everyone in the traffic.
Arrasta o dedo para os lados para guiar. O carro acelera sozinho.¦Arrastra el dedo a los lados para conducir. El coche acelera solo.¦Glisse le doigt sur les côtés pour conduire. La voiture accélère toute seule.¦Drag your finger sideways to steer. The car speeds up by itself.
Cada ultrapassagem vale 1 ponto e, se passares mesmo ao lado, vale 2. Ao terceiro choque o jogo acaba.¦Cada adelantamiento vale 1 punto y, si pasas muy cerca, vale 2. Al tercer choque se acaba el juego.¦Chaque dépassement vaut 1 point et 2 si tu passes tout près. Au troisième choc, la partie est finie.¦Each overtake is worth 1 point, or 2 if you pass really close. The third crash ends the game.
Torre 3D¦Torre 3D¦Tour 3D¦3D tower
Empilha os blocos o mais alto que conseguires.¦Apila los bloques lo más alto que puedas.¦Empile les blocs le plus haut possible.¦Stack the blocks as high as you can.
Toca quando o bloco estiver mesmo por cima da torre. O que ficar de fora cai.¦Toca cuando el bloque esté justo encima de la torre. Lo que sobresale se cae.¦Touche quand le bloc est juste au-dessus de la tour. Ce qui dépasse tombe.¦Tap when the block is right above the tower. Whatever sticks out falls off.
Cada bloco vale 1 ponto e um perfeito vale 2. Quatro perfeitos seguidos fazem a torre crescer.¦Cada bloque vale 1 punto y uno perfecto vale 2. Cuatro perfectos seguidos hacen crecer la torre.¦Chaque bloc vaut 1 point et un parfait 2. Quatre parfaits de suite élargissent la tour.¦Each block is worth 1 point and a perfect one 2. Four perfects in a row make the tower wider.
Junta as bolas¦Junta las bolas¦Fusion de balles¦Merge the balls
Duas bolas iguais fazem uma maior.¦Dos bolas iguales forman una más grande.¦Deux balles identiques en font une plus grande.¦Two matching balls make a bigger one.
Arrasta para escolher o sítio e larga a bola. Quando duas iguais se tocam, juntam-se numa maior.¦Arrastra para elegir el sitio y suelta la bola. Cuando dos iguales se tocan, se unen en una más grande.¦Glisse pour choisir l'endroit et lâche la balle. Quand deux identiques se touchent, elles en forment une plus grande.¦Drag to choose the spot and drop the ball. When two matching balls touch, they merge into a bigger one.
Quanto maior a bola nova, mais pontos. O jogo acaba quando as bolas passam a linha de cima.¦Cuanto más grande la bola nueva, más puntos. El juego acaba cuando las bolas pasan la línea de arriba.¦Plus la nouvelle balle est grande, plus tu marques. La partie finit quand les balles dépassent la ligne du haut.¦The bigger the new ball, the more points. The game ends when the balls go over the top line.
Blocos¦Bloques¦Blocs¦Blocks
Encaixa as peças e limpa linhas.¦Encaja las piezas y limpia líneas.¦Place les pièces et efface des lignes.¦Fit the pieces and clear lines.
Arrasta uma peça para o campo. Uma linha ou uma coluna cheia desaparece.¦Arrastra una pieza al campo. Una fila o una columna llena desaparece.¦Fais glisser une pièce sur le terrain. Une ligne ou une colonne pleine disparaît.¦Drag a piece onto the board. A full row or column disappears.
Cada peça vale 1 ponto e cada linha vale 5. Várias linhas de uma vez ou seguidas valem mais.¦Cada pieza vale 1 punto y cada línea vale 5. Varias líneas a la vez o seguidas valen más.¦Chaque pièce vaut 1 point et chaque ligne 5. Plusieurs lignes d'un coup ou à la suite valent plus.¦Each piece is worth 1 point and each line 5. Several lines at once or in a row are worth more.
Junta números iguais até chegares a 2048.¦Junta números iguales hasta llegar a 2048.¦Assemble les nombres identiques jusqu'à 2048.¦Join matching numbers until you reach 2048.
Desliza para um dos lados e todas as peças andam. Duas iguais juntam-se numa só.¦Desliza hacia un lado y todas las piezas se mueven. Dos iguales se unen en una sola.¦Glisse dans une direction et toutes les cases bougent. Deux identiques n'en font plus qu'une.¦Swipe in any direction and all the tiles move. Two matching ones become one.
Quanto maior o número que fazes, mais pontos. O jogo acaba quando não há mais jogadas.¦Cuanto mayor el número que formas, más puntos. El juego acaba cuando no quedan jugadas.¦Plus le nombre obtenu est grand, plus tu marques. La partie finit quand il n'y a plus de coup possible.¦The bigger the number you make, the more points. The game ends when there are no moves left.
Cobra¦Serpiente¦Serpent¦Snake
Come as bolas e cresce sem bater.¦Come los balones y crece sin chocar.¦Mange les ballons et grandis sans te cogner.¦Eat the balls and grow without crashing.
Desliza o dedo para virar a cobra. Não batas nas paredes nem em ti.¦Desliza el dedo para girar la serpiente. No choques con las paredes ni contigo.¦Glisse le doigt pour faire tourner le serpent. Ne touche ni les murs ni toi-même.¦Swipe to turn the snake. Don't hit the walls or yourself.
Cada bola vale 1 ponto e a dourada vale 3, mas desaparece depressa. À terceira batida o jogo acaba.¦Cada balón vale 1 punto y el dorado vale 3, pero desaparece rápido. Al tercer choque se acaba el juego.¦Chaque ballon vaut 1 point et le doré 3, mais il disparaît vite. Au troisième choc, la partie est finie.¦Each ball is worth 1 point and the golden one 3, but it disappears quickly. The third crash ends the game.
Este aparelho não mostra jogos em 3D¦Este dispositivo no muestra juegos en 3D¦Cet appareil n'affiche pas les jeux en 3D¦This device can't show 3D games
Na barreira!¦¡En la barrera!¦Dans le mur !¦Into the wall!
Desliza da bola até à baliza¦Desliza del balón a la portería¦Glisse du ballon vers le but¦Swipe from the ball to the goal
Agarrou!¦¡Atrapada!¦Capté !¦Caught!
Desliza para cima para lançar¦Desliza hacia arriba para lanzar¦Glisse vers le haut pour tirer¦Swipe up to shoot
Choque!¦¡Choque!¦Choc !¦Crash!
Desliza para os lados, para cima e para baixo¦Desliza a los lados, arriba y abajo¦Glisse sur les côtés, en haut et en bas¦Swipe sideways, up and down
Por pouco! +2¦¡Por poco! +2¦De justesse ! +2¦Close one! +2
Arrasta para guiar¦Arrastra para conducir¦Glisse pour conduire¦Drag to steer
Toca para largar¦Toca para soltar¦Touche pour lâcher¦Tap to drop
Nova bola!¦¡Bola nueva!¦Nouvelle balle !¦New ball!
A seguir¦Siguiente¦Suivant¦Next
Cheio!¦¡Lleno!¦Plein !¦Full!
Combo!¦¡Combo!¦Combo !¦Combo!
Sem espaço!¦¡Sin espacio!¦Plus de place !¦No space!
Chegaste a 2048!¦¡Has llegado a 2048!¦Tu as atteint 2048 !¦You reached 2048!
Bateste!¦¡Has chocado!¦Tu t'es cogné !¦You crashed!
Acerta no cesto antes de falhares três vezes.¦Encesta antes de fallar tres veces.¦Marque des paniers avant de rater trois fois.¦Score baskets before you miss three times.
Carrega e mantém para dar força. Larga quando a linha apontar ao cesto. Cada cesto vale 2 pontos e um perfeito vale 3.¦Mantén pulsado para dar fuerza. Suelta cuando la línea apunte al aro. Cada canasta vale 2 puntos y una perfecta vale 3.¦Reste appuyé pour doser la force. Relâche quand la ligne vise le panier. Chaque panier vaut 2 points et un parfait en vaut 3.¦Press and hold to build power. Release when the line points at the hoop. Each basket is worth 2 points and a perfect one 3.
Devolve todas as bolas. A velocidade aumenta sempre.¦Devuelve todas las pelotas. La velocidad aumenta siempre.¦Renvoie toutes les balles. La vitesse augmente toujours.¦Return every ball. It keeps getting faster.
Arrasta a raquete com o dedo, com o rato ou com as setas. Cada devolução vale 1 ponto.¦Mueve la raqueta con el dedo, el ratón o las flechas. Cada devolución vale 1 punto.¦Déplace la raquette avec le doigt, la souris ou les flèches. Chaque renvoi vaut 1 point.¦Move the racket with your finger, the mouse or the arrow keys. Each return is worth 1 point.
Mete a bola no buraco à primeira tacada.¦Mete la bola en el hoyo al primer golpe.¦Mets la balle dans le trou du premier coup.¦Sink the ball with a single putt.
Puxa para trás, aponta e larga. A areia trava a bola. Cada buraco vale 1 ponto e os difíceis valem 2.¦Tira hacia atrás, apunta y suelta. La arena frena la bola. Cada hoyo vale 1 punto y los difíciles valen 2.¦Tire en arrière, vise et relâche. Le sable freine la balle. Chaque trou vaut 1 point et les difficiles en valent 2.¦Pull back, aim and release. Sand slows the ball. Each hole is worth 1 point and the hard ones 2.
Derruba pelo menos 6 pinos em cada lançamento.¦Derriba al menos 6 bolos en cada lanzamiento.¦Fais tomber au moins 6 quilles à chaque lancer.¦Knock down at least 6 pins with every throw.
Toca uma vez para escolher o sítio e outra para a direção. De 6 a 7 pinos vale 1 ponto, 8 ou 9 vale 2 e um strike vale 3.¦Toca una vez para elegir el sitio y otra para la dirección. De 6 a 7 bolos vale 1 punto, 8 o 9 vale 2 y un strike vale 3.¦Touche une fois pour choisir la place et une autre pour la direction. De 6 à 7 quilles vaut 1 point, 8 ou 9 vaut 2 et un strike vaut 3.¦Tap once to choose the spot and again for the direction. 6 or 7 pins are worth 1 point, 8 or 9 are worth 2 and a strike 3.
Bate na bola no momento certo.¦Golpea el balón en el momento justo.¦Frappe le ballon au bon moment.¦Hit the ball at the right moment.
Toca na bola quando o aro lhe chega. Cada toque vale 1 ponto e um perfeito vale 2.¦Toca el balón cuando el aro llegue a él. Cada toque vale 1 punto y uno perfecto vale 2.¦Touche le ballon quand l'anneau l'atteint. Chaque touche vaut 1 point et une parfaite en vaut 2.¦Tap the ball when the ring reaches it. Each hit is worth 1 point and a perfect one 2.
Chuta entre os postes e conta com o vento.¦Patea entre los postes y cuenta con el viento.¦Tire entre les poteaux en tenant compte du vent.¦Kick between the posts and allow for the wind.
O vento desvia a bola para o lado da seta. Toca quando a mira estiver no sítio certo. Cada pontapé vale 2 pontos e ao centro vale 3.¦El viento desvía el balón hacia donde apunta la flecha. Toca cuando la mira esté en el sitio justo. Cada patada vale 2 puntos y al centro vale 3.¦Le vent dévie le ballon du côté de la flèche. Touche quand le viseur est au bon endroit. Chaque tir réussi vaut 2 points et au centre il en vaut 3.¦The wind pushes the ball the way the arrow points. Tap when the aim is in the right place. Each kick is worth 2 points and one down the middle 3.
Encontra a bola que não é igual às outras.¦Encuentra el balón que no es igual a los demás.¦Trouve la balle qui n'est pas comme les autres.¦Find the ball that doesn't match the others.
Toca na bola diferente antes de o tempo acabar. Cada uma vale 1 ponto e, se fores rápido, 2.¦Toca el balón diferente antes de que se acabe el tiempo. Cada uno vale 1 punto y, si eres rápido, 2.¦Touche la balle différente avant la fin du temps. Chacune vaut 1 point et, si tu es rapide, 2.¦Tap the odd ball before time runs out. Each one is worth 1 point, or 2 if you are quick.
Defende a baliza de todos os remates.¦Defiende la portería de todos los tiros.¦Défends le but contre tous les tirs.¦Defend the goal from every shot.
Toca na parte da baliza para onde vai o disco. Cada defesa vale 1 ponto e, se fores rápido, 2.¦Toca la parte de la portería a la que va el disco. Cada parada vale 1 punto y, si eres rápido, 2.¦Touche la partie du but où va le palet. Chaque arrêt vaut 1 point et, si tu es rapide, 2.¦Tap the part of the goal the puck is heading for. Each save is worth 1 point, or 2 if you are quick.
Salta todas as barreiras sem tropeçar.¦Salta todas las vallas sin tropezar.¦Saute toutes les haies sans trébucher.¦Jump every hurdle without tripping.
Toca no ecrã para saltar. Cada barreira vale 1 ponto e a corrida fica cada vez mais rápida.¦Toca la pantalla para saltar. Cada valla vale 1 punto y la carrera es cada vez más rápida.¦Touche l'écran pour sauter. Chaque haie vaut 1 point et la course va de plus en plus vite.¦Tap the screen to jump. Each hurdle is worth 1 point and the race keeps speeding up.
Dá as braçadas no ritmo certo.¦Da las brazadas al ritmo justo.¦Nage en rythme.¦Swim to the right rhythm.
Toca no lado esquerdo ou direito quando a seta passar na linha. Cada braçada vale 1 ponto e uma perfeita vale 2.¦Toca el lado izquierdo o derecho cuando la flecha pase por la línea. Cada brazada vale 1 punto y una perfecta vale 2.¦Touche le côté gauche ou droit quand la flèche passe sur la ligne. Chaque mouvement vaut 1 point et un parfait en vaut 2.¦Tap the left or right side as the arrow crosses the line. Each stroke is worth 1 point and a perfect one 2.
Acerta no alvo com a mira sempre a mexer.¦Acierta en la diana con la mira siempre en movimiento.¦Touche la cible avec un viseur toujours en mouvement.¦Hit the target while your aim keeps moving.
Toca para disparar. O amarelo vale 3 pontos, o vermelho 2 e o resto do alvo 1.¦Toca para disparar. El amarillo vale 3 puntos, el rojo 2 y el resto de la diana 1.¦Touche pour tirer. Le jaune vaut 3 points, le rouge 2 et le reste de la cible 1.¦Tap to shoot. Yellow is worth 3 points, red 2 and the rest of the target 1.
Bate nas luvas amarelas e deixa as vermelhas.¦Golpea los guantes amarillos y deja los rojos.¦Frappe les gants jaunes et laisse les rouges.¦Hit the yellow gloves and leave the red ones.
Toca na luva amarela antes de o círculo acabar. Cada uma vale 1 ponto. Tocar numa vermelha é falha.¦Toca el guante amarillo antes de que se acabe el círculo. Cada uno vale 1 punto. Tocar uno rojo es fallo.¦Touche le gant jaune avant la fin du cercle. Chacun vaut 1 point. Toucher un rouge est un échec.¦Tap the yellow glove before the circle runs out. Each one is worth 1 point. Tapping a red one is a miss.
Arranca quando as luzes se apagarem.¦Arranca cuando se apaguen las luces.¦Démarre quand les feux s'éteignent.¦Go when the lights go out.
Espera que as cinco luzes se apaguem e toca logo. Quanto mais rápido fores, mais pontos ganhas, até 3. Tocar antes é falha.¦Espera a que se apaguen las cinco luces y toca enseguida. Cuanto más rápido seas, más puntos ganas, hasta 3. Tocar antes es fallo.¦Attends que les cinq feux s'éteignent et touche aussitôt. Plus tu es rapide, plus tu gagnes de points, jusqu'à 3. Toucher avant est un échec.¦Wait for the five lights to go out, then tap at once. The faster you are, the more points you get, up to 3. Tapping early is a miss.
Desce a montanha e passa entre as bandeiras.¦Baja la montaña y pasa entre las banderas.¦Descends la montagne et passe entre les drapeaux.¦Ski down the mountain and pass between the flags.
Arrasta o dedo ou o rato, ou usa as setas, para guiar. Cada porta vale 1 ponto.¦Arrastra el dedo o el ratón, o usa las flechas, para guiar. Cada puerta vale 1 punto.¦Glisse le doigt ou la souris, ou utilise les flèches, pour te diriger. Chaque porte vaut 1 point.¦Drag your finger or the mouse, or use the arrow keys, to steer. Each gate is worth 1 point.
Aguenta a barra direita o máximo de tempo.¦Mantén la barra recta todo el tiempo que puedas.¦Garde la barre droite le plus longtemps possible.¦Keep the bar level for as long as you can.
Toca no lado que está mais alto para o baixar. Cada segundo vale 1 ponto.¦Toca el lado que está más alto para bajarlo. Cada segundo vale 1 punto.¦Touche le côté le plus haut pour le faire descendre. Chaque seconde vaut 1 point.¦Tap the higher side to bring it down. Each second is worth 1 point.
Passa entre as rochas sem bater.¦Pasa entre las rocas sin chocar.¦Passe entre les rochers sans les toucher.¦Ride between the rocks without crashing.
Carrega e mantém para subir, larga para descer. Cada passagem vale 1 ponto.¦Mantén pulsado para subir, suelta para bajar. Cada paso vale 1 punto.¦Reste appuyé pour monter, relâche pour descendre. Chaque passage vaut 1 point.¦Press and hold to go up, release to go down. Each gap is worth 1 point.
Como funciona¦Cómo funciona¦Comment ça marche¦How it works
Cria conta grátis¦Crea una cuenta gratis¦Crée un compte gratuit¦Create a free account
Recebes 5 moedas para começar e mais 2 todos os dias com o bónus diário.¦Recibes 5 monedas para empezar y 2 más cada día con el bono diario.¦Tu reçois 5 pièces pour commencer et 2 de plus chaque jour avec le bonus quotidien.¦You get 5 coins to start and 2 more every day with the daily bonus.
Abre os prognósticos¦Abre los pronósticos¦Ouvre les pronostics¦Open the tips
Simples por 1 moeda, Tip do dia por 3. O preço da combinada depende dos jogos que tem e aparece no botão.¦Simple por 1 moneda, Tip del día por 3. El precio de la combinada depende de los partidos que tiene y aparece en el botón.¦Simple pour 1 pièce, Tip du jour pour 3. Le prix du combiné dépend de ses matchs et s'affiche sur le bouton.¦Singles cost 1 coin, the Tip of the day 3. The acca price depends on its games and is shown on the button.
Ou VIP com tudo aberto.¦O VIP con todo abierto.¦Ou le VIP, avec tout ouvert.¦Or go VIP with everything open.
Acompanha os resultados¦Sigue los resultados¦Suis les résultats¦Follow the results
Cada jogo é marcado sozinho como acertou ou falhou e fica no histórico público.¦Cada partido se marca solo como acertado o fallado y queda en el historial público.¦Chaque match est marqué tout seul gagné ou perdu et reste dans l'historique public.¦Each game is marked won or lost automatically and stays in the public history.
Prognósticos novos todos os dias¦Pronósticos nuevos cada día¦Nouveaux pronostics chaque jour¦New tips every day
Histórico público e verificado¦Historial público y verificado¦Historique public et vérifié¦Public, verified record
Pagamento seguro com Stripe¦Pago seguro con Stripe¦Paiement sécurisé avec Stripe¦Secure payment with Stripe
Cancelas o VIP quando quiseres¦Cancelas el VIP cuando quieras¦VIP résiliable à tout moment¦Cancel VIP anytime
Leva o TipsPro no bolso¦Lleva TipsPro en el bolsillo¦TipsPro dans ta poche¦TipsPro in your pocket
Instala a app no telemóvel e abre os prognósticos do dia num toque. É leve, não ocupa espaço e atualiza sozinha.¦Instala la app en el móvil y abre los pronósticos del día con un toque. Es ligera, no ocupa espacio y se actualiza sola.¦Installe l'app sur ton téléphone et ouvre les pronostics du jour d'un geste. Légère, elle ne prend pas de place et se met à jour toute seule.¦Install the app on your phone and open the day's tips in one tap. It is light, takes no space and updates itself.
A app na Google Play está a caminho¦La app en Google Play está en camino¦L'app arrive sur Google Play¦The Google Play app is on its way
Em breve na¦Pronto en¦Bientôt sur¦Coming soon to
Histórico de resultados¦Historial de resultados¦Historique des résultats¦Results history
Todos os prognósticos fechados ficam públicos e gratuitos.¦Todos los pronósticos cerrados son públicos y gratuitos.¦Tous les pronostics terminés sont publics et gratuits.¦All settled tips are public and free.
Acertos no total¦Aciertos en total¦Total des réussites¦Total wins
Data¦Fecha¦Date¦Date
Jogo¦Partido¦Match¦Game
Jogos¦Partidos¦Matchs¦Played
Resultado¦Resultado¦Résultat¦Result
Ainda sem resultados. Os jogos de hoje e de amanhã aparecem aqui sozinhos quando acabarem.¦Todavía sin resultados. Los partidos de hoy y de mañana aparecen aquí solos cuando terminen.¦Pas encore de résultats. Les matchs d'aujourd'hui et de demain apparaîtront ici tout seuls une fois terminés.¦No results yet. Today's and tomorrow's games will show up here once they finish.
Cria uma conta grátis e recebe 5 moedas para desbloquear prognósticos.¦Crea una cuenta gratis y recibe 5 monedas para desbloquear pronósticos.¦Crée un compte gratuit et reçois 5 pièces pour débloquer des pronostics.¦Create a free account and get 5 coins to unlock tips.
As compras de moedas e VIP estão em pausa por agora. Podes continuar a ganhar moedas grátis aqui em baixo.¦Las compras de monedas y VIP están en pausa por ahora. Puedes seguir ganando monedas gratis aquí abajo.¦Les achats de pièces et le VIP sont en pause pour l'instant. Tu peux toujours gagner des pièces gratuites ci-dessous.¦Coin and VIP purchases are paused for now. You can still earn free coins below.
Todos os prognósticos abertos durante 30 dias.¦Todos los pronósticos abiertos durante 30 días.¦Tous les pronostics ouverts pendant 30 jours.¦All tips open for 30 days.
Ativo¦Activo¦Actif¦Active
Comprar¦Comprar¦Acheter¦Buy
Tens o VIP ativo.¦Tienes el VIP activo.¦Ton VIP est actif.¦Your VIP is active.
Já tens VIP?¦¿Ya tienes VIP?¦Déjà VIP ?¦Already VIP?
Gerir ou cancelar o VIP¦Gestionar o cancelar el VIP¦Gérer ou résilier le VIP¦Manage or cancel VIP
(entra com o email que usaste no pagamento; o VIP fica ativo até ao fim do mês já pago).¦(entra con el email que usaste en el pago; el VIP sigue activo hasta el final del mes ya pagado).¦(connecte-toi avec l'e-mail utilisé pour le paiement ; le VIP reste actif jusqu'à la fin du mois déjà payé).¦(log in with the email you paid with; VIP stays active until the end of the month already paid).
Moedas grátis¦Monedas gratis¦Pièces gratuites¦Free coins
Bónus diário¦Bono diario¦Bonus quotidien¦Daily bonus
Bónus de boas-vindas¦Bono de bienvenida¦Bonus de bienvenue¦Welcome bonus
Subscrição VIP (30 dias)¦Suscripción VIP (30 días)¦Abonnement VIP (30 jours)¦VIP subscription (30 days)
+2 moedas por dia¦+2 monedas al día¦+2 pièces par jour¦+2 coins a day
+2 moedas¦+2 monedas¦+2 pièces¦+2 coins
Volta amanhã¦Vuelve mañana¦Reviens demain¦Back tomorrow
Receber¦Recibir¦Recevoir¦Claim
Convidar amigos¦Invitar a amigos¦Inviter des amis¦Invite friends
Partilha o TipsPro com quem gosta de desporto¦Comparte TipsPro con quien le guste el deporte¦Partage TipsPro avec ceux qui aiment le sport¦Share TipsPro with people who love sport
Copiar convite¦Copiar invitación¦Copier l'invitation¦Copy invite
Movimentos¦Movimientos¦Mouvements¦Activity
Sem movimentos.¦Sin movimientos.¦Aucun mouvement.¦No activity.
A minha conta¦Mi cuenta¦Mon compte¦My account
Podes apagar a conta quando quiseres. As moedas, os movimentos e os prognósticos abertos são apagados para sempre.¦Puedes borrar la cuenta cuando quieras. Las monedas, los movimientos y los pronósticos abiertos se borran para siempre.¦Tu peux supprimer ton compte quand tu veux. Les pièces, les mouvements et les pronostics ouverts sont effacés définitivement.¦You can delete your account anytime. Coins, activity and opened tips are erased for good.
Apagar a minha conta¦Borrar mi cuenta¦Supprimer mon compte¦Delete my account
Criar conta¦Crear cuenta¦Créer un compte¦Sign up
Entra para usar as tuas moedas.¦Entra para usar tus monedas.¦Connecte-toi pour utiliser tes pièces.¦Log in to use your coins.
Conta grátis com 5 moedas de boas-vindas.¦Cuenta gratis con 5 monedas de bienvenida.¦Compte gratuit avec 5 pièces de bienvenue.¦Free account with 5 welcome coins.
Email¦Email¦E-mail¦Email
Palavra-passe¦Contraseña¦Mot de passe¦Password
Não tenho conta¦No tengo cuenta¦Je n'ai pas de compte¦I have no account
Já tenho conta¦Ya tengo cuenta¦J'ai déjà un compte¦I have an account
Email ou palavra-passe errados.¦Email o contraseña incorrectos.¦E-mail ou mot de passe incorrect.¦Wrong email or password.
Já existe uma conta com este email.¦Ya existe una cuenta con este email.¦Un compte existe déjà avec cet e-mail.¦An account with this email already exists.
Confirma primeiro o teu email (vê a caixa de correio).¦Confirma primero tu email (mira tu buzón).¦Confirme d'abord ton e-mail (regarde ta boîte de réception).¦Confirm your email first (check your inbox).
Demasiadas tentativas. Tenta daqui a pouco.¦Demasiados intentos. Prueba dentro de un rato.¦Trop de tentatives. Réessaie dans un moment.¦Too many attempts. Try again shortly.
A palavra-passe tem de ter pelo menos 6 caracteres.¦La contraseña debe tener al menos 6 caracteres.¦Le mot de passe doit contenir au moins 6 caractères.¦The password must have at least 6 characters.
Algo correu mal. Tenta outra vez.¦Algo ha salido mal. Inténtalo de nuevo.¦Une erreur est survenue. Réessaie.¦Something went wrong. Try again.
Faltam moedas¦Faltan monedas¦Pas assez de pièces¦Not enough coins
Ver moedas¦Ver monedas¦Voir les pièces¦See coins
Não tens moedas suficientes¦No tienes monedas suficientes¦Tu n'as pas assez de pièces¦You don't have enough coins
Não foi possível desbloquear¦No se ha podido desbloquear¦Impossible de débloquer¦Could not unlock
Assinar VIP¦Suscribirse al VIP¦S'abonner au VIP¦Get VIP
Total:¦Total:¦Total :¦Total:
por mês, cancelas quando quiseres¦al mes, cancelas cuando quieras¦par mois, résiliable à tout moment¦per month, cancel anytime
Os pagamentos estão a ser ativados e chegam muito em breve. Até lá, usa o bónus diário para ganhar moedas grátis.¦Los pagos se están activando y llegan muy pronto. Hasta entonces, usa el bono diario para ganar monedas gratis.¦Les paiements sont en cours d'activation et arrivent très bientôt. En attendant, utilise le bonus quotidien pour gagner des pièces gratuites.¦Payments are being set up and will be here very soon. Until then, use the daily bonus to earn free coins.
O pagamento é feito na página segura do Stripe. No fim voltas ao TipsPro e o VIP fica logo na tua conta.¦El pago se hace en la página segura de Stripe. Al terminar vuelves a TipsPro y el VIP queda al momento en tu cuenta.¦Le paiement se fait sur la page sécurisée de Stripe. Ensuite tu reviens sur TipsPro et le VIP est aussitôt sur ton compte.¦Payment takes place on Stripe's secure page. Afterwards you return to TipsPro and VIP is on your account right away.
O pagamento é feito na página segura do Stripe. No fim voltas ao TipsPro e as moedas ficam logo na tua conta.¦El pago se hace en la página segura de Stripe. Al terminar vuelves a TipsPro y las monedas quedan al momento en tu cuenta.¦Le paiement se fait sur la page sécurisée de Stripe. Ensuite tu reviens sur TipsPro et les pièces sont aussitôt sur ton compte.¦Payment takes place on Stripe's secure page. Afterwards you return to TipsPro and the coins are in your account right away.
Pagamento recebido! A atualizar a tua conta…¦¡Pago recibido! Actualizando tu cuenta…¦Paiement reçu ! Mise à jour de ton compte…¦Payment received! Updating your account…
Já está na tua conta!¦¡Ya está en tu cuenta!¦C'est sur ton compte !¦It's in your account!
App instalada!¦¡App instalada!¦App installée !¦App installed!
No iPhone, abre o site no¦En el iPhone, abre la web en¦Sur iPhone, ouvre le site dans¦On iPhone, open the site in
, carrega em¦, toca en¦, appuie sur¦, tap
Partilhar¦Compartir¦Partager¦Share
(o quadrado com a seta para cima) e depois em¦(el cuadrado con la flecha hacia arriba) y después en¦(le carré avec la flèche vers le haut), puis sur¦(the square with the up arrow) and then
Adicionar ao ecrã principal¦Añadir a pantalla de inicio¦Sur l'écran d'accueil¦Add to Home Screen
Android:¦Android:¦Android :¦Android:
abre o site no Chrome, carrega nos¦abre la web en Chrome, toca los¦ouvre le site dans Chrome, appuie sur les¦open the site in Chrome, tap the
3 pontos¦3 puntos¦3 points¦3 dots
em cima à direita e escolhe¦arriba a la derecha y elige¦en haut à droite et choisis¦at the top right and choose
Instalar app¦Instalar aplicación¦Installer l'application¦Install app
ou¦o¦ou¦or
Computador:¦Ordenador:¦Ordinateur :¦Computer:
carrega no ícone de instalar, à direita da barra de endereço.¦haz clic en el icono de instalar, a la derecha de la barra de direcciones.¦clique sur l'icône d'installation, à droite de la barre d'adresse.¦click the install icon, at the right of the address bar.
Apagar a conta?¦¿Borrar la cuenta?¦Supprimer le compte ?¦Delete the account?
Perdes todas as moedas e o acesso.¦Pierdes todas las monedas y el acceso.¦Tu perds toutes tes pièces et l'accès.¦You lose all your coins and access.
Não dá para voltar atrás.¦No se puede deshacer.¦C'est définitif.¦This cannot be undone.
Sim, apagar¦Sí, borrar¦Oui, supprimer¦Yes, delete
Tens o VIP ativo. Cancela-o primeiro e apaga a conta quando terminar.¦Tienes el VIP activo. Cancélalo primero y borra la cuenta cuando termine.¦Ton VIP est actif. Résilie-le d'abord et supprime le compte quand il sera terminé.¦Your VIP is active. Cancel it first and delete the account when it ends.
Não foi possível apagar a conta¦No se ha podido borrar la cuenta¦Impossible de supprimer le compte¦Could not delete the account
Conta apagada¦Cuenta borrada¦Compte supprimé¦Account deleted
Sessão terminada¦Sesión cerrada¦Déconnecté¦Logged out
Sessão iniciada¦Sesión iniciada¦Connecté¦Logged in
Já recebeste o bónus de hoje¦Ya has recibido el bono de hoy¦Tu as déjà reçu le bonus du jour¦You already claimed today's bonus
Não foi possível receber o bónus¦No se ha podido recibir el bono¦Impossible de recevoir le bonus¦Could not claim the bonus
Convite¦Invitación¦Invitation¦Invite
Convite copiado¦Invitación copiada¦Invitation copiée¦Invite copied
Junta-te ao TipsPro: prognósticos de futebol, basquetebol e hóquei, com 5 moedas grátis para começar. https://www.tipsprobet.com¦Únete a TipsPro: pronósticos de fútbol y hockey, con 5 monedas gratis para empezar. https://www.tipsprobet.com¦Rejoins TipsPro : pronostics de foot et de hockey, avec 5 pièces gratuites pour commencer. https://www.tipsprobet.com¦Join TipsPro: football and hockey tips, with 5 free coins to start. https://www.tipsprobet.com
Confirma o teu email¦Confirma tu email¦Confirme ton e-mail¦Confirm your email
Enviámos um link para¦Hemos enviado un enlace a¦Nous avons envoyé un lien à¦We sent a link to
. Abre-o para ativar a conta e receber as 5 moedas.¦. Ábrelo para activar la cuenta y recibir las 5 monedas.¦. Ouvre-le pour activer ton compte et recevoir les 5 pièces.¦. Open it to activate your account and get the 5 coins.
Conta criada: +5 moedas¦Cuenta creada: +5 monedas¦Compte créé : +5 pièces¦Account created: +5 coins
Página não encontrada¦Página no encontrada¦Page introuvable¦Page not found
Este prognóstico já não existe. Vê os jogos de cada liga:¦Este pronóstico ya no existe. Mira los partidos de cada liga:¦Ce pronostic n'existe plus. Regarde les matchs de chaque championnat :¦This tip no longer exists. See the games in each league:
Prognósticos de futebol por liga¦Pronósticos de fútbol por liga¦Pronostics foot par championnat¦Football tips by league
Prognósticos de futebol por liga: hoje e amanhã¦Pronósticos de fútbol por liga: hoy y mañana¦Pronostics foot par championnat : aujourd'hui et demain¦Football tips by league: today and tomorrow
O TipsPro publica todos os dias às 8h (hora de França) prognósticos para os jogos de hoje e de amanhã. Cada escolha vem de um modelo estatístico que compara os golos marcados e sofridos em casa e fora. Todos os resultados ficam num histórico público, com os acertos e as falhas.¦TipsPro publica cada día a las 8 h (hora de Francia y España) pronósticos para los partidos de hoy y de mañana. Cada elección viene de un modelo estadístico que compara los goles marcados y encajados en casa y fuera. Todos los resultados quedan en un historial público, con los aciertos y los fallos.¦TipsPro publie chaque jour à 8 h (heure de Paris) des pronostics pour les matchs d'aujourd'hui et de demain. Chaque choix vient d'un modèle statistique qui compare les buts marqués et encaissés à domicile et à l'extérieur. Tous les résultats restent dans un historique public, avec les réussites et les échecs.¦Every day at 8am (French time) TipsPro publishes tips for today's and tomorrow's games. Each pick comes from a statistical model that compares goals scored and conceded at home and away. All results stay in a public history, wins and losses included.
Os próximos prognósticos saem às 8h.¦Los próximos pronósticos salen a las 8 h.¦Les prochains pronostics sortent à 8 h.¦The next tips are out in the morning.
Últimos resultados¦Últimos resultados¦Derniers résultats¦Latest results
Como são feitos¦Cómo se hacen¦Comment ils sont faits¦How they are made
O modelo usa a distribuição de Poisson sobre os golos que cada equipa marca e sofre em casa e fora. Só entram os jogos em que a probabilidade passa um mínimo. Nenhum modelo garante resultados.¦El modelo usa la distribución de Poisson sobre los goles que cada equipo marca y encaja en casa y fuera. Solo entran los partidos en los que la probabilidad supera un mínimo. Ningún modelo garantiza resultados.¦Le modèle applique la loi de Poisson aux buts que chaque équipe marque et encaisse à domicile et à l'extérieur. Seuls les matchs dont la probabilité dépasse un minimum sont retenus. Aucun modèle ne garantit de résultat.¦The model applies the Poisson distribution to the goals each team scores and concedes at home and away. Only games above a minimum probability are included. No model guarantees results.
O modelo usa a distribuição de Poisson sobre os golos que cada equipa marca e sofre em casa e fora, com mais prudência quando há poucos jogos. Só entram os jogos em que a probabilidade passa um mínimo. Nenhum modelo garante resultados.¦El modelo usa la distribución de Poisson sobre los goles que cada equipo marca y encaja en casa y fuera, con más prudencia cuando hay pocos partidos. Solo entran los partidos en los que la probabilidad supera un mínimo. Ningún modelo garantiza resultados.¦Le modèle applique la loi de Poisson aux buts que chaque équipe marque et encaisse à domicile et à l'extérieur, avec plus de prudence quand il y a peu de matchs. Seuls les matchs dont la probabilité dépasse un minimum sont retenus. Aucun modèle ne garantit de résultat.¦The model applies the Poisson distribution to the goals each team scores and concedes at home and away, with more caution when few games have been played. Only games above a minimum probability are included. No model guarantees results.
Outras ligas¦Otras ligas¦Autres championnats¦Other leagues
O campeonato português junta Benfica, FC Porto e Sporting a equipas que pontuam muito em casa. O fator casa pesa, por isso o modelo olha em separado para os golos marcados e sofridos em casa e fora.¦El campeonato portugués reúne a Benfica, FC Porto y Sporting con equipos que puntúan mucho en casa. El factor campo pesa, por eso el modelo mira por separado los goles marcados y encajados en casa y fuera.¦Le championnat portugais réunit Benfica, le FC Porto et le Sporting, face à des équipes solides à domicile. L'avantage du terrain compte, c'est pourquoi le modèle sépare les buts marqués et encaissés à domicile et à l'extérieur.¦The Portuguese league pits Benfica, FC Porto and Sporting against teams that are strong at home. Home advantage matters, so the model looks separately at goals scored and conceded home and away.
A primeira divisão inglesa tem 20 equipas e jogos muito equilibrados. Mesmo os favoritos perdem pontos fora, e é por isso que cada prognóstico mostra o nível de confiança.¦La primera división inglesa tiene 20 equipos y partidos muy igualados. Hasta los favoritos pierden puntos fuera, y por eso cada pronóstico muestra el nivel de confianza.¦La première division anglaise compte 20 équipes et des matchs très équilibrés. Même les favoris perdent des points à l'extérieur, c'est pourquoi chaque pronostic affiche son niveau de confiance.¦England's top flight has 20 teams and very even games. Even the favourites drop points away, which is why each tip shows its confidence level.
A primeira divisão espanhola, com Real Madrid, Barcelona e Atlético de Madrid. A diferença entre o topo e o fundo da tabela costuma notar-se mais nos jogos em casa.¦La primera división española, con Real Madrid, Barcelona y Atlético de Madrid. La diferencia entre la parte alta y la baja de la tabla suele notarse más en los partidos en casa.¦La première division espagnole, avec le Real Madrid, Barcelone et l'Atlético de Madrid. L'écart entre le haut et le bas du classement se voit surtout dans les matchs à domicile.¦Spain's top flight, with Real Madrid, Barcelona and Atlético Madrid. The gap between top and bottom usually shows most in home games.
A primeira divisão italiana, conhecida pela organização defensiva. Aqui o modelo compara os golos sofridos de cada equipa com a média da liga antes de escolher entre vitória e número de golos.¦La primera división italiana, conocida por la organización defensiva. Aquí el modelo compara los goles encajados de cada equipo con la media de la liga antes de elegir entre victoria y número de goles.¦La première division italienne, connue pour son organisation défensive. Ici, le modèle compare les buts encaissés de chaque équipe à la moyenne du championnat avant de choisir entre victoire et nombre de buts.¦Italy's top flight, known for its defensive organisation. Here the model compares each team's goals conceded with the league average before choosing between a win and a goals tip.
A primeira divisão alemã tem 18 equipas e costuma ser uma das grandes ligas europeias com mais golos por jogo, o que favorece os prognósticos de mais de 2,5 golos.¦La primera división alemana tiene 18 equipos y suele ser una de las grandes ligas europeas con más goles por partido, lo que favorece los pronósticos de más de 2,5 goles.¦La première division allemande compte 18 équipes et figure souvent parmi les grands championnats européens les plus prolifiques, ce qui favorise les pronostics de plus de 2,5 buts.¦Germany's top flight has 18 teams and is usually one of the highest-scoring major European leagues, which favours over 2.5 goals tips.
A primeira divisão francesa, com 18 equipas. O PSG domina, mas os jogos entre equipas do meio da tabela são muito disputados e pedem atenção à forma em casa e fora.¦La primera división francesa, con 18 equipos. El PSG domina, pero los partidos entre equipos de media tabla son muy disputados y piden atención a la forma en casa y fuera.¦La première division française, avec 18 équipes. Le PSG domine, mais les matchs entre équipes du milieu de tableau sont très disputés et demandent de surveiller la forme à domicile et à l'extérieur.¦France's top flight, with 18 teams. PSG dominate, but games between mid-table teams are close and call for attention to home and away form.
A primeira divisão dos Países Baixos, com Ajax, PSV e Feyenoord. É um campeonato aberto e ofensivo, onde as duas equipas marcam com frequência.¦La primera división de los Países Bajos, con Ajax, PSV y Feyenoord. Es un campeonato abierto y ofensivo, en el que los dos equipos marcan con frecuencia.¦La première division des Pays-Bas, avec l'Ajax, le PSV et Feyenoord. Un championnat ouvert et offensif, où les deux équipes marquent souvent.¦The Dutch top flight, with Ajax, PSV and Feyenoord. An open, attacking league where both teams often score.
A segunda divisão inglesa tem 24 equipas e 46 jornadas. É longa e imprevisível, por isso o modelo só escolhe os jogos em que encontra uma vantagem clara.¦La segunda división inglesa tiene 24 equipos y 46 jornadas. Es larga e imprevisible, por eso el modelo solo elige los partidos en los que encuentra una ventaja clara.¦La deuxième division anglaise compte 24 équipes et 46 journées. Longue et imprévisible : le modèle ne retient donc que les matchs où il trouve un net avantage.¦England's second tier has 24 teams and 46 rounds. It is long and unpredictable, so the model only picks games where it finds a clear edge.
A principal prova europeia de clubes. Há menos jogos por equipa do que num campeonato, por isso o modelo é mais prudente e puxa os números para a média da competição.¦La principal competición europea de clubes. Hay menos partidos por equipo que en una liga, por eso el modelo es más prudente y acerca los números a la media de la competición.¦La principale compétition européenne de clubs. Il y a moins de matchs par équipe que dans un championnat, le modèle est donc plus prudent et rapproche les chiffres de la moyenne de la compétition.¦Europe's top club competition. Teams play fewer games than in a league, so the model is more cautious and pulls the numbers towards the competition average.
A liga norte-americana de hóquei no gelo tem jogos quase todos os dias. Os prognósticos de vitória contam com o prolongamento, e os de golos usam a linha de 5,5.¦La liga norteamericana de hockey sobre hielo tiene partidos casi todos los días. Los pronósticos de victoria cuentan con la prórroga, y los de goles usan la línea de 5,5.¦La ligue nord-américaine de hockey sur glace joue presque tous les jours. Les pronostics de victoire incluent la prolongation et ceux de buts utilisent la ligne de 5,5.¦The North American ice hockey league plays almost every day. Win tips include overtime, and goals tips use the 5.5 line.
Estatísticas das equipas¦Estadísticas de los equipos¦Statistiques des équipes¦Team stats
A análise deste jogo está na app.¦El análisis de este partido está en la app.¦L'analyse de ce match est dans l'app.¦The analysis of this game is in the app.
O que dizia o modelo¦Lo que decía el modelo¦Ce que disait le modèle¦What the model said
O nosso prognóstico¦Nuestro pronóstico¦Notre pronostic¦Our tip
O palpite e a probabilidade estão na app. Cria uma conta grátis e recebe 5 moedas para abrir prognósticos.¦El pronóstico y la probabilidad están en la app. Crea una cuenta gratis y recibe 5 monedas para abrir pronósticos.¦Le pronostic et la probabilité sont dans l'app. Crée un compte gratuit et reçois 5 pièces pour ouvrir des pronostics.¦The pick and the probability are in the app. Create a free account and get 5 coins to open tips.
Ver o prognóstico¦Ver el pronóstico¦Voir le pronostic¦See the tip
Resultado: por confirmar¦Resultado: por confirmar¦Résultat : à confirmer¦Result: to be confirmed
Equipa¦Equipo¦Équipe¦Team
Golos +/-¦Goles +/-¦Buts +/-¦Goal diff.
Golos¦Goles¦Buts¦Goals
Pontos¦Puntos¦Points¦Points
Hora¦Hora¦Heure¦Time
Jogador¦Jugador¦Joueur¦Player
Casa¦Local¦Domicile¦Home
Fora¦Visitante¦Extérieur¦Away
▶ Ver o resumo do jogo em vídeo¦▶ Ver el resumen del partido en vídeo¦▶ Voir le résumé du match en vidéo¦▶ Watch the video highlights
Notícia escrita automaticamente pelo TipsPro com dados dos jogos.¦Noticia escrita automáticamente por TipsPro con datos de los partidos.¦Article écrit automatiquement par TipsPro à partir des données des matchs.¦Article written automatically by TipsPro from match data.
Classificação à hora da notícia.¦Clasificación a la hora de la noticia.¦Classement au moment de l'article.¦Table as of publication.
Football data provided by the Football-Data.org API.¦Datos de fútbol de la API de Football-Data.org.¦Données football fournies par l'API Football-Data.org.¦Football data provided by the Football-Data.org API.
Mais notícias¦Más noticias¦Plus d'actus¦More news
Notícias de futebol: resultados, classificações e jogos de hoje¦Noticias de fútbol: resultados, clasificaciones y partidos de hoy¦Actualités football : résultats, classements et matchs du jour¦Football news: results, tables and today's games
Resultados, classificações, jogos do dia e marcadores e resumos de todos os países.¦Resultados, clasificaciones, partidos del día, goleadores y resúmenes de todos los países.¦Résultats, classements, matchs du jour, buteurs et résumés de tous les pays.¦Results, tables, today's games, top scorers and round-ups from every country.
As próximas notícias saem quando acabarem os jogos.¦Las próximas noticias salen cuando acaben los partidos.¦Les prochaines actus sortent à la fin des matchs.¦The next news is out when the games finish.
Classificação¦Clasificación¦Classement¦Table
Como ficam as equipas¦Cómo quedan los equipos¦Où en sont les équipes¦Where the teams stand
A forma das equipas¦La forma de los equipos¦La forme des équipes¦Team form
O que vem a seguir¦Lo que viene¦La suite¦What's next
Todos os jogos e horas¦Todos los partidos y horarios¦Tous les matchs et horaires¦All games and times
Os dez melhores marcadores¦Los diez máximos goleadores¦Les dix meilleurs buteurs¦The top ten scorers
Todos os resultados¦Todos los resultados¦Tous les résultats¦All results
A primeira parte acabou sem golos.¦La primera parte terminó sin goles.¦La première mi-temps s'est terminée sans but.¦The first half ended goalless.
Ao intervalo ainda não havia golos.¦Al descanso todavía no había goles.¦À la mi-temps, toujours aucun but.¦There were no goals by half-time.
Os dois golos apareceram na segunda parte.¦Los dos goles llegaron en la segunda parte.¦Les deux buts sont arrivés en seconde période.¦Both goals came in the second half.
Prognóstico estatístico, não garante ganhos.¦Pronóstico estadístico, no garantiza ganancias.¦Pronostic statistique, sans garantie de gain.¦Statistical tip, winnings not guaranteed.
As cotas são a média de várias casas e mudam até ao jogo.¦Las cuotas son la media de varias casas y cambian hasta el partido.¦Les cotes sont la moyenne de plusieurs bookmakers et changent jusqu'au match.¦Odds are the average of several bookmakers and change until kick-off.
Odd combinada mais alta, risco maior.¦Cuota combinada más alta, más riesgo.¦Cote combinée plus élevée, risque plus grand.¦Higher combined odds, higher risk.
Combinada do dia¦Combinada del día¦Combiné du jour¦Acca of the day
Combinada cota 50¦Combinada cuota 50¦Combiné cote 50¦50-odds acca
Combinada cota 100¦Combinada cuota 100¦Combiné cote 100¦100-odds acca
Mais de 2,5¦Más de 2,5¦Plus de 2,5¦Over 2.5
Menos de 2,5¦Menos de 2,5¦Moins de 2,5¦Under 2.5
Mais de 5,5¦Más de 5,5¦Plus de 5,5¦Over 5.5
Menos de 5,5¦Menos de 5,5¦Moins de 5,5¦Under 5.5
Ambas marcam: Sim¦Ambos marcan: Sí¦Les deux marquent : Oui¦Both teams to score: Yes
as duas equipas marcarem¦que marquen los dos equipos¦un but de chaque équipe¦both teams scoring
(hora de Portugal)¦(hora de Portugal)¦(heure du Portugal)¦(Portugal time)
Domínio público¦Dominio público¦Domaine public¦Public domain`;
var MODELOS=`
{n} pessoa online agora¦{n} persona en línea ahora¦{n} personne en ligne¦{n} person online now
{n} pessoas online agora¦{n} personas en línea ahora¦{n} personnes en ligne¦{n} people online now
{n} jogo¦{n} partido¦{n} match¦{n} game
{n} jogos¦{n} partidos¦{n} matchs¦{n} games
jogo¦partido¦match¦game
jogos¦partidos¦matchs¦games
{n} em direto¦{n} en directo¦{n} en direct¦{n} live
Ver os {n} jogos¦Ver los {n} partidos¦Voir les {n} matchs¦See the {n} games
Hoje {h}¦Hoy {h}¦Auj. {h}¦Today {h}
Amanhã {h}¦Mañana {h}¦Demain {h}¦Tomorrow {h}
Às {h}¦A las {h}¦À {h}¦At {h}
Começou às {h}¦Empezó {h}¦Débuté à {h}¦Started {h}
Atualizado às {h}¦Actualizado a las {h}¦Mis à jour à {h}¦Updated at {h}
Intervalo: {n1}-{n2}¦Descanso: {n1}-{n2}¦Mi-temps : {n1}-{n2}¦HT: {n1}-{n2}
Penáltis: {n1}-{n2}¦Penaltis: {n1}-{n2}¦Tirs au but : {n1}-{n2}¦Pens: {n1}-{n2}
há {n} min¦hace {n} min¦il y a {n} min¦{n} min ago
há {n} h¦hace {n} h¦il y a {n} h¦{n} h ago
há 1 dia¦hace 1 día¦il y a 1 jour¦1 day ago
há {n} dias¦hace {n} días¦il y a {n} jours¦{n} days ago
Confiança {n} de 5¦Confianza {n} de 5¦Confiance {n} sur 5¦Confidence {n} out of 5
Confiança {n}/5¦Confianza {n}/5¦Confiance {n}/5¦Confidence {n}/5
Combinada de {n} jogos¦Combinada de {n} partidos¦Combiné de {n} matchs¦{n}-game acca
Risco muito alto: acerta menos de 1 vez em {n}¦Riesgo muy alto: acierta menos de 1 vez de cada {n}¦Risque très élevé : passe moins d'une fois sur {n}¦Very high risk: wins less than 1 time in {n}
Abrir · {n}¦Abrir · {n}¦Ouvrir · {n}¦Open · {n}
VIP: abre tudo por {m}¦VIP: abre todo por {m}¦VIP : ouvre tout pour {m}¦VIP: open everything for {m}
{n} prognósticos por abrir agora e os novos de todos os dias, sem gastar moedas. Cancelas quando quiseres.¦{n} pronósticos por abrir ahora y los nuevos de cada día, sin gastar monedas. Cancelas cuando quieras.¦{n} pronostics à ouvrir maintenant et les nouveaux de chaque jour, sans dépenser de pièces. Résiliable à tout moment.¦{n} tips to open now plus new ones every day, without spending coins. Cancel anytime.
acertos em {n} fechados¦aciertos en {n} cerrados¦réussite sur {n} terminés¦won out of {n} settled
{n}% de acertos¦{n}% de aciertos¦{n} % de réussite¦{n}% won
{n1} de {n2}¦{n1} de {n2}¦{n1} sur {n2}¦{n1} of {n2}
Tens {n} moedas¦Tienes {n} monedas¦Tu as {n} pièces¦You have {n} coins
Tens {n} moedas e acesso VIP ativo¦Tienes {n} monedas y acceso VIP activo¦Tu as {n} pièces et un accès VIP actif¦You have {n} coins and active VIP access
Desbloqueia até {n} prognósticos simples¦Desbloquea hasta {n} pronósticos simples¦Débloque jusqu'à {n} pronostics simples¦Unlocks up to {n} singles
Este prognóstico custa {n} moeda e tens {n2}¦Este pronóstico cuesta {n} moneda y tienes {n2}¦Ce pronostic coûte {n} pièce et tu en as {n2}¦This tip costs {n} coin and you have {n2}
Este prognóstico custa {n} moedas e tens {n2}¦Este pronóstico cuesta {n} monedas y tienes {n2}¦Ce pronostic coûte {n} pièces et tu en as {n2}¦This tip costs {n} coins and you have {n2}
Recebe moedas grátis com o bónus diário¦Recibe monedas gratis con el bono diario¦Reçois des pièces gratuites avec le bonus quotidien¦Get free coins with the daily bonus
Compra um pacote ou recebe moedas grátis¦Compra un paquete o recibe monedas gratis¦Achète un pack ou reçois des pièces gratuites¦Buy a pack or get free coins
Desbloqueado por {n} moeda¦Desbloqueado por {n} moneda¦Débloqué pour {n} pièce¦Unlocked for {n} coin
Desbloqueado por {n} moedas¦Desbloqueado por {n} monedas¦Débloqué pour {n} pièces¦Unlocked for {n} coins
Desbloqueio: {t1} vs {t2}¦Desbloqueo: {t1} vs {t2}¦Déblocage : {t1} vs {t2}¦Unlocked: {t1} vs {t2}
Comprar {n} moedas¦Comprar {n} monedas¦Acheter {n} pièces¦Buy {n} coins
Compra de {n} moedas¦Compra de {n} monedas¦Achat de {n} pièces¦Purchase of {n} coins
Pagar {m}¦Pagar {m}¦Payer {m}¦Pay {m}
Vídeo oficial de {y}, no leitor do YouTube¦Vídeo oficial de {y}, en el reproductor de YouTube¦Vidéo officielle de {y}, dans le lecteur YouTube¦Official video from {y}, in the YouTube player
Vídeo oficial de {y}, no YouTube¦Vídeo oficial de {y}, en YouTube¦Vidéo officielle de {y}, sur YouTube¦Official video from {y}, on YouTube
Ver o resumo de {t1} {n1}, {t2} {n2}¦Ver el resumen de {t1} {n1}, {t2} {n2}¦Voir le résumé de {t1} {n1}, {t2} {n2}¦Watch highlights of {t1} {n1}, {t2} {n2}
Prognósticos {l}: hoje e amanhã¦Pronósticos {l}: hoy y mañana¦Pronostics {l} : aujourd'hui et demain¦{l:s} tips: today and tomorrow
Todos os prognósticos {l}¦Todos los pronósticos {l}¦Tous les pronostics {l}¦All {l:s} tips
Prognóstico: {x}¦Pronóstico: {x}¦Pronostic : {x}¦Tip: {x}
Resultado: {n1}-{n2}¦Resultado: {n1}-{n2}¦Résultat : {n1}-{n2}¦Result: {n1}-{n2}
Mais jogos: {l}¦Más partidos: {l}¦Autres matchs : {l}¦More games: {l:s}
Não há prognósticos ativos para {l}. Os novos saem todos os dias às 8h, quando o modelo encontra jogos com vantagem.¦No hay pronósticos activos para {l}. Los nuevos salen cada día a las 8 h, cuando el modelo encuentra partidos con ventaja.¦Aucun pronostic actif pour {l}. Les nouveaux sortent chaque jour à 8 h, quand le modèle trouve des matchs avec un avantage.¦No active tips for {l}. New ones come out every morning, when the model finds games with an edge.
{n1} de {n2} prognóstico certo nos últimos jogos fechados¦{n1} de {n2} pronóstico acertado en los últimos partidos cerrados¦{n1} pronostic gagnant sur {n2} dans les derniers matchs terminés¦{n1} of {n2} tip won in the latest settled games
{n1} de {n2} prognósticos certos nos últimos jogos fechados¦{n1} de {n2} pronósticos acertados en los últimos partidos cerrados¦{n1} pronostics gagnants sur {n2} dans les derniers matchs terminés¦{n1} of {n2} tips won in the latest settled games
{t1} x {t2}: resultado e prognóstico¦{t1} - {t2}: resultado y pronóstico¦{t1} - {t2} : résultat et pronostic¦{t1} v {t2}: result and tip
{t1} x {t2}: resultado {n1}-{n2} e prognóstico¦{t1} - {t2}: resultado {n1}-{n2} y pronóstico¦{t1} - {t2} : résultat {n1}-{n2} et pronostic¦{t1} v {t2}: {n1}-{n2} result and tip
Prognóstico {t1} x {t2} ({d})¦Pronóstico {t1} - {t2} ({d})¦Pronostic {t1} - {t2} ({d})¦{t1} v {t2} tip ({d})
Prognóstico {t1} x {t2}¦Pronóstico {t1} - {t2}¦Pronostic {t1} - {t2}¦{t1} v {t2} tip
Prognósticos {l}¦Pronósticos {l}¦Pronostics {l}¦{l:s} tips
{d} (hora de Portugal)¦{d} (hora de Portugal)¦{d} (heure du Portugal)¦{d} (Portugal time)
{t1} x {t2}: {x} ({n})¦{t1} - {t2}: {x} ({n})¦{t1} - {t2} : {x} ({n})¦{t1} v {t2}: {x} ({n})
{t1} x {t2}: {n}%¦{t1} - {t2}: {n}%¦{t1} - {t2} : {n} %¦{t1} v {t2}: {n}%
{t1} x {t2}: {x}¦{t1} - {t2}: {x}¦{t1} - {t2} : {x}¦{t1} v {t2}: {x}
{t} vence (incl. prolongamento)¦Gana {t} (incl. prórroga)¦Victoire de {t} (prolongation incluse)¦{t} to win (incl. overtime)
Cota média de {n} casas: {n1}¦Cuota media de {n} casas: {n1}¦Cote moyenne de {n} bookmakers : {n1}¦Average odds from {n} bookmakers: {n1}
Sem a margem das casas, o mercado dá {n}% de probabilidade a {x}¦Sin el margen de las casas, el mercado da un {n}% de probabilidad a {x}¦Hors marge des bookmakers, le marché donne {n} % de probabilité à {x}¦Without the bookmakers' margin, the market gives a {n}% chance to {x}
{t} não perde¦{t} no pierde¦{t} ne perd pas¦{t} to win or draw
{t} ({n}.º da NHL) em casa: marca {n1} e sofre {n2} golos por jogo¦{t} ({n}.º de la NHL) en casa: marca {n1} y encaja {n2} goles por partido¦{t} ({n}e de NHL) à domicile : marque {n1} et encaisse {n2} buts par match¦{t} ({n:o} in the NHL) at home: score {n1} and concede {n2} goals per game
{t} ({n}.º) em casa: marca {n1} e sofre {n2} golos por jogo¦{t} ({n}.º) en casa: marca {n1} y encaja {n2} goles por partido¦{t} ({n}e) à domicile : marque {n1} et encaisse {n2} buts par match¦{t} ({n:o}) at home: score {n1} and concede {n2} goals per game
{t} ({n}.º) fora: marca {n1} e sofre {n2}¦{t} ({n}.º) fuera: marca {n1} y encaja {n2}¦{t} ({n}e) à l'extérieur : marque {n1} et encaisse {n2}¦{t} ({n:o}) away: score {n1} and concede {n2}
O modelo estima {n1} golos para ~o{t1} e {n2} para ~o{t2}, e dá {n}% de probabilidade a {x}¦El modelo calcula {n1} goles para {t1} y {n2} para {t2}, y da un {n}% de probabilidad a {x}¦Le modèle estime {n1} buts pour {t1} et {n2} pour {t2}, et donne {n} % de probabilité à {x}¦The model expects {n1} goals for {t1} and {n2} for {t2}, and gives a {n}% chance to {x}
O modelo estima {n1} golos para {t1} e {n2} para {t2}, e dá {n}% de probabilidade a {x}¦El modelo calcula {n1} goles para {t1} y {n2} para {t2}, y da un {n}% de probabilidad a {x}¦Le modèle estime {n1} buts pour {t1} et {n2} pour {t2}, et donne {n} % de probabilité à {x}¦The model expects {n1} goals for {t1} and {n2} for {t2}, and gives a {n}% chance to {x}
vitória ~do{t}¦la victoria de {t}¦la victoire de {t}¦a {t} win
~o{t} não perder¦que {t} no pierda¦{t} invaincu¦{t} avoiding defeat
mais de {n} golos¦más de {n} goles¦plus de {n} buts¦over {n} goals
menos de {n} golos¦menos de {n} goles¦moins de {n} buts¦under {n} goals
Juntos, o modelo dá {n}% de probabilidade de acertar os {n1}¦Juntos, el modelo da un {n}% de probabilidad de acertar los {n1}¦Ensemble, le modèle donne {n} % de chances de réussir les {n1}¦Together, the model gives a {n}% chance of all {n1} winning
Cota total de referência: {n}¦Cuota total de referencia: {n}¦Cote totale de référence : {n}¦Total reference odds: {n}
São {n} prognósticos e têm de acertar todos¦Son {n} pronósticos y tienen que acertarse todos¦Il y a {n} pronostics et tous doivent passer¦There are {n} tips and all of them must win
É uma aposta de risco muito alto: falha quase sempre e acerta, em média, menos de 1 vez em {n}¦Es una apuesta de riesgo muy alto: falla casi siempre y acierta, de media, menos de 1 vez de cada {n}¦C'est un pari à très haut risque : il échoue presque toujours et passe, en moyenne, moins d'une fois sur {n}¦This is a very high-risk bet: it almost always loses and wins, on average, less than 1 time in {n}
{t} elimina ~o{t2} nos penáltis¦{t} elimina a {t2} en los penaltis¦{t} élimine {t2} aux tirs au but¦{t} knock out {t2} on penalties
{t1} e {t2} empatam sem golos¦{t1} y {t2} empatan sin goles¦{t1} et {t2} se quittent sans but¦{t1} and {t2} draw 0-0
{t1} e {t2} não saem do nulo¦{t1} y {t2} no pasan del empate a cero¦{t1} et {t2} n'arrivent pas à marquer¦{t1} and {t2} play out goalless draw
{t1} e {t2} empatam {n1}-{n2} num jogo com {n} golos¦{t1} y {t2} empatan {n1}-{n2} en un partido con {n} goles¦{t1} et {t2} font {n1}-{n2} dans un match à {n} buts¦{t1} and {t2} draw {n1}-{n2} in {n}-goal game
{t1} e {t2} dividem os pontos ({n1}-{n2})¦{t1} y {t2} se reparten los puntos ({n1}-{n2})¦{t1} et {t2} se partagent les points ({n1}-{n2})¦{t1} and {t2} share the points ({n1}-{n2})
{t1} e {t2} empatam {n1}-{n2}¦{t1} y {t2} empatan {n1}-{n2}¦{t1} et {t2} font match nul {n1}-{n2}¦{t1} and {t2} draw {n1}-{n2}
{k}: {t1} goleia {t2} por {n1}-{n2}, todos os resultados ~do{y}¦{k}: {t1} golea a {t2} por {n1}-{n2}, todos los resultados de {y}¦{k} : {t1} écrase {t2} {n1}-{n2}, tous les résultats de {y}¦{k}: {t1} thrash {t2} {n1}-{n2}, all the {y} results
{k}: {n} golos em {n2} jogos, os resultados ~do{y}¦{k}: {n} goles en {n2} partidos, los resultados de {y}¦{k} : {n} buts en {n2} matchs, les résultats de {y}¦{k}: {n} goals in {n2} games, the {y} results
{t1} goleia ~o{t2} por {n1}-{n2}¦{t1} golea a {t2} por {n1}-{n2}¦{t1} écrase {t2} {n1}-{n2}¦{t1} thrash {t2} {n1}-{n2}
{t1} goleia {t2} ({n1}-{n2})¦{t1} golea a {t2} ({n1}-{n2})¦{t1} écrase {t2} ({n1}-{n2})¦{t1} thrash {t2} ({n1}-{n2})
{t1} dá a volta e vence ~o{t2} por {n1}-{n2}¦{t1} remonta y vence a {t2} por {n1}-{n2}¦{t1} renverse {t2} et gagne {n1}-{n2}¦{t1} come from behind to beat {t2} {n1}-{n2}
Reviravolta ~do{t1}: {n1}-{n2} frente ~ao{t2}¦Remontada de {t1}: {n1}-{n2} ante {t2}¦Retournement de {t1} : {n1}-{n2} face à {t2}¦{t1} comeback: {n1}-{n2} against {t2}
{t1} vence ~o{t2} e soma a {r} vitória seguida¦{t1} vence a {t2} y suma su {r} victoria seguida¦{t1} bat {t2} et signe sa {r} victoire de suite¦{t1} beat {t2} for {r} win in a row
{t1} vence ~o{t2}, que soma a {r} derrota seguida¦{t1} vence a {t2}, que suma su {r} derrota seguida¦{t1} bat {t2}, qui concède sa {r} défaite de suite¦{t1} beat {t2}, who suffer {r} defeat in a row
Líder {t1} vence ~o{t2} por {n1}-{n2}¦El líder {t1} vence a {t2} por {n1}-{n2}¦Le leader {t1} bat {t2} {n1}-{n2}¦Leaders {t1} beat {t2} {n1}-{n2}
{t1} vence em casa ~do{t2} por {n1}-{n2}¦{t1} gana {n1}-{n2} en casa de {t2}¦{t1} s'impose {n1}-{n2} chez {t2}¦{t1} win {n1}-{n2} away to {t2}
{t1} ganha {n1}-{n2} no terreno ~do{t2}¦{t1} gana {n1}-{n2} en el campo de {t2}¦{t1} gagne {n1}-{n2} sur le terrain de {t2}¦{t1} win {n1}-{n2} at {t2}
~O{t1} venceu ~o{t2} por {n1}-{n2}{q}{s}, na {n}.ª jornada ~do{l}{u}¦{t1} venció a {t2} por {n1}-{n2}{q}{s}, en la jornada {n} de la {l}{u}¦{t1} a battu {t2} {n1}-{n2}{q}{s}, lors de la {n}e journée de {l}{u}¦{t1} beat {t2} {n1}-{n2}{q}{s}, in round {n} of {l}{u}
~O{t1} goleou ~o{t2} por {n1}-{n2}{q}{s}, na {n}.ª jornada ~do{l}{u}¦{t1} goleó a {t2} por {n1}-{n2}{q}{s}, en la jornada {n} de la {l}{u}¦{t1} a écrasé {t2} {n1}-{n2}{q}{s}, lors de la {n}e journée de {l}{u}¦{t1} thrashed {t2} {n1}-{n2}{q}{s}, in round {n} of {l}{u}
~O{t1} venceu ~o{t2} por {n1}-{n2}{q}{s}, na {l}{u}¦{t1} venció a {t2} por {n1}-{n2}{q}{s}, en la {l}{u}¦{t1} a battu {t2} {n1}-{n2}{q}{s}, en {l}{u}¦{t1} beat {t2} {n1}-{n2}{q}{s}, in {l}{u}
~O{t1} goleou ~o{t2} por {n1}-{n2}{q}{s}, na {l}{u}¦{t1} goleó a {t2} por {n1}-{n2}{q}{s}, en la {l}{u}¦{t1} a écrasé {t2} {n1}-{n2}{q}{s}, en {l}{u}¦{t1} thrashed {t2} {n1}-{n2}{q}{s}, in {l}{u}
~O{t1} e ~o{t2} empataram sem golos {s}, na {n}.ª jornada ~do{l}¦{t1} y {t2} empataron sin goles {s}, en la jornada {n} de la {l}¦{t1} et {t2} ont fait 0-0 {s}, lors de la {n}e journée de {l}¦{t1} and {t2} drew 0-0 {s}, in round {n} of {l}
~O{t1} e ~o{t2} empataram por {n1}-{n2} {s}, na {n}.ª jornada ~do{l}¦{t1} y {t2} empataron {n1}-{n2} {s}, en la jornada {n} de la {l}¦{t1} et {t2} ont fait match nul {n1}-{n2} {s}, lors de la {n}e journée de {l}¦{t1} and {t2} drew {n1}-{n2} {s}, in round {n} of {l}
~O{t1} e ~o{t2} empataram sem golos {s}, na {l}¦{t1} y {t2} empataron sin goles {s}, en la {l}¦{t1} et {t2} ont fait 0-0 {s}, en {l}¦{t1} and {t2} drew 0-0 {s}, in {l}
~O{t1} e ~o{t2} empataram por {n1}-{n2} {s}, na {l}¦{t1} y {t2} empataron {n1}-{n2} {s}, en la {l}¦{t1} et {t2} ont fait match nul {n1}-{n2} {s}, en {l}¦{t1} and {t2} drew {n1}-{n2} {s}, in {l}
Nos penáltis, ~o{t} foi mais forte e ganhou por {n1}-{n2}¦En los penaltis, {t} fue mejor y ganó por {n1}-{n2}¦Aux tirs au but, {t} a été plus fort et l'a emporté {n1}-{n2}¦On penalties, {t} were stronger and won {n1}-{n2}
Os {n} golos apareceram todos na segunda parte¦Los {n} goles llegaron todos en la segunda parte¦Les {n} buts sont tous arrivés en seconde période¦All {n} goals came in the second half
Os golos marcaram-se todos na primeira parte: o {n1}-{n2} do intervalo já não mudou até ao fim¦Todos los goles se marcaron en la primera parte: el {n1}-{n2} del descanso ya no cambió¦Tous les buts ont été marqués en première période : le {n1}-{n2} de la mi-temps n'a plus bougé¦All the goals came in the first half: the {n1}-{n2} half-time score did not change
O jogo já estava empatado ao intervalo, com {n1}-{n2}, e a segunda parte trouxe mais um golo para cada lado¦El partido ya estaba empatado al descanso, {n1}-{n2}, y la segunda parte trajo un gol más para cada lado¦Le match était déjà à égalité à la mi-temps, {n1}-{n2}, et la seconde période a apporté un but de plus de chaque côté¦The game was already level at half-time, {n1}-{n2}, and the second half brought one more goal for each side
O jogo já estava empatado ao intervalo, com {n1}-{n2}, e a segunda parte trouxe mais {w} golos para cada lado e nova igualdade¦El partido ya estaba empatado al descanso, {n1}-{n2}, y la segunda parte trajo {w} goles más para cada lado y un nuevo empate¦Le match était déjà à égalité à la mi-temps, {n1}-{n2}, et la seconde période a apporté {w} buts de plus de chaque côté¦The game was already level at half-time, {n1}-{n2}, and the second half brought {w} more goals for each side
~O{t1} foi para o intervalo a vencer por {n1}-{n2}, mas ~o{t2} conseguiu recuperar na segunda parte e chegou ao empate¦{t1} se fue al descanso ganando por {n1}-{n2}, pero {t2} reaccionó en la segunda parte y logró el empate¦{t1} menait {n1}-{n2} à la mi-temps, mais {t2} est revenu en seconde période et a égalisé¦{t1} led {n1}-{n2} at half-time, but {t2} recovered in the second half and drew level
~O{t} chegou ao intervalo em vantagem, por {n1}-{n2}¦{t} llegó al descanso con ventaja, por {n1}-{n2}¦{t} menait {n1}-{n2} à la mi-temps¦{t} led {n1}-{n2} at half-time
A reviravolta veio depois do descanso, com {n} golo ~do{t}¦La remontada llegó tras el descanso, con {n} gol de {t}¦Le retournement est venu après la pause, avec {n} but de {t}¦The comeback came after the break, with {n} goal from {t}
A reviravolta veio depois do descanso, com {n} golos ~do{t}¦La remontada llegó tras el descanso, con {n} goles de {t}¦Le retournement est venu après la pause, avec {n} buts de {t}¦The comeback came after the break, with {n} goals from {t}
O único golo do encontro apareceu depois do intervalo e deu os três pontos ~ao{t}¦El único gol del partido llegó tras el descanso y dio los tres puntos a {t}¦Le seul but de la rencontre est arrivé après la pause et a donné les trois points à {t}¦The only goal of the game came after the break and gave {t} the three points
O único golo do encontro apareceu depois do intervalo e deu a vitória ~ao{t}¦El único gol del partido llegó tras el descanso y dio la victoria a {t}¦Le seul but de la rencontre est arrivé après la pause et a donné la victoire à {t}¦The only goal of the game came after the break and gave {t} the win
Os {n} golos apareceram todos depois do intervalo¦Los {n} goles llegaron todos tras el descanso¦Les {n} buts sont tous arrivés après la pause¦All {n} goals came after the break
Ficou tudo decidido na primeira parte: ~o{t} já vencia por {n1}-{n2} ao intervalo e o resultado não mudou¦Todo quedó decidido en la primera parte: {t} ya ganaba por {n1}-{n2} al descanso y el resultado no cambió¦Tout s'est joué en première période : {t} menait déjà {n1}-{n2} à la mi-temps et le score n'a plus changé¦It was all settled in the first half: {t} already led {n1}-{n2} at half-time and the score did not change
Ao intervalo havia empate, {n1}-{n2}¦Al descanso había empate, {n1}-{n2}¦À la mi-temps, les équipes étaient à égalité, {n1}-{n2}¦It was level at half-time, {n1}-{n2}
Na segunda parte ~o{t} marcou o golo que fez a diferença, contra {n} golo ~do{t2}¦En la segunda parte {t} marcó el gol decisivo, contra {n} gol de {t2}¦En seconde période, {t} a marqué le but qui a fait la différence, contre {n} but de {t2}¦In the second half {t} scored the goal that made the difference, against {n} goal from {t2}
Na segunda parte ~o{t} marcou o golo que fez a diferença¦En la segunda parte {t} marcó el gol decisivo¦En seconde période, {t} a marqué le but qui a fait la différence¦In the second half {t} scored the goal that made the difference
Na segunda parte ~o{t} marcou {n1} golos que fizeram a diferença, contra {n} golo ~do{t2}¦En la segunda parte {t} marcó {n1} goles decisivos, contra {n} gol de {t2}¦En seconde période, {t} a marqué {n1} buts qui ont fait la différence, contre {n} but de {t2}¦In the second half {t} scored {n1} goals that made the difference, against {n} goal from {t2}
Na segunda parte ~o{t} marcou {n1} golos que fizeram a diferença, contra {n} golos ~do{t2}¦En la segunda parte {t} marcó {n1} goles decisivos, contra {n} goles de {t2}¦En seconde période, {t} a marqué {n1} buts qui ont fait la différence, contre {n} buts de {t2}¦In the second half {t} scored {n1} goals that made the difference, against {n} goals from {t2}
Na segunda parte ~o{t} marcou {n1} golos que fizeram a diferença¦En la segunda parte {t} marcó {n1} goles decisivos¦En seconde période, {t} a marqué {n1} buts qui ont fait la différence¦In the second half {t} scored {n1} goals that made the difference
~O{t} já vencia por {n1}-{n2} ao intervalo e segurou a vantagem, apesar de ~o{t2} ainda ter marcado na segunda parte¦{t} ya ganaba por {n1}-{n2} al descanso y conservó la ventaja, aunque {t2} marcó en la segunda parte¦{t} menait déjà {n1}-{n2} à la mi-temps et a conservé son avance, même si {t2} a marqué en seconde période¦{t} already led {n1}-{n2} at half-time and held on, although {t2} scored in the second half
~O{t} já vencia por {n1}-{n2} ao intervalo e aumentou a vantagem na segunda parte¦{t} ya ganaba por {n1}-{n2} al descanso y amplió la ventaja en la segunda parte¦{t} menait déjà {n1}-{n2} à la mi-temps et a creusé l'écart en seconde période¦{t} already led {n1}-{n2} at half-time and extended the lead in the second half
~O{t} já vencia por {n1}-{n2} ao intervalo, e a segunda parte trouxe mais {n} golos¦{t} ya ganaba por {n1}-{n2} al descanso, y la segunda parte trajo {n} goles más¦{t} menait déjà {n1}-{n2} à la mi-temps, et la seconde période a apporté {n} buts de plus¦{t} already led {n1}-{n2} at half-time, and the second half brought {n} more goals
~O{t} lidera a classificação com {n} pontos em {n1} jogos, mais {n2} do que ~o{t2}¦{t} lidera la clasificación con {n} puntos en {n1} partidos, {n2} más que {t2}¦{t} est en tête du classement avec {n} points en {n1} matchs, {n2} de plus que {t2}¦{t} top the table with {n} points from {n1} games, {n2} more than {t2}
~O{t} lidera a classificação com {n} pontos em {n1} jogos, os mesmos pontos ~do{t2}¦{t} lidera la clasificación con {n} puntos en {n1} partidos, los mismos que {t2}¦{t} est en tête du classement avec {n} points en {n1} matchs, autant que {t2}¦{t} top the table with {n} points from {n1} games, level with {t2}
~O{t} está no {n}.º lugar, com {n1} pontos em {n2} jogos, a {n3} do líder, ~o{t2}¦{t} está en el puesto {n}, con {n1} puntos en {n2} partidos, a {n3} del líder, {t2}¦{t} est {n}e, avec {n1} points en {n2} matchs, à {n3} du leader, {t2}¦{t} are {n:o}, with {n1} points from {n2} games, {n3} behind leaders {t2}
~O{t} está no {n}.º lugar, com {n1} pontos em {n2} jogos¦{t} está en el puesto {n}, con {n1} puntos en {n2} partidos¦{t} est {n}e, avec {n1} points en {n2} matchs¦{t} are {n:o}, with {n1} points from {n2} games
~O{t} está no {n}.º lugar, com 1 ponto em {n2} jogos¦{t} está en el puesto {n}, con 1 punto en {n2} partidos¦{t} est {n}e, avec 1 point en {n2} matchs¦{t} are {n:o}, with 1 point from {n2} games
Soma {w} vitórias seguidas na {l}¦Suma {w} victorias seguidas en la {l}¦L'équipe reste sur {w} victoires de suite en {l}¦They have won {w} in a row in {l}
~O{t} soma {w} vitórias seguidas na {l}¦{t} suma {w} victorias seguidas en la {l}¦{t} reste sur {w} victoires de suite en {l}¦{t} have won {w} in a row in {l}
Não perde há {w} jogos na {l}¦No pierde desde hace {w} partidos en la {l}¦L'équipe n'a plus perdu depuis {w} matchs en {l}¦They are unbeaten in {w} games in {l}
~O{t} não perde há {w} jogos na {l}¦{t} no pierde desde hace {w} partidos en la {l}¦{t} n'a plus perdu depuis {w} matchs en {l}¦{t} are unbeaten in {w} games in {l}
Perdeu os últimos {w} jogos na {l}¦Ha perdido los últimos {w} partidos en la {l}¦L'équipe a perdu ses {w} derniers matchs en {l}¦They have lost their last {w} games in {l}
~O{t} perdeu os últimos {w} jogos na {l}¦{t} ha perdido los últimos {w} partidos en la {l}¦{t} a perdu ses {w} derniers matchs en {l}¦{t} have lost their last {w} games in {l}
Não ganha há {w} jogos na {l}¦No gana desde hace {w} partidos en la {l}¦L'équipe n'a plus gagné depuis {w} matchs en {l}¦They are without a win in {w} games in {l}
~O{t} não ganha há {w} jogos na {l}¦{t} no gana desde hace {w} partidos en la {l}¦{t} n'a plus gagné depuis {w} matchs en {l}¦{t} are without a win in {w} games in {l}
Nos últimos cinco jogos da prova tem {c}¦En los últimos cinco partidos de la competición lleva {c}¦Sur ses cinq derniers matchs dans la compétition : {c}¦Last five games in the competition: {c}
Nos últimos cinco jogos da prova, ~o{t} tem {c}¦En los últimos cinco partidos de la competición, {t} lleva {c}¦Sur ses cinq derniers matchs dans la compétition, {t} compte {c}¦In their last five games in the competition, {t} have {c}
~O{t} tem {c}¦{t} lleva {c}¦{t} compte {c}¦{t} have {c}
No campeonato já marcou 1 golo e sofreu {n2}¦En la liga ha marcado 1 gol y ha encajado {n2}¦En championnat, l'équipe a marqué 1 but et en a encaissé {n2}¦In the league they have scored 1 goal and conceded {n2}
No campeonato já marcou {n1} golos e sofreu {n2}¦En la liga ha marcado {n1} goles y ha encajado {n2}¦En championnat, l'équipe a marqué {n1} buts et en a encaissé {n2}¦In the league they have scored {n1} goals and conceded {n2}
Na competição já marcou 1 golo e sofreu {n2}¦En la competición ha marcado 1 gol y ha encajado {n2}¦Dans la compétition, l'équipe a marqué 1 but et en a encaissé {n2}¦In the competition they have scored 1 goal and conceded {n2}
Na competição já marcou {n1} golos e sofreu {n2}¦En la competición ha marcado {n1} goles y ha encajado {n2}¦Dans la compétition, l'équipe a marqué {n1} buts et en a encaissé {n2}¦In the competition they have scored {n1} goals and conceded {n2}
No próximo jogo ~do{l}, {p}¦En el próximo partido de la {l}, {p}¦Lors du prochain match de {l}, {p}¦Next up in {l}, {p}
~o{t1} joga em casa ~do{t2} ({d})¦{t1} juega en casa de {t2} ({d})¦{t1} se déplace chez {t2} ({d})¦{t1} travel to {t2} ({d})
~o{t1} recebe ~o{t2} ({d})¦{t1} recibe a {t2} ({d})¦{t1} reçoit {t2} ({d})¦{t1} host {t2} ({d})
{l}: {t1} x {t2} em destaque nos {n} jogos de hoje¦{l}: {t1} - {t2}, el plato fuerte de los {n} partidos de hoy¦{l} : {t1} - {t2} à l'affiche parmi les {n} matchs du jour¦{l:s}: {t1} v {t2} headlines today's {n} games
Há {n} jogos ~do{l} {s}¦Hay {n} partidos de la {l} {s}¦Il y a {n} matchs de {l} {s}¦There are {n} games in {l} {s}
O primeiro começa às {h}, hora de Portugal¦El primero empieza a las {h}, hora de Portugal¦Le premier commence à {h}, heure du Portugal¦The first kicks off at {h}, Portugal time
O jogo com as equipas mais bem classificadas é {t1} x {t2}, às {h}¦El partido con los equipos mejor clasificados es {t1} - {t2}, a las {h}¦Le match entre les équipes les mieux classées est {t1} - {t2}, à {h}¦The game between the highest-placed teams is {t1} v {t2}, at {h}
{n} jogadores dividem a liderança dos marcadores ~do{l}¦{n} jugadores comparten el liderato de goleadores de la {l}¦{n} joueurs se partagent la tête des buteurs de {l}¦{n} players share the lead in the scoring chart of {l}
{y} e {y2} dividem a liderança dos marcadores ~do{l}¦{y} y {y2} comparten el liderato de goleadores de la {l}¦{y} et {y2} se partagent la tête des buteurs de {l}¦{y} and {y2} share the lead in the scoring chart of {l}
{y} lidera os marcadores ~do{l} com {n} golos¦{y} lidera la tabla de goleadores de la {l} con {n} goles¦{y} est en tête des buteurs de {l} avec {n} buts¦{y} leads the scoring chart of {l} with {n} goals
Há {n} jogadores com {n1} golos no topo da lista de marcadores ~do{l}¦Hay {n} jugadores con {n1} goles en lo alto de la tabla de goleadores de la {l}¦{n} joueurs comptent {n1} buts en tête des buteurs de {l}¦{n} players have {n1} goals at the top of the scoring chart of {l}
{y}, ~do{t}, tem {n} golos na {l}, mais {n1} do que {y2}¦{y}, de {t}, lleva {n} goles en la {l}, {n1} más que {y2}¦{y}, de {t}, compte {n} buts en {l}, {n1} de plus que {y2}¦{y}, of {t}, has {n} goals in {l}, {n1} more than {y2}
~O{t} é a equipa com mais jogadores entre os dez melhores: tem {w}¦{t} es el equipo con más jugadores entre los diez mejores: tiene {w}¦{t} est l'équipe la plus représentée parmi les dix meilleurs, avec {w} joueurs¦{t} have the most players in the top ten: {w}
{y} é quem mais marcou de penálti neste grupo, com 1 golo dessa forma¦{y} es quien más ha marcado de penalti en este grupo, con 1 gol así¦{y} est celui qui a le plus marqué sur penalty dans ce groupe, avec 1 but¦{y} has scored the most penalties in this group, with 1
{y} é quem mais marcou de penálti neste grupo, com {n} golos dessa forma¦{y} es quien más ha marcado de penalti en este grupo, con {n} goles así¦{y} est celui qui a le plus marqué sur penalty dans ce groupe, avec {n} buts¦{y} has scored the most penalties in this group, with {n}
Jogaram-se {n} jogos na prova {i} a {d}, com {n1} golo no total¦Se jugaron {n} partidos en la competición {i} el {d}, con {n1} gol en total¦{n} matchs ont été joués en {i} le {d}, avec {n1} but au total¦{n} games were played in the {i} on {d}, with {n1} goal in total
Jogaram-se {n} jogos na prova {i} a {d}, com {n1} golos no total¦Se jugaron {n} partidos en la competición {i} el {d}, con {n1} goles en total¦{n} matchs ont été joués en {i} le {d}, avec {n1} buts au total¦{n} games were played in the {i} on {d}, with {n1} goals in total
As equipas da casa somaram {c1}, as de fora {c2}, e houve {c3}¦Los equipos locales sumaron {c1}, los visitantes {c2}, y hubo {c3}¦Les équipes à domicile comptent {c1}, les visiteurs {c2}, et il y a eu {c3}¦Home teams had {c1}, away teams {c2}, with {c3}
A maior diferença foi no {t1} x {t2}, que acabou {n1}-{n2}¦La mayor diferencia fue en el {t1} - {t2}, que acabó {n1}-{n2}¦Le plus gros écart a été enregistré lors de {t1} - {t2}, terminé {n1}-{n2}¦The biggest margin was in {t1} v {t2}, which ended {n1}-{n2}
{t1} vence ~o{t2} por {n1}-{n2}¦{t1} vence a {t2} por {n1}-{n2}¦{t1} bat {t2} {n1}-{n2}¦{t1} beat {t2} {n1}-{n2}
{t1} bate ~o{t2} por {n1}-{n2}¦{t1} supera a {t2} por {n1}-{n2}¦{t1} domine {t2} {n1}-{n2}¦{t1} beat {t2} {n1}-{n2}
{t} vence¦Gana {t}¦Victoire de {t}¦{t} to win
{t1} x {t2}¦{t1} - {t2}¦{t1} - {t2}¦{t1} v {t2}
{t1} vs {t2}¦{t1} vs {t2}¦{t1} vs {t2}¦{t1} v {t2}
{t1} {n1} - {n2} {t2}¦{t1} {n1} - {n2} {t2}¦{t1} {n1} - {n2} {t2}¦{t1} {n1} - {n2} {t2}
{t1} - {t2}¦{t1} - {t2}¦{t1} - {t2}¦{t1} - {t2}`;
// Nomes que mudam de língua para língua.
var NOMES=`
Liga dos Campeões¦Liga de Campeones¦Ligue des champions¦Champions League
Serie A italiana¦Serie A italiana¦Serie A italienne¦Italian Serie A
Atlético de Madrid¦Atlético de Madrid¦Atlético de Madrid¦Atlético Madrid
Barcelona¦Barcelona¦Barcelone¦Barcelona
Sevilha¦Sevilla¦Séville¦Sevilla
Valência¦Valencia¦Valence¦Valencia
Bayern Munique¦Bayern Múnich¦Bayern Munich¦Bayern Munich
Colónia¦Colonia¦Cologne¦Cologne
Friburgo¦Friburgo¦Fribourg¦Freiburg
Augsburgo¦Augsburgo¦Augsbourg¦Augsburg
Estugarda¦Stuttgart¦Stuttgart¦Stuttgart
Union Berlim¦Union Berlín¦Union Berlin¦Union Berlin
Hamburgo¦Hamburgo¦Hambourg¦Hamburg
Inter de Milão¦Inter de Milán¦Inter Milan¦Inter Milan
Nápoles¦Nápoles¦Naples¦Napoli
Bolonha¦Bolonia¦Bologne¦Bologna
Génova¦Génova¦Genoa¦Genoa
Veneza¦Venezia¦Venise¦Venezia
Marselha¦Marsella¦Marseille¦Marseille
Mónaco¦Mónaco¦Monaco¦Monaco
Estrasburgo¦Estrasburgo¦Strasbourg¦Strasbourg
Internacional¦Internacional¦International¦International
Inglaterra¦Inglaterra¦Angleterre¦England
Escócia¦Escocia¦Écosse¦Scotland
País de Gales¦Gales¦Pays de Galles¦Wales
Irlanda do Norte¦Irlanda del Norte¦Irlande du Nord¦Northern Ireland
Mianmar (Birmânia)¦Myanmar¦Birmanie¦Myanmar
Côte d’Ivoire (Costa do Marfim)¦Costa de Marfil¦Côte d'Ivoire¦Ivory Coast
Congo-Brazzaville¦Congo¦Congo-Brazzaville¦Congo
Congo-Kinshasa¦RD Congo¦RD Congo¦DR Congo
Turquia¦Turquía¦Turquie¦Turkey`;
var parte=function(l){return l.map(function(x){return x.split(' ')})};
var MESES=parte(['janeiro fevereiro março abril maio junho julho agosto setembro outubro novembro dezembro','enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre','janvier février mars avril mai juin juillet août septembre octobre novembre décembre','January February March April May June July August September October November December']);
var DIAS=parte(['domingo segunda-feira terça-feira quarta-feira quinta-feira sexta-feira sábado','domingo lunes martes miércoles jueves viernes sábado','dimanche lundi mardi mercredi jeudi vendredi samedi','Sunday Monday Tuesday Wednesday Thursday Friday Saturday']);
var CURTOS='Domingo Segunda Terça Quarta Quinta Sexta Sábado'.split(' ');
var NUM=parte(['dois três quatro cinco seis sete oito nove dez','dos tres cuatro cinco seis siete ocho nueve diez','deux trois quatre cinq six sept huit neuf dix','two three four five six seven eight nine ten']);
var ORD=parte(['primeira segunda terceira quarta quinta sexta sétima oitava nona décima','primera segunda tercera cuarta quinta sexta séptima octava novena décima','première deuxième troisième quatrième cinquième sixième septième huitième neuvième dixième','first second third fourth fifth sixth seventh eighth ninth tenth']);
var LOC=window.LOCAL||G,dsem=function(i){return new Intl.DateTimeFormat(LOC,{weekday:'long',timeZone:'UTC'}).format(new Date(Date.UTC(2023,0,1+i)))};
var E=X?', ':{es:' y ',fr:' et ',en:' and '}[G];
var lim=function(s){return s.replace(/\s+/g,' ').trim()},FX=new Map(),NM=new Map();
FIXOS.trim().split('\n').forEach(function(l){var c=l.split('¦');FX.set(lim(c[0]),c[I])});
NOMES.trim().split('\n').forEach(function(l){var c=l.split('¦');NM.set(c[0],c[I])});
// Países: a lista de nomes vem do próprio navegador.
var PAIS=new Map();try{var A=new Intl.DisplayNames(['pt-PT'],{type:'region'}),B=new Intl.DisplayNames([LOC],{type:'region'});
 for(var a=65;a<91;a++)for(var b=65;b<91;b++){var cod=String.fromCharCode(a,b),np=A.of(cod);if(np&&np!==cod&&!PAIS.has(np))PAIS.set(np,B.of(cod))}}catch(e){}
var M='\u0002';
var ordEn=function(n){n=+n;return n+(n%100>10&&n%100<14?'th':['th','st','nd','rd'][n%10]||'th')};
var nome=function(s){return NM.get(s)||s},pais=function(s){return NM.get(s)||PAIS.get(s)||null};
var data=function(s){
 var m=/^(?:([a-zç\u00c0-\u017f-]+), )?(\d{1,2}) de ([a-zç]+)(?: de (\d{4}))?(?:(?:,| às) (\d\d:\d\d))?$/.exec(s),d,i;
 if(m&&(i=MESES[0].indexOf(m[3]))>=0){d=m[1]?DIAS[0].indexOf(m[1]):-1;if(m[1]&&d<0)return null;
  if(X){var o={day:'numeric',month:'long',timeZone:'UTC'};if(m[4])o.year='numeric';return (d<0?'':dsem(d)+', ')+new Intl.DateTimeFormat(LOC+'-u-nu-latn',o).format(new Date(Date.UTC(m[4]||2024,i,+m[2])))+(m[5]?', '+m[5]:'')}
  var x=MESES[I][i],w=d<0?'':DIAS[I][d],f=m[5]?', '+m[5]:'';
  return G==='es'?(w&&w+', ')+m[2]+' de '+x+(m[4]?' de '+m[4]:'')+f:(w&&w+' ')+(G==='fr'&&m[2]==='1'?'1er':m[2])+' '+x+(m[4]?' '+m[4]:'')+f}
 d=DIAS[0].indexOf(s);if(d>=0)return X?dsem(d):DIAS[I][d];d=CURTOS.indexOf(s);if(X&&d>=0)return dsem(d);return d>=0?DIAS[I][d][0].toUpperCase()+DIAS[I][d].slice(1):null};
var TIPOS={
 n:['\\d+(?:[.,]\\d+)?',function(s){return /en|zh|ar/.test(G)?s.replace(',','.'):s}],
 h:['\\d\\d:\\d\\d',function(s){return s}],m:['.+?',function(s){return tr(s)}],
 t:['[^]+?',function(s){return M+nome(s)}],y:['[^]+?',function(s){return s}],
 l:['[^]+?',function(s,o){var r=nome(s);return G==='en'&&!o&&/^(Premier League|Bundesliga|Eredivisie|Champions League|Championship|Italian Serie A)$/.test(r)?'the '+r:r}],
 d:['[^]+?',data],k:['[^]+?',pais],x:['[^]+',function(s){var r=tr(s);return r===s?null:r}],
 i:['[^]+ \\([^]+\\)',function(s){return tr(s)}],
 s:['(?:neste|nesta) [a-z\u00c0-\u017f-]+',function(s){var d=DIAS[0].indexOf(s.split(' ')[1]);return d<0?null:X?'('+dsem(d)+')':{es:'este ',fr:'ce ',en:'on '}[G]+DIAS[I][d]}],
 w:['[a-z\u00c0-\u017f]+|\\d+',function(s){if(/^\d/.test(s))return s;if(X)return s==='um'?'1':NUM[0].indexOf(s==='duas'?'dois':s)<0?null:NUM[0].indexOf(s==='duas'?'dois':s)+2+'';if(s==='um')return{es:'uno',fr:'un',en:'one'}[G];var i=NUM[0].indexOf(s==='duas'?'dois':s);return i<0?null:NUM[I][i]}],
 r:['[a-z\u00c0-\u017f]+|\\d+\\.ª',function(s){var i=ORD[0].indexOf(s),n=parseInt(s,10);if(X)return i>=0||n?X.r.replace('#',i>=0?i+1:n):null;return i>=0?ORD[I][i]:n?G==='es'?n+'.ª':G==='fr'?n+'e':ordEn(n):null}],
 c:['\\d+ (?:vit|emp|der)[^.]*?',function(s){if(X)return s.split(/, | e /).map(function(w){var q=w.split(' ');return X.c['ved'.indexOf(q[1][0])]+' '+q[0]}).join(', ');var p={'vitória':['victoria','victoire','win'],'vitórias':['victorias','victoires','wins'],'empate':['empate','nul','draw'],'empates':['empates','nuls','draws'],'derrota':['derrota','défaite','defeat'],'derrotas':['derrotas','défaites','defeats']};
  return s.replace(/[a-zó]{3,}/g,function(w){return p[w]?p[w][I-1]:w}).replace(/ e /g,E)}],
 p:['[^]+',function(s){var l=s.split(') e ').map(function(x,i,a){if(i<a.length-1)x+=')';var r=tr(x);return r===x?null:r});return l.indexOf(null)>=0?null:l.join(E)}],
 q:[', fora de casa, | ',function(s){return s===' '||X?' ':{es:', fuera de casa, ',fr:" à l'extérieur ",en:' away '}[G]}],
 u:['(?:, depois do prolongamento)?',function(s){return s?X?X.u:{es:', tras la prórroga',fr:', après prolongation',en:', after extra time'}[G]:''}]};
var ART={o:'(?:os|as|o|a) ',O:'(?:Os|As|O|A) ','do':'(?:dos|das|do|da) ',ao:'(?:aos|às|ao|à) '};
var MD=MODELOS.trim().split('\n').map(function(l){var c=l.split('¦'),v=[];
 var r=c[0].replace(/[.*+?^$()|[\]\\]/g,'\\$&').replace(/~(do|ao|o|O)/g,function(_,x){return ART[x]}).replace(/\{(\w)(\d?)\}/g,function(_,t,n){v.push(t+n);return '('+TIPOS[t][0]+')'});
 return{r:new RegExp('^'+r+'$'),v:v,o:c[I]}});
var acerta=function(s){
 if(G==='fr')s=s.replace(/\b([Dd])e \u0002(?=[AEIOUÉ])/g,"$1'").replace(/\b([Qq])ue \u0002(?=[AEIOUÉ])/g,"$1u'").replace(/\bde \u0002Le /g,'du ').replace(/\bà \u0002Le /g,'au ').replace(/\bde (?=Eredivisie)/g,"d'")
  .replace(/(^|\D)1e journée/g,function(_,x){return x+'1re journée'}).replace(/(^|\D)1e(?![\wé])/g,function(_,x){return x+'1er'});
 if(G==='es')s=s.replace(/ y \u0002(?=I|Hi)/g,' e ');
 return s.replace(/\bla (?=LaLiga)/g,'').replace(/\u0002/g,'')};
// Onde acaba cada frase. Os pontos das abreviaturas e dos números das equipas (Acad. Viseu, 1. FC Köln) não contam.
var frases=function(s){return s.replace(/([.!?…]) (?=[A-ZÀ-Ý])/g,function(m,x,i,t){var a=t.slice(0,i);return /(?:^|\s)(?:Acad|St|Sta|Sto|Dep|Atl|Utd|Dr|Jr)$/.test(a)||/(?:^|\s)\d{1,2}$/.test(a)&&/^(FC|SC|SV|FSV|Frauen|Bundesliga|Liga|Division|Lig)\b/.test(t.slice(i+2))?m:x+'\u0001'}).split('\u0001')};
var modelo=function(s){for(var i=0;i<MD.length;i++){var q=MD[i],m=q.r.exec(s);if(!m)continue;var val={},ok=true;
  for(var j=0;j<q.v.length&&ok;j++){if('tlyix'.indexOf(q.v[j][0])>=0&&frases(m[j+1]).length>1){ok=false;break}var z=TIPOS[q.v[j][0]][1](m[j+1]);val[q.v[j]]=[m[j+1],z];if(z==null)ok=false}
  if(ok)return q.o.replace(/\{(\w\d?)(?::(\w))?\}/g,function(_,k,o){var x=val[k];return o==='o'?ordEn(x[0]):o==='s'?TIPOS.l[1](x[0],1):x[1]})}
 return null};
var um=function(s){var r=FX.get(s);if(r!=null)return r;if((r=NM.get(s)||PAIS.get(s)||data(s)))return r;
 var m=/^(\S+ )?(.+) \((.+)\)$/u.exec(s);if(m&&(r=pais(m[3])))return (m[1]||'')+nome(m[2])+' ('+r+')';
 // Emblema do desporto antes do nome da liga.
 if((m=/^([⚽🏀🏒🎾🏈🤾⚾🏉]) (.+)$/u.exec(s))&&(r=um(m[2]))!=null)return m[1]+' '+r;
 return modelo(s)};
var guarda=new Map();
var tr=function(s){if(!/[A-Za-z\u00c0-\u017f]/.test(s))return s;var k=lim(s),r=guarda.get(k);if(r!=null)return r;
 r=FX.get(k);
 if(r==null&&/ \| TipsPro$/.test(k))r=tr(k.slice(0,-10))+' | TipsPro';
 // Combinada: um prognóstico por jogo.
 if(r==null&&/ x .*: .* \+ .* x .*: /.test(k)&&frases(k).length<2)r=k.split(' + ').map(tr).join(' + ');
 if(r==null&&/\.$/.test(k)){r=um(k.slice(0,-1));if(r!=null)r+=X&&X.p||'.'}
 if(r==null)r=um(k);
 if(r==null&&/^› /.test(k))r='› '+tr(k.slice(2));
 if(r==null&&k.indexOf('·')>=0)r=k.split(/(\s*·\s*)/).map(function(x,i){return i%2||!x?x:tr(x)}).join('');
 if(r==null){var f=frases(k);
  if(f.length>1){var o=[],i=0,j;while(i<f.length){for(j=f.length;j>i+1&&!FX.has(f.slice(i,j).join(' '));)j--;o.push(tr(f.slice(i,j).join(' ')));i=j}r=o.join(' ')}}
 if(r==null&&k.indexOf('; ')>=0)r=k.split('; ').map(tr).join(G==='fr'?' ; ':'; ');
 r=r==null?k:acerta(r);if(r===k&&window.FALTA)window.FALTA.add(k);
 if(guarda.size>6000)guarda.clear();guarda.set(k,r);return r};
window.T=tr;
// Traduz tudo o que aparece na página, antes de ser mostrado.
var feito=new WeakMap(),AT=['placeholder','aria-label','title','alt'];
var texto=function(n){var s=n.data;if(feito.get(n)===s||!/\S/.test(s))return;var p=n.parentNode;
 if(p&&(/^(SCRIPT|STYLE|OPTION|TEXTAREA)$/i.test(p.nodeName)||p.closest&&p.closest('[translate=no]')))return;
 var r=tr(s);if(r!==lim(s)){r=/^\s*/.exec(s)[0]+r+/\s*$/.exec(s)[0];feito.set(n,r);n.data=r}else feito.set(n,s)};
var anda=function(n){if(n.nodeType===3)return texto(n);if(n.nodeType!==1)return;
 for(var e=document.createTreeWalker(n,5),x=n;x;x=e.nextNode()){if(x.nodeType===3)texto(x);else for(var i=0;i<4;i++)if(x.hasAttribute(AT[i])){var v=x.getAttribute(AT[i]),r=v&&tr(v);if(r&&r!==lim(v))x.setAttribute(AT[i],r)}}};
new MutationObserver(function(l){l.forEach(function(m){if(m.type==='characterData')texto(m.target);else m.addedNodes.forEach(anda)})}).observe(document.documentElement,{childList:true,characterData:true,subtree:true});
anda(document.documentElement);
})();
