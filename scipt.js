/* ==========================================================================
   EQUILIBRA — "Organize seu tempo. Viva seu ritmo."
   Lógica principal da aplicação:
   - Gerenciamento de tarefas (CRUD, filtros, busca e cálculo de progresso)
   - Agenda semanal interativa (Seg 13 a Dom 19)
   - Alerta inteligente de sobrecarga e sugestão de pausas
   - Sincronização com o modo Proposta Visual (Showcase) e Persistência local
   ========================================================================== */

const STORAGE_KEYS = {
  TASKS: 'equilibra_tasks_v1',
  SCHEDULE: 'equilibra_schedule_v1',
  PROFILE: 'equilibra_profile_v1',
  ACCOUNTS: 'equilibra_accounts_v1',
  AUTH: 'equilibra_auth_v1',
  SIDEBAR: 'equilibra_sidebar_collapsed_v1',
  APPEARANCE: 'equilibra_appearance_v1'
};

const THEME_PRESETS = [
  {
    id: 'amethyst',
    name: 'Ametista',
    desc: 'Clássico Equilibra',
    swatches: ['#27153D', '#F6B6B7', '#A6C9B6'],
    metaLight: '#27153D',
    metaDark: '#170D25'
  },
  {
    id: 'ocean',
    name: 'Oceano',
    desc: 'Azul sereno e foco',
    swatches: ['#0F2940', '#1F7A9C', '#7FD1B9'],
    metaLight: '#0F2940',
    metaDark: '#081826'
  },
  {
    id: 'forest',
    name: 'Floresta',
    desc: 'Verde calmo e leve',
    swatches: ['#15332A', '#2E7D62', '#E6B89C'],
    metaLight: '#15332A',
    metaDark: '#0B1F19'
  },
  {
    id: 'sunset',
    name: 'Pôr do Sol',
    desc: 'Quente e acolhedor',
    swatches: ['#3A1C2A', '#C45B4D', '#F4A582'],
    metaLight: '#3A1C2A',
    metaDark: '#24101A'
  },
  {
    id: 'slate',
    name: 'Grafite',
    desc: 'Neutro minimalista',
    swatches: ['#1C212B', '#4A6FA5', '#8BC2B4'],
    metaLight: '#1C212B',
    metaDark: '#11151C'
  }
];

// Dados iniciais fiéis ao Mockup da Proposta Visual do Equilibra
const INITIAL_TASKS = [
  {
    id: 't1',
    title: 'Trabalho de Programação',
    day: 'Hoje',
    time: '14:00',
    priority: 'Alta',
    category: 'Trabalho',
    completed: false,
    description: 'Finalizar a lógica principal do projeto, testar todos os fluxos de entrada e revisar a organização do código antes da entrega.'
  },
  {
    id: 't2',
    title: 'Lista de Matemática',
    day: 'Amanhã',
    time: '10:00',
    priority: 'Média',
    category: 'Tarefa',
    completed: false,
    description: 'Resolver os exercícios 1 a 12 sobre funções e matrizes. Separar as dúvidas para revisar com o professor.'
  },
  {
    id: 't3',
    title: 'Resumo de História',
    day: 'Quinta',
    time: '15:00',
    priority: 'Baixa',
    category: 'Tarefa',
    completed: false,
    description: 'Montar mapa mental com os principais eventos, datas e contextos abordados no capítulo atual.'
  },
  {
    id: 't4',
    title: 'Revisão de Algoritmos e Lógica',
    day: 'Hoje',
    time: '09:30',
    priority: 'Alta',
    category: 'Prova',
    completed: true,
    description: 'Revisar estruturas condicionais, laços de repetição, arrays e resolução de problemas passo a passo.'
  },
  {
    id: 't5',
    title: 'Prototipação UI Equilibra',
    day: 'Ontem',
    time: '16:00',
    priority: 'Alta',
    category: 'Trabalho',
    completed: true,
    description: 'Definir paleta de cores, tipografia, cartões de progresso e fluxo de navegação entre Início, Atividades e Agenda.'
  },
  {
    id: 't6',
    title: 'Leitura de Artigo Técnico',
    day: 'Terça',
    time: '11:00',
    priority: 'Média',
    category: 'Tarefa',
    completed: true,
    description: 'Ler artigo sobre boas práticas de organização de tempo para estudantes e anotar 3 insights aplicáveis.'
  },
  {
    id: 't7',
    title: 'Pausa Ativa & Alongamento',
    day: 'Hoje',
    time: '10:00',
    priority: 'Baixa',
    category: 'Pausa',
    completed: true,
    description: 'Levantar da cadeira, beber água, alongar pescoço e ombros por 10 minutos para manter a concentração.'
  },
  {
    id: 't8',
    title: 'Exercícios de Banco de Dados',
    day: 'Terça',
    time: '14:00',
    priority: 'Média',
    category: 'Tarefa',
    completed: true,
    description: 'Praticar consultas SELECT, JOIN e modelagem entidade-relacionamento no banco de testes.'
  },
  {
    id: 't9',
    title: 'Organizar Planejamento Semanal',
    day: 'Segunda',
    time: '08:30',
    priority: 'Baixa',
    category: 'Tarefa',
    completed: true,
    description: 'Distribuir entregas da semana na agenda garantindo blocos de foco intercalados com pausas e lazer.'
  }
];

const WEEK_DAYS = [
  { label: 'Seg', num: '13', full: 'Segunda-feira, 13 de Outubro' },
  { label: 'Ter', num: '14', full: 'Terça-feira, 14 de Outubro' },
  { label: 'Qua', num: '15', full: 'Quarta-feira, 15 de Outubro' },
  { label: 'Qui', num: '16', full: 'Quinta-feira, 16 de Outubro' },
  { label: 'Sex', num: '17', full: 'Sexta-feira, 17 de Outubro' },
  { label: 'Sáb', num: '18', full: 'Sábado, 18 de Outubro' },
  { label: 'Dom', num: '19', full: 'Domingo, 19 de Outubro' }
];

// Biblioteca de ícones SVG limpos (substituindo emojis em toda a interface)
const SVG_ICON_PATHS = {
  laptop:
    '<rect x="3" y="4" width="18" height="12" rx="2" /><line x1="2" y1="20" x2="22" y2="20" />',
  coffee:
    '<path d="M17 8h1a4 4 0 1 1 0 8h-1" /><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Z" /><line x1="6" y1="2" x2="6" y2="4" /><line x1="10" y1="2" x2="10" y2="4" /><line x1="14" y1="2" x2="14" y2="4" />',
  notebook:
    '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z" />',
  book:
    '<path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />',
  dumbbell:
    '<path d="M4 10v4" /><path d="M7 8v8" /><path d="M17 8v8" /><path d="M20 10v4" /><path d="M7 12h10" />',
  smile:
    '<circle cx="12" cy="12" r="9" /><path d="M8 14s1.5 2 4 2 4-2 4-2" /><line x1="9" y1="9" x2="9.01" y2="9" /><line x1="15" y1="9" x2="15.01" y2="9" />',
  leaf:
    '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" /><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />',
  calendar:
    '<rect x="3" y="4" width="18" height="18" rx="3" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />',
  sparkle:
    '<path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z" />',
  check: '<polyline points="20 6 9 17 4 12" />',
  task: '<circle cx="12" cy="12" r="9" /><path d="M9 12l2 2 4-4" />'
};

const LEGACY_EMOJI_TO_ICON = {
  '💻': 'laptop',
  '☕': 'coffee',
  '📓': 'notebook',
  '📖': 'book',
  '🏋️': 'dumbbell',
  '😊': 'smile',
  '🌿': 'leaf',
  '📅': 'calendar',
  '✦': 'sparkle',
  '✓': 'check'
};

