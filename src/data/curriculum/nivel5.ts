import type { CourseModule } from '../courseData';
import { N5_BANCADA_CRITICA_LESSON } from './phase12Lessons';
import type { CurriculumLevel } from './types';

const N5_MODULES: CourseModule[] = [
  {
    id: 'n5-m1',
    levelId: 'n5',
    number: 1,
    title: 'Vocabulário por Frequência, Raízes e Formação',
    subtitle: 'Nível 5 · Módulo 1 · Dos 50+× aos Hapax Legomena',
    description:
      'Estratégia estatística para ler sem dicionário: frequência, famílias de raízes, sufixos nominais/verbais, falsos amigos e campos semânticos.',
    release: '1.0.0',
    lessons: [
      {
        id: 'n5-m1-l1',
        moduleId: 'n5-m1',
        levelId: 'n5',
        code: '5.1',
        title: 'Frequência Lexical: 50+×, 10–49× e Hapax Legomena',
        durationMin: 14,
        summary:
          'Por que aprender vocabulário em ordem alfabética é ineficiente: cerca de 320 palavras que ocorrem 50+× cobrem ~80% das ocorrências do NT.',
        keyPoints: [
          {
            title: 'Lei de Zipf aplicada ao NT',
            greekExample: 'ὁ (19.870×) · καί (9.153×) · θεός (1.317×) · λόγος (330×)',
            detail:
              'O NT (SBLGNT) tem ~137.700 tokens e ~5.390 lemas. Dominar primeiro os 50+× (Núcleo), depois 20–49× e 10–19× maximiza a fluência por hora estudada.',
          },
          {
            title: 'Hapax vs. Dis Legomena',
            greekExample: 'θεόπνευστος (2Tm 3:16, 1×) · χρηστεύομαι (1Co 13:4, 1×) · ἐπιούσιος (Mt 6:11 / Lc 11:3, 2×)',
            detail:
              'Hapax legomenon = ocorre 1× no NT (não necessariamente 1× em todo o grego antigo!). No caderno SM-2, filtre por tier "hapax" para estudá-los isoladamente.',
          },
          {
            title: 'Revisão em contexto real',
            greekExample: 'ἀπαύγασμα (Hb 1:3) · ὑπόστασις (Hb 1:3; 11:1)',
            detail:
              'Palavras raras fixam-se melhor ancoradas ao versículo exato onde ocorrem do que em listas isoladas.',
          },
        ],
        interactiveType: 'syntax_lab',
        vocabStrongs: ['G3439', 'G5541', 'G1967', 'G541', 'G5287'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n5m1l1-1',
            question: 'O que significa tecnicamente "hapax legomenon" nos estudos do NT?',
            options: [
              'Palavra que só existe uma vez em toda a língua grega antiga',
              'Lema que ocorre apenas uma vez no corpus do Novo Testamento',
              'Verbo sem aoristo',
              'Palavra emprestada do latim',
            ],
            correctIndex: 1,
            explanation:
              'Hapax é relativo ao corpus: θεόπνευστος ocorre 1× no NT, mas aparece fora dele (ex.: literatura helenística posterior).',
          },
          {
            id: 'q-n5m1l1-2',
            question: 'Quantas vezes "ἐπιούσιος" (Mt 6:11 / Lc 11:3) ocorre no NT?',
            options: ['1× (hapax)', '2× (dis legomenon)', '50×', 'Nenhuma'],
            correctIndex: 1,
            explanation: 'Ocorre em Mt 6:11 e Lc 11:3: é dis legomenon no NT.',
          },
          {
            id: 'q-n5m1l1-3',
            question: 'Aproximadamente que proporção das ocorrências (tokens) do NT é coberta pelos lemas com frequência 50+×?',
            options: ['~10%', '~35%', '~80%', '100%'],
            correctIndex: 2,
            explanation:
              'Pouco mais de 300 lemas de alta frequência cobrem cerca de 80% de todas as palavras do texto.',
          },
        ],
      },
      {
        id: 'n5-m1-l2',
        moduleId: 'n5-m1',
        levelId: 'n5',
        code: '5.2',
        title: 'Sufixos Produtivos e Composição de Palavras',
        durationMin: 14,
        summary:
          'Leia palavras que nunca viu decompondo sufixos de agente (-τής/-τωρ), ação (-σις/-μος), resultado (-μα), qualidade (-σύνη/-ία) e verbos factitivos (-όω/-ίζω).',
        keyPoints: [
          {
            title: 'Ação (-σις / -μος) vs. Resultado (-μα)',
            greekExample: 'κρίσις (ato de julgar) · ῥῆμα (coisa dita) · βάπτισμα (resultado/rito de batizar)',
            detail:
              'Substantivos em -μα derivados de verbos denotam o RESULTADO/efeito do processo verbal; -σις/-μος denotam a ação ou processo.',
          },
          {
            title: 'Agente (-τής, -τωρ) e Abstratos (-σύνη, -ότης, -ία)',
            greekExample: 'σωτήρ (salvador) · προφήτης · δικαιοσύνη (justiça) · ἁγιωσύνη (santidade)',
            detail:
              '-της/-τωρ marcam quem pratica a ação; -σύνη e -ότης expressam qualidade moral ou estado abstrato.',
          },
          {
            title: 'Verbos em -όω, -ίζω, -άζω, -εύω',
            greekExample: 'δικαιόω (declarar justo) · ἁγιάζω (santificar) · βασιλεύω (reinar)',
            detail:
              '-όω geralmente é factitivo/causativo ("tornar X" ou "considerar X"); -ίζω/-άζω exprimem atividade efetiva; -εύω indica exercício de função/ofício.',
          },
        ],
        interactiveType: 'nominal_table',
        vocabStrongs: ['G37', 'G1319', 'G3686'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n5m1l2-1',
            question: 'O sufixo nominal -μα (como em πνεῦμα, ῥῆμα, βάπτισμα) indica tipicamente:',
            options: [
              'A pessoa que pratica a ação',
              'O resultado ou produto da ação verbal',
              'Negação',
              'Tempo futuro',
            ],
            correctIndex: 1,
            explanation: '-μα forma substantivos neutros de 3ª declinação (-ματος) que designam o resultado/produto.',
          },
          {
            id: 'q-n5m1l2-2',
            question: 'Qual sufixo verbal costuma ter sentido factitivo/causativo ("tornar ou declarar X")?',
            options: ['-μι', '-σκω', '-όω', '-εῖν'],
            correctIndex: 2,
            explanation: 'Ex.: δικαιόω (declarar/reconhecer como justo), ἱλάσκομαι não; δοξάζω (-άζω = glorificar).',
          },
          {
            id: 'q-n5m1l2-3',
            question: 'Em "δικαιοσύνη", a raiz δικαιο- + sufixo -σύνη forma:',
            options: ['Um agente pessoal', 'Um substantivo abstrato de qualidade/estado', 'Um advérbio', 'Um particípio'],
            correctIndex: 1,
            explanation: '-σύνη cria substantivos abstratos femininos de 1ª declinação (δικαιοσύνη, ἁγιωσύνη).',
          },
        ],
      },
      {
        id: 'n5-m1-l3',
        moduleId: 'n5-m1',
        levelId: 'n5',
        code: '5.3',
        title: 'Campos Semânticos, Sinônimos e Falsos Amigos',
        durationMin: 13,
        summary:
          'Por que traduzir sempre λόγος e ῥῆμα do mesmo modo apaga nuances — e armadilhas clássicas entre o grego clássico, a Koiné e o português moderno.',
        keyPoints: [
          {
            title: 'Sinônimos não são intercambiáveis em todo contexto',
            greekExample: 'ἀγάπη / φιλία / ἔρως · οἶδα / γινώσκω · νέος / καινός',
            detail:
              'νέος = novo em tempo/idade (jovem, recente); καινός = novo em qualidade/natureza (inedito, renovado — καινὴ διαθήκη).',
          },
          {
            title: 'Mudança semântica do clássico para a Koiné',
            greekExample: 'δαιμόνιον · ἁμαρτία · σκανδαλίζω · παράκλητος',
            detail:
              'δαιμόνιον no clássico podia ser divindade neutra/benéfica; no NT designa espírito impuro/maligno. Não imponha o sentido de Homero ao NT sem verificar o uso koiné.',
          },
          {
            title: 'Falsos amigos luso-gregos',
            greekExample: 'ἐξουσία (autoridade, não só "força") · μυστήριον (segredo revelado, não "enigma insolúvel") · γυμνάζω (exercitar, originou "ginásio")',
            detail:
              'Translitar uma palavra grega para o português (paráclito, mistério, apologia) não traduz seu sentido no século I.',
          },
        ],
        interactiveType: 'syntax_lab',
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n5m1l3-1',
            question: 'Qual par distingue "novo no tempo/recente" de "novo em qualidade/essência"?',
            options: [
              'νέος (tempo) vs. καινός (qualidade)',
              'καινός (tempo) vs. νέος (qualidade)',
              'ἀγαθός vs. καλός',
              'μέγας vs. πολύς',
            ],
            correctIndex: 0,
            explanation: 'νέος contrasta com velho em idade; καινός com desgastado/antigo em natureza (cf. 2Co 5:17).',
          },
          {
            id: 'q-n5m1l3-2',
            question: 'No uso neotestamentário, μυστήριον refere-se sobretudo a:',
            options: [
              'Um rito pagão incompreensível apenas',
              'Um plano divino antes oculto e agora revelado em Cristo',
              'Uma charada sem solução',
              'Um erro de cópia',
            ],
            correctIndex: 1,
            explanation:
              'Em Paulo (ex.: Rm 16:25; Ef 3:3–6), μυστήριον é o segredo de Deus agora desvendado pelo evangelho.',
          },
          {
            id: 'q-n5m1l3-3',
            question: 'Qual é o perigo exegético de usar apenas o dicionário de grego clássico para o NT?',
            options: [
              'Nenhum: a língua nunca mudou',
              'Ignorar mudanças semânticas ocorridas entre o séc. V a.C. e o séc. I d.C.',
              'O clássico não tem artigos',
              'O clássico usa apenas hebraico',
            ],
            correctIndex: 1,
            explanation:
              'Séculos de uso internacional (Koiné) alteraram sentidos de vários vocábulos; léxicos do NT (BDAG, Louw-Nida) pesam o uso helenístico.',
          },
        ],
      },
    ],
  },
  {
    id: 'n5-m2',
    levelId: 'n5',
    number: 2,
    title: 'Introdução à Crítica Textual e Manuscritos',
    subtitle: 'Nível 5 · Módulo 2 · Nomina Sacra, Siglas e Variantes',
    description:
      'Como o texto do NT foi transmitido, abreviações sagradas (θς, κς, πνα), principais papiros e unciais, erros de cópia e avaliação de variantes.',
    release: '1.0.0',
    lessons: [
      {
        id: 'n5-m2-l1',
        moduleId: 'n5-m2',
        levelId: 'n5',
        code: '5.4',
        title: 'Nomina Sacra, Papiros e Siglas dos Manuscritos',
        durationMin: 15,
        summary:
          'Aprenda a ler θς, κς, ἰησ, χρς, πνα com sobrebarra nos códices e reconheça 𝔓⁴⁵, 𝔓⁵², 𝔓⁷⁵, א, A, B, C, D, W, Θ e o texto bizantino.',
        keyPoints: [
          {
            title: 'Nomina Sacra (nomes sagrados contraídos)',
            greekExample: 'θεός → θς (gen. θυ) · κύριος → κς · Ἰησοῦς → ις/ιης · Χριστός → χς · πνεῦμα → πνα · σταυρός → στς',
            detail:
              'Escribas cristãos escreviam a primeira e a última letra (contração) ou as extremas do tema (suspensão) com uma linha horizontal sobre as letras.',
          },
          {
            title: 'Siglas: Papiros (𝔓), Unciais (א, A, B...) e Minúsculos',
            greekExample: '𝔓⁵² (c. 125–150 d.C., Jo 18) · 𝔓⁴⁶ (Paulinas, c. 200) · 𝔓⁷⁵ (Lc/Jo) · א (Sinaítico, séc. IV) · B (Vaticano, séc. IV)',
            detail:
              '𝔓 + número sobrescrito = papiro. Unciais em maiúsculas: letras latinas maiúsculas (A, B, C, D...) ou 01, 02... (א = 01). Minúsculos: algarismos simples (33, 565, 1739). Lecionários: 𝓁.',
          },
          {
            title: 'Famílias textuais (modelo histórico)',
            greekExample: 'Alexandrina (𝔓⁷⁵, B, א) · Ocidental (D em Atos/Ev.) · Bizantina/Byz (maioria tardia)',
            detail:
              'A edição crítica moderna (SBLGNT/NA28/THGNT) avalia cada variante por evidência externa (data, qualidade e dispersão dos testemunhos) e interna (hábitos do escriba e do autor).',
          },
        ],
        interactiveType: 'syntax_lab',
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n5m2l1-1',
            question: 'Num códice, a sequência ΘΣ com uma barra horizontal por cima representa:',
            options: ['Um numeral (29)', 'Nomen sacrum contraído de θεός (acusativo θεόν → ΘΝ, nominativo ΘΣ)', 'O nome de Tomé', 'Uma nota musical'],
            correctIndex: 1,
            explanation:
              'ΘΣ é a contração (primeira + última letra) de ΘΕΟΣ no nominativo singular; no genitivo aparece ΘΥ (θεοῦ).',
          },
          {
            id: 'q-n5m2l1-2',
            question: 'O que o símbolo 𝔓⁷⁵ identifica no aparato crítico?',
            options: [
              'A página 75 do Textus Receptus',
              'O Papiro 75 (Bodmer XIV-XV), testemunho antigo de Lucas e João',
              'O Salmo 75',
              'Um lecionário do séc. XV',
            ],
            correctIndex: 1,
            explanation: '𝔓 indica manuscrito em papiro; o sobrescrito é o número oficial da lista Gregory-Aland.',
          },
          {
            id: 'q-n5m2l1-3',
            question: 'Qual sigla designa o Códice Sinaítico (séc. IV)?',
            options: ['A', 'א (ou 01)', 'W', 'Byz'],
            correctIndex: 1,
            explanation:
              'א (Álefe hebraico, também numerado 01) é o Sinaítico; A (02) é o Alexandrino; B (03) é o Vaticano.',
          },
        ],
      },
      {
        id: 'n5-m2-l2',
        moduleId: 'n5-m2',
        levelId: 'n5',
        code: '5.5',
        title: 'Erros de Cópia e Grandes Variantes do NT',
        durationMin: 16,
        summary:
          'Homoioteleuton, dito/haplografia, itacismo copístico e harmonização aplicados a 1Tm 3:16 (θεός vs. ὅς), Mc 16:9–20, Jo 7:53–8:11 e 1Jo 5:7–8.',
        keyPoints: [
          {
            title: 'Erros involuntários comuns',
            greekExample: 'homoioteleuton (saltar entre finais iguais) · haplografia (escrever 1× o que era 2×) · ditografia (2× o que era 1×) · confusão ΘΣ ↔ ΟΣ',
            detail:
              'Em unciais sem espaços, ΘΣ com barra (θεός) e ΟΣ (quem) diferem por pequenos traços dentro de Θ/Ο — exatamente a cruz de 1Tm 3:16.',
          },
          {
            title: 'Erros intencionais: harmonização e expansão litúrgica',
            greekExample: 'Pai Nosso em Lc 11 assimilado a Mt 6 · Vírgula Joanina (1Jo 5:7–8)',
            detail:
              'Escribas tendiam a harmonizar passagens paralelas (Sinóticos, Salmos) e aclarar ambiguidades. A *lectio difficilior* (leitura mais difícil, desde que não seja disparate) costuma ser preferida.',
          },
          {
            title: 'As quatro variantes clássicas',
            greekExample: '1Tm 3:16 · Mc 16:9–20 · Jo 7:53–8:11 (Perícope da Adúltera) · 1Jo 5:7–8',
            detail:
              'Mc 16:9–20 e Jo 7:53–8:11 faltam nos mais antigos testemunhos alexandrinos (א, B; 𝔓⁶⁶/⁷⁵ para Jo). A Vírgula Joanina não consta de nenhum manuscrito grego anterior ao séc. XIV (inserção tardia do latim).',
          },
        ],
        interactiveType: 'syntax_lab',
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n5m2l2-1',
            question: 'O que é *homoioteleuton*?',
            options: [
              'Repetir a mesma palavra duas vezes por engano',
              'O olho do escriba saltar de um final de palavra para outro idêntico, omitindo o trecho intermediário',
              'Traduzir do latim para o grego',
              'Mudar a ordem das palavras de propósito',
            ],
            correctIndex: 1,
            explanation:
              '"Final semelhante": quando duas linhas terminam com letras iguais, o copista retoma na segunda, saltando o conteúdo entre elas.',
          },
          {
            id: 'q-n5m2l2-2',
            question: 'A variante de 1Tm 3:16 (ΘΣ "Deus" vs. ΟΣ "quem") é facilitada paleograficamente por:',
            options: [
              'Uso de nomina sacra em escrita uncial contínua',
              'Uso de minúsculas cursivas do séc. XVIII',
              'Tradução do copta',
              'Ausência de alfabeto grego',
            ],
            correctIndex: 0,
            explanation:
              'Em uncial, ΘΣ (nomen sacrum) e ΟΣ diferem por dois traços internos da letra Θ/Ο e a barra supralinear.',
          },
          {
            id: 'q-n5m2l2-3',
            question: 'Qual é o veredito da crítica textual sobre 1Jo 5:7–8 ("três que dão testemunho no céu...")?',
            options: [
              'Está em 𝔓⁵²',
              'Ausente dos manuscritos gregos antigos; entrou tardiamente a partir da tradição latina',
              'É a leitura original do Sinaítico',
              'Consta em todos os papiros do séc. II',
            ],
            correctIndex: 1,
            explanation:
              'A chamada *Comma Johanneum* não aparece em nenhum manuscrito grego antes do séc. XIV (exceto glosas marginais traduzidas do latim).',
          },
        ],
      },
      N5_BANCADA_CRITICA_LESSON,
    ],
  },
  {
    id: 'n5-m3',
    levelId: 'n5',
    number: 3,
    title: 'Leitura da Septuaginta (LXX)',
    subtitle: 'Nível 5 · Módulo 3 · Grego de tradução e hebraísmos',
    description:
      'Particularidades do grego da LXX: καὶ ἐγένετο, infinitivo cognato, ἐν τῷ + infinitivo, plural οὐρανοί e numeração dos Salmos (LXX vs. TM).',
    release: '1.0.0',
    lessons: [
      {
        id: 'n5-m3-l1',
        moduleId: 'n5-m3',
        levelId: 'n5',
        code: '5.6',
        title: 'Hebraísmos da LXX e Numeração dos Salmos',
        durationMin: 15,
        summary:
          'Reconheça sintaxe hebraica vestida de grego — e entenda por que o Salmo 23 da Bíblia portuguesa é o Salmo 22 na Septuaginta.',
        keyPoints: [
          {
            title: 'καὶ ἐγένετο ... καὶ (vav consecutivo)',
            greekExample: 'καὶ ἐγένετο ... ἦλθεν · Lc 5:1 (Ἐγένετο δὲ ...)',
            detail:
              'Calque do hebraico *wayehi*: introduz nova cena narrativa sem tradução literal pesada ("e aconteceu que..."). Muito frequente em Lucas.',
          },
          {
            title: 'Infinitivo absoluto cognato e ἐν τῷ + Infinitivo',
            greekExample: 'θανάτῳ ἀποθανῇ / ζωῇ ζήσεται · ἐν τῷ εἶναι αὐτόν ("enquanto ele estava")',
            detail:
              'O infinitivo cognato dativo reforça solenemente o verbo ("certamente morrerás"). ἐν τῷ + infinitivo presente traduz o infinitivo constructo hebraico com בְּ (tempo simultâneo).',
          },
          {
            title: 'οὐρανοί no plural e Salmos LXX ≠ TM',
            greekExample: 'ὁ θεὸς τῶν οὐρανῶν · Ψαλμός 22 LXX = Salmo 23 TM',
            detail:
              'Hebraico shamayim é dual/plural → οὐρανοί. Na LXX, os Salmos 9 e 10 do TM formam o Sl 9; daí até 147 há deslocamento: em geral LXX = TM − 1 (Sl 22 LXX = Sl 23 TM; Sl 50 LXX = Sl 51 TM; Sl 113 LXX = Sl 114–115 TM).',
          },
        ],
        interactiveType: 'syntax_lab',
        readingVerseIds: ['MAT.5.3', 'MAT.6.9'],
        vocabStrongs: ['G3772', 'G1096'],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n5m3l1-1',
            question: 'Na LXX, a expressão "ἐν τῷ + infinitivo presente" (ex.: ἐν τῷ λαλεῖν αὐτόν) geralmente equivale a:',
            options: [
              'Finalidade futura ("para que fale amanhã")',
              'Ação simultânea ("enquanto ele falava / ao falar")',
              'Negação categórica',
              'Imperativo',
            ],
            correctIndex: 1,
            explanation:
              'Reflete a construção hebraica de tempo contemporâneo ao verbo principal: "enquanto / quando".',
          },
          {
            id: 'q-n5m3l1-2',
            question: 'O Salmo 51 ("Miserere mei, Deus") da Bíblia hebraica/portuguesa corresponde a qual número na LXX?',
            options: ['Salmo 51', 'Salmo 50', 'Salmo 52', 'Salmo 49'],
            correctIndex: 1,
            explanation:
              'Pela fusão dos Sl 9–10 do TM no Sl 9 da LXX, a numeração da LXX fica uma unidade atrás entre os Sl 10 e 147.',
          },
          {
            id: 'q-n5m3l1-3',
            question: 'Por que "οἱ οὐρανοί" aparece tantas vezes no plural na LXX e em Mateus?',
            options: [
              'Porque os judeus criam em sete deuses',
              'Reflete a forma plural/dual do hebraico shamayim',
              'Porque οὐρανός não tem singular em grego',
              'Erro de tradução moderno',
            ],
            correctIndex: 1,
            explanation: 'É um hebraísmo lexical morfológico: o hebraico não usa singular para "céu".',
          },
        ],
      },
    ],
  },
  {
    id: 'n5-m4',
    levelId: 'n5',
    number: 4,
    title: 'Pais Apostólicos e Grego Cristão Primitivo',
    subtitle: 'Nível 5 · Módulo 4 · 1 Clemente, Didaquê, Inácio e Hermas',
    description:
      'Transição do NT para a literatura cristã do séc. I–II: vocabulário eclesiástico, estilo helenístico de 1 Clemente e simplicidade narrativa da Didaquê.',
    release: '1.0.0',
    lessons: [
      {
        id: 'n5-m4-l1',
        moduleId: 'n5-m4',
        levelId: 'n5',
        code: '5.7',
        title: 'Lendo 1 Clemente e a Didaquê no Original',
        durationMin: 15,
        summary:
          'Compare o período helenístico elaborado da oração de 1 Clemente (1 Clem 59–61) com o estilo semítico catequético das "Duas Vias" na Didaquê 1–6.',
        keyPoints: [
          {
            title: '1 Clemente (c. 96 d.C.): grego helenístico culto',
            greekExample: 'ὁ δημιουργὸς ... τῶν ἁπάντων · παρακαλοῦμεν · ὑποταγήναι',
            detail:
              'Períodos longos com particípios encadeados e vocabulário filosófico/político grego (εὔτακτος, δημιουργός, πολιτεύομαι), citando extensamente a LXX.',
          },
          {
            title: 'Didaquê (séc. I–II): catequese judaico-cristã',
            greekExample: 'Ὁδοὶ δύο εἰσί, μία τῆς ζωῆς καὶ μία τοῦ θανάτου (Did. 1:1)',
            detail:
              'Paralelismo semítico ("Caminho da Vida / Caminho da Morte"), imperativos e futuros com valor imperatival (ἀγαπήσεις = "amarás").',
          },
          {
            title: 'Inácio de Antioquia e o Pastor de Hermas',
            greekExample: 'ἐπίσκοπος, πρεσβύτερος, διάκονος · ἁγιότης · μετάνοια',
            detail:
              'Inácio usa vocabulário cristológico denso e metáforas médicas (φάρμακον ἀθανασίας); Hermas escreve num grego popular rico em visões e parábolas.',
          },
        ],
        interactiveType: 'syntax_lab',
        syntaxCases: [
          {
            category: 'Didaquê 1:1 — genitivo de conteúdo',
            greek: 'Ὁδοὶ δύο εἰσί, μία τῆς ζωῆς καὶ μία τοῦ θανάτου',
            ref: 'Did. 1:1',
            translation: 'Dois caminhos há: um da vida e um da morte',
            exegeticalNote:
              'Construção nominal com εἰμί + dois genitivos que qualificam o destino de cada caminho; paralelismo antitético típico da sabedoria judaica.',
          },
          {
            category: 'Futuro indicativo imperatival (Dt 6:5 LXX / Did. 1:2)',
            greek: 'ἀγαπήσεις τὸν θεόν σου',
            ref: 'Did. 1:2',
            translation: 'Amarás o teu Deus',
            exegeticalNote:
              'Calque do imperfeito hebraico usado no Decálogo: futuro indicativo com força de mandamento absoluto.',
          },
        ],
        release: '1.0.0',
        quiz: [
          {
            id: 'q-n5m4l1-1',
            question: 'Em "ἀγαπήσεις τὸν θεόν σου" (Did. 1:2 / Lv 19:18 LXX), qual é o valor do futuro indicativo?',
            options: [
              'Previsão hipotética ("talvez ames")',
              'Imperatival: mandamento solene ("Amarás!"), calque do uso legal hebraico',
              'Optativo de desejo',
              'Pergunta retórica',
            ],
            correctIndex: 1,
            explanation: 'O futuro indicativo imperatival é marca do grego bíblico/catequético em leis e máximas.',
          },
          {
            id: 'q-n5m4l1-2',
            question: 'Qual obra patrística primitiva se distingue por períodos helenísticos longos e vocabulário de ordem cósmica/política?',
            options: ['Didaquê', '1 Clemente', 'Evangelho de Tomé (copta)', 'Atos de Paulo apenas'],
            correctIndex: 1,
            explanation: '1 Clemente (carta da igreja de Roma a Corinto, c. 96 d.C.) emprega prosa helenística elaborada.',
          },
          {
            id: 'q-n5m4l1-3',
            question: 'As "Duas Vias" na Didaquê 1:1 referem-se a:',
            options: [
              'Vida vs. Morte',
              'Roma vs. Jerusalém',
              'Água quente vs. fria',
              'Judeus vs. gregos etnicamente',
            ],
            correctIndex: 0,
            explanation: 'μία τῆς ζωῆς καὶ μία τοῦ θανάτου ("um da vida e um da morte").',
          },
        ],
      },
    ],
  },
];

export const NIVEL_5: CurriculumLevel = {
  id: 'n5',
  number: 5,
  title: 'Crítica Textual, Léxico e Leitura Fluente',
  shortTitle: 'Crítica & Leitura',
  subtitle: 'Nível 5 · Manuscritos, frequência lexical, LXX e Pais Apostólicos',
  description:
    'O nível do exegeta independente: vocabulário estatístico, formação de palavras, crítica textual com nomina sacra e leitura contínua de NT, LXX e Pais Apostólicos.',
  greekMotto: 'χαρακτὴρ τῆς ὑποστάσεως αὐτοῦ',
  greekMottoGloss: 'expressão exata da sua essência — Hb 1:3',
  modules: N5_MODULES,
  plannedLessonsTotal: 22,
};
