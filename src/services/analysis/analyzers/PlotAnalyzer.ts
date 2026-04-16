import { EventEmitter } from 'events';
import type { ProcessedText } from '../text/DramaticaProcessor';

export interface PlotPoint {
  type: 'inciting_incident' | 'rising_action' | 'climax' | 'falling_action' | 'resolution';
  position: number;
  context: string;
  significance: number;
  relatedElements: Array<{
    type: 'character' | 'theme';
    element: string;
    role: string;
  }>;
}

export interface PlotArc {
  name: string;
  description: string;
  plotPoints: PlotPoint[];
  tension: number[];
  resolution: number;
}

export interface PlotAnalysisResult {
  plotArcs: PlotArc[];
  structure: {
    completeness: number;
    balance: number;
    complexity: number;
  };
  pacing: {
    overall: number;
    consistency: number;
    progression: number[];
  };
  coherence: number;
}

export interface PlotArcPattern {
  pattern: RegExp;
  subPatterns?: RegExp[];
  contextPatterns?: RegExp[];
  weight: number;
  requiresContext?: boolean;
  minOccurrences?: number;
  relatedThemes?: string[];
  expectedCharacterRoles?: string[];
}

interface ArcConfidenceMetrics {
  patternMatch: number;
  subPatternMatch: number;
  contextMatch: number;
  themeMatch: number;
  characterMatch: number;
  overallConfidence: number;
  narrativeRelevance: number;
  structuralAlignment: number;
  emotionalImpact: number;
  consistencyScore: number;
  densityScore: number;
}

interface ConfidenceWeights {
  patternWeight: number;
  subPatternWeight: number;
  contextWeight: number;
  themeWeight: number;
  characterWeight: number;
  narrativeWeight: number;
  structuralWeight: number;
  emotionalWeight: number;
  consistencyWeight: number;
  densityWeight: number;
}

class PlotAnalyzer extends EventEmitter {
  private plotPointIndicators = new Map<string, RegExp[]>([
    [
      'inciting_incident',
      [
        /discovers|learns|realizes|encounters|finds|experiences|witnesses|confronts/i,
        /suddenly|unexpectedly|surprisingly|initially|abruptly|instantly|dramatically/i,
        /change|disruption|catalyst|trigger|spark|revelation|awakening|disturbance/i,
        /beginning|start|onset|initiation|emergence|origin|genesis|inception/i,
      ],
    ],
    [
      'rising_action',
      [
        /struggles|fights|pursues|seeks|strives|endeavors|persists|contends/i,
        /increasingly|gradually|progressively|steadily|continuously|persistently/i,
        /challenge|obstacle|difficulty|problem|conflict|barrier|hurdle|impediment/i,
        /intensifies|escalates|builds|grows|develops|advances|progresses|evolves/i,
      ],
    ],
    [
      'climax',
      [
        /confronts|faces|battles|clashes|meets|opposes|challenges|encounters/i,
        /finally|ultimately|eventually|decisively|critically|crucially|vitally/i,
        /showdown|confrontation|battle|conflict|crisis|pinnacle|apex|peak/i,
        /culminates|peaks|reaches|attains|achieves|realizes|fulfills|manifests/i,
      ],
    ],
    [
      'falling_action',
      [
        /resolves|settles|concludes|ends|finishes|completes|terminates|ceases/i,
        /aftermath|following|subsequent|ensuing|succeeding|resulting|consequent/i,
        /consequence|result|outcome|effect|impact|repercussion|ramification|aftermath/i,
        /subsides|diminishes|decreases|reduces|lessens|wanes|declines|fades/i,
      ],
    ],
    [
      'resolution',
      [
        /achieves|completes|succeeds|fails|concludes|accomplishes|attains|realizes/i,
        /finally|ultimately|completely|definitively|conclusively|decisively|absolutely/i,
        /resolution|closure|ending|completion|finale|conclusion|denouement|culmination/i,
        /settles|resolves|determines|decides|finalizes|establishes|confirms|solidifies/i,
      ],
    ],
  ]);

  private tensionIndicators = new Map<string, RegExp[]>([
    [
      'high',
      [
        /intense|dramatic|critical|crucial|vital/i,
        /dangerous|deadly|severe|extreme|fierce/i,
        /climactic|pivotal|decisive|essential|key/i,
      ],
    ],
    [
      'medium',
      [
        /challenging|difficult|troubling|concerning|worrying/i,
        /uncertain|unstable|unsure|unclear|doubtful/i,
        /building|growing|increasing|rising|mounting/i,
      ],
    ],
    [
      'low',
      [
        /calm|peaceful|quiet|tranquil|serene/i,
        /stable|steady|balanced|controlled|measured/i,
        /routine|normal|regular|ordinary|typical/i,
      ],
    ],
  ]);

  private plotArcPatterns = new Map<string, PlotArcPattern>([
    [
      'main_quest',
      {
        pattern: /quest|mission|goal|journey|task/i,
        subPatterns: [
          /set.*out|begin.*quest|accept.*mission/i,
          /face.*obstacle|overcome.*challenge/i,
          /final.*confrontation|ultimate.*test/i,
        ],
        contextPatterns: [/destiny|fate|chosen|prophecy/i, /greater.*good|save.*world|protect/i],
        weight: 1.0,
        requiresContext: true,
        minOccurrences: 3,
        relatedThemes: ['destiny', 'heroism', 'sacrifice'],
        expectedCharacterRoles: ['protagonist', 'mentor', 'antagonist'],
      },
    ],
    [
      'character_development',
      {
        pattern: /change|growth|learn|realize|understand/i,
        subPatterns: [
          /inner.*struggle|doubt|question/i,
          /lesson|teaching|guidance|advice/i,
          /transformation|evolution|maturity/i,
        ],
        contextPatterns: [/personal.*journey|self.*discovery/i, /wisdom|knowledge|truth/i],
        weight: 0.9,
        requiresContext: true,
        minOccurrences: 4,
        relatedThemes: ['growth', 'identity', 'wisdom'],
        expectedCharacterRoles: ['protagonist', 'mentor'],
      },
    ],
    [
      'redemption',
      {
        pattern: /redemption|forgiveness|atone|redeem/i,
        subPatterns: [
          /past.*mistakes|regret|guilt/i,
          /seek.*forgiveness|make.*amends/i,
          /sacrifice|selfless.*act/i,
        ],
        contextPatterns: [/moral.*choice|ethical.*dilemma/i, /second.*chance|new.*beginning/i],
        weight: 0.85,
        minOccurrences: 3,
        relatedThemes: ['redemption', 'forgiveness', 'morality'],
        expectedCharacterRoles: ['antagonist', 'supporting'],
      },
    ],
    [
      'tragedy',
      {
        pattern: /tragic|downfall|doom|fall.*from.*grace/i,
        subPatterns: [
          /fatal.*flaw|hubris|pride/i,
          /warning|omen|foreshadow/i,
          /inevitable.*fate|tragic.*end/i,
        ],
        contextPatterns: [/pride.*before.*fall/i, /cost.*of.*ambition/i],
        weight: 0.8,
        requiresContext: true,
        minOccurrences: 3,
        relatedThemes: ['hubris', 'fate', 'tragedy'],
        expectedCharacterRoles: ['protagonist', 'antagonist'],
      },
    ],
    [
      'revenge',
      {
        pattern: /revenge|vengeance|retribution|payback/i,
        subPatterns: [
          /wronged|betrayed|loss/i,
          /plan.*revenge|seek.*vengeance/i,
          /cost.*of.*revenge|price.*of.*hatred/i,
        ],
        contextPatterns: [/cycle.*of.*violence/i, /justice.*vs.*revenge/i],
        weight: 0.75,
        minOccurrences: 3,
        relatedThemes: ['revenge', 'justice', 'hatred'],
        expectedCharacterRoles: ['protagonist', 'antagonist'],
      },
    ],
    [
      'love',
      {
        pattern: /love|romance|relationship/i,
        subPatterns: [
          /meet.*cute|attraction|connection/i,
          /growing.*closer|falling.*in.*love/i,
          /relationship.*tested|love.*challenged/i,
        ],
        contextPatterns: [/true.*love|soulmates/i, /power.*of.*love/i],
        weight: 0.75,
        minOccurrences: 3,
        relatedThemes: ['love', 'relationships', 'sacrifice'],
        expectedCharacterRoles: ['protagonist', 'love interest'],
      },
    ],
    [
      'mystery',
      {
        pattern: /mystery|puzzle|enigma|secret/i,
        subPatterns: [
          /discover.*clue|find.*evidence/i,
          /investigate|research|explore/i,
          /reveal.*truth|solve.*mystery/i,
        ],
        contextPatterns: [/hidden.*truth|buried.*secret/i, /uncover.*conspiracy/i],
        weight: 0.8,
        requiresContext: true,
        minOccurrences: 4,
        relatedThemes: ['truth', 'deception', 'discovery'],
        expectedCharacterRoles: ['protagonist', 'antagonist', 'supporting'],
      },
    ],
    [
      'coming_of_age',
      {
        pattern: /growing.*up|coming.*of.*age|maturity/i,
        subPatterns: [
          /childhood|innocence|naivety/i,
          /challenge.*beliefs|question.*authority/i,
          /accept.*responsibility|embrace.*maturity/i,
        ],
        contextPatterns: [/loss.*of.*innocence/i, /bridge.*to.*adulthood/i],
        weight: 0.85,
        minOccurrences: 4,
        relatedThemes: ['growth', 'identity', 'responsibility'],
        expectedCharacterRoles: ['protagonist', 'mentor', 'supporting'],
      },
    ],
    [
      'hero_journey',
      {
        pattern: /journey|quest|adventure|transformation/i,
        subPatterns: [
          /call.*adventure|refuse.*call|ordinary.*world/i,
          /mentor|guide|supernatural.*aid|helper/i,
          /threshold|crossing|departure|leaving/i,
          /trials|challenges|tests|ordeals/i,
          /revelation|epiphany|transformation|rebirth/i,
          /return|homecoming|mastery|wisdom/i,
        ],
        contextPatterns: [/hero.*path|mythic.*journey/i, /transformation|growth/i],
        weight: 0.95,
        requiresContext: true,
        minOccurrences: 4,
        relatedThemes: ['journey', 'transformation', 'growth', 'destiny'],
        expectedCharacterRoles: ['hero', 'mentor', 'ally', 'shadow'],
      },
    ],
    [
      'parallel_narratives',
      {
        pattern: /meanwhile|elsewhere|parallel|simultaneously/i,
        subPatterns: [
          /converge|intersect|meet|connect/i,
          /contrast|mirror|reflect|echo/i,
          /separate|diverge|split|branch/i,
          /influence|affect|impact|shape/i,
        ],
        contextPatterns: [/different.*perspective|other.*side/i, /interconnected|linked/i],
        weight: 0.85,
        minOccurrences: 3,
        relatedThemes: ['connection', 'perspective', 'duality'],
        expectedCharacterRoles: ['protagonist', 'deuteragonist'],
      },
    ],
    [
      'frame_story',
      {
        pattern: /story.*within.*story|nested.*narrative|frame/i,
        subPatterns: [
          /begin.*tale|start.*story/i,
          /present.*past|flashback|memory/i,
          /return.*present|conclude.*tale/i,
          /connect.*stories|link.*narratives/i,
        ],
        contextPatterns: [/storyteller|narrator|recounts/i, /past.*present/i],
        weight: 0.8,
        requiresContext: true,
        minOccurrences: 3,
        relatedThemes: ['memory', 'truth', 'storytelling'],
        expectedCharacterRoles: ['narrator', 'protagonist'],
      },
    ],
    [
      'moral_choice',
      {
        pattern: /moral|ethical|dilemma|choice/i,
        subPatterns: [
          /struggle|wrestle|debate|consider/i,
          /right.*wrong|good.*evil/i,
          /consequence|impact|effect|result/i,
          /decide|choose|determine|resolve/i,
        ],
        contextPatterns: [/ethical.*implications|moral.*weight/i, /difficult.*decision/i],
        weight: 0.85,
        minOccurrences: 3,
        relatedThemes: ['morality', 'choice', 'responsibility'],
        expectedCharacterRoles: ['protagonist', 'tempter', 'mentor'],
      },
    ],
    [
      'transformation_arc',
      {
        pattern: /transformation|metamorphosis|evolution|change/i,
        subPatterns: [
          /initial.*state|starting.*point|original.*self/i,
          /catalyst|trigger|awakening|realization/i,
          /resistance|denial|struggle|conflict/i,
          /exploration|discovery|learning|understanding/i,
          /acceptance|embrace|integration|new.*identity/i,
        ],
        contextPatterns: [/personal.*growth|inner.*journey/i, /becoming|evolving/i],
        weight: 0.9,
        requiresContext: true,
        minOccurrences: 4,
        relatedThemes: ['identity', 'growth', 'change', 'self-discovery'],
        expectedCharacterRoles: ['protagonist', 'catalyst', 'mentor'],
      },
    ],
    [
      'descent_arc',
      {
        pattern: /descent|fall|corruption|degradation/i,
        subPatterns: [
          /innocence|purity|virtue|goodness/i,
          /temptation|seduction|enticement|lure/i,
          /compromise|rationalization|justification/i,
          /darkness|evil|corruption|sin/i,
          /point.*of.*no.*return|final.*fall/i,
        ],
        contextPatterns: [/moral.*decay|ethical.*decline/i, /darkness.*within/i],
        weight: 0.85,
        requiresContext: true,
        minOccurrences: 4,
        relatedThemes: ['corruption', 'morality', 'darkness', 'temptation'],
        expectedCharacterRoles: ['protagonist', 'tempter', 'witness'],
      },
    ],
    [
      'investigation_arc',
      {
        pattern: /investigation|detective|mystery|inquiry/i,
        subPatterns: [
          /crime|incident|mystery|puzzle/i,
          /clues|evidence|leads|traces/i,
          /investigation|research|analysis|study/i,
          /revelation|discovery|breakthrough|insight/i,
          /solution|resolution|answer|truth/i,
        ],
        contextPatterns: [/search.*for.*truth|uncover.*mystery/i, /solve.*puzzle/i],
        weight: 0.85,
        minOccurrences: 4,
        relatedThemes: ['truth', 'justice', 'discovery', 'deception'],
        expectedCharacterRoles: ['investigator', 'suspect', 'witness'],
      },
    ],
    [
      'rivalry_arc',
      {
        pattern: /rivalry|competition|contest|race/i,
        subPatterns: [
          /challenge|dare|provocation|confrontation/i,
          /competition|contest|match|game/i,
          /escalation|intensity|stakes|pressure/i,
          /final.*showdown|ultimate.*test|decisive.*moment/i,
          /victory|defeat|triumph|loss/i,
        ],
        contextPatterns: [/competitive.*spirit|winning.*losing/i, /best.*versus.*best/i],
        weight: 0.8,
        minOccurrences: 3,
        relatedThemes: ['competition', 'excellence', 'ambition', 'pride'],
        expectedCharacterRoles: ['rival1', 'rival2', 'judge'],
      },
    ],
  ]);