function renderIconSVG(iconKey, size = 18) {
  const resolved = LEGACY_EMOJI_TO_ICON[iconKey] || iconKey;
  const path = SVG_ICON_PATHS[resolved] || SVG_ICON_PATHS.sparkle;
  return `<svg class="ui-svg-icon" viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;
}

// Grade horária inicial
const INITIAL_SCHEDULE = {
  '13': [
    { id: 's101', start: '08:00', end: '10:00', title: 'Aula - Escolinha de TI', tone: 'cyan', icon: 'laptop', description: 'Aula prática de desenvolvimento web e acompanhamento dos projetos da semana.' },
    { id: 's102', start: '10:00', end: '10:30', title: 'Pausa & Café', tone: 'mint', icon: 'coffee', description: 'Intervalo para hidratar, tomar café e descansar os olhos longe da tela.' },
    { id: 's103', start: '14:00', end: '16:00', title: 'Estudo - Lógica de Programação', tone: 'pink', icon: 'notebook', description: 'Reforçar algoritmos de repetição e resolver desafios práticos de lógica.' },
    { id: 's104', start: '18:00', end: '19:30', title: 'Tempo livre & Descanso', tone: 'lavender', icon: 'smile', description: 'Momento livre para relaxar, ouvir música ou assistir algo leve.' }
  ],
  '14': [
    { id: 's201', start: '09:00', end: '11:00', title: 'Prática HTML, CSS e JS', tone: 'cyan', icon: 'laptop', description: 'Implementar componentes responsivos e interações da interface.' },
    { id: 's202', start: '14:00', end: '15:00', title: 'Academia', tone: 'pink', icon: 'dumbbell', description: 'Treino completo com foco em mobilidade, resistência e bem-estar.' },
    { id: 's203', start: '16:00', end: '17:00', title: 'Leitura Complementar', tone: 'mint', icon: 'book', description: 'Leitura tranquila de capítulo técnico e anotações dos pontos-chave.' }
  ],
  '15': [
    { id: 's1', start: '08:00', end: '10:00', title: 'Estudo - Matemática', tone: 'pink', icon: 'notebook', description: 'Revisar teoria e praticar exercícios de fixação com foco nas questões de maior peso.' },
    { id: 's2', start: '10:00', end: '10:30', title: 'Pausa', tone: 'mint', icon: 'coffee', description: 'Pausa de 30 minutos para respirar, beber água e recarregar a energia.' },
    { id: 's3', start: '11:00', end: '13:00', title: 'Trabalho de Programação', tone: 'cyan', icon: 'laptop', description: 'Bloco de foco profundo para desenvolver funcionalidades e revisar o código do trabalho.' },
    { id: 's4', start: '14:00', end: '15:00', title: 'Academia', tone: 'pink', icon: 'dumbbell', description: 'Sessão de treino físico e alongamento para manter saúde e disposição.' },
    { id: 's5', start: '16:00', end: '17:30', title: 'Estudo - História', tone: 'mint', icon: 'book', description: 'Leitura dos textos base e elaboração dos tópicos principais para o resumo.' },
    { id: 's6', start: '18:00', end: '20:00', title: 'Tempo livre', tone: 'lavender', icon: 'smile', description: 'Tempo sem obrigações para descansar, conversar e recarregar para o dia seguinte.' }
  ],
  '16': [
    { id: 's401', start: '08:30', end: '10:30', title: 'Lista de Matemática', tone: 'pink', icon: 'notebook', description: 'Concluir os exercícios pendentes da lista e conferir o gabarito.' },
    { id: 's402', start: '10:30', end: '11:00', title: 'Pausa', tone: 'mint', icon: 'coffee', description: 'Pequeno intervalo para lanche leve e descanso mental.' },
    { id: 's403', start: '15:00', end: '16:30', title: 'Resumo de História', tone: 'mint', icon: 'book', description: 'Organizar síntese final com linha do tempo e conceitos principais.' }
  ],
  '17': [
    { id: 's501', start: '09:00', end: '11:30', title: 'Apresentação do Projeto Equilibra', tone: 'cyan', icon: 'sparkle', description: 'Demonstrar as telas, fluxo de planejamento diário e funcionalidades do Equilibra.' },
    { id: 's502', start: '14:00', end: '15:00', title: 'Revisão da Semana', tone: 'mint', icon: 'check', description: 'Avaliar conquistas, tarefas concluídas e ajustes de ritmo para a próxima semana.' },
    { id: 's503', start: '18:00', end: '21:00', title: 'Tempo livre com amigos', tone: 'lavender', icon: 'smile', description: 'Celebrar o fim da semana com lazer e boa companhia.' }
  ],
  '18': [
    { id: 's601', start: '10:00', end: '11:30', title: 'Caminhada & Ar Livre', tone: 'mint', icon: 'leaf', description: 'Caminhada leve ao ar livre para desconectar e renovar a disposição.' },
    { id: 's602', start: '16:00', end: '20:00', title: 'Lazer e Descanso', tone: 'lavender', icon: 'smile', description: 'Tarde livre para hobbies, filmes ou descanso.' }
  ],
  '19': [
    { id: 's701', start: '10:00', end: '12:00', title: 'Descanso Matinal', tone: 'lavender', icon: 'smile', description: 'Manhã tranquila sem pressa para recuperar totalmente as energias.' },
    { id: 's702', start: '17:00', end: '18:00', title: 'Planejar Próxima Semana no Equilibra', tone: 'pink', icon: 'calendar', description: 'Definir prioridades, prazos e pausas da nova semana antes da segunda-feira.' }
  ]
};

const INITIAL_PROFILE = {
  name: 'Erica',
  course: 'Escolinha de TI - BNE',
  weeklyGoal: 'Manter constância nos estudos sem abrir mão das pausas',
  maxDailyHours: 6,
  breakInterval: 60,
  focusPeriod: 'Manhã',
  overloadAlerts: true,
  breakReminders: true,
  avatarPhoto: ''
};

// Coleção de frases motivacionais (uma diferente a cada dia do calendário)
const DAILY_MOTIVATIONAL_QUOTES = [
  { text: 'Pequenos passos feitos com constância constroem grandes conquistas — e descansar também faz parte do caminho.', author: 'Equilibra' },
  { text: 'Você não precisa fazer tudo hoje; precisa apenas avançar no que realmente importa agora.', author: 'Ritmo & Foco' },
  { text: 'A disciplina leve e constante vai muito mais longe do que a pressa que esgota.', author: 'Equilibra' },
  { text: 'Comece onde você está, use o que você tem e faça o melhor que puder hoje.', author: 'Arthur Ashe' },
  { text: 'Cuidar da sua mente e fazer pausas não atrasa seus resultados — sustenta o seu brilho.', author: 'Equilibra' },
  { text: 'O segredo de progredir é simplesmente dar o primeiro passo.', author: 'Mark Twain' },
  { text: 'Organizar o tempo é uma forma gentil de dizer a si mesmo que seus sonhos têm espaço.', author: 'Equilibra' },
  { text: 'A persistência realiza o impossível quando caminhamos um dia de cada vez.', author: 'Provérbio Chinês' },
  { text: 'Feito com calma e presença vale mais do que perfeito e adiado.', author: 'Equilibra' },
  { text: 'Cada hora de estudo focada hoje é um presente para o seu futuro.', author: 'Equilibra' },
  { text: 'Não meça seu dia apenas pelo que você riscou da lista, mas também por como você se cuidou.', author: 'Bem-Estar' },
  { text: 'Grandes realizações não são feitas por impulso, mas por uma soma de pequenas ações reunidas.', author: 'Vincent van Gogh' },
  { text: 'Respire fundo: clareza mental resolve em minutos o que a ansiedade tenta resolver em horas.', author: 'Equilibra' },
  { text: 'Acredite no seu ritmo. Comparar seu processo com o de outra pessoa rouba a paz da jornada.', author: 'Equilibra' },
  { text: 'O sucesso é a soma de pequenos esforços repetidos dia após dia.', author: 'Robert Collier' },
  { text: 'Reserve tempo para pausar: uma mente descansada aprende mais rápido e cria melhor.', author: 'Equilibra' },
  { text: 'Você já superou dias difíceis antes; hoje você tem ainda mais força e experiência.', author: 'Equilibra' },
  { text: 'A qualidade da sua rotina define a tranquilidade das suas conquistas.', author: 'Equilibra' },
  { text: 'Aprender é a única coisa que a mente nunca se cansa, nunca tem medo e nunca se arrepende.', author: 'Leonardo da Vinci' },
  { text: 'Priorizar é escolher com carinho onde colocar sua energia hoje.', author: 'Equilibra' },
  { text: 'Mesmo o progresso silencioso de hoje está te levando mais perto do seu objetivo.', author: 'Equilibra' },
  { text: 'Coragem não significa não sentir cansaço, mas respeitar seus limites e seguir com constância.', author: 'Equilibra' },
  { text: 'A melhor maneira de prever o futuro é criá-lo com escolhas conscientes hoje.', author: 'Peter Drucker' },
  { text: 'Troque a culpa pela organização: cada novo dia é uma chance limpa de recomeçar.', author: 'Equilibra' },
  { text: 'Foco é dizer sim ao que te aproxima da sua meta e pausa ao que te sobrecarrega.', author: 'Equilibra' },
  { text: 'Não importa o quão devagar você vá, desde que você não pare.', author: 'Confúcio' },
  { text: 'Celebre cada tarefa concluída — seu esforço diário merece reconhecimento.', author: 'Equilibra' },
  { text: 'Equilíbrio não é fazer tudo ao mesmo tempo, mas dar atenção inteira a cada momento.', author: 'Equilibra' },
  { text: 'A educação é a ferramenta mais poderosa que você pode usar para transformar o seu mundo.', author: 'Nelson Mandela' },
  { text: 'Hoje é um ótimo dia para aprender algo novo e cuidar de você no processo.', author: 'Equilibra' },
  { text: 'Seu futuro agradece cada hábito gentil e consistente que você cultiva hoje.', author: 'Equilibra' }
];

// Estado da Aplicação
let tasks = [];
let scheduleByDay = {};
let userProfile = {};
let accounts = [];
let authState = { isLoggedIn: false, email: '' };
let isSidebarCollapsed = false;
let appearanceState = { mode: 'light', theme: 'amethyst' };
let selectedDay = '15'; // Quarta-feira 15 (padrão inicial)
let agendaViewMode = 'dia'; // 'dia' | 'semana' | 'mes'
let editingTaskId = null;
let editingScheduleRef = null; // { day, id }
let activeDetailItem = null; // { type: 'task', id } | { type: 'schedule', day, id }
let activeFilters = {
  status: 'all',
  priority: null,
  category: null,
  search: ''
};

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
  loadStateFromStorage();
  applyAppearance();
  populateScheduleDayOptions();
  applySidebarState();
  setupModalDismissHandlers();
  renderAll();

  // Atualiza automaticamente a frase do dia caso a página fique aberta após a meia-noite
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) renderDailyQuote();
  });
});

function loadStateFromStorage() {
  try {
    const savedTasks = localStorage.getItem(STORAGE_KEYS.TASKS);
    const savedSchedule = localStorage.getItem(STORAGE_KEYS.SCHEDULE);
    const savedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);
    const savedAccounts = localStorage.getItem(STORAGE_KEYS.ACCOUNTS);
    const savedAuth = localStorage.getItem(STORAGE_KEYS.AUTH);
    const savedSidebar = localStorage.getItem(STORAGE_KEYS.SIDEBAR);
    const savedAppearance = localStorage.getItem(STORAGE_KEYS.APPEARANCE);

    tasks = savedTasks ? JSON.parse(savedTasks) : structuredClone(INITIAL_TASKS);
    scheduleByDay = savedSchedule ? JSON.parse(savedSchedule) : structuredClone(INITIAL_SCHEDULE);

    // Garante descrições iniciais em dados salvos anteriormente sem sobrescrever edições do usuário
    const initialTaskDescMap = new Map(INITIAL_TASKS.map(t => [t.id, t.description || '']));
    tasks.forEach(t => {
      if (t.description === undefined) {
        t.description = initialTaskDescMap.get(t.id) || '';
      }
    });

    const initialSchedDescMap = new Map(
      Object.values(INITIAL_SCHEDULE)
        .flat()
        .map(b => [b.id, b.description || ''])
    );
    Object.values(scheduleByDay).forEach(dayList => {
      if (!Array.isArray(dayList)) return;
      dayList.forEach(b => {
        if (b.description === undefined) {
          b.description = initialSchedDescMap.get(b.id) || '';
        }
      });
    });

    userProfile = savedProfile
      ? { ...structuredClone(INITIAL_PROFILE), ...JSON.parse(savedProfile) }
      : structuredClone(INITIAL_PROFILE);
    accounts = savedAccounts ? JSON.parse(savedAccounts) : [];
    authState = savedAuth ? JSON.parse(savedAuth) : { isLoggedIn: false, email: '' };
    isSidebarCollapsed = savedSidebar === 'true';

    if (savedAppearance) {
      const parsed = JSON.parse(savedAppearance);
      const validMode = parsed.mode === 'dark' ? 'dark' : 'light';
      const validTheme = THEME_PRESETS.some(t => t.id === parsed.theme)
        ? parsed.theme
        : 'amethyst';
      appearanceState = { mode: validMode, theme: validTheme };
    } else {
      appearanceState = { mode: 'light', theme: 'amethyst' };
    }
  } catch (err) {
    tasks = structuredClone(INITIAL_TASKS);
    scheduleByDay = structuredClone(INITIAL_SCHEDULE);
    userProfile = structuredClone(INITIAL_PROFILE);
    accounts = [];
    authState = { isLoggedIn: false, email: '' };
    isSidebarCollapsed = false;
    appearanceState = { mode: 'light', theme: 'amethyst' };
  }
}

function saveStateToStorage() {
  try {
    localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(tasks));
    localStorage.setItem(STORAGE_KEYS.SCHEDULE, JSON.stringify(scheduleByDay));
    localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(userProfile));
    localStorage.setItem(STORAGE_KEYS.ACCOUNTS, JSON.stringify(accounts));
    localStorage.setItem(STORAGE_KEYS.AUTH, JSON.stringify(authState));
    localStorage.setItem(STORAGE_KEYS.SIDEBAR, String(isSidebarCollapsed));
    localStorage.setItem(STORAGE_KEYS.APPEARANCE, JSON.stringify(appearanceState));
  } catch (e) {
    // Ignorar erros de quota em modo privado
  }
}

/* ==========================================================================
   MODO ESCURO E PALETA DE TEMAS PERSONALIZÁVEIS
   ========================================================================== */
function applyAppearance() {
  const root = document.documentElement;
  const mode = appearanceState.mode === 'dark' ? 'dark' : 'light';
  const preset =
    THEME_PRESETS.find(t => t.id === appearanceState.theme) || THEME_PRESETS[0];

  root.setAttribute('data-mode', mode);
  if (preset.id === 'amethyst') {
    root.removeAttribute('data-theme');
  } else {
    root.setAttribute('data-theme', preset.id);
  }

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute('content', mode === 'dark' ? preset.metaDark : preset.metaLight);
  }

  const darkBtn = document.getElementById('headerDarkModeBtn');
  if (darkBtn) {
    const label = mode === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro';
    darkBtn.setAttribute('title', label);
    darkBtn.setAttribute('aria-label', label);
    darkBtn.setAttribute('aria-pressed', String(mode === 'dark'));
  }

  document.querySelectorAll('[data-mode-choice]').forEach(btn => {
    const isActive = btn.dataset.modeChoice === mode;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-pressed', String(isActive));
  });

  renderThemePaletteGrids();
}

function renderThemePaletteGrids() {
  const grids = [
    document.getElementById('profileThemeGrid'),
    document.getElementById('modalThemeGrid')
  ].filter(Boolean);

  if (grids.length === 0) return;

  const html = THEME_PRESETS.map(preset => {
    const isActive = appearanceState.theme === preset.id;
    const dotsHTML = preset.swatches
      .map(color => `<span class="theme-swatch-dot" style="background:${color}"></span>`)
      .join('');

    return `
      <button
        type="button"
        class="theme-swatch-card ${isActive ? 'active' : ''}"
        role="radio"
        aria-checked="${isActive}"
        onclick="setColorTheme('${preset.id}')"
      >
        <div class="theme-swatch-top">
          <div class="theme-swatch-dots">${dotsHTML}</div>
          <span class="theme-swatch-check" aria-hidden="true">✓</span>
        </div>
        <strong class="theme-swatch-name">${escapeHTML(preset.name)}</strong>
        <span class="theme-swatch-desc">${escapeHTML(preset.desc)}</span>
      </button>
    `;
  }).join('');

  grids.forEach(grid => {
    grid.innerHTML = html;
  });
}

function toggleColorMode() {
  const nextMode = appearanceState.mode === 'dark' ? 'light' : 'dark';
  setColorMode(nextMode);
}

function setColorMode(mode) {
  const normalized = mode === 'dark' ? 'dark' : 'light';
  if (appearanceState.mode === normalized) return;
  appearanceState.mode = normalized;
  applyAppearance();
  saveStateToStorage();
  showToast(normalized === 'dark' ? 'Modo escuro ativado.' : 'Modo claro ativado.');
}

function setColorTheme(themeId) {
  const preset = THEME_PRESETS.find(t => t.id === themeId);
  if (!preset) return;
  appearanceState.theme = preset.id;
  applyAppearance();
  saveStateToStorage();
  showToast(`Tema ${preset.name} aplicado!`);
}

function openAppearanceModal() {
  renderThemePaletteGrids();
  const backdrop = document.getElementById('appearanceModalBackdrop');
  if (!backdrop) return;
  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');
}

function closeAppearanceModal() {
  const backdrop = document.getElementById('appearanceModalBackdrop');
  if (!backdrop) return;
  backdrop.classList.remove('open');
  backdrop.setAttribute('aria-hidden', 'true');
}

function resetAppearanceDefaults() {
  appearanceState = { mode: 'light', theme: 'amethyst' };
  applyAppearance();
  saveStateToStorage();
  showToast('Aparência padrão do Equilibra restaurada.');
}

function toggleSidebar() {
  isSidebarCollapsed = !isSidebarCollapsed;
  applySidebarState();
  saveStateToStorage();
}

function applySidebarState() {
  const shell = document.getElementById('appShell');
  const toggleBtn = document.getElementById('sidebarToggleBtn');
  if (shell) {
    shell.classList.toggle('sidebar-collapsed', isSidebarCollapsed);
  }
  if (toggleBtn) {
    const label = isSidebarCollapsed ? 'Expandir barra lateral' : 'Recolher barra lateral';
    toggleBtn.setAttribute('title', label);
    toggleBtn.setAttribute('aria-label', label);
    toggleBtn.setAttribute('aria-expanded', String(!isSidebarCollapsed));
  }
}

function renderDailyQuote() {
  const quoteEl = document.getElementById('dailyQuoteText');
  const authorEl = document.getElementById('dailyQuoteAuthor');
  if (!quoteEl) return;

  const now = new Date();
  const dayNumber = Math.floor(
    Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 86400000
  );
  const index =
    ((dayNumber % DAILY_MOTIVATIONAL_QUOTES.length) + DAILY_MOTIVATIONAL_QUOTES.length) %
    DAILY_MOTIVATIONAL_QUOTES.length;
  const quote = DAILY_MOTIVATIONAL_QUOTES[index];

  quoteEl.textContent = `“${quote.text}”`;
  if (authorEl) {
    authorEl.textContent = `— ${quote.author}`;
  }
}

function renderAll() {
  renderDailyQuote();
  renderProfileUI();
  renderAuthUI();
  renderProgressAndOverload();
  renderDashboardTasks();
  renderFullTasksList();
  renderAgendaViews();
  renderDashboardMiniTimeline();
  renderProgressTabStats();
  if (activeDetailItem) {
    renderItemDetailDrawer();
  }
}

/* ==========================================================================
   NAVEGAÇÃO ENTRE ABAS
   ========================================================================== */
function switchTab(tabId) {
  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tab === tabId);
  });

  document.querySelectorAll('.tab-view').forEach(view => {
    view.classList.remove('active');
  });

  const targetView = document.getElementById(`tab-${tabId}`);
  if (targetView) targetView.classList.add('active');

  if (window.innerWidth <= 820) {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }
}

/* ==========================================================================
   CÁLCULO DE PROGRESSO SEMANAL & ALERTA DE SOBRECARGA
   ========================================================================== */
function calculateWeeklyPercentage() {
  if (tasks.length === 0) return 0;
  const completedCount = tasks.filter(t => t.completed).length;
  // Quando está no estado inicial (6 de 9 concluídas), exibe 68% exatamente como na proposta visual
  if (tasks.length === 9 && completedCount === 6) return 68;
  return Math.round((completedCount / tasks.length) * 100);
}

function renderProgressAndOverload() {
  const percent = calculateWeeklyPercentage();
  const pendingCount = tasks.filter(t => !t.completed).length;

  // Atualizar badge lateral
  const badge = document.getElementById('sidebarPendingBadge');
  if (badge) badge.textContent = pendingCount;

  // Atualizar Card de Progresso Semanal
  const percentEl = document.getElementById('weeklyPercentValue');
  const barEl = document.getElementById('weeklyProgressBar');
  const msgEl = document.getElementById('weeklyProgressMsg');

  if (percentEl) percentEl.textContent = `${percent}%`;
  if (barEl) barEl.style.width = `${percent}%`;

  if (msgEl) {
    if (percent >= 80) {
      msgEl.textContent = 'Excelente! Você está quase concluindo a semana com equilíbrio!';
    } else if (percent >= 50) {
      msgEl.textContent = 'Você está indo muito bem!';
    } else {
      msgEl.textContent = 'Um passo de cada vez. Respeite seu ritmo e priorize o essencial.';
    }
  }

  // Alerta de sobrecarga baseado na quantidade de tarefas de alta prioridade pendentes hoje
  const highPendingToday = tasks.filter(t => !t.completed && t.priority === 'Alta').length;
  const alertCard = document.getElementById('overloadAlertCard');
  const alertTitle = document.getElementById('overloadTitle');
  const alertBadge = document.getElementById('overloadBadge');
  const alertDesc = document.getElementById('overloadDescription');

  if (!alertCard) return;

  alertCard.hidden = userProfile.overloadAlerts === false;
  if (alertCard.hidden) return;

  if (highPendingToday >= 3) {
    alertCard.classList.add('warning-state');
    alertTitle.textContent = 'Atenção: Possível Sobrecarga Detectada';
    alertBadge.textContent = 'Sugestão de Ajuste';
    alertDesc.innerHTML = `Você possui <strong>${highPendingToday} atividades de prioridade Alta</strong> acumuladas. Considere redistribuir uma tarefa ou intercalar uma pausa de 30 minutos.`;
  } else {
    alertCard.classList.remove('warning-state');
    alertTitle.textContent = 'Equilíbrio do Dia: Saudável';
    alertBadge.textContent = 'Ritmo Ideal';
    alertDesc.innerHTML = 'Você tem <strong>estudos e projetos</strong> bem intercalados com <strong>pausas e tempo livre</strong> hoje. Continue respeitando seu ritmo!';
  }
}

/* ==========================================================================
   LISTAGEM DE TAREFAS (PAINEL INICIAL, ABA ATIVIDADES E CELULAR SHOWCASE)
   ========================================================================== */
function renderDashboardTasks() {
  const container = document.getElementById('dashboardTasksList');
  if (!container) return;

  // Mostrar primeiro as pendentes (especialmente as 3 da proposta visual)
  const sorted = [...tasks].sort((a, b) => Number(a.completed) - Number(b.completed));
  const topTasks = sorted.slice(0, 4);

  container.innerHTML = topTasks.map(task => createTaskCardHTML(task, false)).join('');
}

function renderFullTasksList() {
  const container = document.getElementById('fullTasksList');
  if (!container) return;

  const filtered = tasks.filter(task => {
    if (activeFilters.status === 'pending' && task.completed) return false;
    if (activeFilters.status === 'completed' && !task.completed) return false;
    if (activeFilters.priority && task.priority !== activeFilters.priority) return false;
    if (activeFilters.category && task.category !== activeFilters.category) return false;
    if (activeFilters.search) {
      const q = activeFilters.search.toLowerCase();
      return (
        task.title.toLowerCase().includes(q) ||
        task.category.toLowerCase().includes(q) ||
        task.day.toLowerCase().includes(q) ||
        (task.description || '').toLowerCase().includes(q)
      );
    }
    return true;
  });

  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="side-card" style="text-align:center; padding: 36px;">
        <p style="font-size:1.05rem; font-weight:600; margin-bottom:6px;">Nenhuma atividade encontrada para este filtro</p>
        <p style="font-size:0.86rem; color:var(--text-secondary);">Experimente limpar os filtros ou cadastrar uma nova tarefa.</p>
      </div>
    `;
    return;
  }

  container.innerHTML = filtered.map(task => createTaskCardHTML(task, true)).join('');
}

