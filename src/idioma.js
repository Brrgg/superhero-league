// Idioma do jogo. O codigo e os jogos salvos continuam em portugues; em ingles, o texto e
// traduzido na hora de aparecer na tela. "{}" marca um pedaco que varia (e tambem e traduzido).
const INGLES = {
  // ---------- menu ----------
  'clique para começar': 'click to start',
  'Continuar': 'Continue', 'Novo jogo': 'New game', 'Personagens': 'Heroes', 'Conquistas': 'Achievements',
  'Configurações': 'Settings', 'Conquista': 'Achievement', 'Nenhum jogo salvo': 'No saved game', 'ano {}': 'year {}',
  'Monte seu time no draft e seja campeão da liga.': 'Draft your team and win the league.',
  'Nome do seu time': 'Your team name', 'Nome do técnico (o seu)': 'Coach name (yours)',
  'Atenção: isso apaga o jogo do time {}.': 'Warning: this erases the saved game of {}.',
  'Apagar e começar': 'Erase and start', 'Começar': 'Start', 'Fechar': 'Close',
  'Passiva': 'Passive', 'Auto-ataque': 'Basic attack', 'Especial': 'Special',
  '{} de {} desbloqueadas': '{} of {} unlocked',
  'Estreia na areia': 'Arena debut', 'Jogue a primeira luta': 'Play your first battle',
  'Primeiro sangue': 'First blood', 'Vença uma luta': 'Win a battle',
  'Embalado': 'On a roll', 'Vença 5 lutas': 'Win 5 battles',
  'Máquina de vencer': 'Winning machine', 'Vença 20 lutas': 'Win 20 battles',
  'Varrida': 'Clean sweep', 'Vença uma luta sem perder nenhum round': 'Win a battle without losing a round',
  'Olheiro': 'Scout', 'Contrate um herói no mercado': 'Sign a hero on the market',
  'Bem equipado': 'Well equipped', 'Compre uma peça de equipamento': 'Buy a piece of equipment',
  'Cofre cheio': 'Full vault', 'Junte $5000 no caixa': 'Save $5000 in cash',
  'Sobrevivente': 'Survivor', 'Termine uma temporada': 'Finish a season',
  'Campeão da Liga': 'League champion', 'Termine uma temporada em 1º lugar': 'Finish a season in 1st place',
  'Efeitos': 'Sound effects', 'Música': 'Music', 'Tremor da tela': 'Screen shake', 'Sim': 'Yes', 'Não': 'No',
  'Arena em perspectiva': 'Perspective arena', 'Velocidade da luta': 'Battle speed', 'Abertura do jogo': 'Intro',
  'Tela cheia': 'Full screen', 'Luta de teste': 'Test battle', 'Assistir': 'Watch', 'Jogo salvo': 'Saved game',
  'Apagar': 'Erase', 'Menu principal': 'Main menu', 'Sair': 'Exit', 'Confirmar': 'Confirm',
  'Idioma': 'Language',

  // ---------- conquistas por dificuldade ----------
  'Fácil': 'Easy', 'Intermediário': 'Medium', 'Difícil': 'Hard',
  'Porta de saída': 'Exit door', 'Venda um herói': 'Sell a hero',
  'Patrocinado': 'Sponsored', 'Assine um patrocínio': 'Sign a sponsorship deal',
  'Fora da arena': 'Out of the arena', 'Envie um herói a um evento': 'Send a hero to an event',
  'Pé-de-meia': 'Nest egg', 'Aplique dinheiro no banco': 'Invest money in the bank',
  'Obras na academia': 'Under construction', 'Melhore a academia uma vez': 'Upgrade the academy once',
  'Três seguidas': 'Three in a row', 'Vença 3 lutas seguidas': 'Win 3 battles in a row',
  'Missão cumprida': 'Mission accomplished', 'Complete uma missão': 'Complete a mission',
  'Bom negócio': 'Good deal', 'Feche um negócio com outro time': 'Close a deal with another team',
  'Subindo na vida': 'Moving up', 'Suba de liga': 'Get promoted to a higher league',
  'Casa cheia': 'Full house', 'Tenha 10 heróis no elenco': 'Have 10 heroes on the roster',
  'Uniforme completo': 'Full uniform', 'Vista um herói com as 4 peças': 'Give one hero all 4 pieces',
  'Relíquia': 'Relic', 'Tenha um equipamento lendário': 'Own a legendary piece of equipment',
  'Goleador': 'Goal machine', 'Some 200 abates nas suas lutas': 'Reach 200 takedowns in your battles',
  'Promessa': 'Rising talent', 'Tenha um herói com overall 30': 'Have a hero with 30 overall',
  'Veterano da arena': 'Arena veteran', 'Vença 50 lutas': 'Win 50 battles',
  'Invencível': 'Invincible', 'Vença 10 lutas seguidas': 'Win 10 battles in a row',
  'Passeio no parque': 'Walk in the park', 'Vença 10 lutas sem perder round': 'Win 10 battles without losing a round',
  'Rolo compressor': 'Steamroller', 'Some 1000 abates nas suas lutas': 'Reach 1000 takedowns in your battles',
  'Academia de elite': 'Elite academy', 'Leve a academia ao nível máximo': 'Upgrade the academy to the max level',
  'Superestrela': 'Superstar', 'Tenha um herói com overall 50': 'Have a hero with 50 overall',
  'Exército blindado': 'Armored army', 'Equipe os 5 titulares com as 4 peças': 'Give all 5 starters all 4 pieces',
  'Colecionador': 'Collector', 'Conquiste 5 troféus': 'Earn 5 trophies',
  'Febre do ouro': 'Gold rush', 'Chegue à Liga Ouro': 'Reach the Gold League',
  'Fortuna': 'Fortune', 'Junte $20000 no caixa': 'Save $20000 in cash',
  'Centurião': 'Centurion', 'Vença 100 lutas': 'Win 100 battles',
  'Imparável': 'Unstoppable', 'Vença 25 lutas seguidas': 'Win 25 battles in a row',
  'Temporada perfeita': 'Perfect season', 'Vença todas as partidas de uma temporada': 'Win every match of a season',
  'Magnata': 'Tycoon', 'Junte $100000 no caixa': 'Save $100000 in cash',
  'Além do humano': 'Beyond human', 'Tenha um herói com overall 80': 'Have a hero with 80 overall',
  'Brilho eterno': 'Eternal shine', 'Chegue à Liga Diamante': 'Reach the Diamond League',
  'O topo do mundo': 'Top of the world', 'Chegue à Liga das Lendas': 'Reach the Legends League',
  'Lenda viva': 'Living legend', 'Seja campeão da Liga das Lendas': 'Win the Legends League',

  // ---------- luta ----------
  'Vermelho': 'Red', 'Azul': 'Blue', 'Time A': 'Team A', 'Time B': 'Team B',
  'Pausado': 'Paused', 'Voltar à luta': 'Back to battle', 'Abandonar partida': 'Forfeit match',
  'Esc volta à luta': 'Esc returns to battle', 'Abandonar?': 'Forfeit?',
  'A partida vai contar como': 'This match will count as a', 'derrota': 'loss', 'para você.': 'for you.',
  'Abandonar e perder': 'Forfeit and lose', 'Cancelar': 'Cancel', 'Pausar': 'Pause', 'Pular luta': 'Skip battle',
  'Tremor: ligado': 'Shake: on', 'Tremor: desligado': 'Shake: off',
  'Arena: perspectiva': 'Arena: perspective', 'Arena: plana': 'Arena: flat',
  'Este herói não tem.': 'This hero has none.',
  'abates': 'takedowns', 'mortes': 'deaths', 'assist.': 'assists',
  'Dano causado': 'Damage dealt', 'Dano recebido': 'Damage taken', 'Cura feita': 'Healing done', 'Cura recebida': 'Healing received',
  'abateu': 'took down', 'MORTE SÚBITA': 'SUDDEN DEATH', 'Rodada {}': 'Round {}',
  '{} VENCEU A PARTIDA {} x {}': '{} WINS THE MATCH {} x {}', 'Rodada {}: {} venceu': 'Round {}: {} wins',
  'esquivou': 'dodged', 'desviou': 'evaded', 'costas!': 'backstab!', '+ rapido': '+ speed', '+ torre': '+ turret',
  '+ fome': '+ hunger', 'prisma!': 'prism!', 'triplo!': 'triple!', 'certeiro!': 'deadeye!', 'embalo!': 'momentum!',
  'porrada!': 'smash!', 'sentenciado!': 'sentenced!', '5 flechas!': '5 arrows!', 'carta verde!': 'green card!',
  'carta amarela!': 'yellow card!', 'carta vermelha!': 'red card!', 'carta roxa!': 'purple card!', 'allegro!': 'allegro!',
  'asas!': 'wings!', 'luar!': 'moonlight!', 'roubou!': 'stolen!', 'sangue!': 'blood!', 'controlado!': 'controlled!',
  'paralisado!': 'paralyzed!', 'parado!': 'frozen in time!',

  // ---------- funcoes ----------
  'Tanque': 'Tank', 'Controlador': 'Controller', 'Tanque atirador': 'Ranged tank', 'Lutador': 'Fighter',
  'Assassino': 'Assassin', 'Atirador': 'Marksman', 'Mago': 'Mage', 'Suporte': 'Support', 'Duelista': 'Duelist',
  'Executor': 'Executioner',

  // ---------- times e ligas ----------
  'Meu Time': 'My Team', 'Corvos de Ferro': 'Iron Crows', 'Lobos da Serra': 'Ridge Wolves',
  'Onças do Vale': 'Valley Jaguars', 'Javalis Rubros': 'Red Boars', 'Falcões do Porto': 'Harbor Falcons',
  'Serpentes do Brejo': 'Swamp Serpents', 'Touros de Pedra': 'Stone Bulls', 'Ursos do Norte': 'Northern Bears',
  'Raposas Cinzentas': 'Gray Foxes', 'Gaviões da Vila': 'Village Hawks', 'Carcarás do Sertão': 'Outback Caracaras',
  'Tatus Blindados': 'Armored Armadillos', 'Cães do Cais': 'Dock Hounds', 'Búfalos da Várzea': 'Marsh Buffaloes',
  'Morcegos da Mina': 'Mine Bats', 'Águias do Planalto': 'Highland Eagles', 'Jacarés da Lagoa': 'Lagoon Gators',
  'Bodes da Colina': 'Hill Goats', 'Vespas Douradas': 'Golden Wasps',
  'Liga de Entrada': 'Entry League', 'Liga Amadora': 'Amateur League', 'Liga Bronze': 'Bronze League',
  'Liga Prata': 'Silver League', 'Liga Ouro': 'Gold League', 'Liga Platina': 'Platinum League',
  'Liga Esmeralda': 'Emerald League', 'Liga Diamante': 'Diamond League', 'Liga Mestre': 'Master League',
  'Liga dos Campeões': 'Champions League', 'Liga das Lendas': 'Legends League',

  // ---------- equipamento ----------
  'Capacete': 'Helmet', 'Peitoral': 'Chestplate', 'Calça': 'Leggings', 'Bota': 'Boots',
  'Comum': 'Common', 'Raro': 'Rare', 'Lendário': 'Legendary',
  'Bala de fogo': 'Fire bullet', 'o tiro deixa o alvo queimando': 'shots set the target on fire',
  'Chumbo venenoso': 'Poison shot', 'envenena e corta a cura pela metade': 'poisons and halves healing',
  'Espinhos': 'Thorns', 'devolve parte do dano recebido': 'returns part of the damage taken',
  'Terremoto': 'Earthquake', 'cada batida do agarrão fere quem está perto': 'each grab slam hurts those nearby',
  'Fome sem fim': 'Endless hunger', 'engole de novo mais cedo': 'can swallow again sooner',
  'Raízes antigas': 'Ancient roots', 'as raízes prendem por mais tempo': 'roots hold for longer',
  'Cometa': 'Comet', 'o super soco também acerta quem está perto do alvo': 'the super punch also hits those near the target',
  'Runa de forja': 'Forge rune', 'o martelo arremessado bate mais forte': 'the thrown hammer hits harder',
  'Sede de sangue': 'Bloodthirst', 'cura parte do dano que causa': 'heals part of the damage dealt',
  'Tempestade': 'Tempest', 'a corrente de socos volta 4s mais cedo': 'the punch chain returns 4s sooner',
  'Torreta turbinada': 'Turbo turret', 'a torreta dura mais e atira mais rápido': 'the turret lasts longer and fires faster',
  'Refração': 'Refraction', 'o raio se divide em mais um': 'the ray splits into one more',
  'Inferno': 'Inferno', 'explosão do tiro maior e raio de fogo mais longo': 'bigger shot blast and longer fire beam',
  'Nevasca': 'Blizzard', 'a marca completa congela por mais tempo': 'a full mark freezes for longer',
  'Terceiro elo': 'Third link', 'liga o raio em um terceiro aliado': 'links the beam to a third ally',
  'Olimpo': 'Olympus', 'o trovão cai mais forte': 'thunder strikes harder',
  'Hipnose': 'Hypnosis', 'a confusão dura mais': 'confusion lasts longer',
  'Abelha rainha': 'Queen bee', 'o enxame vem com mais abelhas': 'the swarm brings more bees',
  'Coroa solar': 'Solar crown', 'a área de fogo dura mais': 'the fire area lasts longer',
  'Regeneração': 'Regeneration', 'recupera vida o tempo todo': 'regenerates health constantly',
  'Esquiva': 'Evasion', '10% de chance de não levar o golpe': '10% chance to avoid a hit',
  'Dash duplo': 'Double dash', 'duas rolagens seguidas': 'two rolls in a row',
  'Força': 'Strength', 'Vida': 'Health', 'Agilidade': 'Agility',
  'força': 'strength', 'vida': 'health', 'agilidade': 'agility',
  '(só {})': '({} only)', 'Só {}': '{} only', '{} só {}': '{} only {}',

  // ---------- sede ----------
  'Este navegador não deixou salvar.': 'This browser did not allow saving.',
  'Técnico {}': 'Coach {}', 'Técnico Técnico': 'Coach', '{}:': '{}:', 'Ano {}': 'Year {}', '{}º lugar': '{} place',
  'Partida': 'Match', 'Tabela': 'Standings', 'Elenco': 'Roster', 'Mercado': 'Market', 'Treino': 'Training',
  'Finanças': 'Finances', 'Troféus': 'Trophies',
  'Salário ${}': 'Salary ${}',
  'Você continua na': 'You stay in the', 'Subiu! Ano que vem na': 'Promoted! Next year in the',
  'Rebaixado para a': 'Relegated to the',
  'Fim da temporada {}': 'End of season {}', 'Campeão:': 'Champion:', '. Seu time terminou em {}º.': '. Your team finished {}.',
  'Próxima temporada': 'Next season',
  'Rodada {} de {}: {} x {}': 'Round {} of {}: {} vs {}', 'Overall {}: {}': 'Overall {}: {}',
  'Vitória paga ${}, derrota ${}. Salários desta rodada: ${}.': 'A win pays ${}, a loss ${}. Salaries this round: ${}.',
  'Simular resultado': 'Simulate result', 'Assistir à luta': 'Watch the battle',
  'Seu time': 'Your team', 'Time adversário': 'Opposing team',
  'Posição': 'Position', 'Vitórias': 'Wins', 'Derrotas': 'Losses', 'Overall somado': 'Total overall',
  'média {}': 'average {}', 'Força somada': 'Total strength', 'Vida somada': 'Total health',
  'Agilidade somada': 'Total agility', 'Destaque': 'Star player', 'Mais abates': 'Most takedowns',

  // ---------- tabela ----------
  'Todos': 'All', 'Abates': 'Takedowns', 'Mortes': 'Deaths', 'Assistências': 'Assists', 'Dano': 'Damage',
  'Assist.': 'Assists', 'Média': 'Rating', 'média': 'rating', 'Classificação': 'Standings', 'Time': 'Team',
  'J': 'P', 'V': 'W', 'D': 'L', 'Rounds': 'Rounds', 'Saldo': 'Diff', 'Pts': 'Pts', 'Scout': 'Stats', 'Herói': 'Hero',
  'Briga pelo MVP': 'MVP race', '{} sobe': '{} promoted', '{} sobem': '{} promoted', '{} cai': '{} relegated',
  '{} caem': '{} relegated', 'ninguém cai': 'no relegation',
  '{} abates': '{} takedowns', '{} mortes': '{} deaths', '{} assist.': '{} assists', '{} de dano': '{} damage',

  // ---------- mercado ----------
  'Janela aberta': 'Window open', 'fecha depois de mais esta rodada': 'closes after this round',
  'fecha depois de mais {} rodadas': 'closes after {} more rounds', 'Janela fechada': 'Window closed',
  'reabre na rodada {}': 'reopens in round {}', 'reabre no começo do próximo ano': 'reopens at the start of next year',
  'Sem time': 'Free agents', 'Negociar': 'Negotiate', 'Propostas': 'Offers', 'Propostas ({})': 'Offers ({})',
  'Equipamentos': 'Equipment', 'Elenco: {} de {}': 'Roster: {} of {}', 'Contratar ${}': 'Sign ${}',
  'Todos os heróis já têm time.': 'Every hero already has a team.', 'Acabou. Volte na próxima rodada.': 'Sold out. Come back next round.',
  'Escolha um herói para mandar a proposta.': 'Pick a hero to send an offer for.', 'Proposta por {}': 'Offer for {}',
  'vale ${}': 'worth ${}', 'Herói na troca': 'Hero in the trade', 'Nenhum': 'None', 'Dinheiro': 'Money',
  'Enviar proposta': 'Send offer', 'Escolhido': 'Selected',
  'Os pedidos dos outros times chegam com a janela aberta.': 'Offers from other teams arrive while the window is open.',
  'fez uma contraproposta': 'made a counteroffer', 'quer negociar': 'wants to trade', 'Você dá': 'You give',
  'nada': 'nothing', 'e recebe': 'and get', 'Aceitar': 'Accept', 'Recusar': 'Decline',
  'Nenhuma proposta agora. Volte na próxima rodada.': 'No offers right now. Come back next round.',
  'Equipamentos podem ser comprados o ano todo.': 'Equipment can be bought all year.',
  'Comprar ${}': 'Buy ${}', 'Preço ${}': 'Price ${}', 'Tem certeza?': 'Are you sure?',

  // ---------- elenco ----------
  'Em evento': 'At an event', 'Sai este': 'Bench this one', 'Escalar': 'Start', 'Vender ${}': 'Sell ${}', 'Vale ${}': 'Worth ${}',
  'Janela de transferências fechada': 'Transfer window closed', 'Contratar no Mercado': 'Sign on the Market',
  'Adicione': 'Add', 'um herói': 'a hero', 'Escolha quem sai para {} entrar.': 'Choose who leaves so {} can start.',
  'Clique num espaço do herói para abrir o inventário.': "Click a hero's slot to open the inventory.",
  'Tirar': 'Remove', 'Equipado': 'Equipped', 'Equipar': 'Equip', '{} para {}': '{} for {}',
  'Nenhum item desse tipo. Compre no Mercado.': 'No items of this type. Buy some on the Market.',

  // ---------- treino ----------
  'Descanso': 'Rest', 'Leve': 'Light', 'Normal': 'Normal', 'Intenso': 'Intense',
  '{} XP': '{} XP', 'Sem XP': 'No XP', 'energia {}': 'energy {}', '+{} no ano': '+{} this year',
  'nada no ano ainda': 'nothing this year yet', 'Energia {}': 'Energy {}', 'aprende {}%': 'learns {}%',
  'Atributo natural: +20% de XP': 'Natural attribute: +20% XP', 'Equilibrado': 'Balanced',
  'Treina sempre o atributo mais fraco': 'Always trains the weakest attribute',
  '{} sobe em {} rodada': '{} goes up in {} round', '{} sobe em {} rodadas': '{} goes up in {} rounds',
  'Descansando: recupera energia': 'Resting: recovering energy', 'Academia nível {}': 'Academy level {}',
  '+{}% de XP': '+{}% XP', 'descanso +{} de energia': 'rest +{} energy', 'Melhorar ${}': 'Upgrade ${}',
  'nível máximo': 'max level', 'Todo o elenco': 'Whole roster', 'muda a intensidade de todos': "changes everyone's intensity",
  '${} por rodada': '${} per round', 'Sem dinheiro, o treino vira leve.': 'Without money, training becomes light.',
  'Clique num atributo para treinar. Cada ponto pede mais XP que o anterior. Cansado aprende menos: abaixo de 60 de energia rende 70%, abaixo de 30 rende 20%. Jogar dá +10 XP, vencer +5.':
    'Click an attribute to train it. Each point needs more XP than the last. Tired heroes learn less: below 60 energy they get 70%, below 30 only 20%. Playing gives +10 XP, winning +5.',

  // ---------- financas ----------
  'limite': 'limit', '{} volta em {} rodada': '{} returns in {} round', '{} volta em {} rodadas': '{} returns in {} rounds',
  'Caixa': 'Cash', 'Caixa:': 'Cash:', 'Partidas no ano': 'Matches this year', 'Salários': 'Salaries',
  'Renda extra do ano: ${} de ${}': 'Extra income this year: ${} of ${}',
  'Fora das partidas há limite: ganhar jogos sempre paga mais.': 'Off-arena income is capped: winning always pays more.',
  'Partidas × fora': 'Matches × off-arena', 'Ano {}: partidas ${}, fora ${}': 'Year {}: matches ${}, off-arena ${}',
  'Padaria Olimpo': 'Olympus Bakery', 'Energético Trovão': 'Thunder Energy', 'Aços Titã': 'Titan Steelworks',
  'Seguro': 'Safe', 'Ambicioso': 'Ambitious', 'Arriscado': 'Risky', '${} na assinatura': '${} on signing',
  'Meta: {}': 'Goal: {}', 'Vencer 2 partidas no ano': 'Win 2 matches this year',
  'Terminar entre os 2 primeiros': 'Finish in the top 2', 'Vencer 4 partidas no ano': 'Win 4 matches this year',
  'Cumpriu: +${}': 'Met: +${}', 'Falhou: −${}': 'Missed: −${}', 'Falhou: sem multa': 'Missed: no penalty',
  'Contrato do ano': "This year's contract", 'vitórias: {}': 'wins: {}', 'Assinar': 'Sign', 'Fechado': 'Closed',
  'Sem dar chance': 'No chance given', 'Artilharia': 'Top scorer', 'Academia': 'Academy',
  'Garoto-propaganda': 'Poster hero', 'Imagem limpa': 'Clean image',
  'Vença 3 partidas seguidas': 'Win 3 matches in a row', 'Vença uma partida sem perder round': 'Win a match without losing a round',
  'Some 90 abates no ano': 'Reach 90 takedowns this year', 'Suba 15 pontos no treino': 'Gain 15 points in training',
  'Vença 2 partidas com {} em campo': 'Win 2 matches with {} in the lineup', 'um herói escolhido': 'a chosen hero',
  'Vença sofrendo no máximo 16 abates': 'Win while conceding at most 16 takedowns',
  'patrocinador': 'sponsor', 'Assine um patrocínio para liberar': 'Sign a sponsor to unlock', 'Feita': 'Done',
  'Já feito': 'Already done', 'Enviar herói': 'Send hero', '★ titular. Um reserva entra no lugar.': '★ starter. A bench hero steps in.',
  '★ titular. Sem reserva: você joga com um a menos.': '★ starter. No bench: you play one short.',
  'Sessão de autógrafos': 'Autograph session', 'Luta de exibição': 'Exhibition bout', 'Comercial de TV': 'TV commercial',
  'Herói fora por {} rodada': 'Hero away for {} round', 'Herói fora por {} rodadas': 'Hero away for {} rounds',
  'Cofre do Banco': 'Bank vault', 'Fundo dos Heróis': 'Hero fund', 'Fábrica de Capas': 'Cape factory',
  'Sem risco': 'No risk', 'Risco médio': 'Medium risk', 'Risco alto': 'High risk',
  '+{}% ao ano': '+{}% a year', '{}% de +{}% ao ano, senão {}%': '{}% chance of +{}% a year, otherwise {}%',
  'Limite usado': 'Limit reached', 'sai no fim do ano que vem': 'pays out at the end of next year',
  'sai no fim deste ano': 'pays out at the end of this year', 'Patrocínio': 'Sponsorship',
  'escolha um até a rodada {}': 'pick one by round {}', 'volta no próximo ano': 'back next year',
  'Missões': 'Missions', 'pagam na hora': 'paid instantly', 'Eventos': 'Events',
  'dinheiro em troca do herói': 'money in exchange for a hero', 'Banco': 'Bank', 'até ${}': 'up to ${}',
  'rende por ano, paga no fim': 'yields yearly, paid at the end', 'Prazo': 'Term', '{} ano': '{} year', '{} anos': '{} years',

  // ---------- avisos das regras ----------
  'Esse item já saiu da loja.': 'That item already left the shop.', 'Dinheiro insuficiente.': 'Not enough money.',
  'Item não encontrado.': 'Item not found.', 'Essa peça não serve nesse lutador.': 'That piece does not fit this hero.',
  'A academia já está no nível máximo.': 'The academy is already at max level.', 'Academia no nível {}.': 'Academy is now level {}.',
  'Esse herói já foi escolhido.': 'That hero was already picked.',
  'Você já tem patrocinador este ano.': 'You already have a sponsor this year.',
  'Contratos só até a rodada {}.': 'Contracts only until round {}.', 'Contrato com {}: +${}.': 'Contract with {}: +${}.',
  'Evento indisponível.': 'Event unavailable.', 'Já há um herói em evento.': 'A hero is already at an event.',
  'Esse evento já aconteceu este ano.': 'That event already happened this year.',
  'Não sobram rodadas suficientes.': 'Not enough rounds left.', '{} saiu para o evento: +${}.': '{} left for the event: +${}.',
  'Aplicação indisponível.': 'Investment unavailable.', 'Aplicações só até a rodada {}.': 'Investments only until round {}.',
  'O banco aceita no máximo ${} aplicados.': 'The bank accepts at most ${} invested.', '${} aplicados em {}.': '${} invested in {}.',
  'Missão {}: +${}': 'Mission {}: +${}', '{}, meta cumprida: +${}': '{}, goal met: +${}',
  '{}, meta perdida: −${}': '{}, goal missed: −${}', '{} venceu: voltou ${} ({}${})': '{} matured: returned ${} ({}${})',
  'A janela de transferências está fechada.': 'The transfer window is closed.',
  'Essa proposta não vale mais.': 'That offer is no longer valid.', 'Ele está num evento.': 'They are at an event.',
  'Você já tem {}.': 'You already have {}.', 'Elenco cheio ({}). Venda alguém antes.': 'Roster full ({}). Sell someone first.',
  'Você precisa de pelo menos {} lutadores.': 'You need at least {} heroes.',
  'Ele não está mais nesse time.': 'They are no longer on that team.', '{} aceitou! {} é seu.': '{} accepted! {} is yours.',
  '{} fez uma contraproposta: veja em Propostas.': '{} made a counteroffer: see Offers.',
  '{} recusou. Quer algo perto de ${}.': '{} declined. They want around ${}.', 'Proposta recusada.': 'Offer declined.',
  'Esse lutador já saiu do mercado.': 'That hero already left the market.',
  'Tire dos titulares antes de vender.': 'Remove from the starting five before selling.',
  'Vendido.': 'Sold.', 'Negócio fechado.': 'Deal closed.', 'Item vendido.': 'Item sold.',

  // ---------- draft, trofeus e resultado ----------
  'Draft': 'Draft', 'escolha {} de {}': 'pick {} of {}', 'sua vez': 'your turn', 'vez de {}': "{}'s turn",
  'Escolher': 'Pick', 'Aguarde': 'Wait', 'VITÓRIA': 'VICTORY', 'DERROTA': 'DEFEAT',
  '{} x {} contra {}': '{} x {} against {}', 'Abates: {} x {}': 'Takedowns: {} x {}', 'Prêmio +${}': 'Prize +${}',
  'salários −${}': 'salaries −${}', 'bônus da temporada +${}': 'season bonus +${}', 'treino −${}': 'training −${}',
  'Troféu conquistado': 'Trophy earned', 'Treino da rodada': "This round's training",
  '{}: Força {}': '{}: Strength {}', '{}: Vida {}': '{}: Health {}', '{}: Agilidade {}': '{}: Agility {}',
  'Ninguém subiu desta vez.': 'Nobody improved this time.',
};