  private narrativeStructureTemplates = new Map<string, RegExp[]>([
    [
      'save_the_cat',
      [
        /setup|introduce|establish|begin/i,
        /theme stated|central idea|main theme/i,
        /catalyst|inciting incident|call to action/i,
        /debate|hesitation|reluctance/i,
        /break into two|accept|journey begins/i,
        /b story|subplot|secondary plot/i,
        /fun and games|promise of the premise/i,
        /midpoint|raising stakes|point of no return/i,
        /bad guys close in|complications|obstacles/i,
        /all is lost|dark night of the soul|lowest point/i,
        /dark night of the soul|despair|internal struggle/i,
        /break into three|revelation|epiphany/i,
        /finale|climax|resolution|final battle/i,
        /final image|denouement|aftermath/i,
      ],
    ],
    [
      'heros_journey_expanded',
      [
        /ordinary world|normal life|starting point/i,
        /call to adventure|invitation|challenge appears/i,
        /refusal of the call|reluctance|hesitation/i,
        /meeting the mentor|guidance|wise figure/i,
        /crossing the threshold|point of no return|commitment/i,
        /tests and allies|challenges|friends and enemies/i,
        /approach to the inmost cave|preparation|gathering resources/i,
        /ordeal|central crisis|major challenge/i,
        /reward|seizing the sword|achievement/i,
        /the road back|return journey|consequences/i,
        /resurrection|final test|transformation/i,
        /return with the elixir|bringing back wisdom|sharing the prize/i,
        /new equilibrium|changed world|new normal/i,
        /internal journey|character growth|personal transformation/i,
        /external journey|physical quest|worldly challenge/i,
      ],
    ],
    [
      'story_circle',
      [
        /comfort zone|stability|normal/i,
        /desire|want|need/i,
        /unfamiliar situation|new world|challenge/i,
        /adaptation|learning|change/i,
        /getting what they want|achievement|success/i,
        /paying the price|consequences|cost/i,
        /return to familiar|coming home|circle back/i,
        /having changed|transformation|growth/i,
      ],
    ],
    [
      'fichtean_curve',
      [
        /exposition|setup|introduction/i,
        /rising action|building tension|complications/i,
        /crisis|turning point|critical moment/i,
        /climax|peak|highest tension/i,
        /falling action|resolution|aftermath/i,
        /denouement|conclusion|final state/i,
        /progressive complications|escalating challenges/i,
      ],
    ],
    [
      'freytags_pyramid_extended',
      [
        /exposition|introduction|setup/i,
        /inciting incident|catalyst|trigger/i,
        /rising action|complications|building tension/i,
        /crisis|turning point|point of no return/i,
        /climax|peak|highest point/i,
        /reversal|twist|change of fortune/i,
        /falling action|resolution|winding down/i,
        /denouement|conclusion|final state/i,
        /aftermath|new normal|changed world/i,
      ],
    ],
    [
      'seven_point_story',
      [
        /hook|opening|grab attention/i,
        /plot turn 1|first pivot|initial change/i,
        /pinch point 1|first pressure|early challenge/i,
        /midpoint|center|major shift/i,
        /pinch point 2|second pressure|increasing stakes/i,
        /plot turn 2|second pivot|final push/i,
        /resolution|conclusion|ending/i,
      ],
    ],
    [
      'kishotenketsu',
      [
        /ki|introduction|setup|establishment/i,
        /sho|development|elaboration|expansion/i,
        /ten|twist|unexpected|change/i,
        /ketsu|conclusion|reconciliation|resolution/i,
        /harmony|balance|integration/i,
      ],
    ],
    [
      'sequence_method',
      [
        /sequence [Aa]|opening|setup sequence/i,
        /sequence [Bb]|first complication|buildup/i,
        /sequence [Cc]|development|progression/i,
        /sequence [Dd]|midpoint|pivot sequence/i,
        /sequence [Ee]|complications|obstacles/i,
        /sequence [Ff]|preparation|gathering forces/i,
        /sequence [Gg]|climax|final battle/i,
        /sequence [Hh]|resolution|aftermath/i,
      ],
    ],
    [
      'moral_argument',
      [
        /moral premise|ethical foundation|core belief/i,
        /moral conflict|ethical dilemma|value clash/i,
        /moral choice|decision point|ethical test/i,
        /moral consequence|result|outcome/i,
        /moral growth|ethical development|value change/i,
        /moral resolution|reconciliation|synthesis/i,
      ],
    ],
    [
      'transformational_arc',
      [
        /limited awareness|starting state|initial view/i,
        /increased awareness|growing understanding|realization/i,
        /reluctance|resistance|denial/i,
        /overcoming reluctance|acceptance|embracing change/i,
        /experimenting new way|testing|trying/i,
        /consequences|results|effects/i,
        /final attempt|last try|ultimate test/i,
        /transformation|change|new state/i,
      ],
    ],
    [
      'romance_arc',
      [
        /meet cute|first encounter|initial meeting/i,
        /attraction|interest|spark/i,
        /conflict|obstacle|complication/i,
        /deepening connection|growing bond|intimacy/i,
        /crisis|relationship test|challenge/i,
        /realization|epiphany|understanding/i,
        /reconciliation|reunion|coming together/i,
        /happily ever after|resolution|commitment/i,
      ],
    ],
    [
      'mystery_structure',
      [
        /crime|incident|problem/i,
        /investigation begins|starting search|initial clues/i,
        /gathering evidence|collecting information|research/i,
        /red herrings|false leads|misdirection/i,
        /major revelation|key discovery|breakthrough/i,
        /raising stakes|complications|pressure/i,
        /final clue|last piece|crucial evidence/i,
        /confrontation|face off|showdown/i,
        /resolution|explanation|wrap up/i,
      ],
    ],
    [
      'thriller_structure',
      [
        /normal.*life|ordinary.*world|setup|establish/i,
        /initial.*threat|first.*warning|foreshadowing/i,
        /investigation|discovery|realization|understanding/i,
        /escalation|stakes.*rise|tension.*builds/i,
        /false.*safety|temporary.*relief|deceptive.*calm/i,
        /major.*threat|crisis|danger|peril/i,
        /confrontation|face.*off|showdown|battle/i,
        /twist|revelation|surprise|unexpected/i,
        /final.*confrontation|climactic.*battle|ultimate.*showdown/i,
        /resolution|aftermath|survival|escape/i,
      ],
    ],
    [
      'horror_structure',
      [
        /normal.*beginning|peaceful.*start|ordinary.*life/i,
        /subtle.*warning|creepy.*signs|unsettling.*hints/i,
        /initial.*encounter|first.*contact|strange.*event/i,
        /growing.*dread|mounting.*fear|increasing.*terror/i,
        /investigation|exploration|discovery|search/i,
        /supernatural.*reveal|horror.*manifests|evil.*appears/i,
        /isolation|trapped|cornered|helpless/i,
        /confrontation|face.*horror|battle.*evil/i,
        /apparent.*victory|false.*ending|temporary.*relief/i,
        /final.*horror|true.*terror|ultimate.*fear/i,
        /survival|escape|aftermath|trauma/i,
      ],
    ],
    [
      'action_adventure',
      [
        /normal.*life|everyday.*routine|ordinary.*world/i,
        /call.*action|mission|assignment|task/i,
        /preparation|training|gathering.*resources|planning/i,
        /first.*challenge|initial.*obstacle|early.*test/i,
        /complications|setbacks|difficulties|problems/i,
        /raising.*stakes|escalation|intensity.*increases/i,
        /major.*battle|significant.*conflict|key.*fight/i,
        /temporary.*defeat|lowest.*point|seeming.*failure/i,
        /comeback|recovery|renewed.*strength/i,
        /final.*battle|ultimate.*showdown|climactic.*fight/i,
        /victory|triumph|success|achievement/i,
      ],
    ],
    [
      'fantasy_quest',
      [
        /ordinary.*world|mundane.*life|humble.*beginnings/i,
        /magical.*discovery|supernatural.*revelation|mystical.*encounter/i,
        /call.*adventure|prophecy|destiny.*revealed/i,
        /mentor.*guidance|magical.*training|power.*awakening/i,
        /crossing.*threshold|entering.*magic.*world|leaving.*ordinary/i,
        /gathering.*allies|forming.*fellowship|building.*team/i,
        /magical.*challenges|supernatural.*tests|mystical.*trials/i,
        /dark.*forces.*rise|evil.*emerges|shadow.*grows/i,
        /inner.*power.*awakens|true.*strength|magical.*mastery/i,
        /final.*battle|ultimate.*magic|epic.*confrontation/i,
        /return.*transformed|bringing.*magic|changed.*world/i,
      ],
    ],
    [
      'crime_noir',
      [
        /crime.*scene|initial.*mystery|case.*begins/i,
        /detective.*assigned|investigation.*starts|taking.*case/i,
        /gathering.*clues|collecting.*evidence|following.*leads/i,
        /interviewing.*witnesses|questioning.*suspects|gathering.*information/i,
        /red.*herrings|false.*leads|dead.*ends/i,
        /personal.*involvement|emotional.*connection|deeper.*stakes/i,
        /conspiracy.*revealed|darker.*truth|bigger.*picture/i,
        /danger.*close|threats|warnings/i,
        /final.*revelation|truth.*emerges|mystery.*solved/i,
        /confronting.*criminal|facing.*killer|showdown/i,
        /justice.*served|case.*closed|bitter.*truth/i,
      ],
    ],
    [
      'psychological_thriller',
      [
        /normal.*appearance|seeming.*stability|surface.*calm/i,
        /subtle.*disturbance|psychological.*hint|mental.*unease/i,
        /growing.*paranoia|increasing.*doubt|mounting.*suspicion/i,
        /reality.*questioning|sanity.*doubts|trust.*issues/i,
        /psychological.*manipulation|mind.*games|gaslighting/i,
        /breaking.*point|mental.*crisis|psychological.*peak/i,
        /revelation|truth.*emerges|reality.*revealed/i,
        /confronting.*truth|facing.*reality|accepting.*facts/i,
        /psychological.*battle|mental.*showdown|inner.*conflict/i,
        /resolution|understanding|clarity/i,
        /aftermath|recovery|new.*understanding/i,
      ],
    ],
    [
      'supernatural_horror',
      [
        /normal.*world|ordinary.*life|peaceful.*beginning/i,
        /supernatural.*signs|strange.*occurrences|weird.*events/i,
        /initial.*encounter|first.*contact|supernatural.*touch/i,
        /skepticism|disbelief|denial|rationalization/i,
        /undeniable.*evidence|supernatural.*proof|forced.*belief/i,
        /research|investigation|occult.*knowledge|ancient.*lore/i,
        /supernatural.*escalation|increasing.*power|growing.*threat/i,
        /isolation|helplessness|vulnerability|trapped/i,
        /ritual|banishment|exorcism|supernatural.*battle/i,
        /final.*confrontation|ultimate.*evil|climactic.*battle/i,
        /supernatural.*aftermath|lingering.*effects|changed.*reality/i,
      ],
    ],
    [
      'dystopian_narrative',
      [
        /dystopian.*world|oppressive.*society|controlled.*system/i,
        /protagonist.*awakening|realizing.*truth|seeing.*reality/i,
        /small.*rebellion|initial.*resistance|first.*defiance/i,
        /finding.*allies|secret.*group|underground.*movement/i,
        /system.*brutality|oppression.*revealed|true.*horror/i,
        /resistance.*grows|rebellion.*builds|movement.*expands/i,
        /personal.*sacrifice|heavy.*cost|painful.*loss/i,
        /major.*uprising|open.*rebellion|direct.*conflict/i,
        /system.*confrontation|facing.*power|final.*battle/i,
        /society.*changes|new.*order|freedom.*cost/i,
        /rebuilding|new.*beginning|changed.*world/i,
      ],
    ],
    [
      'cosmic_horror',
      [
        /mundane.*world|ordinary.*reality|normal.*life/i,
        /unsettling.*discovery|disturbing.*find|strange.*artifact/i,
        /initial.*research|investigation|seeking.*knowledge/i,
        /reality.*cracks|world.*shifts|perception.*changes/i,
        /cosmic.*glimpse|otherworldly.*vision|reality.*breach/i,
        /sanity.*straining|mind.*breaking|reality.*crumbling/i,
        /truth.*revelation|cosmic.*understanding|horrible.*knowledge/i,
        /futile.*struggle|hopeless.*battle|meaningless.*resistance/i,
        /cosmic.*horror|ultimate.*truth|reality.*shatters/i,
        /madness|transformation|transcendence/i,
        /changed.*forever|new.*perspective|cosmic.*awareness/i,
      ],
    ],
  ]);