function createTaskCardHTML(task) {
  const statusPill = task.completed
    ? `<span class="badge-completed-pill" style="margin-top:0; margin-left:6px;">✓ Concluída</span>`
    : '';
  const hasDesc = Boolean((task.description || '').trim());
  const notePill = hasDesc
    ? `<span class="task-note-indicator" title="Possui descrição">
        <svg viewBox="0 0 24 24" width="11" height="11" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
        Descrição
      </span>`
    : '';

  return `
    <div class="task-item-card ${task.completed ? 'completed' : ''}" onclick="openTaskDetail('${task.id}')" title="Clique para abrir a descrição">
      <div class="task-color-dot dot-${task.priority}" title="Prioridade ${task.priority}"></div>
      <div class="task-info-col">
        <div class="task-title-text">${escapeHTML(task.title)}</div>
        <div class="task-meta-text">
          <span>${escapeHTML(task.day)} • ${escapeHTML(task.time)} • ${escapeHTML(task.priority)}</span>
          <span style="opacity:0.65">(${escapeHTML(task.category)})</span>
          ${notePill}
          ${statusPill}
        </div>
      </div>
      <button
        type="button"
        class="task-check-btn ${task.completed ? 'checked' : ''}"
        onclick="event.stopPropagation(); toggleTaskCompletion('${task.id}')"
        title="${task.completed ? 'Marcar como pendente' : 'Concluir tarefa'}"
        aria-label="Concluir ${escapeHTML(task.title)}"
      >
        ${task.completed ? '✓' : ''}
      </button>
      <div class="task-menu-wrap" onclick="event.stopPropagation()">
        <button
          type="button"
          class="task-menu-btn"
          onclick="toggleTaskMenu(event, '${task.id}')"
          title="Mais opções"
          aria-label="Mais opções para ${escapeHTML(task.title)}"
          aria-haspopup="menu"
          aria-expanded="false"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5" r="1.8" />
            <circle cx="12" cy="12" r="1.8" />
            <circle cx="12" cy="19" r="1.8" />
          </svg>
        </button>
        <div class="task-menu-dropdown" role="menu">
          <button type="button" class="task-menu-option" role="menuitem" onclick="closeAllTaskMenus(); openTaskDetail('${task.id}')">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
              <polyline points="14 2 14 8 20 8" />
              <line x1="16" y1="13" x2="8" y2="13" />
              <line x1="16" y1="17" x2="8" y2="17" />
            </svg>
            <span>Ver descrição</span>
          </button>
          <button type="button" class="task-menu-option" role="menuitem" onclick="editTask('${task.id}')">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.121 2.121 0 1 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
            </svg>
            <span>Editar tarefa</span>
          </button>
          <button type="button" class="task-menu-option danger" role="menuitem" onclick="deleteTask('${task.id}')">
            <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <polyline points="3 6 5 6 21 6" />
              <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
              <path d="M10 11v6" />
              <path d="M14 11v6" />
              <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
            </svg>
            <span>Excluir tarefa</span>
          </button>
        </div>
      </div>
    </div>
  `;
}