// nomes dos herois que mudam em ingles (os demais sao iguais nos dois idiomas)
const HEROIS_EN = {
  baluarte: 'Bulwark', colosso: 'Colossus', abissal: 'Abyssal', cerne: 'Heartwood', zenite: 'Zenith', bigorna: 'Anvil',
  vulto: 'Shade', estalo: 'Snap', espingarda: 'Gunslinger', rebite: 'Rivet', prisma: 'Prism', brasa: 'Ember',
  geada: 'Frost', mariposa: 'Moth', colmeia: 'Hive', sol: 'Sunny', gepeto: 'Geppetto', carrasco: 'Headsman',
  flecha: 'Seven-Arrows', cartomante: 'Fortune Teller', relojoeiro: 'Clockmaker', jardineira: 'Gardener',
};

// [passiva, auto-ataque, especial]
const GOLPES_EN = {
  espingarda: ['Deadeye: after 3 shots in a row on the same target, the 4th deals 60% more damage to it.', 'Two-shot shotgun with a short spread; the closer, the more damage. Then reloads.', 'Every 9s: unloads both barrels in a wide cone, pushing enemies, and the recoil throws them back already reloaded.'],
  baluarte: ['Aura: allies inside the circle gain 15% defense.', 'Alternates shield bashes and mace hits. The shield blocks 30% of damage from the front.', 'Every 8s: Bulwark and nearby allies take 35% less damage for 3s.'],
  colosso: ['Thick skin: the lower the health, the higher the defense (up to 40%).', 'Melee punch.', 'Every 12s: grabs an enemy by the foot and slams them on the ground 4 times, side to side, before letting go.'],
  abissal: ['Hunger: each takedown increases the time and damage inside its belly (up to 3 times).', 'Melee hit and a trail of slime.', 'Every 9s: lunges, swallows an enemy, digests them for damage and spits them far away.'],
  cerne: ['Second wind: below 25% health, retreats, stops and heals up to 50%.', 'Strikes the ground and sends roots to the target.', 'Every 6s: roots pin the target to the ground.'],
  zenite: ['Flight momentum: the longer Zenith flies before punching, the stronger the punch (up to 60% more).', 'Flying punch.', 'Every 7s: a charging super punch that launches the target; if it kills, they explode.'],
  bigorna: ['Ricochet: if the thrown hammer hits 2 or more, the next blow is 80% stronger and pushes.', 'Melee hammer blow.', 'Every 6s: throws the hammer, which pierces enemies and returns to hand.'],
  vulto: ['Double damage from behind. Starts invisible, appears when attacking and vanishes again after a kill.', 'Quick blade strike.', 'Every 6s: a purple dash that appears behind the target.'],
  estalo: ['Momentum: each takedown grants 8% attack speed (up to 40%).', 'Very fast strikes.', 'Every 10s: leaps from enemy to enemy punching them all, each punch stronger than the last, then dashes far away.'],
  prisma: ['Prism: each ray leaves a mark; the third one explodes for extra damage.', 'Instant ray that splits to up to 2 neighboring enemies.', 'Every 10s: the ray jumps one by one and hits every enemy on the map, at any distance, losing 30% damage per jump and leaving no mark.'],
  rebite: ['Workshop: each takedown gives the turret 25% more damage and 15% more fire rate (up to 4).', 'Long-range cannon shot.', 'Every 11s: builds a turret that fires on its own.'],
  brasa: ['Rising fire: each fireball on the same target increases the burn (up to 4 times).', 'Fireball that explodes in an area.', 'Every 10s: charges and releases a continuous fire beam locked on an enemy; whoever dies in it turns to ash.'],
  geada: ['Chill: anyone she hits is slowed for 2.5s, even after thawing.', 'Ice shot: the first hit marks the target, the second completes the mark and freezes for 1s.', 'Every 10s: gathers an ice ball overhead, throws it and freezes the target for 5s.'],
  aurora: ['Shelter: allies linked to her take 8% less damage.', 'Continuous beam that links up to 2 allies and grants a 10% bonus (tank: defense; others: damage or effect). Alone, it burns the enemy.', 'Every 12s: rises with a sphere of sunlight and, for 5.5s, gradually heals 35% of the whole team’s health and grants 19% defense.'],
  zeus: ['Thunder: each bolt leaves a mark; on the third, thunder strikes the target; the shockwave hurts those nearby (40%); whoever dies in it turns to dust.', 'Raises an arm, forms a bolt in hand and throws it.', 'Every 18s: raises both arms and for 3s thunder strikes enemies one after another.'],
  mariposa: ['Lightness: 20% chance to dodge a hit.', 'Ranged puff of dust.', 'Every 9s: confuses the enemy who dealt the most damage.'],
  nebula: ["Plasma: hits ignore half of the target's defense and steal health (30% of damage dealt).", 'Slashes with the plasma blade on her forearm.', 'Every 12s: raises the blade and drives it into the ground, opening a gravity field that pulls enemies in and explodes after 2s.'],
  colmeia: ['Stinger: each bee that hits poisons the target (damage over time and halved healing).', 'Releases a bee from afar.', 'Every 11s: sends a swarm that sticks to the target and stings until they kill the bees with their own attacks.'],
  sol: ['Living ember: anyone leaving her fire area keeps burning for 2s.', 'Ranged flame ball.', 'Every 10s: creates a fire area on the ground that burns whoever steps in.'],
  yara: ['Huntress: runs 35% faster toward an enemy below half health or retreating.', 'Spear thrust.', 'Every 12s: throws the spear tied to a vine from afar. If the target has half health or more, she pulls herself to them; if less, she pulls them to her. The longer the path, the more damage on arrival. Going to the target, she knocks back whoever survives.'],
  nox: ["Echo: the stolen special is kept until the right moment. Nox uses it their own way: Yara's spear becomes a purple chain, the rest is done bare-handed.", 'Fires an echo orb from afar.', 'Charges for 9s and steals the special of the nearest enemy. If it is a flying special, Nox takes flight until using it.'],
  gepeto: ['Puppeteer: while channeling, takes 30% less damage.', 'Ranged revolver shot.', 'Every 16s: floats and ties four strings from the sky to an enemy, who fights for Geppetto’s team for up to 12s. Breaks if either one falls.'],
  murion: ['Twin Wings: the red sword makes the target bleed and the blue one slows them. With both effects, the target takes 30% more from these strikes.', 'Alternates swords: red once, then blue.', 'Every 10s: shoots upward and dives with both swords onto the most wounded enemy. Double damage to them, half of that in the area, and whoever dies explodes.'],
  moon: ['Harvest: each attack that lands reaps a soul. With 5, the next attack deals triple damage.', 'Fires two moonlight rays at once, at two enemies, from very far.', 'Every 12s: teleports to one of the other three corners of the arena, at random.'],
  kyrion: ['The Hunt: heals 15% of damage dealt and retreats once when badly wounded.', 'Katana slash.', 'Every 14s: drives the katana into their own belly, loses 15% health and deals 60% more damage for 10s.'],
  carrasco: [null, 'Heavy melee axe blow.', 'Execution: an enemy in reach with 10% health or less dies on the spot and explodes.'],
  flecha: [null, 'Very long-range arrow.', 'Every 10s: fires 5 arrows in quick succession.'],
  cartomante: [null, 'Throws cards in any direction.', 'Every 10s: draws a card. Green heals nearby teammates, yellow speeds up attacks, red increases damage and purple paralyzes the target.'],
  relojoeiro: [null, 'Two shots, one from each pistol.', 'Every 12s: opens a clock on the ground; when it bursts, time stops and enemies inside are frozen for 3.5s.'],
  maestro: [null, 'Fires red damaging notes from the banjo.', 'Every 9s: plays a solo and speeds up nearby allies’ attacks for 5s.'],
  jardineira: [null, 'Green ray from the flower on her staff.', 'Every 8s: plants a flower that heals passing allies and a carnivorous one that poisons enemies.'],
};