  private sophisticatedPatternRecognition = new Map<
    string,
    Array<{
      pattern: RegExp;
      weight: number;
      context?: RegExp;
      requires?: string[];
      excludes?: string[];
      boost?: {
        conditions: Array<{
          type: 'presence' | 'absence' | 'count' | 'position';
          target: RegExp | string;
          value?: number;
        }>;
        multiplier: number;
      };
    }>
  >([
    [
      'setup_patterns',
      [
        {
          pattern: /introduce|present|establish|set.*up/i,
          weight: 0.7,
          context: /beginning|start|opening|first/i,
          requires: ['character', 'location'],
          boost: {
            conditions: [
              { type: 'presence', target: /background|context|history/i },
              { type: 'count', target: 'character', value: 2 },
            ],
            multiplier: 1.3,
          },
        },
        {
          pattern: /ordinary.*world|normal.*life|everyday/i,
          weight: 0.8,
          context: /before|prior|initial/i,
          requires: ['location'],
          boost: {
            conditions: [
              { type: 'presence', target: /routine|typical|usual/i },
              { type: 'position', target: 'beginning' },
            ],
            multiplier: 1.2,
          },
        },
        {
          pattern: /meet|encounter|discover|learn/i,
          weight: 0.6,
          requires: ['character', 'location'],
          excludes: ['conflict'],
          boost: {
            conditions: [
              { type: 'presence', target: /first.*time|initial/i },
              { type: 'absence', target: /familiar|known|old/i },
            ],
            multiplier: 1.25,
          },
        },
      ],
    ],
    [
      'conflict_patterns',
      [
        {
          pattern: /confront|face|challenge|oppose/i,
          weight: 0.8,
          requires: ['antagonist', 'obstacle'],
          boost: {
            conditions: [
              { type: 'presence', target: /direct|immediate|intense/i },
              { type: 'count', target: 'character', value: 3 },
            ],
            multiplier: 1.4,
          },
        },
        {
          pattern: /internal.*struggle|inner.*conflict/i,
          weight: 0.7,
          context: /doubt|fear|uncertainty/i,
          requires: ['character_development'],
          boost: {
            conditions: [
              { type: 'presence', target: /emotional|psychological/i },
              { type: 'absence', target: /physical|external/i },
            ],
            multiplier: 1.3,
          },
        },
        {
          pattern: /clash|battle|fight|contest/i,
          weight: 0.9,
          requires: ['stakes', 'tension'],
          boost: {
            conditions: [
              { type: 'presence', target: /life.*death|crucial|vital/i },
              { type: 'position', target: 'climax' },
            ],
            multiplier: 1.5,
          },
        },
      ],
    ],
    [
      'resolution_patterns',
      [
        {
          pattern: /resolve|conclude|end|finish/i,
          weight: 0.8,
          context: /finally|ultimately|eventually/i,
          excludes: ['ongoing_conflict'],
          boost: {
            conditions: [
              { type: 'presence', target: /satisfying|complete|full/i },
              { type: 'position', target: 'end' },
            ],
            multiplier: 1.3,
          },
        },
        {
          pattern: /overcome|triumph|succeed|achieve/i,
          weight: 0.7,
          requires: ['character_development'],
          excludes: ['unresolved_tension'],
          boost: {
            conditions: [
              { type: 'presence', target: /earned|deserved|worked/i },
              { type: 'absence', target: /easy|simple|quick/i },
            ],
            multiplier: 1.35,
          },
        },
        {
          pattern: /transform|change|grow|learn/i,
          weight: 0.75,
          requires: ['character_development'],
          boost: {
            conditions: [
              {
                type: 'presence',
                target: /permanent|lasting|profound/i,
                weight: 0.6,
                requires: ['character_development'],
              },
            ],
          },
        },
      ],
    ],
  ]);

  private emotionalPatterns = new Map<string, RegExp[]>([
    [
      'joy',
      [
        /joy|delight|happiness|elation|thrill|ecstasy|bliss/i,
        /celebrate|rejoice|triumph|cheer|laugh|smile|beam/i,
        /excited|overjoyed|jubilant|exhilarated|radiant/i,
      ],
    ],
    [
      'sadness',
      [
        /sadness|sorrow|grief|despair|melancholy|misery|anguish/i,
        /weep|cry|mourn|lament|sob|grieve|suffer/i,
        /heartbroken|devastated|depressed|forlorn|desolate/i,
      ],
    ],
    [
      'anger',
      [
        /anger|rage|fury|wrath|outrage|resentment|indignation/i,
        /fume|seethe|explode|yell|shout|storm|rage/i,
        /furious|enraged|livid|irate|incensed|hostile/i,
      ],
    ],
    [
      'fear',
      [
        /fear|terror|dread|horror|panic|anxiety|fright/i,
        /tremble|shudder|cower|quake|freeze|shrink|flee/i,
        /terrified|petrified|scared|horrified|panicked/i,
      ],
    ],
    [
      'love',
      [
        /love|adoration|affection|devotion|passion|tenderness/i,
        /embrace|caress|cherish|adore|treasure|care|nurture/i,
        /loving|devoted|passionate|tender|gentle|caring/i,
      ],
    ],
    [
      'hope',
      [
        /hope|optimism|faith|belief|trust|confidence|aspiration/i,
        /dream|believe|trust|aspire|envision|imagine|wish/i,
        /hopeful|optimistic|confident|assured|inspired/i,
      ],
    ],
    [
      'tension',
      [
        /tension|stress|strain|pressure|anxiety|unease/i,
        /struggle|wrestle|grapple|clash|conflict|confront/i,
        /tense|strained|pressured|stressed|conflicted/i,
      ],
    ],
    [
      'relief',
      [
        /relief|release|solace|comfort|ease|respite|peace/i,
        /relax|unwind|calm|soothe|comfort|settle|rest/i,
        /relieved|unburdened|peaceful|tranquil|serene/i,
      ],
    ],
  ]);

  private interactionPatterns = new Map<string, RegExp[]>([
    [
      'verbal',
      [
        /talk|speak|say|tell|ask|answer|reply/i,
        /discuss|argue|debate|converse|chat|whisper/i,
        /shout|yell|scream|call|exclaim|declare/i,
        /negotiate|persuade|convince|reason|explain/i,
        /confess|admit|reveal|share|express|state/i,
      ],
    ],
    [
      'physical',
      [
        /meet|face|confront|encounter|approach/i,
        /touch|hold|embrace|grasp|reach|push|pull/i,
        /fight|battle|struggle|wrestle|clash|collide/i,
        /dance|play|move|walk|run|chase|follow/i,
        /stand|sit|lie|rest|stay|remain|wait/i,
      ],
    ],
    [
      'emotional',
      [
        /feel|sense|experience|share|connect|bond/i,
        /trust|doubt|believe|suspect|hope|fear/i,
        /love|hate|like|dislike|admire|despise/i,
        /support|oppose|help|hinder|aid|block/i,
        /comfort|hurt|heal|wound|care|harm/i,
      ],
    ],
    [
      'social',
      [
        /ally|partner|friend|enemy|rival|companion/i,
        /lead|follow|guide|direct|command|obey/i,
        /teach|learn|mentor|study|train|practice/i,
        /serve|rule|govern|control|manage|direct/i,
        /unite|divide|gather|separate|join|split/i,
      ],
    ],
    [
      'power',
      [
        /dominate|submit|control|yield|resist|accept/i,
        /challenge|defend|attack|protect|guard|threaten/i,
        /win|lose|succeed|fail|triumph|defeat/i,
        /strengthen|weaken|empower|diminish|grow/i,
        /overthrow|establish|build|destroy|create|ruin/i,
      ],
    ],
    [
      'cognitive',
      [
        /think|realize|understand|know|learn|discover/i,
        /plan|scheme|plot|devise|arrange|organize/i,
        /decide|choose|select|pick|determine|resolve/i,
        /analyze|study|examine|investigate|research/i,
        /remember|forget|recall|remind|recognize/i,
      ],
    ],
  ]);