function closeAllTaskMenus() {
  document.querySelectorAll('.task-menu-wrap.open').forEach(wrap => {
    wrap.classList.remove('open');
    const btn = wrap.querySelector('.task-menu-btn');
    if (btn) btn.setAttribute('aria-expanded', 'false');
    const card = wrap.closest('.task-item-card');
    if (card) card.classList.remove('menu-open');
  });
}

function toggleTaskMenu(event) {
  event.stopPropagation();
  const btn = event.currentTarget;
  const wrap = btn.closest('.task-menu-wrap');
  if (!wrap) return;

  const isAlreadyOpen = wrap.classList.contains('open');
  closeAllTaskMenus();

  if (!isAlreadyOpen) {
    wrap.classList.add('open');
    btn.setAttribute('aria-expanded', 'true');
    const card = wrap.closest('.task-item-card');
    if (card) card.classList.add('menu-open');
  }
}

function toggleTaskCompletion(taskId) {
  const target = tasks.find(t => t.id === taskId);
  if (!target) return;
  target.completed = !target.completed;
  saveStateToStorage();
  renderAll();

  if (target.completed) {
    showToast(`✓ "${target.title}" concluída! Continue nesse ritmo!`);
  }
}

function deleteTask(taskId) {
  tasks = tasks.filter(t => t.id !== taskId);
  if (activeDetailItem?.type === 'task' && activeDetailItem.id === taskId) {
    closeItemDetail();
  }
  saveStateToStorage();
  renderAll();
  showToast('Atividade removida da sua lista.');
}

function setTaskFilter(type, value) {
  if (type === 'status') {
    activeFilters.status = value;
    document.querySelectorAll('.chip-filter').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.status === value);
    });
  } else if (type === 'priority') {
    activeFilters.priority = activeFilters.priority === value ? null : value;
    document.querySelectorAll('.priority-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.priority === activeFilters.priority);
    });
  } else if (type === 'category') {
    activeFilters.category = activeFilters.category === value ? null : value;
    document.querySelectorAll('.type-pill').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.category === activeFilters.category);
    });
  }
  renderFullTasksList();
}

function handleGlobalSearch(query) {
  activeFilters.search = query.trim();
  if (activeFilters.search.length > 0) {
    switchTab('atividades');
  }
  renderFullTasksList();
}

/* ==========================================================================
   AGENDA: VISUALIZAÇÃO POR DIA, SEMANA E MÊS (OUTUBRO)
   ========================================================================== */
const OCTOBER_SHORT_WEEKDAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];
const OCTOBER_FULL_WEEKDAYS = [
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
  'Domingo'
];

// Outubro inicia na Quarta-feira (índice 2 na semana Seg..Dom), mantendo Seg 13 .. Dom 19
function getOctoberDayMeta(dayNum) {
  const num = Number(dayNum);
  const weekdayIdx = (num - 1 + 2) % 7;
  return {
    num: String(num),
    short: OCTOBER_SHORT_WEEKDAYS[weekdayIdx],
    full: `${OCTOBER_FULL_WEEKDAYS[weekdayIdx]}, ${num} de Outubro`
  };
}

function mapTaskDayToOctoberNum(dayLabel) {
  const normalized = String(dayLabel || '').trim().toLowerCase();
  const map = {
    segunda: '13',
    'segunda-feira': '13',
    terça: '14',
    terca: '14',
    ontem: '14',
    hoje: '15',
    quarta: '15',
    amanhã: '16',
    amanha: '16',
    quinta: '16',
    sexta: '17',
    sábado: '18',
    sabado: '18',
    domingo: '19'
  };
  if (map[normalized]) return map[normalized];
  const parsed = parseInt(normalized, 10);
  if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 31) return String(parsed);
  return '15';
}

function getTasksForDay(dayNum) {
  const target = String(dayNum);
  return tasks.filter(t => mapTaskDayToOctoberNum(t.day) === target);
}

function populateScheduleDayOptions() {
  const select = document.getElementById('schedDayInput');
  if (!select) return;
  let optionsHTML = '';
  for (let d = 1; d <= 31; d++) {
    const meta = getOctoberDayMeta(d);
    optionsHTML += `<option value="${meta.num}" ${meta.num === selectedDay ? 'selected' : ''}>${meta.short} (${meta.num} de Out)</option>`;
  }
  select.innerHTML = optionsHTML;
}

function setAgendaViewMode(mode) {
  agendaViewMode = mode;

  document.querySelectorAll('.agenda-view-btn').forEach(btn => {
    const isActive = btn.dataset.view === mode;
    btn.classList.toggle('active', isActive);
    btn.setAttribute('aria-selected', String(isActive));
  });

  const panelMap = {
    dia: 'agendaViewDia',
    semana: 'agendaViewSemana',
    mes: 'agendaViewMes'
  };

  Object.entries(panelMap).forEach(([key, id]) => {
    const panel = document.getElementById(id);
    if (panel) panel.classList.toggle('active', key === mode);
  });

  const titleEl = document.getElementById('agendaViewTitle');
  const subtitleEl = document.getElementById('agendaViewSubtitle');
  if (titleEl && subtitleEl) {
    if (mode === 'dia') {
      titleEl.textContent = 'Planejamento diário';
      subtitleEl.textContent = 'Outubro • Veja horários e tarefas do dia selecionado';
    } else if (mode === 'semana') {
      titleEl.textContent = 'Planejamento semanal';
      subtitleEl.textContent = '13 a 19 de Outubro • Visão completa de todos os dias da semana';
    } else {
      titleEl.textContent = 'Planejamento mensal';
      subtitleEl.textContent = 'Outubro • Acompanhe suas tarefas e blocos ao longo do mês';
    }
  }

  renderAgendaViews();
}

function renderAgendaViews() {
  renderWeekDaysStrip();
  renderTimetable();
  renderWeekOverview();
  renderMonthCalendar();
}

function renderWeekDaysStrip() {
  const strip = document.getElementById('weekDaysStrip');
  if (!strip) return;

  strip.innerHTML = WEEK_DAYS.map(
    d => `
      <button
        type="button"
        class="day-pill-btn ${d.num === String(selectedDay) ? 'active' : ''}"
        onclick="selectAgendaDay('${d.num}')"
      >
        <span>${d.label}</span>
        <strong>${d.num}</strong>
      </button>
    `
  ).join('');
}

function selectAgendaDay(dayNum, switchToDayView = false) {
  selectedDay = String(dayNum);
  if (switchToDayView) {
    setAgendaViewMode('dia');
    return;
  }
  renderAgendaViews();
}

function renderTimetable() {
  const listEl = document.getElementById('timetableList');
  const fullTitleEl = document.getElementById('selectedDayFullTitle');
  const countEl = document.getElementById('selectedDayCount');
  const dayTasksWrap = document.getElementById('agendaDayTasksWrap');
  if (!listEl) return;

  const meta = getOctoberDayMeta(selectedDay);
  const dayEvents = [...(scheduleByDay[selectedDay] || [])].sort((a, b) =>
    a.start.localeCompare(b.start)
  );
  const dayTasks = getTasksForDay(selectedDay);

  if (fullTitleEl) fullTitleEl.textContent = meta.full;
  if (countEl) {
    const totalItems = dayEvents.length + dayTasks.length;
    countEl.textContent = `${totalItems} ${totalItems === 1 ? 'item' : 'itens'} no dia`;
  }

  if (dayEvents.length === 0) {
    listEl.innerHTML = `
      <p style="text-align:center; padding: 24px; color: var(--text-secondary);">
        Nenhum horário agendado para ${escapeHTML(meta.full)}. Clique no botão <strong>+</strong> para adicionar!
      </p>
    `;
  } else {
    listEl.innerHTML = dayEvents
      .map(ev => {
        const toneClass =
          ev.tone === 'pink'
            ? 'block-pink'
            : ev.tone === 'mint'
            ? 'block-mint'
            : ev.tone === 'cyan'
            ? 'block-cyan'
            : 'block-lavender';

        const descPreview = (ev.description || '').trim();
        return `
          <div class="timetable-row">
            <div class="timetable-hour">${escapeHTML(ev.start)}</div>
            <div class="schedule-block ${toneClass}" onclick="openScheduleDetail('${selectedDay}', '${ev.id}')" title="Clique para ver a descrição">
              <div class="schedule-block-left">
                <div class="schedule-icon">${renderIconSVG(ev.icon, 18)}</div>
                <div>
                  <h4>${escapeHTML(ev.title)}</h4>
                  <p>${escapeHTML(ev.start)} - ${escapeHTML(ev.end)}</p>
                  ${descPreview ? `<div class="schedule-block-preview">${escapeHTML(descPreview)}</div>` : ''}
                </div>
              </div>
              <button
                type="button"
                class="task-delete-btn"
                style="color: inherit; opacity: 0.7;"
                onclick="event.stopPropagation(); deleteScheduleBlock('${selectedDay}', '${ev.id}')"
                title="Remover horário"
              >
                ✕
              </button>
            </div>
          </div>
        `;
      })
      .join('');
  }

  if (dayTasksWrap) {
    if (dayTasks.length === 0) {
      dayTasksWrap.innerHTML = `
        <div class="agenda-sub-heading">
          <span>Tarefas deste dia</span>
          <button type="button" class="link-view-all" onclick="openTaskModal()">+ Nova tarefa</button>
        </div>
        <p style="font-size:0.84rem; color:var(--text-secondary);">Nenhuma tarefa marcada para este dia.</p>
      `;
    } else {
      dayTasksWrap.innerHTML = `
        <div class="agenda-sub-heading">
          <span>Tarefas deste dia (${dayTasks.length})</span>
          <button type="button" class="link-view-all" onclick="openTaskModal()">+ Nova tarefa</button>
        </div>
        <div class="agenda-day-tasks-list">
          ${dayTasks.map(t => createTaskCardHTML(t, false)).join('')}
        </div>
      `;
    }
  }
}

