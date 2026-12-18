import type {
  DictionaryEntry,
  DictionarySource,
  GoldenDictWorkspaceState,
  HistoryItem,
  NotebookItem,
} from './types';

export const BUILTIN_DICTIONARIES: readonly DictionarySource[] = [
  {
    id: 'dict-oxford',
    name: 'Oxford-Style Academic English',
    nameZh: '牛津学术英语词典',
    shortCode: 'OAE',
    description: 'Authoritative academic & literary English definitions, IPA phonetics, registers, and word families.',
    descriptionZh: '权威学术与文学英语释义、IPA 音标、语域标签与词族关联。',
    category: 'academic',
    accentColor: '#d97706',
    enabled: true,
    order: 1,
    builtin: true,
  },
  {
    id: 'dict-bilingual',
    name: '英汉双解词典 · Bilingual ZH-EN',
    nameZh: '英汉双解词典 · Bilingual ZH-EN',
    shortCode: 'ZH·EN',
    description: 'Bilingual English–Chinese and Japanese–Chinese headwords with natural parallel usage examples.',
    descriptionZh: '英汉双解与中日文化词条对照，附地道双语例句。',
    category: 'bilingual',
    accentColor: '#0284c7',
    enabled: true,
    order: 2,
    builtin: true,
  },
  {
    id: 'dict-etymology',
    name: 'Etymology & Roots',
    nameZh: '词源与词根词典',
    shortCode: 'ETYM',
    description: 'Historical word origins from PIE, Ancient Greek, Latin, Classical Chinese, and Arabic lineages.',
    descriptionZh: '溯源原始印欧语、古希腊语、拉丁语、古汉语与阿拉伯语演变脉络。',
    category: 'etymology',
    accentColor: '#7c3aed',
    enabled: true,
    order: 3,
    builtin: true,
  },
  {
    id: 'dict-tech',
    name: 'Technical & CS Glossary',
    nameZh: '计算机与工程术语词典',
    shortCode: 'CS',
    description: 'Systems engineering, algorithms, distributed consensus, linear algebra, and information theory.',
    descriptionZh: '系统架构、算法复杂度、分布式共识、线性代数与信息论核心术语。',
    category: 'technical',
    accentColor: '#059669',
    enabled: true,
    order: 4,
    builtin: true,
  },
  {
    id: 'dict-idioms',
    name: 'Idioms & Collocations',
    nameZh: '习语与高频搭配词典',
    shortCode: 'IDM',
    description: 'High-frequency English collocations, phrasal verbs, and classical Chinese four-character idioms.',
    descriptionZh: '英语高频习语、动词短语以及经典汉语成语典故与对译。',
    category: 'idioms',
    accentColor: '#e11d48',
    enabled: true,
    order: 5,
    builtin: true,
  },
];

export const AI_DICTIONARY_SOURCE: DictionarySource = {
  id: 'dict-ai-lexicon',
  name: 'AI Lexicon & Nuance Notes',
  nameZh: 'AI 词源与辨析词库',
  shortCode: 'AI',
  description: 'Entries saved from the on-demand AI Lexicon & Nuance Tutor.',
  descriptionZh: '由 AI 词源语境辨析导师生成并保存至本地的深度词条。',
  category: 'ai',
  accentColor: '#b45309',
  enabled: true,
  order: 6,
  builtin: false,
};

const SEED_DATE = '2026-01-15T09:00:00.000Z';

/**
 * 36 rich curated multilingual dictionary entries across the 5 built-in sources:
 * - Oxford-Style Academic English (10)
 * - 英汉双解词典 · Bilingual ZH-EN (8)
 * - Etymology & Roots (7)
 * - Technical & CS Glossary (7)
 * - Idioms & Collocations (4)
 */