  private genreSpecificIndicators = new Map<
    string,
    {
      tension: Map<string, RegExp[]>;
      pacing: Map<string, RegExp[]>;
      weightModifiers: {
        tension: number;
        pacing: number;
      };
    }
  >([
    [
      'thriller',
      {
        tension: new Map([
          [
            'extreme',
            [
              /life.*death|fatal|lethal|deadly/i,
              /terror|horror|panic|dread/i,
              /chase|pursuit|hunted|trapped/i,
              /countdown|time.*running.*out|deadline/i,
            ],
          ],
          [
            'high',
            [
              /suspense|suspicion|paranoia/i,
              /conspiracy|plot|scheme|betrayal/i,
              /danger|threat|risk|peril/i,
              /urgency|pressing|immediate/i,
            ],
          ],
          [
            'building',
            [
              /clue|evidence|discovery|lead/i,
              /investigation|search|probe/i,
              /mystery|puzzle|enigma/i,
              /suspicion|doubt|uncertainty/i,
            ],
          ],
        ]),
        pacing: new Map([
          [
            'rapid',
            [
              /suddenly|instantly|abruptly/i,
              /explosion|crash|attack/i,
              /chase|escape|flee/i,
              /race.*against.*time/i,
            ],
          ],
          [
            'steady',
            [
              /investigate|examine|analyze/i,
              /follow|track|trace/i,
              /plan|prepare|strategize/i,
              /gather|collect|assemble/i,
            ],
          ],
          [
            'slow',
            [
              /wait|watch|observe/i,
              /contemplate|consider|think/i,
              /rest|pause|break/i,
              /recover|regroup|reassess/i,
            ],
          ],
        ]),
        weightModifiers: {
          tension: 1.2,
          pacing: 1.3,
        },
      },
    ],
    [
      'horror',
      {
        tension: new Map([
          [
            'extreme',
            [
              /terror|horror|nightmare|dread/i,
              /monster|creature|beast|demon/i,
              /blood|gore|death|kill/i,
              /supernatural|paranormal|otherworldly/i,
            ],
          ],
          [
            'high',
            [
              /fear|panic|anxiety|worry/i,
              /dark|shadow|gloom|murk/i,
              /strange|weird|eerie|uncanny/i,
              /haunted|possessed|cursed/i,
            ],
          ],
          [
            'building',
            [
              /creep|lurk|stalk|follow/i,
              /whisper|murmur|echo|sound/i,
              /watch|observe|spy|peer/i,
              /sense|feel|perceive|notice/i,
            ],
          ],
        ]),
        pacing: new Map([
          [
            'rapid',
            [
              /scream|shriek|yell|cry/i,
              /run|flee|escape|dash/i,
              /attack|strike|lunge|grab/i,
              /burst|explode|erupt|surge/i,
            ],
          ],
          [
            'steady',
            [
              /explore|search|investigate/i,
              /walk|move|advance|proceed/i,
              /listen|look|watch|wait/i,
              /hide|conceal|cover|mask/i,
            ],
          ],
          [
            'slow',
            [
              /creep|crawl|inch|edge/i,
              /silence|quiet|stillness|calm/i,
              /darkness|shadow|gloom|murk/i,
              /anticipation|dread|fear|worry/i,
            ],
          ],
        ]),
        weightModifiers: {
          tension: 1.4,
          pacing: 1.2,
        },
      },
    ],
    [
      'mystery',
      {
        tension: new Map([
          [
            'extreme',
            [
              /murder|death|kill|crime/i,
              /weapon|evidence|proof|clue/i,
              /suspect|killer|criminal|perpetrator/i,
              /reveal|expose|uncover|discover/i,
            ],
          ],
          [
            'high',
            [
              /investigate|examine|analyze|study/i,
              /question|interrogate|interview/i,
              /suspicion|doubt|uncertainty/i,
              /danger|threat|risk|warning/i,
            ],
          ],
          [
            'building',
            [
              /clue|hint|trace|lead/i,
              /search|seek|look|hunt/i,
              /puzzle|mystery|enigma|riddle/i,
              /pattern|connection|link|relation/i,
            ],
          ],
        ]),
        pacing: new Map([
          [
            'rapid',
            [
              /breakthrough|discovery|revelation/i,
              /chase|pursue|follow|track/i,
              /confront|face|meet|encounter/i,
              /solve|resolve|conclude|end/i,
            ],
          ],
          [
            'steady',
            [
              /investigate|examine|study/i,
              /interview|question|ask/i,
              /analyze|evaluate|assess/i,
              /gather|collect|compile/i,
            ],
          ],
          [
            'slow',
            [
              /think|ponder|contemplate/i,
              /wait|observe|watch/i,
              /research|read|review/i,
              /plan|strategize|prepare/i,
            ],
          ],
        ]),
        weightModifiers: {
          tension: 1.1,
          pacing: 1.0,
        },
      },
    ],
    [
      'romance',
      {
        tension: new Map([
          [
            'extreme',
            [
              /passion|desire|longing|yearning/i,
              /heartbreak|betrayal|jealousy/i,
              /confession|revelation|truth/i,
              /choice|decision|dilemma/i,
            ],
          ],
          [
            'high',
            [
              /attraction|chemistry|spark/i,
              /conflict|obstacle|challenge/i,
              /doubt|uncertainty|hesitation/i,
              /hope|dream|wish|want/i,
            ],
          ],
          [
            'building',
            [
              /interest|curiosity|intrigue/i,
              /flirt|tease|play|joke/i,
              /notice|observe|watch|see/i,
              /wonder|think|consider/i,
            ],
          ],
        ]),
        pacing: new Map([
          [
            'rapid',
            [
              /kiss|embrace|touch|hold/i,
              /rush|hurry|race|run/i,
              /decide|choose|commit/i,
              /realize|understand|know/i,
            ],
          ],
          [
            'steady',
            [
              /date|meet|talk|share/i,
              /grow|develop|build|deepen/i,
              /learn|discover|find|see/i,
              /spend.*time|together|with/i,
            ],
          ],
          [
            'slow',
            [
              /wait|patience|time/i,
              /think|feel|reflect/i,
              /dream|hope|wish/i,
              /remember|recall|reminisce/i,
            ],
          ],
        ]),
        weightModifiers: {
          tension: 0.9,
          pacing: 0.8,
        },
      },
    ],
    [
      'action',
      {
        tension: new Map([
          [
            'extreme',
            [
              /fight|battle|combat|war/i,
              /explosion|blast|crash|impact/i,
              /death|kill|destroy|eliminate/i,
              /ultimate|final|last|decisive/i,
            ],
          ],
          [
            'high',
            [
              /chase|pursuit|escape|flee/i,
              /danger|threat|risk|hazard/i,
              /weapon|gun|bomb|blade/i,
              /enemy|opponent|adversary|foe/i,
            ],
          ],
          [
            'building',
            [
              /prepare|ready|train|practice/i,
              /plan|strategy|tactic|approach/i,
              /gather|collect|assemble|group/i,
              /watch|observe|monitor|track/i,
            ],
          ],
        ]),
        pacing: new Map([
          [
            'rapid',
            [
              /explode|blast|burst|boom/i,
              /charge|attack|strike|hit/i,
              /rush|race|speed|dash/i,
              /jump|leap|spring|bound/i,
            ],
          ],
          [
            'steady',
            [
              /advance|proceed|move|go/i,
              /fight|battle|combat|clash/i,
              /pursue|chase|follow|track/i,
              /search|seek|hunt|look/i,
            ],
          ],
          [
            'slow',
            [
              /wait|hide|conceal|cover/i,
              /plan|prepare|ready|set/i,
              /rest|recover|heal|mend/i,
              /watch|observe|study|analyze/i,
            ],
          ],
        ]),
        weightModifiers: {
          tension: 1.3,
          pacing: 1.4,
        },
      },
    ],
  ]);

  async analyzePlot(processedText: ProcessedText): Promise<PlotAnalysisResult> {
    try {
      // Identify plot arcs
      const plotArcs = await this.identifyPlotArcs(processedText);

      // Extract all plot points for structure analysis
      const allPlotPoints = plotArcs.flatMap(arc => arc.plotPoints);

      // Analyze plot structure
      const structure = this.analyzePlotStructure(allPlotPoints, plotArcs);

      // Analyze pacing
      const pacing = await this.analyzePacing(allPlotPoints, processedText);

      // Calculate overall coherence
      const coherence = this.calculateCoherence(plotArcs, allPlotPoints);

      return {
        plotArcs,
        structure,
        pacing,
        coherence,
      };
    } catch (error) {
      this.emit('error', error);
      throw error;
    }
  }

  private calculateConfidenceWeights(text: string, arcPattern: PlotArcPattern): ConfidenceWeights {
    // Base weights
    const weights: ConfidenceWeights = {
      patternWeight: 0.25,
      subPatternWeight: 0.15,
      contextWeight: 0.1,
      themeWeight: 0.1,
      characterWeight: 0.1,
      narrativeWeight: 0.08,
      structuralWeight: 0.07,
      emotionalWeight: 0.06,
      consistencyWeight: 0.05,
      densityWeight: 0.04,
    };

    // Adjust weights based on arc type and content
    if (arcPattern.requiresContext) {
      weights.contextWeight += 0.05;
      weights.patternWeight -= 0.05;
    }

    // Boost theme weight for thematically-driven arcs
    if (arcPattern.relatedThemes && arcPattern.relatedThemes.length > 2) {
      weights.themeWeight += 0.05;
      weights.patternWeight -= 0.05;
    }

    // Boost character weight for character-driven arcs
    if (arcPattern.expectedCharacterRoles && arcPattern.expectedCharacterRoles.length > 2) {
      weights.characterWeight += 0.05;
      weights.patternWeight -= 0.05;
    }

    // Adjust for emotional content
    const emotionalContent = this.detectEmotionalContent(text);
    if (emotionalContent.score > 0.7) {
      weights.emotionalWeight += 0.05;
      weights.structuralWeight -= 0.05;
    }

    return weights;
  }

  private detectEmotionalContent(text: string): {
    score: number;
    dominantEmotions: Array<{ emotion: string; intensity: number }>;
    emotionalArc: Array<{ emotion: string; position: number }>;
  } {
    const emotions = new Map<string, number>();
    const emotionalArc: Array<{ emotion: string; position: number }> = [];
    let totalIntensity = 0;

    // Analyze each emotional category
    this.emotionalPatterns.forEach((patterns, emotion) => {
      let emotionScore = 0;
      let lastPosition = -1;

      patterns.forEach(pattern => {
        const matches = text.match(pattern) || [];
        matches.forEach(match => {
          const position = text.indexOf(match) / text.length;
          const proximity =
            lastPosition !== -1 ? Math.max(0, 1 - Math.abs(position - lastPosition)) : 0;
          const contextIntensity = this.calculateEmotionalContextIntensity(text, match);

          emotionScore += 0.2 + proximity * 0.1 + contextIntensity * 0.2;
          emotionalArc.push({ emotion, position });
          lastPosition = position;
        });
      });

      if (emotionScore > 0) {
        emotions.set(emotion, emotionScore);
        totalIntensity += emotionScore;
      }
    });

    // Calculate dominant emotions
    const dominantEmotions = Array.from(emotions.entries())
      .map(([emotion, intensity]) => ({
        emotion,
        intensity: intensity / totalIntensity,
      }))
      .sort((a, b) => b.intensity - a.intensity)
      .slice(0, 3);

    // Calculate overall emotional score
    const score = Math.min(1, totalIntensity * 0.3);

    return {
      score,
      dominantEmotions,
      emotionalArc: emotionalArc.sort((a, b) => a.position - b.position),
    };
  }