// "Calça reforçada" (nome guardado no jogo salvo) vira "Reinforced Leggings"
const PECAS_EN = { Capacete: 'Helmet', Peitoral: 'Chestplate', 'Calça': 'Leggings', Bota: 'Boots' };
const MATERIAIS_EN = {
  'de couro': 'Leather', 'de pano': 'Cloth', batido: 'Battered', batida: 'Battered', 'de aço': 'Steel',
  'reforçado': 'Reinforced', 'reforçada': 'Reinforced', 'de escamas': 'Scale', 'do dragão': 'Dragon',
  ancestral: 'Ancestral', 'do campeão': "Champion's",
};

const Idioma = (() => {
  let atual = 'pt';
  try { atual = localStorage.getItem('liga-idioma') || (/^pt/i.test(navigator.language) ? 'pt' : 'en'); } catch (_) {}

  const escapar = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const exatos = new Map(Object.entries(INGLES));
  const semCaixa = new Map([...exatos].map(([pt, en]) => [pt.toLowerCase(), en]));
  const padroes = [...exatos].filter(([pt]) => pt.includes('{}'))
    .sort((a, b) => b[0].replaceAll('{}', '').length - a[0].replaceAll('{}', '').length)
    .map(([pt, en]) => ({ re: new RegExp(`^${pt.split('{}').map(escapar).join('(.+?)')}$`), en }));
  const itens = new RegExp(`^(${Object.keys(PECAS_EN).join('|')}) (${Object.keys(MATERIAIS_EN).join('|')})`);
  const ordinal = n => n + (['th', 'st', 'nd', 'rd'][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || 'th');

  function traduzir(t) {
    if (exatos.has(t)) return exatos.get(t);
    const item = t.match(itens);
    if (item) {
      const nome = `${MATERIAIS_EN[item[2]]} ${PECAS_EN[item[1]]}`, resto = t.slice(item[0].length);
      return nome + (resto.startsWith(': ') ? ': ' + tr(resto.slice(2)) : resto);
    }
    // o que o item faz: "Nome: texto. +3 força, +3 vida (só Heroi)"
    const so = t.match(/^(.*?) \(só (.+)\)$/);
    if (so) return `${tr(so[1])} (${tr(so[2])} only)`;
    const hab = t.match(/^([^:]+): (.+?)\. (\+\d.*)$/);
    if (hab) return `${tr(hab[1])}: ${tr(hab[2])}. ${tr(hab[3])}`;
    if (/^\+\d+ (força|vida|agilidade)(, \+\d+ (força|vida|agilidade))*$/.test(t))
      return t.replace(/força|vida|agilidade/g, a => exatos.get(a));
    if (/\s*·\s*/.test(t)) return t.split(/(\s*·\s*)/).map((p, i) => i % 2 ? p : tr(p)).join('');
    // ordinais: "3º lugar", "1º Vulto", ". Seu time terminou em 2º."
    let m = t.match(/^(\d+)º lugar$/);
    if (m) return `${ordinal(+m[1])} place`;
    m = t.match(/^(\d+)º$/);
    if (m) return ordinal(+m[1]);
    m = t.match(/^(\d+)º (.+)$/);
    if (m) return `${ordinal(+m[1])} ${tr(m[2])}`;
    m = t.match(/^\. Seu time terminou em (\d+)º\.$/);
    if (m) return `. Your team finished ${ordinal(+m[1])}.`;
    if (/^\d+,\d$/.test(t)) return t.replace(',', '.'); // nota do scout
    for (const { re, en } of padroes) {
      const g = t.match(re);
      if (g) { let i = 1; return en.replaceAll('{}', () => tr(g[i++])); }
    }
    // cabecalhos em caixa alta (nomes dos times na luta)
    if (t === t.toUpperCase() && semCaixa.has(t.toLowerCase())) return semCaixa.get(t.toLowerCase()).toUpperCase();
    return t;
  }

  const guardados = new Map();
  function tr(texto) {
    if (atual !== 'en' || texto === null || texto === undefined) return texto;
    const s = String(texto), limpo_ = s.replace(/\s+/g, ' ').trim();
    if (!limpo_) return s;
    let en = guardados.get(limpo_);
    if (en === undefined) {
      if (guardados.size > 5000) guardados.clear();
      guardados.set(limpo_, en = traduzir(limpo_));
    }
    return en === limpo_ ? s : s.match(/^\s*/)[0] + en + s.match(/\s*$/)[0];
  }

  // troca textos e dicas de um pedaco da pagina
  const ATRIBUTOS_HTML = ['title', 'aria-label', 'alt', 'placeholder'];
  function noTexto(n) {
    if (n.parentNode && /^(SCRIPT|STYLE)$/.test(n.parentNode.nodeName)) return;
    const novo = tr(n.data);
    if (novo !== n.data) n.data = novo;
  }
  function atributos(el) {
    for (const a of ATRIBUTOS_HTML) {
      const v = el.getAttribute(a);
      if (v) { const novo = tr(v); if (novo !== v) el.setAttribute(a, novo); }
    }
  }
  function varrer(no) {
    if (no.nodeType === 3) return noTexto(no);
    if (no.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(no.nodeName)) return;
    atributos(no);
    for (const filho of no.childNodes) varrer(filho);
  }

  // o observador roda antes de a tela ser pintada, entao o portugues nunca aparece
  function ligar() {
    document.documentElement.lang = atual === 'en' ? 'en' : 'pt-BR';
    if (atual !== 'en') return;
    document.title = 'Superhero League';
    varrer(document.body);
    new MutationObserver(mudancas => {
      for (const m of mudancas) {
        if (m.type === 'characterData') noTexto(m.target);
        else if (m.type === 'attributes') atributos(m.target);
        else m.addedNodes.forEach(varrer);
      }
    }).observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATRIBUTOS_HTML });
  }

  function trocar(novo) {
    try { localStorage.setItem('liga-idioma', novo); } catch (_) {}
    location.reload();
  }

  return { get atual() { return atual; }, set atual(v) { atual = v; guardados.clear(); }, tr, ligar, trocar };
})();
const tr = Idioma.tr;

if (typeof module !== 'undefined') module.exports = { Idioma, INGLES, HEROIS_EN, GOLPES_EN, PECAS_EN, MATERIAIS_EN };