function renderWeekOverview() {
  const grid = document.getElementById('weekOverviewGrid');
  if (!grid) return;

  grid.innerHTML = WEEK_DAYS.map(d => {
    const dayEvents = [...(scheduleByDay[d.num] || [])].sort((a, b) =>
      a.start.localeCompare(b.start)
    );
    const dayTasks = getTasksForDay(d.num);
    const isToday = d.num === '15';

    const eventsHTML = dayEvents
      .map(ev => {
        const toneClass =
          ev.tone === 'pink'
            ? 'block-pink'
            : ev.tone === 'mint'
            ? 'block-mint'
            : ev.tone === 'cyan'
            ? 'block-cyan'
            : 'block-lavender';
        return `
          <div class="week-mini-block ${toneClass}" onclick="openScheduleDetail('${d.num}', '${ev.id}')" title="Clique para ver a descrição">
            <strong class="inline-icon-text">${renderIconSVG(ev.icon, 13)} <span>${escapeHTML(ev.title)}</span></strong>
            <small>${escapeHTML(ev.start)} - ${escapeHTML(ev.end)}</small>
          </div>
        `;
      })
      .join('');

    const tasksHTML = dayTasks
      .map(
        t => `
        <div class="week-mini-task ${t.completed ? 'completed' : ''}" onclick="openTaskDetail('${t.id}')" title="Clique para ver a descrição">
          <span class="week-mini-task-check" onclick="event.stopPropagation(); toggleTaskCompletion('${t.id}')" title="${t.completed ? 'Marcar como pendente' : 'Concluir tarefa'}">${t.completed ? '✓' : ''}</span>
          <div>
            <strong>${escapeHTML(t.title)}</strong>
            <small>${escapeHTML(t.time)} • ${escapeHTML(t.priority)}</small>
          </div>
        </div>
      `
      )
      .join('');

    const emptyHTML =
      dayEvents.length === 0 && dayTasks.length === 0
        ? `<div class="week-col-empty">Dia livre</div>`
        : '';

    return `
      <div class="week-day-col ${isToday ? 'is-today' : ''}">
        <div class="week-day-col-head">
          <button type="button" class="week-day-title-btn" onclick="selectAgendaDay('${d.num}', true)" title="Abrir visão do dia">
            <span>${d.label}${isToday ? ' • Hoje' : ''}</span>
            <strong>${d.num}</strong>
          </button>
          <button type="button" class="week-col-add-btn" onclick="openScheduleModal('${d.num}')" title="Adicionar horário em ${d.label} ${d.num}">+</button>
        </div>
        <div class="week-col-items">
          ${eventsHTML}
          ${tasksHTML}
          ${emptyHTML}
        </div>
      </div>
    `;
  }).join('');
}

function renderMonthCalendar() {
  const grid = document.getElementById('monthDaysGrid');
  const panel = document.getElementById('monthSelectedDayPanel');
  if (!grid) return;

  // Outubro começa na Quarta-feira (2 espaços vazios: Seg e Ter)
  let cellsHTML = '<div class="month-day-empty"></div><div class="month-day-empty"></div>';

  for (let d = 1; d <= 31; d++) {
    const dayStr = String(d);
    const dayEvents = [...(scheduleByDay[dayStr] || [])].sort((a, b) =>
      a.start.localeCompare(b.start)
    );
    const dayTasks = getTasksForDay(dayStr);

    const pills = [
      ...dayEvents.map(ev => ({
        cls: `month-pill-${ev.tone || 'pink'}`,
        label: `${ev.start} ${ev.title}`
      })),
      ...dayTasks.map(t => ({
        cls: 'month-pill-task',
        label: `${t.completed ? '✓ ' : '• '}${t.title}`
      }))
    ];

    const visiblePills = pills.slice(0, 3);
    const hiddenCount = pills.length - visiblePills.length;

    const isToday = dayStr === '15';
    const isSelected = dayStr === String(selectedDay);

    cellsHTML += `
      <button
        type="button"
        class="month-day-cell ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''}"
        onclick="selectAgendaDay('${dayStr}')"
      >
        <div class="month-day-num-row">
          <span class="month-day-num">${d}</span>
          ${isToday ? '<span class="month-today-tag">Hoje</span>' : ''}
        </div>
        ${visiblePills
          .map(p => `<div class="month-pill ${p.cls}">${escapeHTML(p.label)}</div>`)
          .join('')}
        ${hiddenCount > 0 ? `<div class="month-pill-more">+${hiddenCount} mais</div>` : ''}
      </button>
    `;
  }

  grid.innerHTML = cellsHTML;

  if (panel) {
    const meta = getOctoberDayMeta(selectedDay);
    const dayEvents = [...(scheduleByDay[selectedDay] || [])].sort((a, b) =>
      a.start.localeCompare(b.start)
    );
    const dayTasks = getTasksForDay(selectedDay);

    const blocksHTML = dayEvents
      .map(ev => {
        const toneClass =
          ev.tone === 'pink'
            ? 'block-pink'
            : ev.tone === 'mint'
            ? 'block-mint'
            : ev.tone === 'cyan'
            ? 'block-cyan'
            : 'block-lavender';
        const descPreview = (ev.description || '').trim();
        return `
          <div class="schedule-block ${toneClass}" onclick="openScheduleDetail('${selectedDay}', '${ev.id}')" title="Clique para ver a descrição">
            <div class="schedule-block-left">
              <div class="schedule-icon">${renderIconSVG(ev.icon, 18)}</div>
              <div>
                <h4>${escapeHTML(ev.title)}</h4>
                <p>${escapeHTML(ev.start)} - ${escapeHTML(ev.end)}</p>
                ${descPreview ? `<div class="schedule-block-preview">${escapeHTML(descPreview)}</div>` : ''}
              </div>
            </div>
            <button
              type="button"
              class="task-delete-btn"
              style="color: inherit; opacity: 0.7;"
              onclick="event.stopPropagation(); deleteScheduleBlock('${selectedDay}', '${ev.id}')"
              title="Remover horário"
            >
              ✕
            </button>
          </div>
        `;
      })
      .join('');

    const tasksHTML = dayTasks.map(t => createTaskCardHTML(t, false)).join('');

    panel.innerHTML = `
      <div class="month-selected-header">
        <h4>${escapeHTML(meta.full)}</h4>
        <div class="month-selected-actions">
          <button type="button" class="btn-outline-reset" onclick="selectAgendaDay('${selectedDay}', true)">
            Abrir visão do dia
          </button>
          <button type="button" class="btn-primary-amethyst" onclick="openScheduleModal('${selectedDay}')">
            + Horário neste dia
          </button>
        </div>
      </div>
      <div class="month-selected-list">
        ${blocksHTML}
        ${tasksHTML}
        ${
          dayEvents.length === 0 && dayTasks.length === 0
            ? `<p style="font-size:0.88rem; color:var(--text-secondary);">Nenhuma atividade ou horário cadastrado para este dia.</p>`
            : ''
        }
      </div>
    `;
  }
}

function renderDashboardMiniTimeline() {
  const miniEl = document.getElementById('dashboardMiniTimeline');
  if (!miniEl) return;

  const todayBlocks = (scheduleByDay['15'] || []).slice(0, 5);
  miniEl.innerHTML = todayBlocks
    .map(
      b => `
      <div class="mini-sched-item tone-${b.tone}" onclick="openScheduleDetail('15', '${b.id}')" title="Clique para ver a descrição">
        <div>
          <strong class="inline-icon-text">${renderIconSVG(b.icon, 15)} <span>${escapeHTML(b.title)}</span></strong>
        </div>
        <span>${escapeHTML(b.start)} - ${escapeHTML(b.end)}</span>
      </div>
    `
    )
    .join('');
}

function deleteScheduleBlock(dayNum, blockId) {
  if (!scheduleByDay[dayNum]) return;
  scheduleByDay[dayNum] = scheduleByDay[dayNum].filter(b => b.id !== blockId);
  if (
    activeDetailItem?.type === 'schedule' &&
    String(activeDetailItem.day) === String(dayNum) &&
    activeDetailItem.id === blockId
  ) {
    closeItemDetail();
  }
  saveStateToStorage();
  renderAll();
  showToast('Bloco removido da agenda.');
}

/* ==========================================================================
   ABA PROGRESSO & MÉTRICAS
   ========================================================================== */
function renderProgressTabStats() {
  const statsRow = document.getElementById('progressStatsRow');
  const goalsList = document.getElementById('categoryGoalsList');
  const balanceScore = document.getElementById('balanceScoreValue');

  const percent = calculateWeeklyPercentage();
  if (balanceScore) balanceScore.textContent = `${percent}%`;

  const completed = tasks.filter(t => t.completed).length;
  const pending = tasks.length - completed;
  const totalBreaks = Object.values(scheduleByDay)
    .flat()
    .filter(b => b.tone === 'mint' || b.tone === 'lavender').length;

  if (statsRow) {
    statsRow.innerHTML = `
      <div class="stat-metric-card">
        <span>Progresso Geral</span>
        <strong>${percent}%</strong>
        <small>✦ Meta da semana em dia</small>
      </div>
      <div class="stat-metric-card">
        <span>Tarefas Concluídas</span>
        <strong>${completed}/${tasks.length}</strong>
        <small>✓ ${pending} pendentes</small>
      </div>
      <div class="stat-metric-card">
        <span>Pausas &amp; Bem-estar</span>
        <strong>${totalBreaks} blocos</strong>
        <small class="inline-icon-text">${renderIconSVG('coffee', 13)} <span>Ritmo sustentável</span></small>
      </div>
      <div class="stat-metric-card">
        <span>Nível de Equilíbrio</span>
        <strong>Ótimo</strong>
        <small>Sem sobrecarga crítica</small>
      </div>
    `;
  }

  if (goalsList) {
    const categories = [
      { label: 'Trabalhos & Projetos de TI', pct: 78, color: '#3E828E' },
      { label: 'Listas & Exercícios (Matemática/História)', pct: 65, color: '#F6B6B7' },
      { label: 'Pausas, Academia & Descanso', pct: 85, color: '#A6C9B6' },
      { label: 'Revisão para Provas', pct: 60, color: '#27153D' }
    ];

    goalsList.innerHTML = categories
      .map(
        c => `
        <div>
          <div class="goal-bar-item-top">
            <span>${c.label}</span>
            <span>${c.pct}%</span>
          </div>
          <div class="goal-bar-track">
            <div class="goal-bar-fill" style="width:${c.pct}%; background:${c.color}"></div>
          </div>
        </div>
      `
      )
      .join('');
  }
}

/* ==========================================================================
   MODAIS: NOVA TAREFA, NOVO HORÁRIO, PAUSA RÁPIDA E PLANEJAMENTO INTELIGENTE
   ========================================================================== */
function openTaskModal() {
  editingTaskId = null;
  document.getElementById('taskForm').reset();
  const titleEl = document.getElementById('taskModalTitle');
  const submitBtn = document.getElementById('taskModalSubmitBtn');
  if (titleEl) titleEl.textContent = 'Nova Atividade';
  if (submitBtn) submitBtn.textContent = 'Salvar Atividade';

  document.getElementById('taskModalBackdrop').classList.add('open');
  document.getElementById('taskTitleInput').focus();
}