  private calculateEmotionalContextIntensity(text: string, match: string): number {
    const contextWindow = 50;
    const start = Math.max(0, text.indexOf(match) - contextWindow);
    const end = Math.min(text.length, text.indexOf(match) + match.length + contextWindow);
    const context = text.slice(start, end);

    let intensity = 0;

    // Check for intensity modifiers
    const intensifiers =
      /very|extremely|intensely|deeply|profoundly|utterly|completely|absolutely/i;
    const diminishers = /slightly|somewhat|barely|hardly|scarcely|mildly|partially/i;

    if (intensifiers.test(context)) intensity += 0.3;
    if (diminishers.test(context)) intensity -= 0.2;

    // Check for emotional amplifiers
    const amplifiers = /!|\?{2,}|\.{3,}|[A-Z]{2,}/g;
    const amplifierMatches = context.match(amplifiers) || [];
    intensity += amplifierMatches.length * 0.1;

    return Math.min(1, Math.max(0, intensity + 0.5));
  }

  private determinePlotArcType(
    text: string,
    processedText?: ProcessedText
  ): {
    type: string;
    confidence: number;
    metrics: ArcConfidenceMetrics;
  } {
    const matches = new Map<string, ArcConfidenceMetrics>();

    for (const [type, arcPattern] of this.plotArcPatterns.entries()) {
      const metrics: ArcConfidenceMetrics = {
        patternMatch: 0,
        subPatternMatch: 0,
        contextMatch: 0,
        themeMatch: 0,
        characterMatch: 0,
        narrativeRelevance: 0,
        structuralAlignment: 0,
        emotionalImpact: 0,
        consistencyScore: 0,
        densityScore: 0,
        overallConfidence: 0,
      };

      // Calculate dynamic weights based on content
      const weights = this.calculateConfidenceWeights(text, arcPattern);

      // Main pattern match
      if (arcPattern.pattern.test(text)) {
        metrics.patternMatch = this.calculatePatternMatchScore(text, arcPattern.pattern);
        metrics.overallConfidence += metrics.patternMatch * weights.patternWeight;

        // Sub-patterns matching with proximity bonus
        if (arcPattern.subPatterns) {
          metrics.subPatternMatch = this.calculateSubPatternScore(text, arcPattern.subPatterns);
          metrics.overallConfidence += metrics.subPatternMatch * weights.subPatternWeight;
        }

        // Context patterns with semantic relevance
        if (arcPattern.contextPatterns) {
          metrics.contextMatch = this.calculateContextMatchScore(text, arcPattern.contextPatterns);
          metrics.overallConfidence += metrics.contextMatch * weights.contextWeight;
        }

        // Theme matching with semantic analysis
        if (processedText && arcPattern.relatedThemes) {
          metrics.themeMatch = this.calculateThemeMatchScore(
            text,
            arcPattern.relatedThemes,
            processedText
          );
          metrics.overallConfidence += metrics.themeMatch * weights.themeWeight;
        }

        // Character role matching with interaction analysis
        if (processedText && arcPattern.expectedCharacterRoles) {
          metrics.characterMatch = this.calculateCharacterMatchScore(
            text,
            arcPattern.expectedCharacterRoles,
            processedText
          );
          metrics.overallConfidence += metrics.characterMatch * weights.characterWeight;
        }

        // Calculate narrative relevance
        metrics.narrativeRelevance = this.calculateNarrativeRelevance(text, processedText);
        metrics.overallConfidence += metrics.narrativeRelevance * weights.narrativeWeight;

        // Calculate structural alignment
        metrics.structuralAlignment = this.calculateStructuralAlignment(text, processedText);
        metrics.overallConfidence += metrics.structuralAlignment * weights.structuralWeight;

        // Calculate emotional impact
        metrics.emotionalImpact = this.detectEmotionalContent(text).score;
        metrics.overallConfidence += metrics.emotionalImpact * weights.emotionalWeight;

        // Calculate consistency score
        metrics.consistencyScore = this.calculateConsistencyScore(text, arcPattern, processedText);
        metrics.overallConfidence += metrics.consistencyScore * weights.consistencyWeight;

        // Calculate density score
        metrics.densityScore = this.calculateDensityScore(text, arcPattern);
        metrics.overallConfidence += metrics.densityScore * weights.densityWeight;

        // Apply confidence modifiers
        metrics.overallConfidence = this.applyConfidenceModifiers(metrics, arcPattern, text);

        if (metrics.overallConfidence >= 0.3) {
          matches.set(type, metrics);
        }
      }
    }

    // Find the best match with highest confidence
    let bestType = 'subplot';
    let bestMetrics: ArcConfidenceMetrics = {
      patternMatch: 0,
      subPatternMatch: 0,
      contextMatch: 0,
      themeMatch: 0,
      characterMatch: 0,
      narrativeRelevance: 0,
      structuralAlignment: 0,
      emotionalImpact: 0,
      consistencyScore: 0,
      densityScore: 0,
      overallConfidence: 0,
    };

    for (const [type, metrics] of matches.entries()) {
      if (metrics.overallConfidence > bestMetrics.overallConfidence) {
        bestType = type;
        bestMetrics = metrics;
      }
    }

    return {
      type: bestType,
      confidence: bestMetrics.overallConfidence,
      metrics: bestMetrics,
    };
  }

  private calculatePatternMatchScore(text: string, pattern: RegExp): number {
    const matches = (text.match(pattern) || []).length;
    const textLength = text.split(/\s+/).length;
    const density = matches / textLength;
    return Math.min(1, density * 10 + 0.3); // Base score + density bonus
  }

  private calculateSubPatternScore(text: string, subPatterns: RegExp[]): number {
    let score = 0;
    let matchedPatterns = 0;
    let lastMatchPosition = -1;

    subPatterns.forEach(pattern => {
      const match = text.match(pattern);
      if (match) {
        matchedPatterns++;
        const position = match.index || 0;

        // Add proximity bonus if patterns are close
        if (lastMatchPosition !== -1 && position - lastMatchPosition < 50) {
          score += 0.1;
        }

        lastMatchPosition = position;
      }
    });

    const coverage = matchedPatterns / subPatterns.length;
    return Math.min(1, coverage * 0.8 + score);
  }

  private calculateContextMatchScore(text: string, contextPatterns: RegExp[]): number {
    const matches = contextPatterns.filter(pattern => pattern.test(text)).length;
    const contextScore = matches / contextPatterns.length;

    // Add bonus for context relevance
    const contextWords = text.split(/\s+/).length;
    const relevanceBonus = Math.min(0.2, contextWords / 100);

    return Math.min(1, contextScore + relevanceBonus);
  }

  private calculateThemeMatchScore(
    text: string,
    themes: string[],
    processedText: ProcessedText
  ): number {
    let score = 0;
    const textThemes = processedText.elements.themes;

    themes.forEach(theme => {
      const matchingThemes = textThemes.filter(t =>
        t.text.toLowerCase().includes(theme.toLowerCase())
      );

      if (matchingThemes.length > 0) {
        score += 0.5; // Base match

        // Add bonus for theme prominence
        const prominence = matchingThemes.length / textThemes.length;
        score += prominence * 0.3;

        // Add bonus for theme context match
        if (text.toLowerCase().includes(theme.toLowerCase())) {
          score += 0.2;
        }
      }
    });

    return Math.min(1, score / themes.length);
  }

  private calculateCharacterMatchScore(
    text: string,
    expectedRoles: string[],
    processedText: ProcessedText
  ): number {
    let score = 0;
    const characters = processedText.elements.characters;

    expectedRoles.forEach(role => {
      const matchingCharacters = characters.filter(
        char => this.determineCharacterRole(text, char.text) === role
      );

      if (matchingCharacters.length > 0) {
        score += 0.5; // Base match

        // Add bonus for character prominence
        const prominence = matchingCharacters.length / characters.length;
        score += prominence * 0.3;

        // Add bonus for character interaction
        if (this.hasCharacterInteraction(text, matchingCharacters)) {
          score += 0.2;
        }
      }
    });

    return Math.min(1, score / expectedRoles.length);
  }

  private hasCharacterInteraction(text: string, characters: any[]): boolean {
    const interactionPatterns = [
      /talk|speak|say|tell|ask|answer/i,
      /meet|face|confront|encounter/i,
      /help|support|assist|aid/i,
      /fight|battle|oppose|conflict/i,
    ];

    return characters.some(char =>
      interactionPatterns.some(
        pattern => pattern.test(text) && text.toLowerCase().includes(char.text.toLowerCase())
      )
    );
  }

  private calculateNarrativeRelevance(text: string, processedText?: ProcessedText): number {
    if (!processedText) return 0.5;

    const stageRelevance = processedText.temporalFlow.stages.some(stage =>
      stage.text.toLowerCase().includes(text.toLowerCase())
    )
      ? 0.4
      : 0;

    const plotRelevance = processedText.elements.plotDynamics.some(plot =>
      plot.text.toLowerCase().includes(text.toLowerCase())
    )
      ? 0.4
      : 0;

    const contextRelevance = text.split(/[.!?]+/).length > 1 ? 0.2 : 0;

    return Math.min(1, stageRelevance + plotRelevance + contextRelevance);
  }

  private calculateStructuralAlignment(text: string, processedText?: ProcessedText): number {
    if (!processedText) return 0;

    const stages = processedText.temporalFlow.stages;
    const currentIndex = stages.findIndex(stage => stage.text.includes(text));
    if (currentIndex === -1) return 0;

    // Calculate different aspects of structural alignment
    const narrativeFlowScore = this.calculateNarrativeFlowAlignment(text, stages, currentIndex);
    const stageContinuityScore = this.calculateStageContinuity(
      currentIndex > 0 ? stages[currentIndex - 1].text : '',
      text
    );
    const thematicAlignmentScore = this.calculateThematicAlignment(
      text,
      processedText,
      currentIndex
    );
    const structuralCoherenceScore = this.calculateStructuralCoherence(text, stages, currentIndex);
    const templateAlignmentScore = this.calculateTemplateAlignment(
      text,
      currentIndex,
      stages.length
    );
    const patternRecognitionScore = this.calculatePatternRecognitionScore(
      text,
      currentIndex,
      stages.length
    );

    // Calculate weights based on context
    const weights = this.calculateStructuralWeights(text, stages, currentIndex);

    // Combine scores using weighted average
    return (
      narrativeFlowScore * weights.narrativeFlow +
      stageContinuityScore * weights.stageContinuity +
      thematicAlignmentScore * weights.thematicAlignment +
      structuralCoherenceScore * weights.structuralCoherence +
      templateAlignmentScore * 0.15 +
      patternRecognitionScore * 0.15
    );
  }