export const SEED_ENTRIES: readonly DictionaryEntry[] = [
  // 1. ephemeral — Oxford
  {
    id: 'seed-01-ephemeral-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'ephemeral',
    language: 'en',
    phonetic: '/ɪˈfɛm.ər.əl/',
    phoneticUk: '/ɪˈfem.ər.əl/',
    partOfSpeech: 'adj.',
    aliases: ['ephemerally', 'ephemera'],
    senses: [
      {
        order: 1,
        definitionEn: 'Lasting for a very short time; transient and soon fading from view or memory.',
        definitionZh: '短暂的；转瞬即逝的；朝生暮死的。',
        register: 'formal / literary',
        examples: [
          {
            en: 'Autumn morning mist over the valley is intensely ephemeral, dissolving minutes after sunrise.',
            zh: '山谷间秋日的晨雾极其短暂，日出几分钟后便消散无踪。',
          },
          {
            en: 'In cloud architecture, ephemeral storage survives only for the lifetime of a single container.',
            zh: '在云架构中，临时存储仅在单个容器的生命周期内存在。',
          },
        ],
      },
      {
        order: 2,
        definitionEn: '(Of plants or insects) completing a full life cycle within days or a single season.',
        definitionZh: '（动植物）生命周期极短的；一日生的。',
        register: 'biology',
        examples: [
          {
            en: 'Desert ephemeral wildflowers bloom rapidly after a rare spring downpour.',
            zh: '沙漠短命野花在罕见的春雨过后迅速绽放。',
          },
        ],
      },
    ],
    synonyms: ['transient', 'fleeting', 'evanescent', 'momentary'],
    antonyms: ['perennial', 'enduring', 'permanent'],
    wordFamily: ['ephemera', 'ephemerality', 'ephemerally'],
    nuances: [
      {
        word: 'transient',
        nuanceEn: 'Neutral and technical; emphasizes passing through a state temporarily (e.g. transient network fault).',
        nuanceZh: '偏中性与技术语境，强调暂时经过某一状态（如瞬时网络故障）。',
        register: 'neutral / technical',
      },
      {
        word: 'perennial',
        nuanceEn: 'Direct contrast denoting something recurring reliably across years or enduring continuously.',
        nuanceZh: '直接反义，指年复一年持续存在或经久不衰的事物。',
        register: 'formal',
      },
    ],
    tags: ['academic', 'literary', 'c1-c2'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 2. ephemeral — Bilingual
  {
    id: 'seed-02-ephemeral-bilingual',
    dictionaryId: 'dict-bilingual',
    headword: 'ephemeral',
    language: 'en',
    phonetic: '/ɪˈfɛm.ər.əl/',
    partOfSpeech: 'adj. / n.',
    senses: [
      {
        order: 1,
        definitionEn: 'Short-lived; lasting only a day or a fleeting moment, often with poetic delicacy.',
        definitionZh: '短暂的；昙花一现的；生命极短的（常带有诗意或脆弱感）。',
        register: '英汉双解',
        examples: [
          {
            en: 'Social media trends are notoriously ephemeral compared with perennial reference works.',
            zh: '与经久不衰的工具书相比，社交媒体热潮向来转瞬即逝。',
          },
        ],
      },
    ],
    synonyms: ['transient', 'fleeting'],
    antonyms: ['perennial'],
    wordFamily: ['ephemera', 'ephemerality'],
    tags: ['bilingual', 'gre', 'ielts'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 3. ephemeral — Etymology
  {
    id: 'seed-03-ephemeral-etymology',
    dictionaryId: 'dict-etymology',
    headword: 'ephemeral',
    language: 'en',
    phonetic: '/ɪˈfɛm.ər.əl/',
    partOfSpeech: 'etym.',
    senses: [
      {
        order: 1,
        definitionEn: 'Literally "lasting only a day" — compounded from Greek epi- ("upon, for") + hēmera ("day"). Originally used in 16th-century medicine for one-day fevers before widening to mayflies and fleeting beauty.',
        definitionZh: '字面意为「仅存一日」，源自古希腊语 epi-（在……期间）与 hēmera（白昼、一日）。16世纪原指「一日热」，后引申为蜉蝣及一切转瞬即逝之美。',
        examples: [
          {
            en: 'The plural noun ephemera preserves the same root for printed tickets, playbills, and pamphlets meant for a single day.',
            zh: '复数名词 ephemera 保留了同一词根，指原本只用一天的票据、节目单与传单等纸质藏品。',
          },
        ],
      },
    ],
    synonyms: ['transient'],
    antonyms: ['perennial'],
    wordFamily: ['ephemera', 'ephemeris', 'ephemerality'],
    etymology: {
      summary: 'From Ancient Greek ἐφήμερος (ephēmeros, "lasting only a day"), via Medieval Latin ephemera.',
      summaryZh: '源自古希腊语 ἐφήμερος（仅存一日），经中世纪拉丁语进入英语。',
      roots: [
        { stage: 'Greek Prefix', form: 'ἐπί (epi-)', gloss: 'upon, for the span of' },
        { stage: 'Greek Root', form: 'ἡμέρα (hēmera)', gloss: 'day, daylight' },
        { stage: 'Ancient Greek', form: 'ἐφήμερος (ephēmeros)', gloss: 'lasting only one day' },
        { stage: 'Modern English', form: 'ephemeral (1570s)', gloss: 'short-lived, transient' },
      ],
    },
    tags: ['greek-root', 'etymology'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 4. run — Oxford
  {
    id: 'seed-04-run-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'run',
    language: 'en',
    phonetic: '/rʌn/',
    phoneticUk: '/rʌn/',
    partOfSpeech: 'v. / n.',
    aliases: ['running', 'ran', 'runs'],
    senses: [
      {
        order: 1,
        definitionEn: 'Move swiftly on foot so that both feet leave the ground during each stride.',
        definitionZh: '跑；奔跑；疾行。',
        examples: [
          {
            en: 'She goes running along the canal every dawn before work.',
            zh: '她每天黎明上班前都会沿着运河跑步。',
          },
        ],
      },
      {
        order: 2,
        definitionEn: 'Operate, execute, or manage a process, program, machine, or organization.',
        definitionZh: '运行（程序、机器）；经营；管理。',
        register: 'general / computing',
        examples: [
          {
            en: 'GoldenDict-ng runs local dictionary lookups with sub-millisecond latency.',
            zh: 'GoldenDict-ng 在本地以亚毫秒级延迟运行词典检索。',
          },
        ],
      },
      {
        order: 3,
        definitionEn: '(Noun) A continuous sequence of events, performances, or experimental executions.',
        definitionZh: '（名词）连续的一段时期；一轮测试或演出。',
        examples: [
          {
            en: 'A single benchmark run verified that the algorithm remained idempotent under retries.',
            zh: '单轮基准测试验证了该算法在重试下依然保持幂等性。',
          },
        ],
      },
    ],
    synonyms: ['sprint', 'execute', 'operate', 'manage'],
    antonyms: ['halt', 'idle'],
    wordFamily: ['runner', 'running', 'runtime', 'outrun', 'rerun'],
    tags: ['core', 'irregular-verb', 'high-frequency'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 5. run — Bilingual
  {
    id: 'seed-05-run-bilingual',
    dictionaryId: 'dict-bilingual',
    headword: 'run',
    language: 'en',
    phonetic: '/rʌn/',
    partOfSpeech: 'v. / n.',
    senses: [
      {
        order: 1,
        definitionEn: 'Core polysemous verb: move quickly, flow continuously, operate software, or direct an enterprise.',
        definitionZh: '核心多义动词：奔跑；流淌；运行程序；经营事业；竞选。过去式 ran，过去分词 run，现在分词 running。',
        register: '英汉双解',
        examples: [
          {
            en: 'The local dictionary engine keeps running smoothly even when the network disconnects.',
            zh: '即使网络断开，本地词典引擎依然流畅运行。',
          },
        ],
      },
    ],
    synonyms: ['operate', 'execute'],
    antonyms: ['stop'],
    wordFamily: ['running', 'runtime', 'runner'],
    tags: ['bilingual', 'core'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 6. run — Idioms
  {
    id: 'seed-06-run-idioms',
    dictionaryId: 'dict-idioms',
    headword: 'run',
    language: 'en',
    phonetic: '/rʌn/',
    partOfSpeech: 'idiom / phr. v.',
    aliases: ['in the long run', 'dry run', 'run out of'],
    senses: [
      {
        order: 1,
        definitionEn: 'in the long run — over or after a long period of time; ultimately when all trade-offs play out.',
        definitionZh: 'in the long run：从长远来看；归根结底。',
        examples: [
          {
            en: 'Pragmatic local-first tools save enormous maintenance cost in the long run.',
            zh: '从长远来看，务实的本地优先工具能省下大量维护成本。',
          },
        ],
      },
      {
        order: 2,
        definitionEn: 'dry run — a full rehearsal or simulated execution before a live deployment.',
        definitionZh: 'dry run：演练；试运行（不产生实际副作用的预演）。',
        examples: [
          {
            en: 'Always execute a dry run of the migration script before touching production data.',
            zh: '在触碰生产数据之前，务必先对迁移脚本做一次试运行。',
          },
        ],
      },
      {
        order: 3,
        definitionEn: 'run out of — exhaust the available supply of a resource or time.',
        definitionZh: 'run out of：用完；耗尽。',
        examples: [
          {
            en: 'The indexer never runs out of memory because it streams entries incrementally.',
            zh: '由于采用增量流式读取词条，索引器从不耗尽内存。',
          },
        ],
      },
    ],
    synonyms: ['ultimately', 'rehearsal'],
    antonyms: [],
    wordFamily: ['running', 'runtime'],
    tags: ['idioms', 'collocations'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 7. matrix — Oxford
  {
    id: 'seed-07-matrix-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'matrix',
    language: 'en',
    phonetic: '/ˈmeɪ.trɪks/',
    phoneticUk: '/ˈmeɪ.trɪks/',
    partOfSpeech: 'n.',
    aliases: ['matrices', 'matrixes'],
    senses: [
      {
        order: 1,
        definitionEn: 'A rectangular array of quantities or expressions set out in rows and columns and treated as a single mathematical entity (plural: matrices).',
        definitionZh: '矩阵；真值表（复数形式为 matrices）。',
        register: 'mathematics',
        examples: [
          {
            en: 'Transforming 3D coordinates requires multiplying several 4×4 matrices in sequence.',
            zh: '变换三维坐标需要依次相乘多个 4×4 矩阵。',
          },
        ],
      },
      {
        order: 2,
        definitionEn: 'The cultural, social, or intellectual environment in which something develops and takes shape.',
        definitionZh: '母体；孕育环境；组织架构。',
        register: 'formal',
        examples: [
          {
            en: 'Classical philology provided the scholarly matrix from which modern lexicography emerged.',
            zh: '古典语文学为现代词典学的诞生提供了学术母体。',
          },
        ],
      },
    ],
    synonyms: ['array', 'grid', 'framework', 'substrate'],
    antonyms: [],
    wordFamily: ['matrices', 'matriculate', 'maternal'],
    tags: ['academic', 'latin-plural'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 8. matrix — Tech
  {
    id: 'seed-08-matrix-tech',
    dictionaryId: 'dict-tech',
    headword: 'matrix',
    language: 'en',
    phonetic: '/ˈmeɪ.trɪks/',
    partOfSpeech: 'n. (CS / ML)',
    aliases: ['matrices'],
    senses: [
      {
        order: 1,
        definitionEn: 'A rank-2 tensor representing linear maps, graph adjacency relations, or neural network weight layers; sparse matrices store only non-zero entries to reduce memory.',
        definitionZh: '二阶张量，用于表示线性变换、图邻接关系或神经网络权重层；稀疏矩阵仅存储非零元素以节省内存。',
        register: 'linear algebra / ML',
        examples: [
          {
            en: 'Attention layers project token embeddings through query, key, and value weight matrices.',
            zh: '注意力层通过查询、键和值权重矩阵对词元嵌入进行投影。',
          },
        ],
      },
    ],
    synonyms: ['tensor', 'adjacency-matrix'],
    antonyms: ['scalar'],
    wordFamily: ['matrices', 'algorithm'],
    tags: ['cs', 'ml', 'math'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 9. matrix — Etymology
  {
    id: 'seed-09-matrix-etymology',
    dictionaryId: 'dict-etymology',
    headword: 'matrix',
    language: 'en',
    phonetic: '/ˈmeɪ.trɪks/',
    partOfSpeech: 'etym.',
    senses: [
      {
        order: 1,
        definitionEn: 'Borrowed from Late Latin mātrīx ("womb, breeding source, public register"), derived from māter ("mother"). Mathematician James Joseph Sylvester coined the algebraic sense in 1850 because a rectangular array "gives birth to" determinants.',
        definitionZh: '借自晚期拉丁语 mātrīx（子宫、发源地、登记簿），源自 māter（母亲）。数学家西尔维斯特于1850年借用此词指代「孕育行列式的数表」。',
        examples: [
          {
            en: 'In typography, a metal matrix is the mold from which movable lead type is cast.',
            zh: '在活字印刷术中，字模（matrix）正是铸造铅字的金属母模。',
          },
        ],
      },
    ],
    synonyms: ['source', 'mold'],
    antonyms: [],
    wordFamily: ['maternal', 'matter', 'metropolis', 'matrices'],
    etymology: {
      summary: 'From PIE *méh₂tēr ("mother") → Latin māter → Late Latin mātrīx ("womb, source") → English matrix (15c.).',
      summaryZh: '原始印欧语「母亲」→ 拉丁语 māter → 晚期拉丁语 mātrīx（母体）→ 1850年数学家引入「矩阵」义项。',
      roots: [
        { stage: 'PIE Root', form: '*méh₂tēr', gloss: 'mother' },
        { stage: 'Latin', form: 'māter', gloss: 'mother, origin' },
        { stage: 'Late Latin', form: 'mātrīx', gloss: 'womb, mold, register' },
        { stage: 'Modern English', form: 'matrix (pl. matrices)', gloss: 'enclosing medium; algebraic array' },
      ],
    },
    tags: ['latin-root', 'etymology'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 10. algorithm — Tech
  {
    id: 'seed-10-algorithm-tech',
    dictionaryId: 'dict-tech',
    headword: 'algorithm',
    language: 'en',
    phonetic: '/ˈæl.ɡə.rɪð.əm/',
    phoneticUk: '/ˈæl.ɡə.rɪ.ðəm/',
    partOfSpeech: 'n. (CS)',
    aliases: ['algorithms', 'algorithmic'],
    senses: [
      {
        order: 1,
        definitionEn: 'A finite, unambiguous sequence of computational steps transforming valid inputs into desired outputs, evaluated by asymptotic time and space complexity.',
        definitionZh: '算法：将合法输入转化为目标输出的有限且无歧义的计算步骤序列，通常以时间与空间复杂度衡量。',
        register: 'computer science',
        examples: [
          {
            en: 'Prefix tries and suffix arrays let dictionary engines run lookup algorithms in O(k) time.',
            zh: '前缀树与后缀数组让词典引擎能够以 O(k) 时间复杂度完成查词算法。',
          },
        ],
      },
    ],
    synonyms: ['procedure', 'heuristic', 'routine'],
    antonyms: [],
    wordFamily: ['algorithmic', 'algorithmically', 'heuristic'],
    tags: ['cs', 'algorithms'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 11. algorithm — Etymology
  {
    id: 'seed-11-algorithm-etymology',
    dictionaryId: 'dict-etymology',
    headword: 'algorithm',
    language: 'en',
    phonetic: '/ˈæl.ɡə.rɪð.əm/',
    partOfSpeech: 'etym.',
    senses: [
      {
        order: 1,
        definitionEn: 'From Medieval Latin algorismus, a Latinization of the 9th-century Persian polymath Muḥammad ibn Mūsā al-Khwārizmī, whose treatise introduced Hindu-Arabic positional numerals to Europe. The spelling later shifted under influence of Greek arithmos ("number").',
        definitionZh: '源自中世纪拉丁语 algorismus，音译自九世纪波斯学者花剌子模（al-Khwārizmī），其著作将十进制算术传入欧洲；后受希腊语 arithmos（数）影响拼写定型为 algorithm。',
        examples: [
          {
            en: 'Al-Khwārizmī’s book on completing and balancing equations also gave English the word algebra.',
            zh: '花剌子模关于还原与对消方程的著作同时也赋予了英语 algebra（代数）一词。',
          },
        ],
      },
    ],
    synonyms: ['algorism'],
    antonyms: [],
    wordFamily: ['algorithmic', 'algebra'],
    etymology: {
      summary: 'From Arabic الخوارزمي (al-Khwārizmī) → Medieval Latin algorismus → Modern English algorithm.',
      summaryZh: '源自阿拉伯语「花剌子模」→ 中世纪拉丁语 algorismus → 英语 algorithm。',
      roots: [
        { stage: 'Arabic / Persian', form: 'الخوارزمي (al-Khwārizmī)', gloss: 'native of Khwarazm (c. 780–850)' },
        { stage: 'Medieval Latin', form: 'algorismus', gloss: 'decimal calculation method' },
        { stage: 'Greek Influence', form: 'ἀριθμός (arithmos)', gloss: 'number (influenced -thm spelling)' },
        { stage: 'Modern English', form: 'algorithm', gloss: 'step-by-step computational procedure' },
      ],
    },
    tags: ['arabic-root', 'etymology', 'cs'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 12. algorithm — Bilingual
  {
    id: 'seed-12-algorithm-bilingual',
    dictionaryId: 'dict-bilingual',
    headword: 'algorithm',
    language: 'en',
    phonetic: '/ˈæl.ɡə.rɪð.əm/',
    partOfSpeech: 'n.',
    senses: [
      {
        order: 1,
        definitionEn: 'Systematic computational rule set used by computers or mathematicians to solve a class of problems.',
        definitionZh: '算法；运算法则；计算规则。常与 heuristic（启发式方法）对比：算法保证精确解，启发式侧重高效近似解。',
        register: '英汉双解',
        examples: [
          {
            en: 'Combining a deterministic lemmatization algorithm with prefix search improves recall.',
            zh: '将确定性词形还原算法与前缀检索相结合能显著提升召回率。',
          },
        ],
      },
    ],
    synonyms: ['heuristic', 'procedure'],
    antonyms: [],
    wordFamily: ['algorithmic'],
    tags: ['bilingual', 'cs'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 13. serendipity — Oxford
  {
    id: 'seed-13-serendipity-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'serendipity',
    language: 'en',
    phonetic: '/ˌsɛr.ənˈdɪp.ɪ.ti/',
    phoneticUk: '/ˌser.ənˈdɪp.ə.ti/',
    partOfSpeech: 'n.',
    aliases: ['serendipitous'],
    senses: [
      {
        order: 1,
        definitionEn: 'The occurrence and development of valuable or delightful discoveries by chance combined with sagacity.',
        definitionZh: '意外发现珍奇事物的天赋；机缘巧合；不期而遇的美好发现。',
        register: 'literary',
        examples: [
          {
            en: 'Browsing an open dictionary often sparks serendipity when a neighboring headword catches your eye.',
            zh: '翻阅词典时，相邻词条偶然映入眼帘，常常带来不期而遇的灵感收获。',
          },
        ],
      },
    ],
    synonyms: ['fortuity', 'fluke', 'providence'],
    antonyms: ['misfortune', 'design'],
    wordFamily: ['serendipitous', 'serendipitously'],
    tags: ['literary', 'c1-c2'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 14. serendipity — Etymology
  {
    id: 'seed-14-serendipity-etymology',
    dictionaryId: 'dict-etymology',
    headword: 'serendipity',
    language: 'en',
    phonetic: '/ˌsɛr.ənˈdɪp.ɪ.ti/',
    partOfSpeech: 'etym.',
    senses: [
      {
        order: 1,
        definitionEn: 'Coined on 28 January 1754 by English writer Horace Walpole in a letter to Horace Mann, inspired by the Persian fairy tale "The Three Princes of Serendip" (Serendip being an old Persian/Arabic name for Sri Lanka).',
        definitionZh: '1754年由英国作家霍勒斯·沃波尔在书信中首创，灵感来自波斯童话《锡兰三王子》（Serendip 为斯里兰卡古称），故事中的王子总能凭借机智与巧合发现未曾寻觅的宝藏。',
        examples: [
          {
            en: 'Walpole specifically emphasized "accidents and sagacity" — lucky chance paired with keen observation.',
            zh: '沃波尔特别强调「巧合与敏锐洞察」并存，而非纯然盲目的运气。',
          },
        ],
      },
    ],
    synonyms: ['fortuity'],
    antonyms: [],
    wordFamily: ['serendipitous'],
    etymology: {
      summary: 'From Sanskrit Siṃhaladvīpa ("Dwelling-place of Lions") → Persian Sarandīb (Sri Lanka) → Horace Walpole’s coinage serendipity (1754).',
      summaryZh: '梵语「狮子之岛」→ 波斯语 Sarandīb（斯里兰卡古称）→ 1754年沃波尔创造 serendipity。',
      roots: [
        { stage: 'Sanskrit', form: 'Siṃhaladvīpa', gloss: 'island of the Sinhalese / lions' },
        { stage: 'Persian / Arabic', form: 'Sarandīb / Serendip', gloss: 'classical name for Sri Lanka' },
        { stage: '18c. Coinage', form: 'serendipity (1754)', gloss: 'making fortunate discoveries by accident and sagacity' },
      ],
    },
    tags: ['etymology', 'literary'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 15. serendipity — Bilingual
  {
    id: 'seed-15-serendipity-bilingual',
    dictionaryId: 'dict-bilingual',
    headword: 'serendipity',
    language: 'en',
    phonetic: '/ˌsɛr.ənˈdɪp.ɪ.ti/',
    partOfSpeech: 'n.',
    senses: [
      {
        order: 1,
        definitionEn: 'Happy, unplanned discovery achieved through open curiosity and observant preparation.',
        definitionZh: '机缘巧合；意外之喜；歪打正着的好运（强调洞察力与偶遇的结合）。',
        register: '英汉双解',
        examples: [
          {
            en: 'Penicillin remains the classic textbook story of scientific serendipity.',
            zh: '青霉素的发现至今仍是科学史上机缘巧合的经典范例。',
          },
        ],
      },
    ],
    synonyms: ['fortuity'],
    antonyms: ['misfortune'],
    wordFamily: ['serendipitous'],
    tags: ['bilingual'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 16. heuristic — Oxford
  {
    id: 'seed-16-heuristic-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'heuristic',
    language: 'en',
    phonetic: '/hjʊəˈrɪs.tɪk/',
    phoneticUk: '/hjʊəˈrɪs.tɪk/',
    partOfSpeech: 'adj. / n.',
    aliases: ['heuristics', 'heuristically'],
    senses: [
      {
        order: 1,
        definitionEn: 'Enabling a person to discover or learn something through pragmatic trial, rules of thumb, or guided exploration.',
        definitionZh: '启发式的；探索性的；经验法则的。',
        register: 'academic / cognitive science',
        examples: [
          {
            en: 'When exact data are incomplete, experienced engineers rely on pragmatic heuristics.',
            zh: '当精确数据不完整时，经验丰富的工程师会依靠务实的启发式经验法则。',
          },
        ],
      },
    ],
    synonyms: ['rule-of-thumb', 'pragmatic', 'exploratory'],
    antonyms: ['exhaustive', 'exact'],
    wordFamily: ['heuristics', 'heuristically', 'eureka'],
    tags: ['academic', 'cognitive'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 17. heuristic — Tech
  {
    id: 'seed-17-heuristic-tech',
    dictionaryId: 'dict-tech',
    headword: 'heuristic',
    language: 'en',
    phonetic: '/hjʊəˈrɪs.tɪk/',
    partOfSpeech: 'n. / adj. (CS)',
    aliases: ['heuristics'],
    senses: [
      {
        order: 1,
        definitionEn: 'A practical estimation function or search strategy (such as the admissible h(n) in A* pathfinding) that trades guaranteed optimality for tractable latency.',
        definitionZh: '启发式函数或搜索策略（如 A* 寻路中的可采纳估价函数 h(n)），以可接受的近似换取极低延迟。',
        register: 'AI / algorithms',
        examples: [
          {
            en: 'Morphological suffix stripping serves as a fast heuristic when an irregular lemma table misses a rare word.',
            zh: '当不规则词形表未收录生僻词时，词缀剥离可作为高效的启发式还原策略。',
          },
        ],
      },
    ],
    synonyms: ['approximation', 'algorithm'],
    antonyms: ['brute-force'],
    wordFamily: ['heuristics', 'algorithm'],
    tags: ['cs', 'ai'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 18. heuristic — Etymology
  {
    id: 'seed-18-heuristic-etymology',
    dictionaryId: 'dict-etymology',
    headword: 'heuristic',
    language: 'en',
    phonetic: '/hjʊəˈrɪs.tɪk/',
    partOfSpeech: 'etym.',
    senses: [
      {
        order: 1,
        definitionEn: 'From Ancient Greek εὑρίσκω (heurískō, "I find, discover") — the exact same verbal root behind Archimedes’ famous cry εὕρηκα (heúrēka, "I have found it!").',
        definitionZh: '源自古希腊语 εὑρίσκω（发现、寻得），与阿基米德著名的惊呼「尤里卡」（eureka，我找到了！）同出一源。',
        examples: [
          {
            en: 'George Pólya popularized heuristic problem-solving in his classic book How to Solve It.',
            zh: '数学家乔治·波利亚在其名著《怎样解题》中普及了启发式解题法。',
          },
        ],
      },
    ],
    synonyms: ['eureka'],
    antonyms: [],
    wordFamily: ['heuristics', 'eureka'],
    etymology: {
      summary: 'From PIE *wer- ("to find") → Ancient Greek heurískein ("to discover") → German heuristisch → English heuristic (1821).',
      summaryZh: '原始印欧语「发现」→ 古希腊语 heurískein → 德语 heuristisch → 英语 heuristic。',
      roots: [
        { stage: 'Ancient Greek', form: 'εὑρίσκειν (heurískein)', gloss: 'to find, discover' },
        { stage: 'Cognate', form: 'εὕρηκα (heúrēka)', gloss: 'I have found it!' },
        { stage: 'Modern English', form: 'heuristic', gloss: 'serving to discover or approximate' },
      ],
    },
    tags: ['greek-root', 'etymology'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 19. paradigm — Oxford
  {
    id: 'seed-19-paradigm-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'paradigm',
    language: 'en',
    phonetic: '/ˈpær.ə.daɪm/',
    phoneticUk: '/ˈpær.ə.daɪm/',
    partOfSpeech: 'n.',
    aliases: ['paradigms', 'paradigmatic'],
    senses: [
      {
        order: 1,
        definitionEn: 'A typical example, foundational pattern, or shared conceptual framework governing a scientific or engineering discipline.',
        definitionZh: '范式；典范；支配某一学科的基本理论框架。',
        register: 'academic / philosophy of science',
        examples: [
          {
            en: 'Local-first software represents a paradigm where user data lives on the device by default.',
            zh: '本地优先软件代表了一种以用户设备默认保存数据为核心的新范式。',
          },
        ],
      },
      {
        order: 2,
        definitionEn: '(Linguistics) The complete set of inflected forms of a word, such as run, runs, ran, running.',
        definitionZh: '（语言学）词形变化表（如动词 run 的全部屈折形式集合）。',
        register: 'linguistics',
        examples: [
          {
            en: 'Latin noun paradigms organize declensions by case and number.',
            zh: '拉丁语名词词形变化表按格与数系统排列。',
          },
        ],
      },
    ],
    synonyms: ['model', 'framework', 'archetype'],
    antonyms: ['anomaly'],
    wordFamily: ['paradigmatic', 'paradigmatically'],
    tags: ['academic', 'linguistics'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 20. paradigm — Idioms
  {
    id: 'seed-20-paradigm-idioms',
    dictionaryId: 'dict-idioms',
    headword: 'paradigm',
    language: 'en',
    phonetic: '/ˈpær.ə.daɪm/',
    partOfSpeech: 'collocation',
    aliases: ['paradigm shift'],
    senses: [
      {
        order: 1,
        definitionEn: 'paradigm shift — a fundamental change in underlying assumptions and practices, popularized by Thomas Kuhn in The Structure of Scientific Revolutions (1962).',
        definitionZh: 'paradigm shift：范式转移；根本性思维与方法变革（由科学哲学家托马斯·库恩提出）。',
        examples: [
          {
            en: 'Moving from single-volume books to instant cross-dictionary indexing triggered a paradigm shift for translators.',
            zh: '从单本纸质辞书转向即时多词典交叉索引，为译者带来了范式转移。',
          },
        ],
      },
    ],
    synonyms: ['sea-change', 'breakthrough'],
    antonyms: ['status-quo'],
    wordFamily: ['paradigmatic'],
    tags: ['collocations', 'academic'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 21. consensus — Tech
  {
    id: 'seed-21-consensus-tech',
    dictionaryId: 'dict-tech',
    headword: 'consensus',
    language: 'en',
    phonetic: '/kənˈsɛn.səs/',
    partOfSpeech: 'n. (Distributed Systems)',
    senses: [
      {
        order: 1,
        definitionEn: 'Agreement among multiple distributed nodes on a single ordered log or value despite message latency, crashes, or network partitions (e.g. Raft, Paxos, PBFT).',
        definitionZh: '分布式共识：在存在网络延迟、节点宕机或分区的情况下，多个副本节点就单一状态或日志顺序达成一致（如 Raft、Paxos）。',
        register: 'distributed systems',
        examples: [
          {
            en: 'Raft achieves crash-fault-tolerant consensus by requiring a majority quorum for every committed entry.',
            zh: 'Raft 通过要求每条已提交日志获得多数派法定人数投票来实现容错共识。',
          },
        ],
      },
    ],
    synonyms: ['quorum', 'agreement'],
    antonyms: ['split-brain', 'divergence'],
    wordFamily: ['consensual', 'consent'],
    tags: ['cs', 'distributed-systems'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 22. consensus — Oxford
  {
    id: 'seed-22-consensus-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'consensus',
    language: 'en',
    phonetic: '/kənˈsɛn.səs/',
    phoneticUk: '/kənˈsen.səs/',
    partOfSpeech: 'n.',
    senses: [
      {
        order: 1,
        definitionEn: 'General agreement or shared judgment reached by a group or scholarly community.',
        definitionZh: '共识；一致意见。',
        register: 'formal',
        examples: [
          {
            en: 'There is broad lexicographical consensus that corpus evidence should guide modern definitions.',
            zh: '词典学界普遍达成共识，认为现代释义应当以真实语料库为依据。',
          },
        ],
      },
    ],
    synonyms: ['accord', 'unanimity', 'concord'],
    antonyms: ['dissent', 'discord'],
    wordFamily: ['consensual', 'consent'],
    tags: ['academic'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 23. entropy — Tech
  {
    id: 'seed-23-entropy-tech',
    dictionaryId: 'dict-tech',
    headword: 'entropy',
    language: 'en',
    phonetic: '/ˈɛn.trə.pi/',
    partOfSpeech: 'n. (Physics / Info Theory)',
    aliases: ['entropic'],
    senses: [
      {
        order: 1,
        definitionEn: '(Information Theory) Shannon entropy H(X) = −∑ p(x) log₂ p(x): the expected bits of surprise or uncertainty in a random variable, setting the lossless compression limit.',
        definitionZh: '（信息论）香农熵：衡量随机变量平均不确定性或信息量的比特数，决定无损压缩的理论下限。',
        register: 'information theory',
        examples: [
          {
            en: 'A dictionary index with predictable sorted headwords has low entropy and compresses dramatically.',
            zh: '有序排列的词典词头索引信息熵较低，可获得极高的压缩比。',
          },
        ],
      },
      {
        order: 2,
        definitionEn: '(Thermodynamics) A measure of unavailable thermal energy and microscopic disorder in a closed physical system.',
        definitionZh: '（热力学）熵：封闭物理系统中微观无序程度与不可用能量的度量。',
        register: 'physics',
        examples: [
          {
            en: 'In an isolated system, total thermodynamic entropy never decreases.',
            zh: '在孤立系统中，热力学总熵永不减少。',
          },
        ],
      },
    ],
    synonyms: ['uncertainty', 'disorder'],
    antonyms: ['order', 'negentropy'],
    wordFamily: ['entropic', 'enthalpy'],
    tags: ['cs', 'physics', 'math'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 24. entropy — Etymology
  {
    id: 'seed-24-entropy-etymology',
    dictionaryId: 'dict-etymology',
    headword: 'entropy',
    language: 'en',
    phonetic: '/ˈɛn.trə.pi/',
    partOfSpeech: 'etym.',
    senses: [
      {
        order: 1,
        definitionEn: 'Coined in 1865 by German physicist Rudolf Clausius from Greek ἐν- (en-, "in") + τροπή (tropē, "transformation"), deliberately crafted to sound parallel to energy.',
        definitionZh: '1865年由德国物理学家克劳修斯创造，由希腊语 en-（在内）与 tropē（转化）构成，并刻意使其发音与 energy（能量）对称。中文「熵」字由胡刚复于1923年造字。',
        examples: [
          {
            en: 'Claude Shannon later adopted entropy in 1948 for information theory on John von Neumann’s witty advice.',
            zh: '1948年香农采纳冯·诺依曼的建议，将「熵」引入信息论领域。',
          },
        ],
      },
    ],
    synonyms: ['transformation'],
    antonyms: [],
    wordFamily: ['entropic', 'trope'],
    etymology: {
      summary: 'German Entropie (Clausius, 1865) from Greek en- ("inside") + tropē ("turning, transformation").',
      summaryZh: '克劳修斯1865年据希腊语「内在转化」构造德语 Entropie。',
      roots: [
        { stage: 'Greek Prefix', form: 'ἐν- (en-)', gloss: 'in, internal' },
        { stage: 'Greek Root', form: 'τροπή (tropē)', gloss: 'turning, transformation' },
        { stage: '19c. Physics', form: 'Entropie (1865)', gloss: 'transformation content' },
        { stage: 'Modern Usage', form: 'entropy', gloss: 'thermodynamic disorder; Shannon information bits' },
      ],
    },
    tags: ['greek-root', 'etymology', 'science'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 25. pragmatic — Oxford
  {
    id: 'seed-25-pragmatic-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'pragmatic',
    language: 'en',
    phonetic: '/præɡˈmæt.ɪk/',
    phoneticUk: '/præɡˈmæt.ɪk/',
    partOfSpeech: 'adj.',
    aliases: ['pragmatically', 'pragmatism'],
    senses: [
      {
        order: 1,
        definitionEn: 'Dealing with problems sensibly and realistically based on practical outcomes rather than rigid theoretical dogma.',
        definitionZh: '务实的；讲求实效的；重实践的。',
        register: 'formal',
        examples: [
          {
            en: 'A pragmatic architecture ships fast local lookup first and layers optional AI nuance on demand.',
            zh: '务实的架构会先做好极速本地查词，再按需叠加可选的 AI 语境辨析。',
          },
        ],
      },
    ],
    synonyms: ['practical', 'realistic', 'heuristic'],
    antonyms: ['dogmatic', 'idealistic'],
    wordFamily: ['pragmatically', 'pragmatism', 'pragmatics'],
    tags: ['academic', 'c1-c2'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 26. pragmatic — Bilingual
  {
    id: 'seed-26-pragmatic-bilingual',
    dictionaryId: 'dict-bilingual',
    headword: 'pragmatic',
    language: 'en',
    phonetic: '/præɡˈmæt.ɪk/',
    partOfSpeech: 'adj.',
    senses: [
      {
        order: 1,
        definitionEn: 'Focused on workable results; in linguistics, relating to how context shapes speaker meaning (pragmatics).',
        definitionZh: '务实的；实用主义的；（语言学）语用学的，关注语境如何塑造言外之意。',
        register: '英汉双解',
        examples: [
          {
            en: 'Understanding pragmatic register prevents learners from using overly literary words in casual chat.',
            zh: '理解语用语域能够避免学习者在日常聊天中误用过于书面化的词汇。',
          },
        ],
      },
    ],
    synonyms: ['practical', 'sensible'],
    antonyms: ['impractical'],
    wordFamily: ['pragmatism', 'pragmatics', 'pragmatically'],
    tags: ['bilingual', 'linguistics'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 27. idempotent — Tech
  {
    id: 'seed-27-idempotent-tech',
    dictionaryId: 'dict-tech',
    headword: 'idempotent',
    language: 'en',
    phonetic: '/ˌaɪ.dɛmˈpoʊ.tənt/',
    partOfSpeech: 'adj. (Math / API)',
    aliases: ['idempotency', 'idempotence'],
    senses: [
      {
        order: 1,
        definitionEn: 'Denoting an operation or HTTP request that produces the same resulting state whether applied once or repeated multiple times: f(f(x)) = f(x).',
        definitionZh: '幂等的：某项运算或接口请求执行一次与重复执行多次产生完全相同的结果状态，即 f(f(x)) = f(x)。',
        register: 'systems / API design',
        examples: [
          {
            en: 'Making dictionary imports idempotent guarantees that re-importing the same TSV file never duplicates entries.',
            zh: '让词典导入保持幂等性，可以确保重复导入同一份 TSV 文件时不会产生重复词条。',
          },
        ],
      },
    ],
    synonyms: ['repeatable', 'retry-safe'],
    antonyms: ['state-mutating'],
    wordFamily: ['idempotency', 'idempotence'],
    tags: ['cs', 'api', 'math'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 28. latency — Tech
  {
    id: 'seed-28-latency-tech',
    dictionaryId: 'dict-tech',
    headword: 'latency',
    language: 'en',
    phonetic: '/ˈleɪ.tən.si/',
    partOfSpeech: 'n. (Systems)',
    aliases: ['latencies', 'latent'],
    senses: [
      {
        order: 1,
        definitionEn: 'The elapsed delay between initiating a request and observing its first or complete response, typically tracked at p50, p95, and p99 tail percentiles.',
        definitionZh: '延迟；潜伏期：从发起请求到收到响应所经历的时间，系统工程中常以 p50、p95、p99 尾延迟衡量。',
        register: 'performance engineering',
        examples: [
          {
            en: 'Keeping dictionaries in local memory cuts search latency below two milliseconds.',
            zh: '将词典保存在本地内存中可将检索延迟压缩至两毫秒以内。',
          },
        ],
      },
    ],
    synonyms: ['delay', 'lag'],
    antonyms: ['immediacy'],
    wordFamily: ['latencies', 'latent'],
    tags: ['cs', 'performance'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 29. perennial — Oxford
  {
    id: 'seed-29-perennial-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'perennial',
    language: 'en',
    phonetic: '/pəˈrɛn.i.əl/',
    phoneticUk: '/pəˈren.i.əl/',
    partOfSpeech: 'adj. / n.',
    aliases: ['perennially', 'perennials'],
    senses: [
      {
        order: 1,
        definitionEn: 'Lasting or existing for a long or apparently infinite time; continually recurring across seasons or generations.',
        definitionZh: '经久不衰的；常年不断的；多年生的。',
        register: 'formal / botany',
        examples: [
          {
            en: 'Cross-referencing multiple dictionaries remains a perennial habit of careful translators.',
            zh: '交叉查阅多部词典依然是严谨译者经久不衰的习惯。',
          },
        ],
      },
    ],
    synonyms: ['enduring', 'lasting', 'abiding'],
    antonyms: ['ephemeral', 'transient'],
    wordFamily: ['perennially', 'annual'],
    tags: ['academic', 'c1-c2'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 30. transient — Oxford
  {
    id: 'seed-30-transient-oxford',
    dictionaryId: 'dict-oxford',
    headword: 'transient',
    language: 'en',
    phonetic: '/ˈtræn.zi.ənt/',
    phoneticUk: '/ˈtræn.zi.ənt/',
    partOfSpeech: 'adj. / n.',
    aliases: ['transiently', 'transience'],
    senses: [
      {
        order: 1,
        definitionEn: 'Lasting only for a short time; impermanent or briefly passing through a state.',
        definitionZh: '短暂的；暂时的；瞬态的（常用于描述网络断开、信号波动或过客）。',
        register: 'neutral / technical',
        examples: [
          {
            en: 'A transient connection drop never clears your local dictionaries or vocabulary notebook.',
            zh: '瞬时连接中断绝不会清除你的本地词典或生词本。',
          },
        ],
      },
    ],
    synonyms: ['ephemeral', 'temporary', 'fleeting'],
    antonyms: ['perennial', 'permanent'],
    wordFamily: ['transience', 'transiently', 'transit'],
    tags: ['academic', 'systems'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 31. 推敲 — Bilingual
  {
    id: 'seed-31-tuiqiao-bilingual',
    dictionaryId: 'dict-bilingual',
    headword: '推敲',
    language: 'zh',
    phonetic: '/tuī qiāo/',
    partOfSpeech: '动词 (v.)',
    aliases: ['tuiqiao', 'deliberate', 'polish wording'],
    senses: [
      {
        order: 1,
        definitionEn: 'To weigh words carefully; to deliberate over nuance, phrasing, or argument until every detail rings true.',
        definitionZh: '反复斟酌字句、措辞或事理，力求贴切精当。',
        register: '汉语核心词',
        examples: [
          {
            en: 'Good translation requires careful deliberation (推敲) across multiple reference dictionaries.',
            zh: '优秀的译文离不开在多部词典之间反复推敲字义。',
          },
        ],
      },
    ],
    synonyms: ['斟酌', '琢磨', 'deliberate'],
    antonyms: ['草率'],
    wordFamily: ['推敲字句', '反复推敲'],
    tags: ['chinese', 'literary', 'bilingual'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 32. 推敲 — Etymology
  {
    id: 'seed-32-tuiqiao-etymology',
    dictionaryId: 'dict-etymology',
    headword: '推敲',
    language: 'zh',
    phonetic: '/tuī qiāo/',
    partOfSpeech: '典故溯源',
    aliases: ['tuiqiao'],
    senses: [
      {
        order: 1,
        definitionEn: 'Originates from Tang dynasty poet Jia Dao (贾岛), who rode a donkey mulling over whether his line should read "The monk pushes (推) the moonlit gate" or "knocks (敲) on the moonlit gate." Passing literary master Han Yu advised "敲" (knock) for its vivid nocturnal sound.',
        definitionZh: '典出唐代诗人贾岛赴京途中吟诗「鸟宿池边树，僧推月下门」，犹豫用「推」还是用「敲」，不慎冲撞京兆尹韩愈仪仗；韩愈沉吟后称「敲字佳」，以静夜敲门声反衬幽静，后世遂以「推敲」喻斟酌文字。',
        examples: [
          {
            en: '「鸟宿池边树，僧敲月下门。」— Jia Dao (贾岛), Tang Dynasty',
            zh: '「鸟宿池边树，僧敲月下门。」—— 唐·贾岛《题李凝幽居》',
          },
        ],
      },
    ],
    synonyms: ['斟酌'],
    antonyms: [],
    wordFamily: ['僧推月下门', '僧敲月下门'],
    etymology: {
      summary: 'Tang Dynasty anecdote of poet Jia Dao (贾岛) & Han Yu (韩愈) weighing 推 (push) vs 敲 (knock).',
      summaryZh: '唐代贾岛与韩愈论诗定字典故：「推」与「敲」一字之师。',
      roots: [
        { stage: '初稿字眼', form: '推 (tuī)', gloss: 'push open silently' },
        { stage: '韩愈点睛', form: '敲 (qiāo)', gloss: 'knock — evokes night stillness' },
        { stage: '现代引申', form: '推敲 (tuīqiāo)', gloss: 'weigh phrasing and nuance with care' },
      ],
    },
    tags: ['chinese', 'etymology', 'tang-poetry'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 33. 破釜沉舟 — Idioms
  {
    id: 'seed-33-pofuchenzhou-idioms',
    dictionaryId: 'dict-idioms',
    headword: '破釜沉舟',
    language: 'zh',
    phonetic: '/pò fǔ chén zhōu/',
    partOfSpeech: '成语 (idiom)',
    aliases: ['pofuchenzhou', 'burn one’s boats', 'cross the Rubicon'],
    senses: [
      {
        order: 1,
        definitionEn: 'Literally "smash the cauldrons and sink the boats" — commit completely with no retreat, equivalent to "burn one’s boats" or "cross the Rubicon."',
        definitionZh: '比喻下定决心，不顾一切、断绝退路地干到底。出自《史记·项羽本纪》，项羽渡漳河救赵时令士卒沉船破釜、仅携三日口粮，大破秦军。',
        register: '汉语成语',
        examples: [
          {
            en: 'They burned their boats (破釜沉舟) and rewrote the entire indexing core from scratch.',
            zh: '团队破釜沉舟，彻底重写了整个索引核心引擎。',
          },
        ],
      },
    ],
    synonyms: ['背水一战', '义无反顾', 'cross the Rubicon'],
    antonyms: ['犹豫不决', '瞻前顾后'],
    wordFamily: ['项羽', '巨鹿之战'],
    tags: ['chinese', 'idioms', 'history'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 34. 侘寂 — Bilingual
  {
    id: 'seed-34-wabisabi-bilingual',
    dictionaryId: 'dict-bilingual',
    headword: '侘寂',
    language: 'ja',
    phonetic: '/wa.bi sa.bi/ · わびさび',
    partOfSpeech: '名詞 (n. · Aesthetic)',
    aliases: ['wabi-sabi', 'wabisabi', 'わびさび', 'chaji'],
    senses: [
      {
        order: 1,
        definitionEn: 'Traditional Japanese aesthetic centered on embracing transience, modest simplicity, natural weathering, and quiet beauty in imperfection.',
        definitionZh: '侘寂（わびさび）：日本传统美学理念，欣赏质朴、残缺、岁月沉淀与无常流转中的幽微之美。常与 ephemeral（短暂之美）相呼应。',
        register: '日本語 · Aesthetic',
        examples: [
          {
            en: 'Hand-thrown tea bowls repaired with gold lacquer embody the serene ethos of wabi-sabi (侘寂).',
            zh: '以金缮修复的手作茶碗，正是侘寂美学从容之境的写照。',
          },
        ],
      },
    ],
    synonyms: ['ephemeral', 'simplicity', '物の哀れ'],
    antonyms: ['ornate', 'opulence'],
    wordFamily: ['侘び', '寂び', '金継ぎ'],
    tags: ['japanese', 'aesthetics', 'bilingual'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 35. 木漏れ日 — Bilingual
  {
    id: 'seed-35-komorebi-bilingual',
    dictionaryId: 'dict-bilingual',
    headword: '木漏れ日',
    language: 'ja',
    phonetic: '/ko.mo.re.bi/ · こもれび',
    partOfSpeech: '名詞 (n.)',
    aliases: ['komorebi', 'こもれび', 'dappled sunlight'],
    senses: [
      {
        order: 1,
        definitionEn: 'Sunlight dappled and streaming delicately through the canopy of leaves in a forest or grove.',
        definitionZh: '叶隙日光（こもれび）：透过摇曳树叶缝隙洒落在地面上的斑驳阳光，是日语中极具画面感的复合词（木 + 漏れる + 日）。',
        register: '日本語 · Literary',
        examples: [
          {
            en: 'Reading beside the courtyard window, we watched the komorebi (木漏れ日) dance across open pages.',
            zh: '坐在庭院窗边翻书，看斑驳的木漏れ日在书页间轻盈跃动。',
          },
        ],
      },
    ],
    synonyms: ['dappled sunlight', 'sunbeams'],
    antonyms: [],
    wordFamily: ['木', '漏れる', '日'],
    tags: ['japanese', 'literary', 'untranslatable'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
  // 36. burn the midnight oil — Idioms
  {
    id: 'seed-36-midnight-oil-idioms',
    dictionaryId: 'dict-idioms',
    headword: 'burn the midnight oil',
    language: 'en',
    phonetic: '/bɜːrn ðə ˈmɪd.naɪt ɔɪl/',
    partOfSpeech: 'idiom',
    aliases: ['midnight oil', '焚膏继晷'],
    senses: [
      {
        order: 1,
        definitionEn: 'To read, study, or work diligently late into the night — first recorded in 1635 by English poet Francis Quarles, evoking pre-electric oil lamps.',
        definitionZh: '挑灯夜读；开夜车；焚膏继晷。源自17世纪电灯普及前燃灯苦读的意象。',
        register: 'idiom',
        examples: [
          {
            en: 'Scholars burned the midnight oil comparing Greek etymologies across five reference volumes.',
            zh: '学者们挑灯夜读，在五部工具书之间逐一比对希腊语词源。',
          },
        ],
      },
    ],
    synonyms: ['pull an all-nighter', '焚膏继晷'],
    antonyms: ['call it a day'],
    wordFamily: ['midnight'],
    tags: ['idioms', 'study'],
    createdAt: SEED_DATE,
    origin: 'builtin',
  },
];

export const SEED_NOTEBOOK: readonly NotebookItem[] = [
  {
    headword: 'ephemeral',
    canonicalKey: 'ephemeral',
    note: 'Compare with transient (technical) and perennial (antonym). Root: Greek epi + hemera.',
    tags: ['literary', 'greek-root'],
    savedAt: '2026-02-10T10:30:00.000Z',
  },
  {
    headword: '推敲',
    canonicalKey: '推敲',
    note: '唐·贾岛「僧推/敲月下门」典故，精准对应英文 weigh one’s words / polish phrasing。',
    tags: ['chinese', 'literary'],
    savedAt: '2026-02-11T14:15:00.000Z',
  },
  {
    headword: '侘寂',
    canonicalKey: '侘寂',
    note: 'Wabi-sabi: serene beauty in impermanence and natural patina.',
    tags: ['japanese', 'aesthetics'],
    savedAt: '2026-02-12T08:45:00.000Z',
  },
];

export const SEED_HISTORY: readonly HistoryItem[] = [
  {
    headword: 'ephemeral',
    query: 'ephemeral',
    lookedUpAt: '2026-02-12T09:00:00.000Z',
  },
  {
    headword: 'matrix',
    query: 'matrices',
    lookedUpAt: '2026-02-12T08:52:00.000Z',
  },
  {
    headword: 'run',
    query: 'running',
    lookedUpAt: '2026-02-12T08:40:00.000Z',
  },
  {
    headword: '推敲',
    query: '推敲',
    lookedUpAt: '2026-02-12T08:30:00.000Z',
  },
];

export function createInitialWorkspaceState(): GoldenDictWorkspaceState {
  return {
    schemaVersion: 1,
    dictionaries: BUILTIN_DICTIONARIES.map((d) => ({ ...d })),
    entries: SEED_ENTRIES.map((e) => ({ ...e })),
    notebook: SEED_NOTEBOOK.map((n) => ({ ...n })),
    history: SEED_HISTORY.map((h) => ({ ...h })),
    uiLocale: 'en',
    theme: 'auto',
  };
}