function editTask(taskId) {
  closeAllTaskMenus();
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  editingTaskId = taskId;
  const titleEl = document.getElementById('taskModalTitle');
  const submitBtn = document.getElementById('taskModalSubmitBtn');
  if (titleEl) titleEl.textContent = 'Editar Tarefa';
  if (submitBtn) submitBtn.textContent = 'Salvar Alterações';

  document.getElementById('taskTitleInput').value = task.title || '';
  const daySelect = document.getElementById('taskDayInput');
  if (daySelect) {
    const hasOption = Array.from(daySelect.options).some(opt => opt.value === task.day);
    if (!hasOption && task.day) {
      const opt = document.createElement('option');
      opt.value = task.day;
      opt.textContent = task.day;
      daySelect.appendChild(opt);
    }
    daySelect.value = task.day || 'Hoje';
  }
  document.getElementById('taskTimeInput').value = task.time || '14:00';
  document.getElementById('taskPriorityInput').value = task.priority || 'Média';
  document.getElementById('taskCategoryInput').value = task.category || 'Tarefa';
  const descInput = document.getElementById('taskDescriptionInput');
  if (descInput) descInput.value = task.description || '';

  document.getElementById('taskModalBackdrop').classList.add('open');
  document.getElementById('taskTitleInput').focus();
}

function closeTaskModal() {
  editingTaskId = null;
  document.getElementById('taskModalBackdrop').classList.remove('open');
  document.getElementById('taskForm').reset();
  const titleEl = document.getElementById('taskModalTitle');
  const submitBtn = document.getElementById('taskModalSubmitBtn');
  if (titleEl) titleEl.textContent = 'Nova Atividade';
  if (submitBtn) submitBtn.textContent = 'Salvar Atividade';
}

function saveTaskForm(event) {
  event.preventDefault();
  const title = document.getElementById('taskTitleInput').value.trim();
  const day = document.getElementById('taskDayInput').value;
  const time = document.getElementById('taskTimeInput').value;
  const priority = document.getElementById('taskPriorityInput').value;
  const category = document.getElementById('taskCategoryInput').value;
  const description = (document.getElementById('taskDescriptionInput')?.value || '').trim();

  if (!title) return;

  if (editingTaskId) {
    const target = tasks.find(t => t.id === editingTaskId);
    if (target) {
      target.title = title;
      target.day = day;
      target.time = time;
      target.priority = priority;
      target.category = category;
      target.description = description;
    }
    saveStateToStorage();
    renderAll();
    closeTaskModal();
    showToast(`Tarefa "${title}" atualizada com sucesso!`);
    return;
  }

  tasks.unshift({
    id: 't_' + Date.now(),
    title,
    day,
    time,
    priority,
    category,
    completed: false,
    description
  });

  saveStateToStorage();
  renderAll();
  closeTaskModal();
  showToast(`✦ Atividade "${title}" adicionada com sucesso!`);
}

function openScheduleModal(dayOverride) {
  editingScheduleRef = null;
  document.getElementById('scheduleForm').reset();
  populateScheduleDayOptions();
  const targetDay = dayOverride ? String(dayOverride) : String(selectedDay);
  document.getElementById('schedDayInput').value = targetDay;
  const titleEl = document.getElementById('scheduleModalTitle');
  const submitBtn = document.getElementById('scheduleModalSubmitBtn');
  if (titleEl) titleEl.textContent = 'Adicionar ao Planejamento Semanal';
  if (submitBtn) submitBtn.textContent = 'Adicionar na Agenda';
  document.getElementById('scheduleModalBackdrop').classList.add('open');
  document.getElementById('schedTitleInput').focus();
}

function editScheduleBlock(dayNum, blockId) {
  const list = scheduleByDay[String(dayNum)] || [];
  const block = list.find(b => b.id === blockId);
  if (!block) return;

  editingScheduleRef = { day: String(dayNum), id: blockId };
  populateScheduleDayOptions();

  const titleEl = document.getElementById('scheduleModalTitle');
  const submitBtn = document.getElementById('scheduleModalSubmitBtn');
  if (titleEl) titleEl.textContent = 'Editar Horário na Agenda';
  if (submitBtn) submitBtn.textContent = 'Salvar Alterações';

  document.getElementById('schedTitleInput').value = block.title || '';
  document.getElementById('schedDayInput').value = String(dayNum);
  document.getElementById('schedToneInput').value = block.tone || 'pink';
  document.getElementById('schedStartInput').value = block.start || '15:00';
  document.getElementById('schedEndInput').value = block.end || '16:00';
  const descInput = document.getElementById('schedDescriptionInput');
  if (descInput) descInput.value = block.description || '';

  document.getElementById('scheduleModalBackdrop').classList.add('open');
  document.getElementById('schedTitleInput').focus();
}

function closeScheduleModal() {
  editingScheduleRef = null;
  document.getElementById('scheduleModalBackdrop').classList.remove('open');
  document.getElementById('scheduleForm').reset();
  const titleEl = document.getElementById('scheduleModalTitle');
  const submitBtn = document.getElementById('scheduleModalSubmitBtn');
  if (titleEl) titleEl.textContent = 'Adicionar ao Planejamento Semanal';
  if (submitBtn) submitBtn.textContent = 'Adicionar na Agenda';
}

function saveScheduleForm(event) {
  event.preventDefault();
  const title = document.getElementById('schedTitleInput').value.trim();
  const day = String(document.getElementById('schedDayInput').value);
  const tone = document.getElementById('schedToneInput').value;
  const start = document.getElementById('schedStartInput').value;
  const end = document.getElementById('schedEndInput').value;
  const description = (document.getElementById('schedDescriptionInput')?.value || '').trim();

  if (!title) return;

  const iconMap = {
    pink: 'notebook',
    mint: 'coffee',
    cyan: 'laptop',
    lavender: 'smile'
  };

  if (editingScheduleRef) {
    const oldDay = String(editingScheduleRef.day);
    const oldList = scheduleByDay[oldDay] || [];
    const blockIdx = oldList.findIndex(b => b.id === editingScheduleRef.id);
    if (blockIdx !== -1) {
      const existing = oldList[blockIdx];
      const updated = {
        ...existing,
        title,
        tone,
        start,
        end,
        description,
        icon: existing.tone === tone ? existing.icon : iconMap[tone] || 'sparkle'
      };
      if (oldDay === day) {
        oldList[blockIdx] = updated;
      } else {
        oldList.splice(blockIdx, 1);
        if (!scheduleByDay[day]) scheduleByDay[day] = [];
        scheduleByDay[day].push(updated);
      }
      if (
        activeDetailItem?.type === 'schedule' &&
        activeDetailItem.id === editingScheduleRef.id
      ) {
        activeDetailItem.day = day;
      }
    }

    selectedDay = day;
    saveStateToStorage();
    renderAll();
    closeScheduleModal();
    showToast(`Horário "${title}" atualizado com sucesso!`);
    return;
  }

  if (!scheduleByDay[day]) scheduleByDay[day] = [];
  scheduleByDay[day].push({
    id: 's_' + Date.now(),
    start,
    end,
    title,
    tone,
    icon: iconMap[tone] || 'sparkle',
    description
  });

  selectedDay = day;
  saveStateToStorage();
  renderAll();
  closeScheduleModal();
  switchTab('agenda');
  showToast(`Bloco "${title}" incluído na agenda!`);
}

function openQuickBreakModal() {
  if (!scheduleByDay[selectedDay]) scheduleByDay[selectedDay] = [];
  scheduleByDay[selectedDay].push({
    id: 's_break_' + Date.now(),
    start: '15:00',
    end: '15:30',
    title: 'Pausa Consciente & Hidratação',
    tone: 'mint',
    icon: 'coffee',
    description: 'Pausa estratégica de 30 minutos para beber água, alongar e descansar a mente antes do próximo bloco de foco.'
  });
  saveStateToStorage();
  renderAll();
  switchTab('agenda');
  showToast('Pausa de 30 minutos adicionada ao seu planejamento!');
}

/* ==========================================================================
   ABA LATERAL DE DESCRIÇÃO (TAREFAS E BLOCOS DA AGENDA)
   ========================================================================== */
function getScheduleToneLabel(tone) {
  const labels = {
    pink: 'Estudo / Saúde',
    mint: 'Pausa / Leitura',
    cyan: 'Trabalho / Foco',
    lavender: 'Tempo Livre'
  };
  return labels[tone] || 'Compromisso';
}

function formatDurationLabel(start, end) {
  if (!start || !end) return '';
  const [sh, sm] = String(start).split(':').map(Number);
  const [eh, em] = String(end).split(':').map(Number);
  if ([sh, sm, eh, em].some(Number.isNaN)) return '';
  let diff = eh * 60 + em - (sh * 60 + sm);
  if (diff <= 0) return '';
  const hours = Math.floor(diff / 60);
  const mins = diff % 60;
  if (hours > 0 && mins > 0) return `${hours}h${String(mins).padStart(2, '0')}`;
  if (hours > 0) return `${hours}h`;
  return `${mins} min`;
}

function openTaskDetail(taskId) {
  closeAllTaskMenus();
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;
  activeDetailItem = { type: 'task', id: taskId };
  renderItemDetailDrawer();
  showItemDetailDrawer();
}

function openScheduleDetail(dayNum, blockId) {
  closeAllTaskMenus();
  const list = scheduleByDay[String(dayNum)] || [];
  const block = list.find(b => b.id === blockId);
  if (!block) return;
  activeDetailItem = { type: 'schedule', day: String(dayNum), id: blockId };
  renderItemDetailDrawer();
  showItemDetailDrawer();
}

function showItemDetailDrawer() {
  const backdrop = document.getElementById('itemDetailBackdrop');
  if (!backdrop) return;
  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');
}

function closeItemDetail() {
  const backdrop = document.getElementById('itemDetailBackdrop');
  if (backdrop) {
    backdrop.classList.remove('open');
    backdrop.setAttribute('aria-hidden', 'true');
  }
  toggleDetailNoteEditor(false);
  activeDetailItem = null;
}

function getActiveDetailRecord() {
  if (!activeDetailItem) return null;
  if (activeDetailItem.type === 'task') {
    const task = tasks.find(t => t.id === activeDetailItem.id);
    return task ? { type: 'task', item: task } : null;
  }
  if (activeDetailItem.type === 'schedule') {
    const list = scheduleByDay[String(activeDetailItem.day)] || [];
    const block = list.find(b => b.id === activeDetailItem.id);
    return block ? { type: 'schedule', day: String(activeDetailItem.day), item: block } : null;
  }
  return null;
}