  private calculateStructuralWeights(
    text: string,
    stages: any[],
    currentIndex: number
  ): {
    narrativeFlow: number;
    stageContinuity: number;
    thematicAlignment: number;
    structuralCoherence: number;
  } {
    // Base weights
    const weights = {
      narrativeFlow: 0.3,
      stageContinuity: 0.25,
      thematicAlignment: 0.25,
      structuralCoherence: 0.2,
    };

    // Adjust weights based on stage position
    if (currentIndex === 0) {
      // Setup stage - emphasize narrative flow and thematic setup
      weights.narrativeFlow = 0.4;
      weights.thematicAlignment = 0.3;
      weights.stageContinuity = 0.15;
      weights.structuralCoherence = 0.15;
    } else if (currentIndex === stages.length - 1) {
      // Resolution stage - emphasize continuity and coherence
      weights.stageContinuity = 0.35;
      weights.structuralCoherence = 0.3;
      weights.narrativeFlow = 0.2;
      weights.thematicAlignment = 0.15;
    } else if (this.isMajorPlotPoint(text)) {
      // Major plot points - balance all aspects
      weights.narrativeFlow = 0.25;
      weights.stageContinuity = 0.25;
      weights.thematicAlignment = 0.25;
      weights.structuralCoherence = 0.25;
    }

    return weights;
  }

  private isMajorPlotPoint(text: string): boolean {
    const majorPlotPointIndicators = [
      /climax|confrontation|revelation|turning\s*point/i,
      /critical|crucial|pivotal|decisive/i,
      /changes?\s*everything|fundamental\s*shift/i,
    ];

    return majorPlotPointIndicators.some(pattern => pattern.test(text));
  }

  private calculateNarrativeFlowAlignment(
    text: string,
    stages: any[],
    currentIndex: number
  ): number {
    const expectedPatterns = this.getExpectedNarrativePatterns(currentIndex, stages.length);
    const patternMatches = expectedPatterns.filter(pattern => pattern.test(text)).length;
    const patternScore = patternMatches / expectedPatterns.length;

    // Check for narrative transitions
    const transitionScore = this.evaluateNarrativeTransitions(text, stages, currentIndex);

    // Check for causal connections
    const causalScore = this.evaluateCausalConnections(text, stages, currentIndex);

    return patternScore * 0.4 + transitionScore * 0.3 + causalScore * 0.3;
  }

  private getExpectedNarrativePatterns(currentIndex: number, totalStages: number): RegExp[] {
    const stagePosition = currentIndex / totalStages;

    if (stagePosition <= 0.25) {
      return [
        /introduction|beginning|setup|establish/i,
        /initial|first|early/i,
        /prepare|set\s*up|introduce/i,
      ];
    } else if (stagePosition <= 0.5) {
      return [
        /develop|progress|advance/i,
        /build|escalate|intensify/i,
        /complication|challenge|obstacle/i,
      ];
    } else if (stagePosition <= 0.75) {
      return [
        /heighten|peak|climax/i,
        /critical|crucial|decisive/i,
        /confrontation|conflict|face-off/i,
      ];
    } else {
      return [/resolve|conclude|end/i, /final|last|ultimate/i, /resolution|closure|completion/i];
    }
  }

  private evaluateNarrativeTransitions(text: string, stages: any[], currentIndex: number): number {
    if (currentIndex === 0) return 1;

    const previousText = stages[currentIndex - 1].text;
    const transitionIndicators = [
      /then|next|after|following|subsequently/i,
      /meanwhile|during|while/i,
      /because|therefore|thus|hence/i,
      /however|but|although|despite/i,
    ];

    const hasTransitionWords = transitionIndicators.some(pattern => pattern.test(text));
    const hasSequentialFlow = this.hasSequentialProgression(previousText, text);
    const hasLogicalConnection = this.hasLogicalConnection(previousText, text);

    return (
      (hasTransitionWords ? 0.4 : 0) +
      (hasSequentialFlow ? 0.3 : 0) +
      (hasLogicalConnection ? 0.3 : 0)
    );
  }

  private evaluateCausalConnections(text: string, stages: any[], currentIndex: number): number {
    if (currentIndex === 0) return 1;

    const previousText = stages[currentIndex - 1].text;
    const causalIndicators = [
      /because|since|as\s+a\s+result|consequently/i,
      /leads?\s+to|results?\s+in|causes?/i,
      /due\s+to|owing\s+to|thanks\s+to/i,
    ];

    const hasCausalWords = causalIndicators.some(pattern => pattern.test(text));
    const hasActionReaction = this.hasActionReactionPattern(previousText, text);
    const hasConsequence = this.hasConsequentialRelation(previousText, text);

    return (hasCausalWords ? 0.4 : 0) + (hasActionReaction ? 0.3 : 0) + (hasConsequence ? 0.3 : 0);
  }

  private hasSequentialProgression(previousText: string, currentText: string): boolean {
    // Check for temporal progression
    const timeProgression = /before|after|then|next|following|later/i;
    return timeProgression.test(currentText) || this.hasSharedElements(previousText, currentText);
  }

  private hasLogicalConnection(previousText: string, currentText: string): boolean {
    // Check for logical relationship between events/actions
    const logicalConnectors = /therefore|thus|so|accordingly|consequently/i;
    return (
      logicalConnectors.test(currentText) || this.hasRelatedConcepts(previousText, currentText)
    );
  }

  private hasActionReactionPattern(previousText: string, currentText: string): boolean {
    // Check for action-reaction patterns
    const actionWords = /attempts?|tries?|acts?|does?/i;
    const reactionWords = /responds?|reacts?|replies?|counters?/i;
    return actionWords.test(previousText) && reactionWords.test(currentText);
  }

  private hasConsequentialRelation(previousText: string, currentText: string): boolean {
    // Check for cause-effect relationships
    const consequenceWords = /results?|effects?|impacts?|outcomes?/i;
    return consequenceWords.test(currentText) && this.hasSharedElements(previousText, currentText);
  }

  private calculateStageContinuity(previousText: string, currentText: string): number {
    let continuityScore = 0;

    // Check for shared elements
    const sharedWords = this.findSharedSignificantWords(previousText, currentText);
    continuityScore += Math.min(0.3, sharedWords.length * 0.1);

    // Check for causal connections
    if (/therefore|thus|consequently|because|since|as|so/i.test(currentText)) {
      continuityScore += 0.2;
    }

    // Check for temporal connections
    if (/then|after|before|while|during|when|meanwhile/i.test(currentText)) {
      continuityScore += 0.2;
    }

    // Check for thematic connections
    if (this.hasThematicConnection(previousText, currentText)) {
      continuityScore += 0.3;
    }

    return Math.min(1, continuityScore);
  }

  private findSharedSignificantWords(text1: string, text2: string): string[] {
    const words1 = new Set(text1.toLowerCase().match(/\b\w+\b/g) || []);
    const words2 = new Set(text2.toLowerCase().match(/\b\w+\b/g) || []);
    const stopWords = new Set([
      'the',
      'a',
      'an',
      'and',
      'or',
      'but',
      'in',
      'on',
      'at',
      'to',
      'for',
    ]);

    return Array.from(words1).filter(
      word => words2.has(word) && !stopWords.has(word) && word.length > 3
    );
  }

  private hasThematicConnection(text1: string, text2: string): boolean {
    // Check for shared themes, motifs, or symbolic elements
    const thematicElements = [
      /love|hate|fear|hope|destiny|fate|power|truth|justice|freedom/i,
      /life|death|birth|rebirth|transformation|change|growth/i,
      /good|evil|right|wrong|moral|ethical|choice|decision/i,
      /past|present|future|time|memory|history|legacy/i,
      /light|dark|shadow|sun|moon|star|sky|earth/i,
    ];

    return thematicElements.some(pattern => pattern.test(text1) && pattern.test(text2));
  }

  private calculateThematicAlignment(
    text: string,
    processedText: ProcessedText,
    currentIndex: number
  ): number {
    const previousThemes = new Set(
      processedText.temporalFlow.stages
        .slice(0, currentIndex)
        .flatMap(stage =>
          processedText.elements.themes.filter(theme =>
            stage.text.toLowerCase().includes(theme.text.toLowerCase())
          )
        )
        .map(theme => theme.text)
    );

    let thematicScore = 0;

    // Bonus for theme continuity
    processedText.elements.themes.forEach(theme => {
      if (text.toLowerCase().includes(theme.text.toLowerCase()) && previousThemes.has(theme.text)) {
        thematicScore += 0.3;
      }
    });

    return Math.min(1, thematicScore);
  }

  private calculateStructuralCoherence(text: string, stages: any[], currentIndex: number): number {
    const normalizedPosition = currentIndex / (stages.length - 1);
    let coherenceScore = 0;

    // Check for appropriate structural elements based on position
    if (normalizedPosition < 0.2) {
      // Setup phase
      coherenceScore += /introduce|begin|establish|set|open/i.test(text) ? 0.4 : 0;
      coherenceScore += /background|context|situation|state/i.test(text) ? 0.3 : 0;
      coherenceScore += /initial|first|early|preliminary/i.test(text) ? 0.3 : 0;
    } else if (normalizedPosition < 0.4) {
      // Rising action
      coherenceScore += /build|rise|grow|develop|progress/i.test(text) ? 0.4 : 0;
      coherenceScore += /complication|challenge|obstacle|difficulty/i.test(text) ? 0.3 : 0;
      coherenceScore += /tension|conflict|problem|issue/i.test(text) ? 0.3 : 0;
    } else if (normalizedPosition < 0.6) {
      // Middle development
      coherenceScore += /continue|persist|maintain|sustain/i.test(text) ? 0.4 : 0;
      coherenceScore += /change|shift|turn|twist|reveal/i.test(text) ? 0.3 : 0;
      coherenceScore += /deepen|intensify|escalate|heighten/i.test(text) ? 0.3 : 0;
    } else if (normalizedPosition < 0.8) {
      // Climax approach
      coherenceScore += /peak|climax|crisis|culminate/i.test(text) ? 0.4 : 0;
      coherenceScore += /confront|face|meet|encounter/i.test(text) ? 0.3 : 0;
      coherenceScore += /decisive|critical|crucial|vital/i.test(text) ? 0.3 : 0;
    } else {
      // Resolution
      coherenceScore += /resolve|conclude|end|finish|close/i.test(text) ? 0.4 : 0;
      coherenceScore += /outcome|result|consequence|effect/i.test(text) ? 0.3 : 0;
      coherenceScore += /final|last|ultimate|concluding/i.test(text) ? 0.3 : 0;
    }

    return coherenceScore;
  }

  private calculateConsistencyScore(
    text: string,
    arcPattern: PlotArcPattern,
    processedText?: ProcessedText
  ): number {
    if (!processedText) return 0.5;

    let score = 0;

    // Check theme consistency
    if (arcPattern.relatedThemes) {
      const themeConsistency =
        arcPattern.relatedThemes.filter(theme =>
          processedText.elements.themes.some(t =>
            t.text.toLowerCase().includes(theme.toLowerCase())
          )
        ).length / arcPattern.relatedThemes.length;
      score += themeConsistency * 0.4;
    }

    // Check character consistency
    if (arcPattern.expectedCharacterRoles) {
      const roleConsistency =
        arcPattern.expectedCharacterRoles.filter(role =>
          processedText.elements.characters.some(
            char => this.determineCharacterRole(text, char.text) === role
          )
        ).length / arcPattern.expectedCharacterRoles.length;
      score += roleConsistency * 0.4;
    }

    // Check pattern consistency
    const patternConsistency = arcPattern.pattern.test(text) ? 0.2 : 0;
    score += patternConsistency;

    return score;
  }

  private calculateDensityScore(text: string, arcPattern: PlotArcPattern): number {
    const words = text.split(/\s+/);
    const totalWords = words.length;

    let relevantWords = 0;
    const patterns = [
      arcPattern.pattern,
      ...(arcPattern.subPatterns || []),
      ...(arcPattern.contextPatterns || []),
    ];

    patterns.forEach(pattern => {
      const matches = text.match(pattern) || [];
      relevantWords += matches.reduce((sum, match) => sum + match.split(/\s+/).length, 0);
    });

    return Math.min(1, (relevantWords / totalWords) * 2);
  }

