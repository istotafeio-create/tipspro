-- Prognósticos de exemplo (jogos reais de 11 a 13/12/2026, palpites de exemplo).
-- Opcional: corre depois do schema.sql para o site não começar vazio.
with d(sport,league,home,away,starts,type,conf,status,pick,why) as (values
('futebol','Saudi Pro League','Al Kholood','Al Hilal','2026-12-11T14:50','simples',4,'pendente','Al Hilal vence','O Al Hilal é dos plantéis mais fortes da liga e chega como claro favorito frente a uma equipa da metade de baixo.'),
('futebol','Saudi Pro League','Al Ittihad','Al-Ahli','2026-12-11T17:30','simples',3,'pendente','Ambas marcam: Sim','Clássico de Jedá entre dois ataques com muita qualidade individual; jogo aberto é o cenário mais provável.'),
('futebol','Ekstraklasa','Wisła Płock','Raków Częstochowa','2026-12-11T17:00','simples',3,'pendente','Menos de 2,5 golos','O Raków é uma equipa muito organizada a defender e a Wisła joga com blocos baixos em casa.'),
('futebol','Süper Lig','Çorum','Amed SK','2026-12-11T17:00','simples',3,'pendente','Mais de 1,5 golos','Duas equipas que costumam conceder; espera-se pelo menos dois golos.'),
('futebol','3. Liga (Alemanha)','Viktoria Köln','Fortuna Düsseldorf','2026-12-11T18:00','simples',3,'pendente','Ambas marcam: Sim','O Düsseldorf tem mais qualidade, mas o Viktoria Köln é perigoso em casa e costuma marcar.'),
('futebol','Bundesliga','Hamburger SV','Schalke 04','2026-12-11T19:30','combinada',4,'pendente','HSV não perde + Mais de 1,5 golos','Clássico com estádio cheio em Hamburgo. O HSV é forte em casa e o jogo deve ter golos.'),
('futebol','Ekstraklasa','Legia Varsóvia','Pogoń Szczecin','2026-12-11T19:30','simples',3,'pendente','Legia vence','O Legia é muito forte em Varsóvia e tem mais profundidade de plantel.'),
('futebol','Serie A','Udinese','Frosinone','2026-12-11T19:45','simples',4,'pendente','Udinese vence','A Udinese é sólida no Friuli e o Frosinone tem tido dificuldades fora de casa.'),
('futebol','Ligue 1','Auxerre','Toulouse','2026-12-11T19:45','simples',3,'pendente','Menos de 2,5 golos','Duas equipas de meio da tabela, cautelosas e com poucos golos nos confrontos diretos.'),
('futebol','Championship','Bolton Wanderers','Wrexham','2026-12-11T20:00','simples',3,'pendente','Ambas marcam: Sim','Jogo com muita intensidade e dois ataques diretos; os dois devem marcar.'),
('futebol','LaLiga','Elche','Sevilla','2026-12-11T20:00','combinada',3,'pendente','Ambas marcam + Mais de 2,5 golos','O Elche é atrevido em casa e o Sevilla tem concedido muito. Bom cenário para golos dos dois lados.'),
('futebol','Liga Portugal','Académico de Viseu','Arouca','2026-12-11T20:15','dia',4,'pendente','Arouca não perde (X2)','O Arouca tem mais qualidade com bola e mais experiência na Liga; um ponto em Viseu é um cenário realista.'),
('futebol','A-League','Adelaide United','Macarthur FC','2026-12-11T08:40','simples',3,'pendente','Adelaide vence','O Adelaide é muito forte em casa e tem um dos ataques mais produtivos da liga.'),
('futebol','A-League','Perth Glory','Melbourne City','2026-12-11T10:45','simples',4,'pendente','Melbourne City vence','O City é dos candidatos ao título e o Perth tem um plantel bem mais curto.'),
('futebol','A-League','Auckland FC','Sydney FC','2026-12-12T04:00','simples',3,'pendente','Auckland não perde (1X)','O Auckland é muito difícil de bater em casa e o Sydney chega depois de viagem longa.'),
('basquetebol','EuroLeague','Dubai Basketball','Beşiktaş','2026-12-11T16:00','simples',3,'pendente','Dubai vence','O Dubai tem um plantel mais completo e joga em casa.'),
('basquetebol','EuroLeague','Panathinaikos','Olympiacos','2026-12-11T19:15','dia',4,'pendente','Menos de 160,5 pontos','Dérbi de Atenas: jogos tensos, muito físicos e de ritmo lento entre duas das melhores defesas da Europa.'),
('basquetebol','EuroLeague','Virtus Bolonha','Maccabi Tel Aviv','2026-12-11T19:30','simples',3,'pendente','Mais de 165,5 pontos','O Maccabi joga com muito ritmo e defende pouco fora; espera-se um jogo de muitos pontos.'),
('basquetebol','EuroLeague','Partizan','Barcelona','2026-12-11T19:45','simples',3,'pendente','Partizan vence','A Arena de Belgrado é das mais difíceis da Europa e o Partizan cresce muito em casa.'),
('basquetebol','NBA Cup (final)','Boston Celtics','San Antonio Spurs','2026-12-12T01:00','combinada',3,'pendente','Spurs vence + Mais de 215,5 pontos','Final em campo neutro. Os Spurs têm vantagem física no garrafão e as duas equipas chegaram com ataques em forma.'),
('basquetebol','NBA','Memphis Grizzlies','Milwaukee Bucks','2026-12-12T22:00','simples',3,'pendente','Bucks vence','Os Bucks têm mais talento nos titulares e chegam como favoritos mesmo fora de casa.'),
('basquetebol','NBA','Cleveland Cavaliers','Golden State Warriors','2026-12-13T01:00','simples',3,'pendente','Cavaliers vence','Os Cavaliers são muito fortes em casa e os Warriors estão em viagem pela Costa Leste.'),
('basquetebol','NBA','Miami Heat','New York Knicks','2026-12-13T01:30','simples',3,'pendente','Menos de 222,5 pontos','Rivalidade com jogos lentos e físicos; ambas as equipas privilegiam a defesa.'),
('basquetebol','NBA','Phoenix Suns','Minnesota Timberwolves','2026-12-13T02:00','simples',3,'pendente','Timberwolves vence','Os Timberwolves têm uma das defesas mais fortes da liga e mais tamanho no garrafão.'),
('basquetebol','NBA','Utah Jazz','Denver Nuggets','2026-12-13T02:30','simples',4,'pendente','Nuggets vence','Os Nuggets são claramente superiores e os Jazz estão em reconstrução.'),
('hoquei','DEL (Alemanha)','Grizzlys Wolfsburg','Straubing Tigers','2026-12-11T18:30','simples',3,'pendente','Straubing vence (incl. prolongamento)','O Straubing tem sido mais consistente esta época e tem um power play eficaz.'),
('hoquei','DEL (Alemanha)','Schwenninger Wild Wings','Adler Mannheim','2026-12-11T18:30','simples',3,'pendente','Mannheim vence (incl. prolongamento)','O Mannheim tem um dos plantéis mais caros da liga e é favorito mesmo fora.'),
('hoquei','DEL (Alemanha)','Red Bull München','Eisbären Berlin','2026-12-11T18:30','dia',4,'pendente','Mais de 5,5 golos','Duelo entre os dois grandes da DEL, ambos com ataques de muita qualidade.'),
('hoquei','DEL (Alemanha)','Iserlohn Roosters','Fischtown Pinguins','2026-12-11T18:30','simples',3,'pendente','Bremerhaven vence (incl. prolongamento)','O Bremerhaven é mais organizado e tem melhor guarda-redes.'),
('hoquei','DEL (Alemanha)','Krefeld Pinguine','Löwen Frankfurt','2026-12-11T18:30','simples',3,'pendente','Mais de 5,5 golos','Duas defesas permeáveis; jogo com tendência para muitos golos.'),
('hoquei','DEL (Alemanha)','Kölner Haie','Augsburger Panther','2026-12-11T18:30','combinada',4,'pendente','Köln vence + Mais de 4,5 golos','O Köln enche a arena e é muito forte em casa; o Augsburg concede muito fora.'),
('hoquei','NHL','Detroit Red Wings','New York Rangers','2026-12-12T00:00','simples',3,'pendente','Red Wings vence (incl. prolongamento)','Os Red Wings estão fortes em casa e os Rangers têm tido irregularidade fora.'),
('hoquei','NHL','Philadelphia Flyers','Calgary Flames','2026-12-12T00:00','simples',3,'pendente','Menos de 6,5 golos','Duas equipas de jogo fechado, com guarda-redes em boa forma.'),
('hoquei','NHL','Carolina Hurricanes','New York Islanders','2026-12-12T00:00','simples',4,'pendente','Hurricanes vence (incl. prolongamento)','Os Hurricanes dominam a posse e os remates; são favoritos claros em casa.'),
('hoquei','NHL','San Jose Sharks','Los Angeles Kings','2026-12-12T03:00','simples',3,'pendente','Kings vence (incl. prolongamento)','Dérbi da Califórnia; os Kings têm uma estrutura defensiva bem mais sólida.'),
('futebol','Liga Portugal','FC Porto','Vitória SC','2026-12-10T20:15','dia',5,'ganhou','FC Porto vence','Superioridade clara no meio-campo e 9 vitórias seguidas no Dragão.'),
('hoquei','NHL','Edmonton Oilers','Calgary Flames','2026-12-10T03:00','simples',3,'ganhou','Mais de 6,5 golos','Média de 7,2 golos nos últimos 5 dérbis de Alberta.'),
('futebol','Serie A','Inter','Napoli','2026-12-09T19:45','simples',4,'perdeu','Inter vence','Inter invicto em casa há 20 jogos.'),
('basquetebol','NBA','Denver Nuggets','Phoenix Suns','2026-12-09T02:00','simples',4,'ganhou','Denver -5,5','Jokić com triplo-duplo em 4 dos últimos 5 jogos.'),
('futebol','Bundesliga','Bayern','Leipzig','2026-12-08T17:30','combinada',4,'ganhou','Bayern vence + Mais de 2,5 golos','Bayern marcou 3+ golos em 7 dos últimos 8 jogos em casa.'),
('tenis','ATP Finals','Alcaraz','Zverev','2026-12-08T20:00','simples',3,'perdeu','Alcaraz vence','Alcaraz 6-1 nos últimos 7 confrontos em piso rápido.'),
('hoquei','NHL','NY Rangers','NJ Devils','2026-12-07T00:00','simples',3,'ganhou','Menos de 6,5 golos','Dois guarda-redes em grande forma (93% defesas).'),
('futebol','Premier League','Liverpool','Chelsea','2026-12-06T16:30','dia',5,'ganhou','Liverpool vence','Liverpool com 85% de vitórias em Anfield esta época.'),
('basquetebol','EuroLeague','Barcelona','Fenerbahçe','2026-12-05T19:00','simples',3,'perdeu','Fenerbahçe +6,5','Fenerbahçe perdeu só um jogo por mais de 6 pontos fora.')
), ins as (
 insert into public.tips (sport,league,home,away,starts_at,type,conf,status)
 select sport,league,home,away,(starts::timestamp at time zone 'Europe/Lisbon'),type,conf,status from d
 returning id,home,away,starts_at
)
insert into public.tip_secrets (tip_id,pick,why)
select ins.id,d.pick,d.why from ins join d on d.home=ins.home and d.away=ins.away and (d.starts::timestamp at time zone 'Europe/Lisbon')=ins.starts_at;