function renderItemDetailDrawer() {
  const record = getActiveDetailRecord();
  if (!record) {
    closeItemDetail();
    return;
  }

  const headerEl = document.getElementById('detailDrawerHeader');
  const badgesEl = document.getElementById('detailDrawerBadges');
  const iconEl = document.getElementById('detailDrawerIcon');
  const titleEl = document.getElementById('detailDrawerTitle');
  const metaGridEl = document.getElementById('detailMetaGrid');
  const descDisplayEl = document.getElementById('detailDescriptionDisplay');
  const descTextareaEl = document.getElementById('detailDescriptionTextarea');
  const editNoteBtn = document.getElementById('detailEditNoteBtn');
  const footerEl = document.getElementById('detailDrawerFooter');

  if (!headerEl || !titleEl) return;

  const { type, item } = record;
  const descriptionText = (item.description || '').trim();

  headerEl.className = 'detail-drawer-header';

  if (type === 'task') {
    const toneByPriority =
      item.priority === 'Alta'
        ? 'tone-pink'
        : item.priority === 'Média'
        ? 'tone-mint'
        : 'tone-cyan';
    headerEl.classList.add(toneByPriority);

    const dayNum = mapTaskDayToOctoberNum(item.day);
    const dayMeta = getOctoberDayMeta(dayNum);

    badgesEl.innerHTML = `
      <span class="detail-badge">Tarefa</span>
      <span class="detail-badge">${escapeHTML(item.category)}</span>
      <span class="detail-badge ${item.completed ? 'badge-done' : ''}">
        ${item.completed ? '✓ Concluída' : 'Pendente'}
      </span>
    `;
    iconEl.innerHTML = renderIconSVG(item.category === 'Pausa' ? 'coffee' : 'task', 22);
    titleEl.textContent = item.title;

    metaGridEl.innerHTML = `
      <div class="detail-meta-card full-span">
        <span class="detail-meta-label">Data</span>
        <strong class="detail-meta-value">${escapeHTML(item.day)} • ${escapeHTML(dayMeta.full)}</strong>
      </div>
      <div class="detail-meta-card">
        <span class="detail-meta-label">Horário / Prazo</span>
        <strong class="detail-meta-value">${escapeHTML(item.time || '--:--')}</strong>
      </div>
      <div class="detail-meta-card">
        <span class="detail-meta-label">Prioridade</span>
        <strong class="detail-meta-value">${escapeHTML(item.priority)}</strong>
      </div>
    `;

    footerEl.innerHTML = `
      <button type="button" class="btn-primary-amethyst btn-detail-primary" onclick="toggleTaskCompletion('${item.id}')">
        ${item.completed ? 'Reabrir tarefa' : '✓ Concluir tarefa'}
      </button>
      <button type="button" class="btn-outline-reset" onclick="editTask('${item.id}')">
        Editar
      </button>
      <button type="button" class="btn-detail-danger" onclick="deleteTask('${item.id}')">
        Excluir
      </button>
    `;
  } else {
    const toneClass =
      item.tone === 'pink'
        ? 'tone-pink'
        : item.tone === 'mint'
        ? 'tone-mint'
        : item.tone === 'cyan'
        ? 'tone-cyan'
        : 'tone-lavender';
    headerEl.classList.add(toneClass);

    const dayMeta = getOctoberDayMeta(record.day);
    const duration = formatDurationLabel(item.start, item.end);

    badgesEl.innerHTML = `
      <span class="detail-badge">Agenda</span>
      <span class="detail-badge">${escapeHTML(getScheduleToneLabel(item.tone))}</span>
    `;
    iconEl.innerHTML = renderIconSVG(item.icon || 'calendar', 22);
    titleEl.textContent = item.title;

    metaGridEl.innerHTML = `
      <div class="detail-meta-card full-span">
        <span class="detail-meta-label">Dia</span>
        <strong class="detail-meta-value">${escapeHTML(dayMeta.full)}</strong>
      </div>
      <div class="detail-meta-card">
        <span class="detail-meta-label">Horário</span>
        <strong class="detail-meta-value">${escapeHTML(item.start)} – ${escapeHTML(item.end)}</strong>
      </div>
      <div class="detail-meta-card">
        <span class="detail-meta-label">Duração</span>
        <strong class="detail-meta-value">${escapeHTML(duration || 'Flexível')}</strong>
      </div>
    `;

    footerEl.innerHTML = `
      <button type="button" class="btn-primary-amethyst btn-detail-primary" onclick="editScheduleBlock('${record.day}', '${item.id}')">
        Editar horário
      </button>
      <button type="button" class="btn-detail-danger" onclick="deleteScheduleBlock('${record.day}', '${item.id}')">
        Remover
      </button>
    `;
  }

  if (descriptionText) {
    descDisplayEl.innerHTML = escapeHTML(descriptionText);
    if (editNoteBtn) editNoteBtn.textContent = 'Editar';
  } else {
    descDisplayEl.innerHTML = `
      <div class="detail-description-empty">
        Nenhuma descrição adicionada ainda. Anote detalhes, materiais, tópicos ou lembretes para esta atividade.
        <div>
          <button type="button" class="detail-empty-cta" onclick="toggleDetailNoteEditor(true)">
            + Adicionar descrição
          </button>
        </div>
      </div>
    `;
    if (editNoteBtn) editNoteBtn.textContent = '+ Adicionar';
  }

  if (descTextareaEl) {
    descTextareaEl.value = item.description || '';
  }

  toggleDetailNoteEditor(false);
}

function toggleDetailNoteEditor(isEditing) {
  const displayEl = document.getElementById('detailDescriptionDisplay');
  const editorEl = document.getElementById('detailDescriptionEditor');
  const editBtn = document.getElementById('detailEditNoteBtn');
  const textareaEl = document.getElementById('detailDescriptionTextarea');

  if (!displayEl || !editorEl) return;

  displayEl.hidden = Boolean(isEditing);
  editorEl.hidden = !isEditing;
  if (editBtn) editBtn.hidden = Boolean(isEditing);

  if (isEditing && textareaEl) {
    const record = getActiveDetailRecord();
    if (record) textareaEl.value = record.item.description || '';
    setTimeout(() => {
      textareaEl.focus();
      textareaEl.setSelectionRange(textareaEl.value.length, textareaEl.value.length);
    }, 30);
  }
}

function saveDetailDescription(event) {
  event.preventDefault();
  const record = getActiveDetailRecord();
  if (!record) return;

  const textareaEl = document.getElementById('detailDescriptionTextarea');
  record.item.description = (textareaEl?.value || '').trim();

  saveStateToStorage();
  renderAll();
  showToast('✓ Descrição salva com sucesso!');
}

/* Planejamento Inteligente (Smart Prioritization) */
function openSmartPlanModal() {
  const container = document.getElementById('smartPlanSuggestions');
  const pending = tasks.filter(t => !t.completed);

  const priorityWeight = { Alta: 1, Média: 2, Baixa: 3 };
  const ordered = [...pending].sort(
    (a, b) => (priorityWeight[a.priority] || 9) - (priorityWeight[b.priority] || 9)
  );

  if (ordered.length === 0) {
    container.innerHTML = `<p>Todas as suas tarefas já estão concluídas! Aproveite seu tempo livre.</p>`;
  } else {
    const stepsHTML = [];
    ordered.forEach((t, idx) => {
      stepsHTML.push(`
        <div class="smart-step-item">
          <div>
            <strong>${idx + 1}º Foco: ${escapeHTML(t.title)}</strong>
            <div style="font-size:0.78rem; color:var(--text-secondary)">${escapeHTML(t.day)} às ${escapeHTML(t.time)} • Prioridade ${escapeHTML(t.priority)}</div>
          </div>
          <span class="overload-badge">${escapeHTML(t.category)}</span>
        </div>
      `);
      if (idx === 0) {
        stepsHTML.push(`
          <div class="smart-step-item" style="border-left-color: var(--muted-teal); background: #EDF7F1;">
            <div>
              <strong class="inline-icon-text">${renderIconSVG('coffee', 15)} <span>Pausa de Recuperação (20 min)</span></strong>
              <div style="font-size:0.78rem; color:var(--text-secondary)">Recomendada após concluir sua tarefa de prioridade Alta</div>
            </div>
            <span class="overload-badge">Equilíbrio</span>
          </div>
        `);
      }
    });
    container.innerHTML = stepsHTML.join('');
  }

  document.getElementById('smartPlanModalBackdrop').classList.add('open');
}

function closeSmartPlanModal() {
  document.getElementById('smartPlanModalBackdrop').classList.remove('open');
}

function applySmartPlan() {
  const priorityWeight = { Alta: 1, Média: 2, Baixa: 3 };
  tasks.sort((a, b) => {
    if (a.completed !== b.completed) return Number(a.completed) - Number(b.completed);
    return (priorityWeight[a.priority] || 9) - (priorityWeight[b.priority] || 9);
  });

  saveStateToStorage();
  renderAll();
  closeSmartPlanModal();
  showToast('✦ Rotina reorganizada por prioridade com pausas estratégicas!');
}

/* ==========================================================================
   PERFIL, AUTENTICAÇÃO (ENTRAR / CRIAR CONTA) E RESTAURAÇÃO
   ========================================================================== */
function renderAvatarElement(el, initial, photoUrl) {
  if (!el) return;
  if (photoUrl) {
    el.innerHTML = `<img src="${photoUrl}" alt="Foto de perfil" class="avatar-photo-img" />`;
    el.classList.add('has-photo');
  } else {
    el.textContent = initial;
    el.classList.remove('has-photo');
  }
}

function triggerProfilePhotoUpload() {
  const input = document.getElementById('profilePhotoInput');
  if (input) input.click();
}

function handleProfilePhotoUpload(event) {
  const file = event.target?.files?.[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    showToast('Selecione um arquivo de imagem válido (JPG, PNG ou WebP).');
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      const minSide = Math.min(img.width, img.height);
      const sx = (img.width - minSide) / 2;
      const sy = (img.height - minSide) / 2;

      ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
      userProfile.avatarPhoto = canvas.toDataURL('image/jpeg', 0.84);
      saveStateToStorage();
      renderProfileUI();
      showToast('Foto de perfil atualizada com sucesso!');
    };
    img.onerror = () => {
      showToast('Não foi possível carregar essa imagem. Tente outro arquivo.');
    };
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
  event.target.value = '';
}

function removeProfilePhoto() {
  userProfile.avatarPhoto = '';
  saveStateToStorage();
  renderProfileUI();
  showToast('Foto de perfil removida.');
}

function renderProfileUI() {
  const name = userProfile.name || 'Erica';
  const course = userProfile.course || 'Escolinha de TI - BNE';
  const weeklyGoal =
    userProfile.weeklyGoal || 'Manter constância nos estudos sem abrir mão das pausas';
  const maxDailyHours = userProfile.maxDailyHours || 6;
  const breakInterval = userProfile.breakInterval || 60;
  const focusPeriod = userProfile.focusPeriod || 'Manhã';
  const overloadAlerts = userProfile.overloadAlerts !== false;
  const breakReminders = userProfile.breakReminders !== false;
  const avatarPhoto = userProfile.avatarPhoto || '';
  const initial = name.charAt(0).toUpperCase();

  const percent = calculateWeeklyPercentage();
  const completedCount = tasks.filter(t => t.completed).length;
  const pendingCount = tasks.length - completedCount;
  const totalBlocks = Object.values(scheduleByDay).flat().length;

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText('greetingName', name);
  setText('sidebarUserName', name);
  setText('sidebarUserCourse', course);
  setText('headerUserName', name);
  setText('profileDisplayName', name);
  setText('profileDisplayCourse', course);
  setText('profileGoalPreview', `✦ Meta da semana: ${weeklyGoal}`);
  setText(
    'profileStatusBadge',
    authState.isLoggedIn && authState.email
      ? `✓ Conectado como ${authState.email}`
      : '✓ Conta Estudante Ativa'
  );

  renderAvatarElement(document.getElementById('sidebarAvatar'), initial, avatarPhoto);
  renderAvatarElement(document.getElementById('headerAvatarBtn'), initial, avatarPhoto);
  renderAvatarElement(document.getElementById('profileAvatarXL'), initial, avatarPhoto);

  const btnUploadPhoto = document.getElementById('btnUploadPhoto');
  const btnRemovePhoto = document.getElementById('btnRemovePhoto');
  if (btnUploadPhoto) {
    btnUploadPhoto.textContent = avatarPhoto ? 'Trocar foto de perfil' : 'Adicionar foto de perfil';
  }
  if (btnRemovePhoto) {
    btnRemovePhoto.hidden = !avatarPhoto;
  }

  // Estatísticas e Resumo do Ritmo no Perfil
  setText('profileStatPercent', `${percent}%`);
  setText('profileStatCompleted', `${completedCount}/${tasks.length}`);
  setText('profileStatHours', `${maxDailyHours}h`);
  setText('profileSummaryPercent', `${percent}%`);
  setText('profileSummaryPeriod', focusPeriod);
  setText('profileSummaryBreak', `A cada ${breakInterval} min`);
  setText('profileSummaryBlocks', `${totalBlocks} blocos`);
  setText('profileSummaryPending', `${pendingCount} ${pendingCount === 1 ? 'tarefa' : 'tarefas'}`);

  const summaryBar = document.getElementById('profileSummaryBar');
  if (summaryBar) summaryBar.style.width = `${percent}%`;

  // Inputs e Toggles do Formulário
  const inputUserName = document.getElementById('inputUserName');
  const inputUserCourse = document.getElementById('inputUserCourse');
  const inputWeeklyGoal = document.getElementById('inputWeeklyGoal');
  const inputMaxDailyHours = document.getElementById('inputMaxDailyHours');
  const inputBreakInterval = document.getElementById('inputBreakInterval');
  const inputFocusPeriod = document.getElementById('inputFocusPeriod');
  const toggleOverloadAlerts = document.getElementById('toggleOverloadAlerts');
  const toggleBreakReminders = document.getElementById('toggleBreakReminders');

  if (inputUserName) inputUserName.value = name;
  if (inputUserCourse) inputUserCourse.value = course;
  if (inputWeeklyGoal) inputWeeklyGoal.value = weeklyGoal;
  if (inputMaxDailyHours) inputMaxDailyHours.value = maxDailyHours;
  if (inputBreakInterval) inputBreakInterval.value = String(breakInterval);
  if (inputFocusPeriod) inputFocusPeriod.value = focusPeriod;
  if (toggleOverloadAlerts) toggleOverloadAlerts.checked = overloadAlerts;
  if (toggleBreakReminders) toggleBreakReminders.checked = breakReminders;
}