  private applyConfidenceModifiers(
    metrics: ArcConfidenceMetrics,
    arcPattern: PlotArcPattern,
    text: string
  ): number {
    // Placeholder for confidence modifiers
    return metrics.overallConfidence;
  }

  private async identifyPlotArcs(processedText: ProcessedText): Promise<PlotArc[]> {
    const plotArcs: PlotArc[] = [];
    const plotDynamics = processedText.elements.plotDynamics;

    for (const plotDynamic of plotDynamics) {
      const {
        type: arcType,
        confidence,
        metrics,
      } = this.determinePlotArcType(plotDynamic.text, processedText);
      const plotPoints = await this.extractPlotPointsForArc(plotDynamic, processedText);

      if (plotPoints.length > 0 && confidence >= 0.3) {
        // Minimum confidence threshold
        const tension = this.calculateTensionProgression(plotPoints, processedText);
        const resolution = this.calculateResolutionStrength(plotPoints);

        // Apply confidence-based adjustments
        plotPoints.forEach(point => {
          // Adjust significance based on confidence metrics
          point.significance *= confidence;

          // Boost significance for strong theme and character matches
          if (metrics.themeMatch > 0.7) point.significance *= 1.1;
          if (metrics.characterMatch > 0.7) point.significance *= 1.1;

          // Cap final significance
          point.significance = Math.min(1, point.significance);
        });

        plotArcs.push({
          name: arcType,
          description: plotDynamic.context,
          plotPoints,
          tension,
          resolution,
        });
      }
    }

    // Sort plot arcs by weighted significance
    return plotArcs.sort((a, b) => {
      const aWeight = this.plotArcPatterns.get(a.name)?.weight ?? 0;
      const bWeight = this.plotArcPatterns.get(b.name)?.weight ?? 0;
      const aSignificance = a.plotPoints.reduce((sum, p) => sum + p.significance, 0);
      const bSignificance = b.plotPoints.reduce((sum, p) => sum + p.significance, 0);
      return bWeight * bSignificance - aWeight * aSignificance;
    });
  }

  private async extractPlotPointsForArc(
    plotDynamic: any,
    processedText: ProcessedText
  ): Promise<PlotPoint[]> {
    const plotPoints: PlotPoint[] = [];
    const stages = processedText.temporalFlow.stages;

    stages.forEach((stage, index) => {
      const position = index / (stages.length - 1);
      const type = this.determinePlotPointType(stage.text, position, stages.length);

      if (type) {
        const context = this.extractContext(stage.text, plotDynamic.text);
        const significance = this.calculateSignificance(stage.text, type);
        const relatedElements = this.findRelatedElements(stage.text, processedText);

        plotPoints.push({
          type,
          position,
          context,
          significance,
          relatedElements,
        });
      }
    });

    return plotPoints;
  }

  private determinePlotPointType(
    text: string,
    position: number,
    totalStages: number
  ): PlotPoint['type'] | null {
    // Early stage
    if (position < 0.2) {
      for (const pattern of this.plotPointIndicators.get('inciting_incident') || []) {
        if (pattern.test(text)) return 'inciting_incident';
      }
    }

    // Middle stages
    if (position >= 0.2 && position < 0.6) {
      for (const pattern of this.plotPointIndicators.get('rising_action') || []) {
        if (pattern.test(text)) return 'rising_action';
      }
    }

    // Climax stage
    if (position >= 0.6 && position < 0.8) {
      for (const pattern of this.plotPointIndicators.get('climax') || []) {
        if (pattern.test(text)) return 'climax';
      }
    }

    // Late stages
    if (position >= 0.8) {
      for (const pattern of this.plotPointIndicators.get('falling_action') || []) {
        if (pattern.test(text)) return 'falling_action';
      }
      for (const pattern of this.plotPointIndicators.get('resolution') || []) {
        if (pattern.test(text)) return 'resolution';
      }
    }

    return null;
  }

  private extractContext(text: string, plotElement: string): string {
    const sentences = text.split(/[.!?]+/);
    const relevantSentences = sentences.filter(sentence =>
      sentence.toLowerCase().includes(plotElement.toLowerCase())
    );
    return relevantSentences.join('. ').trim() + '.';
  }

  private calculateSignificance(text: string, type: PlotPoint['type']): number {
    let significance = 0.5;

    // Adjust based on type
    const typeWeights = {
      inciting_incident: 0.7,
      rising_action: 0.5,
      climax: 0.9,
      falling_action: 0.6,
      resolution: 0.8,
    };
    significance *= typeWeights[type];

    // Adjust based on tension indicators
    for (const [level, patterns] of this.tensionIndicators.entries()) {
      if (patterns.some(pattern => pattern.test(text))) {
        switch (level) {
          case 'high':
            significance *= 1.3;
            break;
          case 'medium':
            significance *= 1.1;
            break;
          case 'low':
            significance *= 0.9;
            break;
        }
        break;
      }
    }

    // Adjust based on character involvement
    const characterMentions = text.match(/\b[A-Z][a-z]+\b/g)?.length || 0;
    significance *= 1 + characterMentions * 0.1;

    return Math.min(1, Math.max(0, significance));
  }

  private findRelatedElements(
    text: string,
    processedText: ProcessedText
  ): PlotPoint['relatedElements'] {
    const relatedElements: PlotPoint['relatedElements'] = [];

    // Find related characters
    processedText.elements.characters.forEach(character => {
      if (text.toLowerCase().includes(character.text.toLowerCase())) {
        relatedElements.push({
          type: 'character',
          element: character.text,
          role: this.determineCharacterRole(text, character.text),
        });
      }
    });

    // Find related themes
    processedText.elements.themes.forEach(theme => {
      if (text.toLowerCase().includes(theme.text.toLowerCase())) {
        relatedElements.push({
          type: 'theme',
          element: theme.text,
          role: this.determineThemeRole(text, theme.text),
        });
      }
    });

    return relatedElements;
  }

  private determineCharacterRole(context: string, character: string): string {
    const activePatterns = /leads|fights|decides|acts|chooses/i;
    const passivePatterns = /follows|receives|accepts|undergoes|experiences/i;
    const supportPatterns = /helps|assists|supports|aids|backs/i;

    if (activePatterns.test(context)) return 'active';
    if (passivePatterns.test(context)) return 'passive';
    if (supportPatterns.test(context)) return 'supporting';
    return 'neutral';
  }

  private determineThemeRole(context: string, theme: string): string {
    const centralPatterns = /central|main|primary|key|core/i;
    const supportingPatterns = /supporting|secondary|minor|background/i;
    const conflictingPatterns = /opposing|contrary|conflicting|contradicting/i;

    if (centralPatterns.test(context)) return 'central';
    if (supportingPatterns.test(context)) return 'supporting';
    if (conflictingPatterns.test(context)) return 'conflicting';
    return 'neutral';
  }

  private calculateTensionProgression(
    plotPoints: PlotPoint[],
    processedText: ProcessedText
  ): number[] {
    const numStages = processedText.temporalFlow.stages.length;
    const tension = new Array(numStages).fill(0);

    plotPoints.forEach(point => {
      const stageIndex = Math.floor(point.position * (numStages - 1));
      tension[stageIndex] = this.calculatePointTension(point);
    });

    // Interpolate missing values and smooth progression
    for (let i = 1; i < numStages - 1; i++) {
      if (tension[i] === 0) {
        tension[i] = (tension[i - 1] + tension[i + 1]) / 2;
      }
    }

    // Apply smoothing
    const smoothedTension = [...tension];
    for (let i = 1; i < numStages - 1; i++) {
      smoothedTension[i] = (tension[i - 1] + tension[i] * 2 + tension[i + 1]) / 4;
    }

    return smoothedTension;
  }

  private calculatePointTension(point: PlotPoint): number {
    let tension = point.significance;

    // Get genre from context
    const genre = this.determineGenre(point.context);

    // Apply genre-specific tension modifiers if available
    if (genre && this.genreSpecificIndicators.has(genre)) {
      const genreIndicators = this.genreSpecificIndicators.get(genre)!;

      // Check for extreme tension indicators
      for (const [level, patterns] of genreIndicators.tension.entries()) {
        if (patterns.some(pattern => pattern.test(point.context))) {
          switch (level) {
            case 'extreme':
              tension *= 1.5 * genreIndicators.weightModifiers.tension;
              break;
            case 'high':
              tension *= 1.3 * genreIndicators.weightModifiers.tension;
              break;
            case 'building':
              tension *= 1.1 * genreIndicators.weightModifiers.tension;
              break;
          }
          break;
        }
      }
    }

    // Apply existing tension calculations
    const typeMultipliers = {
      inciting_incident: 0.6,
      rising_action: 0.8,
      climax: 1.0,
      falling_action: 0.7,
      resolution: 0.5,
    };
    tension *= typeMultipliers[point.type];

    // Adjust based on related elements
    const activeCharacters = point.relatedElements.filter(
      el => el.type === 'character' && el.role === 'active'
    ).length;
    tension *= 1 + activeCharacters * 0.1;

    // Adjust based on conflicting themes
    const conflictingThemes = point.relatedElements.filter(
      el => el.type === 'theme' && el.role === 'conflicting'
    ).length;
    tension *= 1 + conflictingThemes * 0.15;

    return Math.min(1, Math.max(0, tension));
  }

  private calculateResolutionStrength(plotPoints: PlotPoint[]): number {
    const resolutionPoints = plotPoints.filter(
      point => point.type === 'falling_action' || point.type === 'resolution'
    );

    if (resolutionPoints.length === 0) return 0;

    const avgSignificance =
      resolutionPoints.reduce((sum, point) => sum + point.significance, 0) /
      resolutionPoints.length;

    const hasProperClosure = resolutionPoints.some(point =>
      point.relatedElements.some(el => el.role === 'active' || el.role === 'central')
    );

    return hasProperClosure ? avgSignificance : avgSignificance * 0.7;
  }

  private analyzePlotStructure(
    plotPoints: PlotPoint[],
    plotArcs: PlotArc[]
  ): PlotAnalysisResult['structure'] {
    const completeness = this.calculateCompleteness(plotPoints);
    const balance = this.calculateBalance(plotPoints);
    const complexity = this.calculateComplexity(plotArcs, plotPoints);

    return {
      completeness,
      balance,
      complexity,
    };
  }

  private calculateCompleteness(plotPoints: PlotPoint[]): number {
    const requiredTypes: PlotPoint['type'][] = [
      'inciting_incident',
      'rising_action',
      'climax',
      'falling_action',
      'resolution',
    ];

    const presentTypes = new Set(plotPoints.map(point => point.type));
    const coverage =
      requiredTypes.filter(type => presentTypes.has(type)).length / requiredTypes.length;

    const significanceWeight =
      plotPoints.reduce((sum, point) => sum + point.significance, 0) / plotPoints.length;

    return coverage * 0.7 + significanceWeight * 0.3;
  }

  private calculateBalance(plotPoints: PlotPoint[]): number {
    if (plotPoints.length === 0) return 0;

    // Sort points by position
    const sortedPoints = [...plotPoints].sort((a, b) => a.position - b.position);

    // Calculate distribution of plot points
    const segments = 5; // For five-act structure
    const distribution = new Array(segments).fill(0);

    sortedPoints.forEach(point => {
      const segment = Math.floor(point.position * segments);
      distribution[Math.min(segment, segments - 1)] += 1;
    });

    // Calculate variance in distribution
    const avgPointsPerSegment = plotPoints.length / segments;
    const variance =
      distribution.reduce((sum, count) => sum + Math.pow(count - avgPointsPerSegment, 2), 0) /
      segments;

    // Calculate balance score (inverse of normalized variance)
    return Math.max(0, 1 - variance / (avgPointsPerSegment * avgPointsPerSegment));
  }