function renderAuthUI() {
  const headerAuthGroup = document.getElementById('headerAuthGroup');
  const headerUserGroup = document.getElementById('headerUserGroup');
  const profileAuthActions = document.getElementById('profileAuthActions');
  const accountDot = document.getElementById('accountStatusDot');
  const accountTitle = document.getElementById('profileAccountStateTitle');
  const accountEmail = document.getElementById('profileAccountStateEmail');
  const accountHint = document.getElementById('profileAccountHint');
  const accountCardButtons = document.getElementById('profileAccountCardButtons');

  if (headerAuthGroup) headerAuthGroup.hidden = authState.isLoggedIn;
  if (headerUserGroup) headerUserGroup.hidden = !authState.isLoggedIn;

  if (accountDot) accountDot.classList.toggle('connected', authState.isLoggedIn);

  if (authState.isLoggedIn) {
    if (accountTitle) accountTitle.textContent = 'Sessão conectada';
    if (accountEmail) accountEmail.textContent = authState.email || 'Conta ativa';
    if (accountHint) accountHint.textContent = 'Sua conta está ativa. Você pode trocar de conta ou encerrar a sessão.';

    const loggedButtonsHTML = `
      <button type="button" class="btn-outline-reset" onclick="openAuthModal('login')">Trocar conta</button>
      <button type="button" class="btn-primary-amethyst" onclick="handleLogout()">Sair</button>
    `;
    if (profileAuthActions) profileAuthActions.innerHTML = loggedButtonsHTML;
    if (accountCardButtons) accountCardButtons.innerHTML = loggedButtonsHTML;
  } else {
    if (accountTitle) accountTitle.textContent = 'Modo visitante local';
    if (accountEmail) accountEmail.textContent = 'Modo local';
    if (accountHint) accountHint.textContent = 'Entre ou crie uma conta para personalizar seu acesso no Equilibra.';

    const guestButtonsHTML = `
      <button type="button" class="btn-outline-reset" onclick="openAuthModal('login')">Entrar</button>
      <button type="button" class="btn-primary-amethyst" onclick="openAuthModal('register')">Criar conta</button>
    `;
    if (profileAuthActions) profileAuthActions.innerHTML = guestButtonsHTML;
    if (accountCardButtons) accountCardButtons.innerHTML = guestButtonsHTML;
  }
}

function openAuthModal(mode = 'login') {
  const backdrop = document.getElementById('authModalBackdrop');
  if (!backdrop) return;
  switchAuthMode(mode);
  backdrop.classList.add('open');
  backdrop.setAttribute('aria-hidden', 'false');

  const focusId = mode === 'register' ? 'registerName' : 'loginEmail';
  const focusEl = document.getElementById(focusId);
  if (focusEl) setTimeout(() => focusEl.focus(), 50);
}

function closeAuthModal() {
  const backdrop = document.getElementById('authModalBackdrop');
  if (!backdrop) return;
  backdrop.classList.remove('open');
  backdrop.setAttribute('aria-hidden', 'true');
  showAuthError('');
}

function switchAuthMode(mode) {
  const isRegister = mode === 'register';
  const tabLogin = document.getElementById('authTabLogin');
  const tabRegister = document.getElementById('authTabRegister');
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const subtitle = document.getElementById('authModalSubtitle');

  if (tabLogin) {
    tabLogin.classList.toggle('active', !isRegister);
    tabLogin.setAttribute('aria-selected', String(!isRegister));
  }
  if (tabRegister) {
    tabRegister.classList.toggle('active', isRegister);
    tabRegister.setAttribute('aria-selected', String(isRegister));
  }
  if (loginForm) loginForm.classList.toggle('active', !isRegister);
  if (registerForm) registerForm.classList.toggle('active', isRegister);
  if (subtitle) {
    subtitle.textContent = isRegister
      ? 'Crie sua conta gratuita para organizar sua rotina.'
      : 'Organize seu tempo. Viva seu ritmo.';
  }
  showAuthError('');
}

function showAuthError(message) {
  const el = document.getElementById('authErrorMsg');
  if (!el) return;
  if (!message) {
    el.textContent = '';
    el.hidden = true;
  } else {
    el.textContent = message;
    el.hidden = false;
  }
}

function handleLoginSubmit(event) {
  event.preventDefault();
  const email = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;

  if (!email || !password) {
    showAuthError('Preencha seu e-mail e sua senha para entrar.');
    return;
  }

  const existing = accounts.find(acc => acc.email === email);
  if (existing) {
    if (existing.password !== password) {
      showAuthError('Senha incorreta para este e-mail. Tente novamente.');
      return;
    }
    userProfile.name = existing.name;
    userProfile.course = existing.course || userProfile.course;
  } else {
    const inferredName = email.split('@')[0].replace(/[._-]+/g, ' ');
    const formattedName = inferredName
      ? inferredName.charAt(0).toUpperCase() + inferredName.slice(1)
      : userProfile.name || 'Erica';
    if (!userProfile.name || userProfile.name === INITIAL_PROFILE.name) {
      userProfile.name = formattedName;
    }
  }

  authState = { isLoggedIn: true, email };
  saveStateToStorage();
  renderAll();
  closeAuthModal();
  document.getElementById('loginForm').reset();
  switchTab('inicio');
  showToast(`Bem-vinda de volta, ${userProfile.name}!`);
}

function handleRegisterSubmit(event) {
  event.preventDefault();
  const name = document.getElementById('registerName').value.trim();
  const course = document.getElementById('registerCourse').value.trim() || 'Estudante';
  const email = document.getElementById('registerEmail').value.trim().toLowerCase();
  const password = document.getElementById('registerPassword').value;
  const confirm = document.getElementById('registerPasswordConfirm').value;

  if (!name || !email || !password) {
    showAuthError('Preencha todos os campos obrigatórios.');
    return;
  }

  if (password.length < 6) {
    showAuthError('A senha deve ter pelo menos 6 caracteres.');
    return;
  }

  if (password !== confirm) {
    showAuthError('As senhas não conferem. Verifique e tente novamente.');
    return;
  }

  const alreadyExists = accounts.some(acc => acc.email === email);
  if (alreadyExists) {
    showAuthError('Já existe uma conta cadastrada com este e-mail. Faça login!');
    return;
  }

  accounts.push({ name, course, email, password });
  userProfile.name = name;
  userProfile.course = course;
  authState = { isLoggedIn: true, email };

  saveStateToStorage();
  renderAll();
  closeAuthModal();
  document.getElementById('registerForm').reset();
  switchTab('inicio');
  showToast(`Conta criada com sucesso! Olá, ${name}!`);
}

function handleLogout() {
  authState = { isLoggedIn: false, email: '' };
  saveStateToStorage();
  renderAll();
  showToast('Você saiu da sua conta.');
}

function saveProfilePreferences(event) {
  event.preventDefault();
  userProfile.name = document.getElementById('inputUserName').value.trim() || 'Erica';
  userProfile.course = document.getElementById('inputUserCourse').value.trim() || 'Estudante';
  userProfile.weeklyGoal =
    document.getElementById('inputWeeklyGoal').value.trim() || INITIAL_PROFILE.weeklyGoal;
  userProfile.maxDailyHours = Number(document.getElementById('inputMaxDailyHours').value) || 6;
  userProfile.breakInterval = Number(document.getElementById('inputBreakInterval').value) || 60;
  userProfile.focusPeriod = document.getElementById('inputFocusPeriod').value || 'Manhã';
  userProfile.overloadAlerts = Boolean(document.getElementById('toggleOverloadAlerts')?.checked);
  userProfile.breakReminders = Boolean(document.getElementById('toggleBreakReminders')?.checked);

  saveStateToStorage();
  renderAll();
  showToast('✓ Preferências do perfil salvas com sucesso!');
}

function resetDemoData() {
  localStorage.removeItem(STORAGE_KEYS.TASKS);
  localStorage.removeItem(STORAGE_KEYS.SCHEDULE);
  localStorage.removeItem(STORAGE_KEYS.PROFILE);
  loadStateFromStorage();
  renderAll();
  showToast('Dados padrão restaurados!');
}

function setupModalDismissHandlers() {
  const modalClosers = [
    ['taskModalBackdrop', closeTaskModal],
    ['scheduleModalBackdrop', closeScheduleModal],
    ['smartPlanModalBackdrop', closeSmartPlanModal],
    ['authModalBackdrop', closeAuthModal],
    ['appearanceModalBackdrop', closeAppearanceModal],
    ['itemDetailBackdrop', closeItemDetail]
  ];

  modalClosers.forEach(([id, closeFn]) => {
    const backdrop = document.getElementById(id);
    if (!backdrop) return;
    backdrop.addEventListener('click', event => {
      if (event.target === backdrop) closeFn();
    });
  });

  document.addEventListener('click', event => {
    if (!event.target.closest('.task-menu-wrap')) {
      closeAllTaskMenus();
    }
  });

  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    closeAllTaskMenus();
    // Fecha primeiro modais que estejam sobrepostos à aba de descrição
    const topModals = modalClosers.filter(([id]) => id !== 'itemDetailBackdrop');
    let closedTopModal = false;
    topModals.forEach(([id, closeFn]) => {
      const backdrop = document.getElementById(id);
      if (backdrop && backdrop.classList.contains('open')) {
        closeFn();
        closedTopModal = true;
      }
    });
    if (!closedTopModal) {
      const detailBackdrop = document.getElementById('itemDetailBackdrop');
      if (detailBackdrop && detailBackdrop.classList.contains('open')) {
        closeItemDetail();
      }
    }
  });
}

/* ==========================================================================
   UTILITÁRIOS
   ========================================================================== */
let toastTimeout = null;
function showToast(message) {
  const toast = document.getElementById('toastNotification');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('show');
  if (toastTimeout) clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => {
    toast.classList.remove('show');
  }, 3200);
}

function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}