  private calculateComplexity(plotArcs: PlotArc[], plotPoints: PlotPoint[]): number {
    if (plotArcs.length === 0 || plotPoints.length === 0) return 0;

    // Calculate arc complexity
    const arcComplexity = plotArcs.length / 5; // Normalize against expected max of 5 arcs

    // Calculate interaction complexity
    const interactionCount = plotPoints.reduce(
      (sum, point) => sum + point.relatedElements.length,
      0
    );
    const avgInteractionsPerPoint = interactionCount / plotPoints.length;
    const interactionComplexity = Math.min(1, avgInteractionsPerPoint / 5);

    // Calculate theme complexity
    const uniqueThemes = new Set(
      plotPoints
        .flatMap(point => point.relatedElements)
        .filter(el => el.type === 'theme')
        .map(el => el.element)
    ).size;
    const themeComplexity = Math.min(1, uniqueThemes / 8);

    // Weighted combination
    return arcComplexity * 0.4 + interactionComplexity * 0.3 + themeComplexity * 0.3;
  }

  private async analyzePacing(
    plotPoints: PlotPoint[],
    processedText: ProcessedText
  ): Promise<PlotAnalysisResult['pacing']> {
    const progression = this.calculatePacingProgression(plotPoints, processedText);
    const consistency = this.calculatePacingConsistency(progression);
    const overall = this.calculateOverallPacing(progression, plotPoints);

    return {
      overall,
      consistency,
      progression,
    };
  }

  private calculatePacingProgression(
    plotPoints: PlotPoint[],
    processedText: ProcessedText
  ): number[] {
    const numStages = processedText.temporalFlow.stages.length;
    const pacing = new Array(numStages).fill(0);

    // Calculate initial pacing values with genre-specific considerations
    plotPoints.forEach(point => {
      const stageIndex = Math.floor(point.position * (numStages - 1));
      let pacingValue = point.significance;

      // Apply genre-specific pacing modifiers
      const genre = this.determineGenre(point.context);
      if (genre && this.genreSpecificIndicators.has(genre)) {
        const genreIndicators = this.genreSpecificIndicators.get(genre)!;

        // Check for pacing indicators
        for (const [level, patterns] of genreIndicators.pacing.entries()) {
          if (patterns.some(pattern => pattern.test(point.context))) {
            switch (level) {
              case 'rapid':
                pacingValue *= 1.4 * genreIndicators.weightModifiers.pacing;
                break;
              case 'steady':
                pacingValue *= 1.0 * genreIndicators.weightModifiers.pacing;
                break;
              case 'slow':
                pacingValue *= 0.7 * genreIndicators.weightModifiers.pacing;
                break;
            }
            break;
          }
        }
      }

      pacing[stageIndex] = pacingValue;
    });

    // Interpolate and smooth
    for (let i = 1; i < numStages - 1; i++) {
      if (pacing[i] === 0) {
        pacing[i] = (pacing[i - 1] + pacing[i + 1]) / 2;
      }
    }

    // Apply exponential smoothing with genre-aware alpha
    const baseAlpha = 0.3;
    const genre = this.determineGenre(processedText.text);
    const genreModifier =
      genre && this.genreSpecificIndicators.has(genre)
        ? this.genreSpecificIndicators.get(genre)!.weightModifiers.pacing
        : 1.0;
    const alpha = Math.min(0.8, baseAlpha * genreModifier);

    const smoothedPacing = [...pacing];
    for (let i = 1; i < numStages; i++) {
      smoothedPacing[i] = alpha * pacing[i] + (1 - alpha) * smoothedPacing[i - 1];
    }

    return smoothedPacing;
  }

  private calculatePacingConsistency(pacing: number[]): number {
    if (pacing.length < 2) return 1;

    // Calculate variance in pacing changes
    const changes = pacing.slice(1).map((value, index) => Math.abs(value - pacing[index]));
    const avgChange = changes.reduce((sum, change) => sum + change, 0) / changes.length;
    const variance =
      changes.reduce((sum, change) => sum + Math.pow(change - avgChange, 2), 0) / changes.length;

    // Convert variance to consistency score (inverse relationship)
    return Math.max(0, 1 - Math.sqrt(variance));
  }

  private calculateOverallPacing(pacing: number[], plotPoints: PlotPoint[]): number {
    if (pacing.length === 0) return 0;

    // Calculate average pacing
    const avgPacing = pacing.reduce((sum, value) => sum + value, 0) / pacing.length;

    // Calculate pacing effectiveness based on plot point distribution
    const plotPointDistribution = plotPoints.reduce((acc, point) => {
      acc[point.type] = (acc[point.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    // Ideal distribution weights
    const idealWeights = {
      inciting_incident: 0.1,
      rising_action: 0.3,
      climax: 0.2,
      falling_action: 0.2,
      resolution: 0.2,
    };

    // Calculate distribution score
    let distributionScore = 0;
    for (const [type, idealWeight] of Object.entries(idealWeights)) {
      const actualCount = plotPointDistribution[type] || 0;
      const totalPoints = plotPoints.length;
      const actualWeight = totalPoints > 0 ? actualCount / totalPoints : 0;
      distributionScore += 1 - Math.abs(idealWeight - actualWeight);
    }
    distributionScore /= Object.keys(idealWeights).length;

    // Combine metrics
    return avgPacing * 0.6 + distributionScore * 0.4;
  }

  private calculateCoherence(plotArcs: PlotArc[], plotPoints: PlotPoint[]): number {
    const arcCoherence = this.calculateArcCoherence(plotArcs);
    const pointCoherence = this.calculatePointCoherence(plotPoints);
    const structuralCoherence = this.calculateStructuralCoherence(plotArcs, plotPoints);

    return arcCoherence * 0.3 + pointCoherence * 0.3 + structuralCoherence * 0.4;
  }

  private calculateArcCoherence(plotArcs: PlotArc[]): number {
    if (plotArcs.length === 0) return 0;

    let coherenceScore = 0;

    plotArcs.forEach(arc => {
      // Check tension progression
      const tensionCoherence = this.checkTensionProgression(arc.tension) ? 1 : 0;

      // Check plot point sequence
      const sequenceCoherence = arc.plotPoints.every((point, i) => {
        if (i === 0) return true;
        return this.isValidPointProgression(arc.plotPoints[i - 1].type, point.type);
      })
        ? 1
        : 0;

      coherenceScore += (tensionCoherence + sequenceCoherence) / 2;
    });

    return coherenceScore / plotArcs.length;
  }

  private checkTensionProgression(tension: number[]): boolean {
    // Check if tension generally rises and falls appropriately
    const peak = Math.max(...tension);
    const peakIndex = tension.indexOf(peak);

    // Should peak in the latter half but not at the very end
    return (
      peakIndex > tension.length * 0.5 &&
      peakIndex < tension.length * 0.8 &&
      tension[tension.length - 1] < peak
    );
  }

  private calculatePointCoherence(plotPoints: PlotPoint[]): number {
    if (plotPoints.length === 0) return 0;

    let coherenceScore = 0;
    const sortedPoints = [...plotPoints].sort((a, b) => a.position - b.position);

    // Check sequence coherence
    for (let i = 1; i < sortedPoints.length; i++) {
      if (this.isValidPointProgression(sortedPoints[i - 1].type, sortedPoints[i].type)) {
        coherenceScore += 1;
      }
    }

    return coherenceScore / (sortedPoints.length - 1);
  }

  private isValidPointProgression(
    previousType: PlotPoint['type'],
    currentType: PlotPoint['type']
  ): boolean {
    const progression: Record<PlotPoint['type'], PlotPoint['type'][]> = {
      inciting_incident: ['rising_action'],
      rising_action: ['rising_action', 'climax'],
      climax: ['falling_action', 'resolution'],
      falling_action: ['falling_action', 'resolution'],
      resolution: ['resolution'],
    };

    return progression[previousType]?.includes(currentType) ?? false;
  }

  private calculateTemplateAlignment(
    text: string,
    currentIndex: number,
    totalStages: number
  ): number {
    let maxScore = 0;
    const position = currentIndex / totalStages;

    for (const [template, patterns] of this.narrativeStructureTemplates) {
      const expectedIndex = Math.floor(position * patterns.length);
      const expectedPattern = patterns[expectedIndex];

      if (expectedPattern.test(text)) {
        let score = 0.7; // Base score for matching expected position

        // Check for surrounding patterns
        if (expectedIndex > 0 && patterns[expectedIndex - 1].test(text)) {
          score += 0.15; // Bonus for previous stage pattern
        }
        if (expectedIndex < patterns.length - 1 && patterns[expectedIndex + 1].test(text)) {
          score += 0.15; // Bonus for next stage pattern
        }

        maxScore = Math.max(maxScore, score);
      }
    }

    return maxScore;
  }

  private calculatePatternRecognitionScore(
    text: string,
    currentIndex: number,
    totalStages: number
  ): number {
    const position = currentIndex / totalStages;
    let score = 0;
    let totalWeight = 0;

    // Determine which pattern set to use based on position
    const patternSet =
      position <= 0.3
        ? 'setup_patterns'
        : position <= 0.7
        ? 'conflict_patterns'
        : 'resolution_patterns';

    const patterns = this.sophisticatedPatternRecognition.get(patternSet) || [];

    for (const { pattern, weight, context, requires, excludes } of patterns) {
      if (pattern.test(text)) {
        let patternScore = weight;

        // Check context if specified
        if (context && context.test(text)) {
          patternScore *= 1.2;
        }

        // Check required elements
        if (requires) {
          const hasAllRequired = requires.every(req => this.hasRequiredElement(text, req));
          if (!hasAllRequired) patternScore *= 0.5;
        }

        // Check excluded elements
        if (excludes) {
          const hasExcluded = excludes.some(excl => this.hasExcludedElement(text, excl));
          if (hasExcluded) patternScore *= 0.5;
        }

        score += patternScore;
        totalWeight += weight;
      }
    }

    return totalWeight > 0 ? score / totalWeight : 0;
  }

  private hasRequiredElement(text: string, requirement: string): boolean {
    const requirementPatterns: Record<string, RegExp> = {
      character: /\b[A-Z][a-z]+\b/,
      location: /at\s+the\s+[a-z]+|in\s+the\s+[a-z]+/i,
      antagonist: /enemy|opponent|rival|villain/i,
      obstacle: /challenge|difficulty|problem|barrier/i,
      stakes: /risk|danger|consequence|cost/i,
      tension: /tension|conflict|pressure|stress/i,
      character_development: /change|grow|learn|realize/i,
    };

    return requirementPatterns[requirement]?.test(text) ?? false;
  }

  private hasExcludedElement(text: string, exclusion: string): boolean {
    const exclusionPatterns: Record<string, RegExp> = {
      ongoing_conflict: /still|continues|ongoing|unresolved/i,
      unresolved_tension: /remains|lingers|persists|continues/i,
    };

    return exclusionPatterns[exclusion]?.test(text) ?? false;
  }

  private determineGenre(text: string): string | null {
    const genreIndicators = {
      thriller: /thriller|suspense|mystery|crime|detective/i,
      horror: /horror|terror|supernatural|monster|ghost/i,
      mystery: /mystery|detective|investigation|crime|puzzle/i,
      romance: /romance|love|relationship|passion|heart/i,
      action: /action|fight|battle|combat|adventure/i,
    };

    for (const [genre, pattern] of Object.entries(genreIndicators)) {
      if (pattern.test(text)) {
        return genre;
      }
    }

    return null;
  }
}

export const plotAnalyzer = new PlotAnalyzer();
export default PlotAnalyzer;
