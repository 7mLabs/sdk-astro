export interface Position { id: string; longitude: number; speed?: number | null; }
export interface AspectRule { angle: number; maxOrb: number; }
/** Caller declarations only; the geometry engine does not verify or infer these settings. */
export interface GeometrySourceContext {
  zodiac?: 'tropical' | 'sidereal'; ayanamsa?: string; referenceFrame?: string;
  coordinates?: 'geocentric' | 'topocentric' | 'heliocentric'; houseSystem?: string;
  sourceId?: string; sourceVersion?: string;
}
export interface GeometryRequest {
  operation: 'chart' | 'harmonic' | 'synastry';
  sourceContext?: GeometrySourceContext;
  /** Only valid for synastry; declares otherPositions separately. */
  otherSourceContext?: GeometrySourceContext;
  positions: Position[];
  otherPositions?: Position[];
  houses?: number[];
  otherHouses?: number[];
  harmonic?: number;
  aspectRules?: AspectRule[];
}
export interface NatalRequest {
  includeMetadata?: boolean;
  operation: 'natal';
  /** Gregorian UTC; date/hour/minute must have integer values. Caller converts local time to UTC. */
  utc: { year: number; month: number; day: number; hour: number; minute: number; second?: number; };
  /** Degrees, north/east positive. */
  location: { latitude: number; longitude: number; };
  houseSystem?: 'placidus' | 'wholeSign';
  aspectRules?: AspectRule[];
  /** Default major; mutually exclusive with aspectRules. */
  aspectPreset?: 'major' | 'extended';
  /** Opt-in natal points. standard = Chiron, true North Node and mean Lilith. */
  additionalPoints?: 'standard' | 'all' | AdditionalPointId[];
}
export type AdditionalPointId = 'chiron' | 'trueNorthNode' | 'trueSouthNode' | 'meanNorthNode' | 'meanSouthNode' | 'meanLilith' | 'osculatingLilith';
export type ChartBodyId = NatalBodyId | AdditionalPointId;
export interface AdditionalPoint extends Placement {
  id: AdditionalPointId; definition: AdditionalPointId;
  kind: 'minorBody' | 'lunarNode' | 'lunarApogee';
  ephemeris: 'moshier' | 'swiss-asteroid-seas_18-with-moshier-reference';
}
export type DomainName = 'career' | 'love' | 'relationships' | 'family' | 'finance'
  | 'identity' | 'learning' | 'creativity' | 'innerLife' | 'dailyLife';
export type NatalBodyId = 'sun' | 'moon' | 'mercury' | 'venus' | 'mars' | 'jupiter'
  | 'saturn' | 'uranus' | 'neptune' | 'pluto';
export type NatalAngleId = 'ascendant' | 'midheaven' | 'descendant' | 'imumCoeli';
export interface ProfileSelectors {
  /** Unique integer-valued house numbers from 1 through 12. */
  houses?: number[]; bodies?: NatalBodyId[]; angles?: NatalAngleId[];
}
export interface ProfileSectionInput extends ProfileSelectors {
  /** ASCII identifier; prototype keys are reserved. At least one selector is required. */
  id: string;
}
export interface CustomProfileInput extends ProfileSelectors {
  /** Unique ASCII identifier, distinct from builtin IDs and prototype keys. */
  id: string;
  /** ASCII version label; default 1.0. */
  version?: string;
  /** Up to eight sections; each section may extend beyond the parent selectors. */
  sections?: ProfileSectionInput[];
}
export interface ProfileSectionDefinition {
  id: string; houses: number[]; bodies: NatalBodyId[]; angles: NatalAngleId[];
}
export interface ProfileDefinition {
  id: string; version: string; houses: number[]; bodies: NatalBodyId[];
  angles: NatalAngleId[]; sections: ProfileSectionDefinition[];
}
export interface NatalDomainsRequest extends Omit<NatalRequest, 'operation'> {
  includeMetadata?: boolean;
  operation: 'natalDomains';
  /** Absent selects all ten builtins. Empty is valid only with nonempty customProfiles. */
  domains?: DomainName[];
  /** One through eight custom profiles. Each profile requires at least one selector. */
  customProfiles?: CustomProfileInput[];
  rulership?: 'traditional' | 'modern';
  /** Default extended. Mutually exclusive with aspectRules. */
  aspectPreset?: 'major' | 'extended';
}
export type CoupleDomainName = 'attraction' | 'communication' | 'emotionalConnection'
  | 'longTerm' | 'sharedResources' | 'homeFamily';
export type CoupleChartId = 'A' | 'B';
export type NatalHouseId = 'H1' | 'H2' | 'H3' | 'H4' | 'H5' | 'H6'
  | 'H7' | 'H8' | 'H9' | 'H10' | 'H11' | 'H12';
export type NatalPointId = NatalBodyId | NatalAngleId | NatalHouseId;
/** IDs are namespaced because each person has their own Sun, houses and angles. */
export type CouplePointId = `${CoupleChartId}:${NatalPointId}`;
export type CoupleBodyId = `${CoupleChartId}:${NatalBodyId}`;
export type CoupleHouseId = `${CoupleChartId}:${NatalHouseId}`;
export interface BirthInput {
  utc: NatalRequest['utc']; location: NatalRequest['location'];
  houseSystem?: 'placidus' | 'wholeSign';
}
export interface CoupleRequestBase {
  includeMetadata?: boolean;
  operation: 'couple'; personA: BirthInput; personB: BirthInput;
  /** Absent selects all six pair builtins. Empty requires nonempty customProfiles. */
  domains?: CoupleDomainName[]; customProfiles?: CustomProfileInput[];
  rulership?: 'traditional' | 'modern';
  /** Opt in to symbolic chart C; omitted preserves the existing synastry payload. */
  composite?: CompositeOptions;
}
/** Aspect presets and explicit rules are mutually exclusive. Explicit [] selects no aspects. */
export type CoupleRequest = CoupleRequestBase & (
  | { aspectPreset?: 'major' | 'extended'; aspectRules?: never; }
  | { aspectRules: AspectRule[]; aspectPreset?: never; }
);
export type CompositeHouseMethod = 'midpoint' | 'wholeSignFromMidpointAscendant';
export type CompositeAntipodalPolicy = 'error' | 'lowerLongitude';
export interface CompositeOptions {
  /** Default midpoint. Invalid cusp order fails; cusps are never silently repaired. */
  houseMethod?: CompositeHouseMethod;
  /** Default error. lowerLongitude explicitly resolves exactly opposite source points. */
  antipodalPolicy?: CompositeAntipodalPolicy;
  /** Absent selects the same ten profile definitions as individual natal reports. */
  domains?: DomainName[];
  customProfiles?: CustomProfileInput[];
}
export interface CompositeRequestBase extends CompositeOptions {
  includeMetadata?: boolean;
  operation: 'composite'; personA: BirthInput; personB: BirthInput;
  rulership?: 'traditional' | 'modern';
}
export type CompositeRequest = CompositeRequestBase & (
  | { aspectPreset?: 'major' | 'extended'; aspectRules?: never; }
  | { aspectRules: AspectRule[]; aspectPreset?: never; }
);
export type DavisonVariant = 'uncorrected' | 'corrected';
/** Arithmetic geographical means; time midpoint in UT1. corrected targets midpoint MC. */
export type DavisonRequest = Omit<CompositeRequestBase, 'operation' | 'houseMethod' | 'antipodalPolicy'> & {
  operation: 'davison'; variant?: DavisonVariant; houseSystem?: BirthInput['houseSystem'];
} & ForecastAspectSettings;
export interface DavisonProvenance {
  variant: DavisonVariant; geographicMethod: 'arithmeticCoordinateMean'; timeMidpointScale: 'UT1';
  meanJulianDayUt1: number; derivedJulianDayUt1: number; timeCorrectionSeconds: number;
  targetMidheaven: number | null; midheavenResidualDegrees: number | null;
  mcToleranceDegrees: number; iterations: number;
  sourceCalculations: { A: BasicNatalCalculation; B: BasicNatalCalculation };
  sourceBirths: { A: Pick<BirthInput, 'utc' | 'location'>; B: Pick<BirthInput, 'utc' | 'location'> };
}
export interface DavisonResult extends Omit<NatalDomainsResult, 'calculation' | 'data'> {
  calculation: Omit<NatalDomainsResult['calculation'], 'scope' | 'chartKind'> & {
    scope: 'davison-relationship-data'; chartKind: 'davisonRelationship';
    construction: 'timePlaceMidpoint'; variant: DavisonVariant;
  };
  data: Omit<NatalDomainsData, 'chartKind' | 'subjectCount' | 'domains' | 'customDomains'> & {
    chartKind: 'davisonRelationship'; subjectCount: 2; provenance: DavisonProvenance;
    domains: Partial<Record<DomainName, DomainView<'davisonRelationship'>>>;
    customDomains: Record<string, DomainView<'davisonRelationship'>>;
  };
}
/** Revisions identify a fixed set of horary rules across SDK upgrades. */
export type HoraryRuleset = 'western-traditional-v1' | 'lilly-1647-v1';
export type HoraryHouseSystem = 'regiomontanus' | NonNullable<BirthInput['houseSystem']>;
export type HoraryHouseOrder = 'increasingLongitude' | 'decreasingLongitude';
export type HoraryBodyId = Exclude<NatalBodyId, 'uranus' | 'neptune' | 'pluto'>;
export type HoraryAspectAngle = 0 | 60 | 90 | 120 | 180;
export type HoraryHouseNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
export interface HoraryMoment extends Pick<BirthInput, 'utc' | 'location'> {
  /** Defaults to regiomontanus for horary. */
  houseSystem?: HoraryHouseSystem;
}
export interface HoraryRequest {
  operation: 'horary'; moment: HoraryMoment; quesitedHouse: HoraryHouseNumber;
  /** Omission selects western-traditional-v1. */
  ruleset?: HoraryRuleset;
  /** Optional Lilly evidence. A scan requires distinct classical bodies and explicit bounds. */
  lillyAnalysis?: { extended?: boolean; accidentalDignities?: boolean; timeline?: { bodyIds: [HoraryBodyId, HoraryBodyId]; historyDays: number; futureDays: number } };
  /** Lilly only. Count relativeHouse inclusively from baseHouse. */
  turnedHouse?: { baseHouse: HoraryHouseNumber; relativeHouse: HoraryHouseNumber };
}
export interface HorarySignificator {
  houseNumber: HoraryHouseNumber; cuspLongitude: number; cuspSign: string; rulerBodyId: HoraryBodyId;
}
interface HoraryEventTime { utc: Required<NatalRequest['utc']>; julianDayUt1: number; }
type HoraryLunarContact = HoraryEventTime & { otherBodyId: Exclude<HoraryBodyId, 'moon'>; angle: HoraryAspectAngle };
export type HoraryMoonCourse = {
  method: 'exactMajorAspectBeforeNextSignIngress' | 'inOrbLunarContinuity'; currentSign: string;
  hasSeparatingContact?: boolean;
  applicationWithoutSeparation?: HoraryLunarContact;
  nextIngress: HoraryEventTime & { toSign: string };
} & (
  | { isVoidOfCourse: true; nextAspect: null }
  | { isVoidOfCourse: false; nextAspect: HoraryLunarContact }
);
export type LillyDignity = 'domicile' | 'exaltation' | 'triplicity' | 'term' | 'face';
export interface LillyFortitudes {
  source: 'CA1647-p115';
  nodeModel: 'mean';
  partile: 'sameNumberedDegree';
  targetLongitudes: {
    venus: number;
    jupiter: number;
    mars: number;
    saturn: number;
    northNode: number;
    southNode: number;
    regulus: number;
    spica: number;
    algol: number;
  };
  bodies: Array<{
    bodyId: HoraryBodyId;
    solar: null | {
      condition: 'cazimi' | 'combust' | 'underBeams' | 'free';
      points: 5 | -4 | -5;
      sameSign: boolean;
      distanceDegrees: number;
      side: 'oriental' | 'occidental' | null;
    };
    orientation: null | {
      rule: 'oriental' | 'occidental' | 'increasingLight' | 'decreasingLight';
      points: -2 | 2;
    };
    motion24h: {
      signedDegrees: number;
      meanDegrees: number;
      rule: 'swift' | 'slow' | 'equal';
      points: -2 | 0 | 2;
    };
    contacts: Array<{
      targetId: 'venus' | 'jupiter' | 'mars' | 'saturn' | 'northNode' | 'southNode' | 'regulus' | 'spica' | 'algol';
      angle: HoraryAspectAngle;
      orbDegrees: number;
      points: -5 | -4 | -3 | 3 | 4 | 5 | 6;
    }>;
    besiegementPoints: -5 | 0;
  }>;
}
export interface LillyConsiderations {
  source: 'CA1647-pp121-123';
  planetaryHour: {
    status: 'noBracket';
  } | {
    status: 'available';
    dayRuler: HoraryBodyId;
    number: number;
    ruler: HoraryBodyId;
    startJulianDayUt1: number;
    endJulianDayUt1: number;
    sameRuler: boolean;
    rulesRisingTriplicity: boolean;
    activeTriplicityRuler: boolean;
    sameBaseNature: boolean;
  };
  ascendant: {
    degreeInSign: number;
    early: boolean;
    late: boolean;
    shortAscensionList: boolean;
  };
  ascendantRulerCombust: boolean;
  moon: {
    degreeInSign: number;
    lastThreeDegrees: boolean;
    lateSignList: boolean;
    viaCombusta: boolean;
    voidOfCourse: boolean;
    voidExceptionSign: boolean;
  };
  saturn: {
    effectiveHouse: HoraryHouseNumber;
    inFirst: boolean;
    inSeventh: boolean;
    retrograde: boolean;
  };
  seventh: {
    isQuesited: boolean;
    ruler: HoraryBodyId;
    rulerRetrograde: boolean;
    rulerInFall: boolean;
    rulerInMaleficTerm: boolean;
  };
  requiresContext: Array<string>;
}
export interface LillyReview {
  phase: 'outsideOrb' | 'exact' | 'stationary' | 'applying' | 'separating';
  gapDegrees: null | number;
  bodies: Array<{
    bodyId: HoraryBodyId;
    speedDegreesPerDay: number;
    sign: string;
    modality: 'cardinal' | 'fixed' | 'mutable';
    effectiveHouse: HoraryHouseNumber;
    houseType: 'angular' | 'succedent' | 'cadent';
  }>;
  pairContacts: Array<{
    eventId: string;
    offsetDaysUt1: number;
    boundaryIds: Array<string>;
  }>;
  futureBoundaryIds: Array<string>;
  interveningContactIds: Array<string>;
  firstFutureLimit: 'pairContact' | 'coincident' | 'boundary' | 'windowEnd';
  chains: Array<{
    bodyIds: Array<HoraryBodyId>;
    contactIds: Array<string>;
    boundaryIds: Array<string>;
  }>;
}
export interface LillyTimeline {
  review?: LillyReview;
  bodyIds: [HoraryBodyId, HoraryBodyId];
  window: Omit<NormalizedForecastPeriod, 'kind'> & { kind: 'range' };
  questionJulianDayUt1: number;
  status: 'outsideOrb' | 'exactAtQuestion' | 'relativeStationAtQuestion' | 'separating' | 'exact' | 'segmentEnded' | 'openAtEnd';
  angleAtQuestion: HoraryAspectAngle | null;
  segmentEventId: string | null;
  events: Array<HoraryEventTime & {
    id: string; type: 'planetaryAspect' | 'station' | 'ingress' | 'relativeStation'; bodyIds: HoraryBodyId[];
    phase: 'history' | 'atQuestion' | 'future';
    details: { angle?: HoraryAspectAngle; branchLongitude?: number; boundaryLongitude?: number; direction?: 'direct' | 'retrograde'; fromSign?: string; toSign?: string };
  }>;
  mechanisms: Array<{ kind: 'direct' | 'translation' | 'collection' | 'prohibition' | 'frustration' | 'refranation'; thirdOrTurningBodyId: HoraryBodyId | null; eventIds: string[] }>;
}
export interface LillyEvidence {
  fortitudes?: LillyFortitudes;
  considerations?: LillyConsiderations;
  timeline?: LillyTimeline;
  accidentalDignities?: {
    source: 'CA1647-p115'; scope: 'houseAndDirection';
    bodies: Array<{ bodyId: HoraryBodyId; radixHouse: HoraryHouseNumber; effectiveHouse: HoraryHouseNumber; housePoints: number; speedDegreesPerDay: number; motion: { rule: 'direct' | 'retrograde'; points: 4 | -5 } | null }>;
  };
  sect: 'day' | 'night';
  sunAltitudeDegrees: number;
  dignities: Array<{
    bodyId: HoraryBodyId; sign: string; degreeInSign: number;
    rulers: Record<Exclude<LillyDignity, 'exaltation'>, HoraryBodyId> & { exaltation: HoraryBodyId | null };
    ownDignities: LillyDignity[]; detriment: boolean; fall: boolean;
  }>;
  receptions: Array<{ receiverBodyId: HoraryBodyId; receivedBodyId: HoraryBodyId; grounds: LillyDignity[]; mutual: boolean }>;
  turnedHouse: null | { baseHouse: HoraryHouseNumber; relativeHouse: HoraryHouseNumber; significator: HorarySignificator; sharedRulerWith: Array<'querent' | 'quesited'> };
}
export interface HoraryResult extends Omit<Result, 'calculation' | 'data'> {
  calculation: Omit<BasicNatalCalculation, 'scope' | 'houseSystem'> & {
    operation: 'horary'; scope: 'horary-indicators'; chartKind: 'horary'; houseSystem: HoraryHouseSystem;
    houseOrder: HoraryHouseOrder; ruleset: HoraryRuleset; rulesetVersion: 1; orbPolicy?: { method: 'sumOfPlanetaryMoieties'; planetaryOrbs: Record<HoraryBodyId, number> }; rulership: 'traditional'; bodyIds: HoraryBodyId[];
  };
  data: {
    chart: Omit<NatalData, 'additionalPoints' | 'placements' | 'aspects' | 'houses'> & {
      houses: Array<House & { rulerBodyId: HoraryBodyId }>;
      placements: Array<Placement & { id: HoraryBodyId; nextCuspWithinFiveDegrees?: { houseNumber: HoraryHouseNumber; distanceDegrees: number } | null }>;
      aspects: Array<Aspect & { body1: HoraryBodyId; body2: HoraryBodyId; angle: HoraryAspectAngle }>;
    };
    significators: { querent: HorarySignificator; quesited: HorarySignificator; moonBodyId: 'moon' };
    voidOfCourseMoon: HoraryMoonCourse;
    lillyEvidence?: LillyEvidence;
  };
}
/** Fixed civil UTC offset; no IANA timezone conversion or DST inference. */
export type ForecastPeriod =
  | { kind: 'day'; year: number; month: number; day: number; utcOffsetMinutes?: number; }
  | { kind: 'month'; year: number; month: number; day?: never; utcOffsetMinutes?: number; }
  | { kind: 'year'; year: number; month?: never; day?: never; utcOffsetMinutes?: number; };
export type GlobalEventType = 'ingress' | 'station' | 'lunarPhase' | 'planetaryAspect' | 'solarEclipse' | 'lunarEclipse';
export interface EventSearchOptions {
  period: ForecastPeriod;
  /** Unique, nonempty Sun–Pluto IDs; default all ten. */
  bodies?: NatalBodyId[];
  /** Default all six. [] disables global events. Phases/eclipses always use Sun/Moon. */
  eventTypes?: GlobalEventType[];
}
export type ForecastAspectSettings =
  | { aspectPreset?: 'major' | 'extended'; aspectRules?: never; }
  | { aspectRules: AspectRule[]; aspectPreset?: never; };
/** Major aspects by default; bounded root search fails rather than truncating. */
export type EventsRequest = EventSearchOptions & ForecastAspectSettings & { operation: 'events'; includeMetadata?: boolean; };
export type ForecastRangePeriod = { kind: 'range'; year: number; month: number; day: number; dayCount: number; utcOffsetMinutes?: number; };
export type ForecastRequest = Omit<EventSearchOptions, 'period'> & ForecastAspectSettings & {
  operation: 'forecast'; period: ForecastPeriod | ForecastRangePeriod; includeTransitRange?: boolean; includeMetadata?: boolean; birth: BirthInput; includeNatalTransits?: boolean;
  domains?: DomainName[]; customProfiles?: CustomProfileInput[]; rulership?: 'traditional' | 'modern';
};
export type QueryMotionMode = 'none' | 'relative' | 'fixedSecond';
export interface QueryMetadataOptions { includeMetadata?: boolean; }
export interface GeometryNormalizeRequest extends QueryMetadataOptions { operation: 'query'; group: 'geometry'; action: 'normalize'; longitude: number; }
export interface GeometrySeparationRequest extends QueryMetadataOptions { operation: 'query'; group: 'geometry'; action: 'separation'; longitude1: number; longitude2: number; }
export interface GeometryMidpointRequest extends QueryMetadataOptions { operation: 'query'; group: 'geometry'; action: 'midpoint'; longitude1: number; longitude2: number; antipodalPolicy?: CompositeAntipodalPolicy; }
export interface AspectsBetweenRequest extends QueryMetadataOptions {
  operation: 'query'; group: 'aspects'; action: 'between'; positions: [Position, Position]; rule: AspectRule;
  /** Default none. fixedSecond uses zero speed for the second point without changing its supplied metadata. */
  motionMode?: QueryMotionMode;
}
export interface HousesLocateRequest extends QueryMetadataOptions { operation: 'query'; group: 'houses'; action: 'locate'; longitude: number; houseCusps: number[]; }
export type QueryInspectionOptions = QueryMetadataOptions & { birth: BirthInput; rulership?: 'traditional' | 'modern'; } & ForecastAspectSettings;
/** Default all 26; at least two distinct IDs. Both aspect endpoints must be selected. */
export type AspectsInspectRequest = QueryInspectionOptions & { operation: 'query'; group: 'aspects'; action: 'inspect'; pointIds?: NatalPointId[]; };
/** Default all 26. Relations/aspects require at least one selected endpoint. */
export type PointsInspectRequest = QueryInspectionOptions & { operation: 'query'; group: 'points'; action: 'inspect'; pointIds?: NatalPointId[]; };
/** Default all twelve; integer-valued house numbers from 1 through 12. */
export type HousesInspectRequest = QueryInspectionOptions & { operation: 'query'; group: 'houses'; action: 'inspect'; houseNumbers?: number[]; };
export type QueryRequest = GeometryNormalizeRequest | GeometrySeparationRequest | GeometryMidpointRequest
  | AspectsBetweenRequest | HousesLocateRequest | AspectsInspectRequest | PointsInspectRequest | HousesInspectRequest;
export type Request = GeometryRequest | NatalRequest | NatalDomainsRequest | CoupleRequest | CompositeRequest
  | EventsRequest | ForecastRequest | QueryRequest;
/** All operations. Request retains the 1.0.x union for source compatibility. */
export type CalculationRequest = Request | DavisonRequest | HoraryRequest;
export interface House { number: number; longitude: number; sign: string; degreeInSign: number; }
export interface Placement {
  latitude?: number; distanceAu?: number;
  id: string; longitude: number; signIndex: number; sign: string; degreeInSign: number;
  speed: number | null; isRetrograde: boolean | null; house: number | null;
}
export interface Aspect {
  body1: string; body2: string; angle: number; separation: number; orb: number;
  maxOrb: number; applying: boolean | null;
}
export interface Midpoint { body1: string; body2: string; longitude: number | null; ambiguous: boolean; }
export interface NatalData {
  utc: NatalRequest['utc']; location: NatalRequest['location']; placements: Placement[]; additionalPoints?: AdditionalPoint[];
  angles: Placement[]; houses: House[]; houseCusps: number[]; aspects: Aspect[];
}
export interface DomainHouse extends House {
  id: string; signIndex: number; occupants: Placement[]; rulerBodyId: string; rulerPlacement: Placement;
}
export interface ContextPoint {
  id: string; kind: 'body' | 'angle' | 'houseCusp' | 'minorBody' | 'lunarNode' | 'lunarApogee'; longitude: number;
  signIndex: number; sign: string; degreeInSign: number; speed: number | null;
  house?: number | null; houseNumber?: number; isRetrograde?: boolean | null;
  latitude?: number; distanceAu?: number;
}
export interface ContextAspect {
  index: number; point1: string; point2: string; angle: number; separation: number;
  orb: number; maxOrb: number; applying: boolean | null;
}
export interface PointRelation {
  id: string; point1: string; point2: string; signedDelta: number; separation: number; aspectIndexes: number[];
}
export interface HouseRulerRelation {
  house1: string; house2: string; ruler1: string; ruler2: string; sameRuler: boolean;
  /** Null when both houses have the same ruler; otherwise a context.relations ID. */
  relationId: string | null; aspectIndexes: number[];
}
export interface EssentialDignity {
  system: 'traditional'; supported: boolean;
  /** Null for bodies outside the seven classical bodies; no dignity score is produced. */
  domicile: boolean | null; detriment: boolean | null; exaltation: boolean | null; fall: boolean | null;
}
export interface NatalBodyState {
  bodyId: string; element: 'fire' | 'earth' | 'air' | 'water';
  modality: 'cardinal' | 'fixed' | 'mutable'; polarity: 'positive' | 'negative';
  houseType: 'angular' | 'succedent' | 'cadent'; motion: 'direct' | 'retrograde' | 'stationary';
  dignity: EssentialDignity;
  /** Geometric longitude classification under the declared thresholds, not a prediction. */
  solarCondition: { separation: number | null; condition: 'notApplicable' | 'cazimi' | 'combust' | 'underSunbeams' | 'free'; };
}
export interface BodyDistribution { id: string; count: number; bodyIds: string[]; }
export interface DispositorChain {
  id: string; bodyId: string; path: string[]; termination: 'selfRuler' | 'cycle';
  terminalBodyId: string | null; cycleBodyIds: string[];
}
export interface MutualReception {
  id: string; bodyIds: string[]; type: 'mutualDomicile'; rulership: 'traditional' | 'modern';
}
export interface AspectPattern {
  id: string; type: 'grandTrine' | 'tSquare' | 'yod' | 'kite' | 'grandCross';
  bodyIds: string[]; aspectIndexes: number[]; apexBodyId: string | null;
}
export interface NatalAdvancedRules {
  id: string; version: string;
  dignity: { system: 'traditional'; scope: 'signOnly'; supportedBodyIds: string[]; excluded: string[]; };
  motion: { source: 'instantaneousLongitudeSpeed'; stationary: 'exactZero'; predictsStation: false; };
  solarCondition: {
    distance: 'shortestEclipticLongitude'; unit: 'degrees';
    inclusiveThresholds: { cazimi: number; combust: number; underSunbeams: number; };
    boundaryToleranceDegrees: number; classification: 'geometricOnly'; exemptBodyIds: string[];
  };
  dispositors: { rulership: 'traditional' | 'modern'; path: 'uniqueBodyIds'; cycle: 'repeatWithoutAppendingRepeatedBody'; };
  receptions: { type: 'mutualDomicile'; rulership: 'traditional' | 'modern'; };
  aspectPatterns: {
    points: 'bodiesOnly'; edges: 'configuredMatchedAspects'; angles: 'exactConfiguredAngle';
    orb: 'inheritedFromConfiguredAspectRules'; duplicateEdges: 'lowestGlobalAspectIndex';
    kiteApex: 'additionalBodyOppositeOneGrandTrineBody'; additionalMatchedEdges: 'allowed';
    uniqueBy: 'typeBodyIdsAndApex';
  };
  distributions: { population: 'allNatalBodies'; weights: 'onePerBody'; emptyGroups: 'retained'; };
}
export interface NatalAdvancedFacts {
  rules: NatalAdvancedRules; bodyStates: NatalBodyState[];
  distributions: { elements: BodyDistribution[]; modalities: BodyDistribution[]; polarities: BodyDistribution[]; houseTypes: BodyDistribution[]; };
  dispositorChains: DispositorChain[]; receptions: MutualReception[]; aspectPatterns: AspectPattern[];
}
export type ReportHouseRole = 'focus' | 'selectedBodyPlacement' | 'selectedBodyRulership'
  | 'dispositorPlacement' | 'dispositorRulership' | 'focusAnglePlacement'
  | 'aspectEndpointPlacement' | 'aspectEndpointRulership' | 'sectionFocus' | 'sectionSupport';
export type ReportHouseEvidence = ({ sectionId?: string; } & (
  | { rule: 'profileHouse'; houseId: string; }
  | { rule: 'selectedBody'; bodyId: string; }
  | { rule: 'dispositorChain'; bodyId: string; sourceBodyId: string; chainId: string; }
  | { rule: 'focusAngle'; pointId: string; }
  | { rule: 'aspectEndpoint'; pointId: string; aspectIndex: number; }
));
export interface ReportHouse extends DomainHouse {
  roles: ReportHouseRole[]; evidence: ReportHouseEvidence[]; aspectIndexes: number[];
  rulerPlacementHouseId: string; rulerDispositorChainId: string;
}
export interface ReportAspect extends ContextAspect {
  primaryContact: boolean; relatedHouseIds: string[]; sectionIds: string[];
}
export interface DomainSelectionRules {
  houses: number[]; bodies: NatalBodyId[]; angles: NatalAngleId[];
  aspectSelection: 'atLeastOneSelectedEndpoint';
}
/** References resolve against the shared context and the enclosing report's union of facts. */
export interface IndividualReportSection {
  id: string; selectionRules: DomainSelectionRules;
  primaryPointIds: string[]; focusHouseIds: string[]; relatedHouseIds: string[];
  aspectIndexes: number[]; bodyFactIds: NatalBodyId[]; dispositorChainIds: string[];
  receptionIds: string[]; aspectPatternIds: string[];
}
export interface IndividualDomainReport<K extends string = 'individualNatal'> {
  version: string; chartKind: K; selectionPolicy: 'primaryProfileWithTraceableSupport';
  focusHouseIds: string[]; houseIds: string[]; pointIds: string[];
  houses: ReportHouse[]; points: ContextPoint[]; aspects: ReportAspect[];
  bodyFacts: NatalBodyState[]; dispositorChains: DispositorChain[];
  receptions: MutualReception[]; aspectPatterns: AspectPattern[];
  sections: IndividualReportSection[];
  coverage: {
    primaryAspectCount: number; reportAspectCount: number; relatedHouseCount: number;
    supportSelection: 'primaryBodiesDispositorChainsAndPrimaryAspectEndpoints';
    houseContacts: 'cuspOccupantsAndRuler'; patternSelection: 'atLeastOnePrimaryBody';
    recursiveHouseExpansion: false; sectionCount: number;
    sectionSelection: 'independentSelectorsSharedNatal';
  };
}
export interface DomainView<K extends string = 'individualNatal'> {
  profileId: string; profileVersion: string;
  origin: 'builtin' | 'custom'; definition: ProfileDefinition;
  selectionRules: DomainSelectionRules;
  houses: DomainHouse[];
  bodies: Array<{ placement: Placement; selectionReasons: Array<{ rule: 'profileBody' | 'houseOccupant' | 'houseRuler'; houseId?: string; }>; }>;
  angles: Placement[]; pointIds: string[]; relationIds: string[];
  aspects: Array<ContextAspect & { selectedEndpoints: string[]; }>;
  report: IndividualDomainReport<K>;
}
export interface NatalContext {
  rulership: 'traditional' | 'modern'; rulershipRulesVersion: string; houseAssignment: 'eclipticLongitude';
  points: ContextPoint[]; houses: DomainHouse[]; relations: PointRelation[]; aspects: ContextAspect[];
  dispositors: Array<{ bodyId: string; sign: string; dispositorBodyId: string; dispositorPlacement: Placement; }>;
  /** All 66 unordered pairs of the twelve houses, including pairs with the same ruler. */
  houseRulerRelations: HouseRulerRelation[]; advanced: NatalAdvancedFacts;
  coverage: { additionalPoints?: number; bodies: number; angles: number; houseCusps: number; pointPairs: number; aspectMatching: string; };
}
export interface NatalDomainsData {
  chartKind: 'individualNatal'; subjectCount: 1;
  natal: NatalData; context: NatalContext; domains: Partial<Record<DomainName, DomainView>>;
  customDomains: Record<string, DomainView>; profileCatalog: ProfileDefinition[];
}
export interface Result {
  schemaVersion: string; engineVersion: string;
  calculation: { operation?: string; chartKind?: string;
    inputProvenance?: Record<string, { status: 'callerDeclared' | 'unspecified'; verified: false; context: GeometrySourceContext | null; }>; scope: string; provider: string; angleUnit: string; speedUnit: string; aspectRules: AspectRule[];
    providerVersion?: string; ephemeris?: string; zodiac?: string; houseSystem?: string;
    julianDayTt?: number; julianDayUt1?: number; [key: string]: unknown; };
  data: { natal?: NatalData; context?: NatalContext; domains?: Partial<Record<DomainName, DomainView>>;
    customDomains?: Record<string, DomainView>; profileCatalog?: ProfileDefinition[];
    utc?: NatalRequest["utc"]; location?: NatalRequest["location"];
    houses?: House[]; houseCusps?: number[]; angles?: Placement[]; placements?: Placement[]; additionalPoints?: AdditionalPoint[]; aspects?: Aspect[]; midpoints?: Midpoint[]; harmonic?: number;
    personA?: Placement[]; personB?: Placement[]; crossAspects?: Aspect[];
    overlaysAtoB?: Placement[]; overlaysBtoA?: Placement[]; };
  warnings: string[]; errors: Array<{ code: string; message: string }>;
}
export interface NatalDomainsResult extends Result {
  calculation: Result['calculation'] & {
    scope: 'natal-domain-data'; chartKind: 'individualNatal';
    aspectPreset: 'major' | 'extended' | 'custom'; rulership: 'traditional' | 'modern';
    domainProfile: { id: string; version: string; }; reportProfile: { id: string; version: string; };
    customProfileCount: number;
  };
  data: NatalDomainsData;
}
export interface BasicNatalCalculation {
  operation?: string;
  scope: 'basic-natal'; provider: 'swiss-ephemeris'; providerVersion: string; ephemeris: 'moshier';
  zodiac: 'tropical'; coordinates: 'geocentric'; positionType: 'apparent'; referenceFrame: 'ecliptic-of-date';
  calendar: 'gregorian'; inputTimeScale: 'UTC'; houseTimeScale: 'UT1'; planetTimeScale: 'TT';
  timeModel: string; julianDayTt: number; julianDayUt1: number; houseSystem: 'placidus' | 'wholeSign';
  angleUnit: 'degrees'; speedUnit: 'degrees/day'; distanceUnit: 'AU'; aspectRules: AspectRule[];
}
export interface CoupleSubject {
  id: CoupleChartId; natal: NatalData; context: NatalContext; calculation: BasicNatalCalculation;
}
export interface CoupleContextPoint extends Omit<ContextPoint, 'id'> {
  id: CouplePointId; chartId: CoupleChartId; localId: NatalPointId;
}
export interface CouplePointRelation extends Omit<PointRelation, 'point1' | 'point2'> {
  point1: CouplePointId; point2: CouplePointId;
}
export interface CoupleAspect extends Omit<ContextAspect, 'point1' | 'point2' | 'applying'> {
  relationId: string; point1: CouplePointId; point2: CouplePointId;
  /** The points belong to different birth instants; applying/separating is undefined. */
  applying: null;
}
export interface CoupleOverlay {
  id: string; sourceChartId: CoupleChartId; targetChartId: CoupleChartId;
  pointId: CoupleBodyId; localBodyId: NatalBodyId; sourceHouseId: CoupleHouseId;
  targetHouseId: CoupleHouseId; targetHouseNumber: number; targetRulerPointId: CoupleBodyId;
  targetCuspRelationId: string; targetRulerRelationId: string; aspectIndexes: number[];
}
export interface CoupleHouseRulerRelation {
  id: string; house1: CoupleHouseId; house2: CoupleHouseId; ruler1: CoupleBodyId; ruler2: CoupleBodyId;
  /** Matching local body IDs still represent two different people and have a cross relation. */
  sameBodyId: boolean; relationId: string; aspectIndexes: number[];
}
export interface CoupleContext {
  points: CoupleContextPoint[]; relations: CouplePointRelation[]; aspects: CoupleAspect[];
  overlaysAtoB: CoupleOverlay[]; overlaysBtoA: CoupleOverlay[];
  houseRulerRelations: CoupleHouseRulerRelation[];
  coverage: {
    subjects: 2; points: 52; pointPairs: 676; bodyBodyPairs: 100; overlays: 20; houseRulerRelations: 144;
    aspectMatching: 'configuredRulesOnly'; houseAssignment: 'eclipticLongitude';
    crossApplying: 'undefinedForDifferentBirthInstants';
  };
}
export interface CoupleSelectionRules extends DomainSelectionRules {
  overlaySelection: 'selectedSourceBodyOrTargetFocusHouse';
  houseRulerSelection: 'selectedHouseOrRulerEndpoint';
}
export interface CoupleSubjectSelection {
  chartId: CoupleChartId; referenceScope: 'subjectLocalNatal'; selectionRules: DomainSelectionRules;
  houses: DomainHouse[]; bodies: DomainView['bodies']; angles: Placement[];
  pointIds: string[]; relationIds: string[]; aspects: DomainView['aspects'];
}
/** References are local to data.subjects[chartId].context, never cross-chart patterns. */
export interface CoupleNatalFactRef { chartId: CoupleChartId; id: string; }
export interface CoupleReportSection {
  id: string; selectionRules: CoupleSelectionRules; primaryPointIds: CouplePointId[];
  focusHouseIds: CoupleHouseId[]; pointIds: CouplePointId[]; houseIds: CoupleHouseId[];
  bodyFactIds: CoupleBodyId[]; aspectIndexes: number[]; overlayIds: string[]; houseRulerRelationIds: string[];
  dispositorChainRefs: CoupleNatalFactRef[]; natalReceptionRefs: CoupleNatalFactRef[];
  natalAspectPatternRefs: CoupleNatalFactRef[];
}
export interface CoupleReport {
  chartKind: 'coupleSynastry'; selectionPolicy: 'primaryProfileWithTraceableSupport';
  profileId: 'sevenmlabs-couple-report'; profileVersion: '1.0'; primaryPointIds: CouplePointId[];
  points: Array<CoupleContextPoint & { primary: boolean; sectionIds: string[]; }>;
  houses: Array<{ id: CoupleHouseId; chartId: CoupleChartId; localId: NatalHouseId; house: DomainHouse; primary: boolean; sectionIds: string[]; }>;
  bodyFacts: Array<{ id: CoupleBodyId; chartId: CoupleChartId; localId: NatalBodyId; facts: NatalBodyState; primary: boolean; sectionIds: string[]; }>;
  dispositorChainRefs: CoupleNatalFactRef[]; natalReceptionRefs: CoupleNatalFactRef[];
  natalAspectPatternRefs: CoupleNatalFactRef[];
  aspectFacts: Array<CoupleAspect & { selectedEndpoints: CouplePointId[]; primaryContact: boolean; sectionIds: string[]; }>;
  overlayIds: string[]; houseRulerRelationIds: string[]; sections: CoupleReportSection[];
  coverage: {
    pointCount: number; houseCount: number; bodyFactCount: number; primaryAspectCount: number;
    aspectCount: number; sectionCount: number; localAdvancedScope: 'subjectNatalOnly';
    sectionSelection: 'independentSymmetricSelectorsSharedNatals';
  };
}
export interface CoupleDomainView {
  profileId: string; profileVersion: string; origin: 'builtin' | 'custom'; definition: ProfileDefinition;
  selectionRules: CoupleSelectionRules; selections: { A: CoupleSubjectSelection; B: CoupleSubjectSelection; };
  pointIds: CouplePointId[]; relationIds: string[];
  aspects: Array<CoupleAspect & { selectedEndpoints: CouplePointId[]; }>;
  overlayIds: string[]; houseRulerRelationIds: string[]; report: CoupleReport;
}
export interface CoupleData {
  chartKind: 'coupleSynastry'; subjectCount: 2; subjects: { A: CoupleSubject; B: CoupleSubject; };
  context: CoupleContext; domains: Partial<Record<CoupleDomainName, CoupleDomainView>>;
  customDomains: Record<string, CoupleDomainView>; profileCatalog: ProfileDefinition[];
  /** Present together only when the request opts in to composite. */
  chartCount?: 3; composite?: CompositeData;
}
export interface CoupleCalculation extends Omit<BasicNatalCalculation, 'scope' | 'julianDayTt' | 'julianDayUt1' | 'houseSystem'> {
  scope: 'couple-synastry-data'; chartKind: 'coupleSynastry';
  aspectPreset: 'major' | 'extended' | 'custom'; rulership: 'traditional' | 'modern';
  domainProfile: { id: 'sevenmlabs-couple-selection'; version: '1.0'; };
  reportProfile: { id: 'sevenmlabs-couple-report'; version: '1.0'; }; customProfileCount: number;
  subjectCalculations: Record<CoupleChartId, Pick<BasicNatalCalculation, 'julianDayTt' | 'julianDayUt1' | 'houseSystem'>>;
  composite?: CompositeCalculation;
}
export interface CoupleResult extends Omit<Result, 'calculation' | 'data'> {
  calculation: CoupleCalculation; data: CoupleData;
}
/** A symbolic midpoint has no instantaneous motion, latitude, distance, date or location. */
export interface CompositePlacement extends Omit<Placement, 'latitude' | 'distanceAu' | 'speed' | 'isRetrograde'> {
  speed: null; isRetrograde: null;
}
export interface CompositeAspect extends Omit<Aspect, 'applying'> { applying: null; }
export interface CompositeContextAspect extends Omit<ContextAspect, 'applying'> { applying: null; }
export interface CompositeChart {
  placements: CompositePlacement[]; angles: CompositePlacement[];
  houses: House[]; houseCusps: number[]; aspects: CompositeAspect[];
}
export interface CompositeContextPoint extends Omit<ContextPoint, 'latitude' | 'distanceAu' | 'speed' | 'isRetrograde'> {
  speed: null; isRetrograde?: null;
}
export interface CompositeHouse extends Omit<DomainHouse, 'occupants' | 'rulerPlacement'> {
  occupants: CompositePlacement[]; rulerPlacement: CompositePlacement;
}
export interface CompositeBodyState extends Omit<NatalBodyState, 'motion'> { motion: 'notApplicable'; }
export interface CompositeAdvancedRules extends Omit<NatalAdvancedRules, 'motion' | 'distributions'> {
  id: 'sevenmlabs-composite-facts';
  motion: { source: 'symbolicMidpointConstruction'; stationary: 'notApplicable'; predictsStation: false; };
  distributions: { population: 'allCompositeBodies'; weights: 'onePerBody'; emptyGroups: 'retained'; };
}
export interface CompositeAdvancedFacts extends Omit<NatalAdvancedFacts, 'rules' | 'bodyStates'> {
  rules: CompositeAdvancedRules; bodyStates: CompositeBodyState[];
}
export interface CompositeContext extends Omit<NatalContext, 'points' | 'houses' | 'aspects' | 'dispositors' | 'advanced'> {
  points: CompositeContextPoint[]; houses: CompositeHouse[]; aspects: CompositeContextAspect[];
  dispositors: Array<{ bodyId: string; sign: string; dispositorBodyId: string; dispositorPlacement: CompositePlacement; }>;
  advanced: CompositeAdvancedFacts;
}
export interface CompositeReportHouse extends Omit<ReportHouse, 'occupants' | 'rulerPlacement'> {
  occupants: CompositePlacement[]; rulerPlacement: CompositePlacement;
}
export interface CompositeReportAspect extends Omit<ReportAspect, 'applying'> { applying: null; }
export interface CompositeDomainReport extends Omit<IndividualDomainReport,
  'chartKind' | 'houses' | 'points' | 'aspects' | 'bodyFacts'> {
  chartKind: 'midpointComposite'; houses: CompositeReportHouse[]; points: CompositeContextPoint[];
  aspects: CompositeReportAspect[]; bodyFacts: CompositeBodyState[];
}
export interface CompositeDomainView extends Omit<DomainView, 'houses' | 'bodies' | 'angles' | 'aspects' | 'report'> {
  houses: CompositeHouse[];
  bodies: Array<{ placement: CompositePlacement; selectionReasons: DomainView['bodies'][number]['selectionReasons']; }>;
  angles: CompositePlacement[];
  aspects: Array<CompositeContextAspect & { selectedEndpoints: string[]; }>;
  report: CompositeDomainReport;
}
export interface CompositeProvenancePoint {
  id: NatalPointId; kind: 'body' | 'angle' | 'houseCusp';
  sourcePointIds: [`A:${NatalPointId}`, `B:${NatalPointId}`]; sourceLongitudes: [number, number];
  longitude: number;
  construction: 'shortestArcMidpoint' | 'oppositeCompositeAscendant' | 'oppositeCompositeMidheaven'
    | 'wholeSignFromMidpointAscendant';
  antipodal: boolean; resolution: 'unambiguous' | 'lowerLongitude' | 'notRequiredForDerivedPoint';
}
export interface CompositeProvenance {
  method: 'shortestArcMidpoint'; houseMethod: CompositeHouseMethod;
  antipodalPolicy: CompositeAntipodalPolicy; toleranceDegrees: number;
  sourceHouseSystems: Record<CoupleChartId, 'placidus' | 'wholeSign'>;
  points: CompositeProvenancePoint[];
}
export interface CompositeData {
  id: 'C'; chartKind: 'midpointComposite'; sourceSubjectIds: ['A', 'B']; chart: CompositeChart;
  context: CompositeContext; domains: Partial<Record<DomainName, CompositeDomainView>>;
  customDomains: Record<string, CompositeDomainView>; profileCatalog: ProfileDefinition[];
  provenance: CompositeProvenance;
}
export interface CompositeCalculation {
  operation?: 'composite';
  scope: 'midpoint-composite-data'; chartKind: 'midpointComposite'; construction: 'symbolic';
  method: 'shortestArcMidpoint'; houseMethod: CompositeHouseMethod;
  antipodalPolicy: CompositeAntipodalPolicy; toleranceDegrees: number;
  sourceProvider: 'swiss-ephemeris'; sourceProviderVersion: string; sourceEphemeris: 'moshier';
  zodiac: 'tropical'; angleUnit: 'degrees'; speedUnit: null; motion: 'notApplicable';
  aspectPreset: 'major' | 'extended' | 'custom'; aspectRules: AspectRule[];
  rulership: 'traditional' | 'modern';
  domainProfile: { id: 'sevenmlabs-domain-selection'; version: '2.0'; };
  reportProfile: { id: 'sevenmlabs-individual-report'; version: '1.1'; }; customProfileCount: number;
  sourceCalculations: Record<CoupleChartId, Pick<BasicNatalCalculation, 'julianDayTt' | 'julianDayUt1' | 'houseSystem'>>;
}
export interface CompositeSourceSubject {
  id: CoupleChartId; natal: NatalData; calculation: BasicNatalCalculation;
}
export interface CompositeRelationshipData {
  chartKind: 'compositeRelationship'; subjectCount: 2; chartCount: 3;
  subjects: Record<CoupleChartId, CompositeSourceSubject>; composite: CompositeData;
}
export interface CompositeResult extends Omit<Result, 'calculation' | 'data'> {
  calculation: CompositeCalculation; data: CompositeRelationshipData;
}
export interface CoupleWithCompositeResult extends CoupleResult {
  calculation: CoupleCalculation & { composite: CompositeCalculation; };
  data: CoupleData & { chartCount: 3; composite: CompositeData; };
}
export interface EventUtc {
  year: number; month: number; day: number; hour: number; minute: number; second: number;
}
export interface EventLocalTime extends EventUtc { utcOffsetMinutes: number; }
export interface NormalizedForecastPeriod {
  kind: 'day' | 'month' | 'year'; year: number; month: number | null; day: number | null;
  utcOffsetMinutes: number; startUtc: EventUtc; endUtc: EventUtc;
  startJulianDayUt1: number; endJulianDayUt1: number; durationDays: number;
}
/** Physical geocentric positions without a horizon or transit house calculation. */
export interface EventPosition {
  id: NatalBodyId; longitude: number; latitude: number; distanceAu: number;
  speed: number; isRetrograde: boolean; sign: string; degreeInSign: number;
}
export interface BracketedEventPrecision {
  method: 'bracketedRoot';
  bracketSeconds: number; residual: number; residualUnit: 'degrees' | 'degrees/day';
}
export interface SwissEclipsePrecision {
  method: 'swissEclipseSearch'; bracketSeconds: null; residual: null; residualUnit: null;
}
export type EventPrecision = BracketedEventPrecision | SwissEclipsePrecision;
export interface AstronomicalEventBase {
  id: string; utc: EventUtc; local: EventLocalTime; julianDayUt1: number;
  bodyIds: NatalBodyId[]; positions: EventPosition[]; precision: EventPrecision;
}
export type NatalForecastPointId = `N:${NatalPointId}`;
export type TransitForecastPointId = `T:${NatalBodyId}`;
export type IngressEvent = AstronomicalEventBase & { type: 'ingress'; details: {
  boundaryLongitude: number; fromSign: string; toSign: string; direction: 'direct' | 'retrograde';
}; };
export type StationEvent = AstronomicalEventBase & { type: 'station'; details: { direction: 'direct' | 'retrograde'; }; };
export type LunarPhaseEvent = AstronomicalEventBase & { type: 'lunarPhase'; details: {
  phase: 'newMoon' | 'firstQuarter' | 'fullMoon' | 'lastQuarter'; angle: 0 | 90 | 180 | 270;
}; };
export type PlanetaryAspectEvent = AstronomicalEventBase & { type: 'planetaryAspect'; details: { angle: number; branchLongitude: number; }; };
export type NatalTransitEvent = AstronomicalEventBase & { type: 'natalTransit'; details: {
  angle: number; branchLongitude: number; targetPointId: NatalForecastPointId; targetLongitude: number;
}; };
export type EclipseContactName = 'eclipseBegin' | 'eclipseEnd' | 'centralPhaseBegin' | 'centralPhaseEnd'
  | 'partialBegin' | 'partialEnd' | 'totalityBegin' | 'totalityEnd' | 'penumbralBegin' | 'penumbralEnd';
export type EclipseEvent = AstronomicalEventBase & { type: 'solarEclipse' | 'lunarEclipse';
  precision: SwissEclipsePrecision;
  details: { eclipseType: 'total' | 'annular' | 'partial' | 'hybrid' | 'penumbral';
    visibilityScope: 'global'; providerFlags: number;
    contacts: Array<{ name: EclipseContactName; utc: EventUtc; local: EventLocalTime; julianDayUt1: number; }>; };
};
export type GlobalAstronomicalEvent = IngressEvent | StationEvent | LunarPhaseEvent | PlanetaryAspectEvent | EclipseEvent;
export type AstronomicalEvent = GlobalAstronomicalEvent | NatalTransitEvent;
export interface EventSnapshot {
  utc: EventUtc; local: EventLocalTime; julianDayUt1: number; positions: EventPosition[];
}
export interface EventSearchMetadata {
  samplingHours: 6; timeToleranceSeconds: 0.25; angularToleranceDegrees: 0.000001;
  stationToleranceDegreesPerDay: 0.00000001; maximumRefinementIterations: 80;
  /** Additional evaluated nearby JDs allowed after representable-time refinement stalls. */
  maximumRepresentableTimeProbes?: 128;
  rootIsolation: 'velocityExtremaPartitioned'; interval: 'startInclusiveEndExclusive';
  truncated: false; eventLimit: 30000; gridIntervals: number;
  eclipseMethod: 'Swiss global eclipse maximum, no local visibility';
  velocityExtremaToleranceDegreesPerDay: 0.0000001; tangencyToleranceDegrees: 0.0000000001;
  duplicateTimeToleranceSeconds: 0.001; maximumProviderBodyEvaluations: 2000000;
}
export interface EventTypeCounts {
  ingress: number; station: number; lunarPhase: number; planetaryAspect: number; natalTransit: number;
  solarEclipse: number; lunarEclipse: number;
}
export interface EventsData {
  chartKind: 'astronomicalEvents'; period: NormalizedForecastPeriod; snapshot: EventSnapshot;
  events: GlobalAstronomicalEvent[]; coverage: { eventCount: number; byType: EventTypeCounts; };
}
export interface EventCalculationBase {
  operation?: string;
  provider: 'swiss-ephemeris'; providerVersion: string; ephemeris: 'moshier'; zodiac: 'tropical';
  coordinates: 'geocentric'; positionType: 'apparent'; referenceFrame: 'ecliptic-of-date';
  calendar: 'gregorian'; inputTimeScale: 'UTC'; planetTimeScale: 'TT'; searchTimeScale: 'UT1';
  timeModel: string; angleUnit: 'degrees'; speedUnit: 'degrees/day'; distanceUnit: 'AU';
  bodyIds: NatalBodyId[]; eventTypes: GlobalEventType[];
  aspectPreset: 'major' | 'extended' | 'custom'; aspectRules: AspectRule[]; search: EventSearchMetadata;
}
export interface EventsCalculation extends EventCalculationBase { scope: 'astronomical-event-data'; }
export interface EventsResult extends Omit<Result, 'calculation' | 'data'> {
  calculation: EventsCalculation; data: EventsData;
}
export interface ForecastSnapshotPosition extends EventPosition { pointId: TransitForecastPointId; }
export interface ForecastRelation {
  id: string; transitPointId: TransitForecastPointId; natalPointId: NatalForecastPointId;
  signedDelta: number; separation: number; aspectIndexes: number[];
}
export interface ForecastAspect {
  index: number; relationId: string; transitPointId: TransitForecastPointId; natalPointId: NatalForecastPointId;
  angle: number; separation: number; orb: number; maxOrb: number;
  /** Transit velocity relative to fixed natal longitude; null at exact geometry. */
  applying: boolean | null;
}
export interface ForecastHouseOverlay {
  transitPointId: TransitForecastPointId; natalHouseId: `N:${NatalHouseId}`; natalHouseNumber: number;
  natalRulerPointId: `N:${NatalBodyId}`; natalOccupantPointIds: Array<`N:${NatalBodyId}`>;
}
export interface ForecastSnapshot extends Omit<EventSnapshot, 'positions'> {
  positions: ForecastSnapshotPosition[]; relations: ForecastRelation[]; aspects: ForecastAspect[];
  houseOverlays: ForecastHouseOverlay[];
}
export interface ForecastPersonalImpact {
  primaryNatalPointId: NatalForecastPointId | null; primaryAngle: number | null;
  houseOverlays: ForecastHouseOverlay[]; contacts: ForecastAspect[];
  affectedNatalPointIds: NatalForecastPointId[]; affectedNatalHouseIds: Array<`N:${NatalHouseId}`>;
  rulerLinks: Array<{ natalPointId: NatalForecastPointId; natalHouseIds: Array<`N:${NatalHouseId}`>; }>;
}
export type ForecastHighlightReason = 'station' | 'newOrFullMoon' | 'slowBodyIngress'
  | 'slowBodyPlanetaryAspect' | 'nonLunarNatalTransit' | 'eclipse';
export type ForecastEvent = AstronomicalEvent & {
  personalImpact: ForecastPersonalImpact; highlightReasons: ForecastHighlightReason[];
};
export interface ForecastEventReference {
  eventId: string; primaryContact: boolean; sectionIds: string[];
  reasons: Array<{ code: 'natalContact' | 'exactNatalTarget' | 'transitThroughFocusHouse';
    natalPointIds: NatalForecastPointId[]; natalHouseIds: Array<`N:${NatalHouseId}`>; aspectIndexes: number[]; }>;
}
export interface ForecastSection {
  id: string; natalPointIds: NatalForecastPointId[]; natalHouseIds: Array<`N:${NatalHouseId}`>;
  snapshotAspectIndexes: number[]; snapshotOverlayPointIds: TransitForecastPointId[];
  eventIds: string[]; highlightEventIds: string[];
}
export interface ForecastView {
  id: string; origin: 'builtin' | 'custom'; profileVersion: string; definition: ProfileDefinition;
  primaryNatalPointIds: NatalForecastPointId[]; primaryNatalHouseIds: Array<`N:${NatalHouseId}`>;
  natalPointIds: NatalForecastPointId[]; natalHouseIds: Array<`N:${NatalHouseId}`>;
  snapshotAspectIndexes: number[]; snapshotOverlayPointIds: TransitForecastPointId[];
  eventReferences: ForecastEventReference[]; highlightEventIds: string[]; sections: ForecastSection[];
  messageContext: { kind: 'dailyMessage' | 'monthlyOverview' | 'yearlyOverview' | 'rangeOverview';
    snapshotAspectIndexes: number[]; eventIds: string[]; highlightEventIds: string[];
    natalHouseIds: Array<`N:${NatalHouseId}`>; narrative: null; };
}
export interface ForecastOverview {
  eventCount: number; byType: EventTypeCounts; natalHouseEventCounts: Record<`N:${NatalHouseId}`, number>;
  domainEventCounts: Record<string, number>; highlightEventIds: string[];
  days: Array<{ date: string; eventIds: string[]; highlightEventIds: string[]; }>;
  months: Array<{ year: number; month: number; eventIds: string[]; highlightEventIds: string[]; }>;
}
export interface TransitTime { julianDayUt1: number; utc: EventUtc; }
export interface TransitWindow {
  id: string; bodyId: NatalBodyId; targetPointId: `N:${NatalPointId}`; angle: number; maxOrb: number;
  entry: TransitTime | null; exit: TransitTime | null; exact: TransitTime[];
  closest: TransitTime; minimumOrb: number; domainIds: string[];
}
export interface TransitRangeData {
  windows: TransitWindow[];
  houseBoundaries: Array<{ time: TransitTime; bodyId: NatalBodyId; cuspId: `N:${NatalHouseId}`;
    fromHouse: number; toHouse: number; kind: 'touch' | 'crossing'; motion: 'direct' | 'retrograde' | 'stationary'; }>;
  groups: Array<{ start: TransitTime; end: TransitTime; windowIds: string[]; themeEvidence: Record<string, string[]>; }>;
}
export interface ForecastData {
  transitRange?: TransitRangeData;
  chartKind: 'individualForecast'; subjectCount: 1;
  subject: { id: 'N'; natal: NatalData; context: NatalContext; calculation: BasicNatalCalculation; };
  period: Omit<NormalizedForecastPeriod, 'kind'> & { kind: NormalizedForecastPeriod['kind'] | 'range' }; snapshot: ForecastSnapshot; events: ForecastEvent[];
  domains: Partial<Record<DomainName, ForecastView>>; customDomains: Record<string, ForecastView>;
  profileCatalog: ProfileDefinition[]; overview: ForecastOverview;
}
export interface ForecastCalculation extends EventCalculationBase {
  scope: 'individual-forecast-data'; chartKind: 'individualForecast'; includeNatalTransits: boolean;
  rulership: 'traditional' | 'modern'; domainProfile: { id: 'sevenmlabs-domain-selection'; version: '2.0'; };
  forecastProfile: { id: 'sevenmlabs-individual-forecast'; version: '1.0'; }; customProfileCount: number;
  transitTargetMotion: 'fixedNatalLongitudes'; snapshotPolicy: 'periodMidpoint';
  highlightPolicy: { id: 'sevenmlabs-calendar-highlights'; version: '1.0'; slowBodyIds: NatalBodyId[]; };
}
export interface ForecastResult extends Omit<Result, 'calculation' | 'data'> {
  calculation: ForecastCalculation; data: ForecastData;
}
export interface QueryZodiacPosition { longitude: number; signIndex: number; sign: string; degreeInSign: number; }
export interface GeometryNormalizeData extends QueryZodiacPosition { group: 'geometry'; action: 'normalize'; inputLongitude: number; }
export interface GeometrySeparationData { group: 'geometry'; action: 'separation'; longitude1: number; longitude2: number; signedDelta: number; separation: number; }
export interface GeometryMidpointData { group: 'geometry'; action: 'midpoint'; longitude1: number; longitude2: number; longitude: number; antipodal: boolean; antipodalPolicy: CompositeAntipodalPolicy; resolution: 'unambiguous' | 'lowerLongitude'; }
/** Supplied longitude geometry has no physical latitude or distance. */
export interface QueryPlacement extends Omit<Placement, 'latitude' | 'distanceAu' | 'house'> { house: null; }
export interface QueryPairRelation { id: string; point1: string; point2: string; signedDelta: number; separation: number; }
export interface QueryPairAspect { point1: string; point2: string; angle: number; orb: number; maxOrb: number; matched: boolean; applying: boolean | null; }
export interface AspectsBetweenData {
  group: 'aspects'; action: 'between'; positions: [QueryPlacement, QueryPlacement]; rule: AspectRule;
  relation: QueryPairRelation; aspect: QueryPairAspect; motionMode: QueryMotionMode; distanceRate: number | null;
}
export interface HousesLocateData {
  group: 'houses'; action: 'locate'; longitude: number; houseCusps: number[];
  house: House & { id: NatalHouseId; signIndex: number; widthDegrees: number; };
  boundaryRule: 'cuspInclusiveNextCuspExclusive';
}
export type QueryInspectionGroup = 'aspects' | 'points' | 'houses';
/** Local aspect indexes resolve in this response; supporting points make every endpoint resolvable. */
export interface QueryInspectionData<G extends QueryInspectionGroup = QueryInspectionGroup> {
  group: G; action: 'inspect'; chartKind: 'individualNatal';
  selection: { pointIds: NatalPointId[]; houseNumbers: number[]; aspectSelection: G extends 'aspects' ? 'bothSelectedEndpoints' : 'atLeastOneSelectedEndpoint'; };
  primaryPointIds: NatalPointId[]; primaryHouseIds: NatalHouseId[];
  points: Array<ContextPoint & { id: NatalPointId; }>; houses: Array<DomainHouse & { id: NatalHouseId; }>;
  relations: PointRelation[]; aspects: ContextAspect[];
  coverage: { primaryPoints: number; supportingPoints: number; selectedHouses: number; pointPairs: number; matchedAspects: number; };
}
export interface PureQueryCalculation<G extends 'geometry' | 'aspects' | 'houses' = 'geometry' | 'aspects' | 'houses', A extends string = string> {
  operation?: 'query';
  scope: 'on-demand-query'; computationalScope: 'pureGeometry'; group: G; action: A;
  provider: 'supplied-positions'; angleUnit: 'degrees';
}
export interface QueryMidpointCalculation extends PureQueryCalculation<'geometry', 'midpoint'> { antipodalPolicy: CompositeAntipodalPolicy; toleranceDegrees: 1e-10; }
export interface QueryBetweenCalculation extends PureQueryCalculation<'aspects', 'between'> { speedUnit: 'degrees/day'; motionMode: QueryMotionMode; }
export interface QueryInspectionCalculation<G extends QueryInspectionGroup = QueryInspectionGroup> extends Omit<BasicNatalCalculation, 'scope'> {
  operation?: 'query';
  sourceBirth?: BirthInput; rulershipRulesVersion?: string; houseAssignment?: 'eclipticLongitude';
  scope: 'on-demand-query'; sourceScope: 'basic-natal'; computationalScope: 'fullNatalThenSelection'; group: G; action: 'inspect';
  rulership: 'traditional' | 'modern'; aspectPreset: 'major' | 'extended' | 'custom';
  selectionPolicy: G extends 'aspects' ? 'bothSelectedEndpoints' : 'atLeastOneSelectedEndpoint';
}
export type QueryData = GeometryNormalizeData | GeometrySeparationData | GeometryMidpointData | AspectsBetweenData | HousesLocateData | QueryInspectionData;
export type QueryCalculation = PureQueryCalculation<'geometry', 'normalize' | 'separation'> | PureQueryCalculation<'houses', 'locate'> | QueryMidpointCalculation | QueryBetweenCalculation | QueryInspectionCalculation;
export interface QueryResult<D extends QueryData = QueryData, C extends QueryCalculation = QueryCalculation> extends Omit<Result, 'calculation' | 'data'> { calculation: C; data: D; }
export type GeometryNormalizeResult = QueryResult<GeometryNormalizeData, PureQueryCalculation<'geometry', 'normalize'>>;
export type GeometrySeparationResult = QueryResult<GeometrySeparationData, PureQueryCalculation<'geometry', 'separation'>>;
export type GeometryMidpointResult = QueryResult<GeometryMidpointData, QueryMidpointCalculation>;
export type AspectsBetweenResult = QueryResult<AspectsBetweenData, QueryBetweenCalculation>;
export type HousesLocateResult = QueryResult<HousesLocateData, PureQueryCalculation<'houses', 'locate'>>;
export type AspectsInspectResult = QueryResult<QueryInspectionData<'aspects'>, QueryInspectionCalculation<'aspects'>>;
export type PointsInspectResult = QueryResult<QueryInspectionData<'points'>, QueryInspectionCalculation<'points'>>;
export type HousesInspectResult = QueryResult<QueryInspectionData<'houses'>, QueryInspectionCalculation<'houses'>>;
/** Distributive omission preserves the mutually exclusive aspect settings on inspection options. */
export type QueryMethodOptions<R extends QueryRequest> = R extends unknown ? Omit<R, 'operation' | 'group' | 'action'> : never;
/** Typed convenience namespaces route into the same native calculation core. */
export const geometry: {
  normalize(options: QueryMethodOptions<GeometryNormalizeRequest>): GeometryNormalizeResult;
  separation(options: QueryMethodOptions<GeometrySeparationRequest>): GeometrySeparationResult;
  midpoint(options: QueryMethodOptions<GeometryMidpointRequest>): GeometryMidpointResult;
};
export const aspects: {
  between(options: QueryMethodOptions<AspectsBetweenRequest>): AspectsBetweenResult;
  inspect(options: QueryMethodOptions<AspectsInspectRequest>): AspectsInspectResult;
};
export const houses: {
  locate(options: QueryMethodOptions<HousesLocateRequest>): HousesLocateResult;
  inspect(options: QueryMethodOptions<HousesInspectRequest>): HousesInspectResult;
};
export const points: { inspect(options: QueryMethodOptions<PointsInspectRequest>): PointsInspectResult; };
export function calculate(input: GeometryNormalizeRequest): GeometryNormalizeResult;
export function calculate(input: GeometrySeparationRequest): GeometrySeparationResult;
export function calculate(input: GeometryMidpointRequest): GeometryMidpointResult;
export function calculate(input: AspectsBetweenRequest): AspectsBetweenResult;
export function calculate(input: HousesLocateRequest): HousesLocateResult;
export function calculate(input: AspectsInspectRequest): AspectsInspectResult;
export function calculate(input: PointsInspectRequest): PointsInspectResult;
export function calculate(input: HousesInspectRequest): HousesInspectResult;
export function calculate(input: QueryRequest): QueryResult;
export function calculate(input: EventsRequest): EventsResult;
export function calculate(input: ForecastRequest): ForecastResult;
export function calculate(input: CoupleRequest & { composite: CompositeOptions; }): CoupleWithCompositeResult;
export function calculate(input: CoupleRequest): CoupleResult;
export function calculate(input: CompositeRequest): CompositeResult;
export function calculate(input: DavisonRequest): DavisonResult;
export function calculate(input: HoraryRequest): HoraryResult;
export function calculate(input: NatalDomainsRequest): NatalDomainsResult;
/** Synchronous local calculation; validation errors throw with .code and .result. */
export function calculate(input: GeometryRequest | NatalRequest | NatalDomainsRequest): Result;
export function calculate<R extends CalculationRequest>(input: R): CalculationResultFor<R>;
export function calculate(input: Request): Result | CoupleResult | CompositeResult | EventsResult | ForecastResult | QueryResult;
/** Low-level JSON envelope, including errors; malformed requests do not throw. */
export function calculateJson(input: string): string;

/** Context preparation is independent of astronomical calculation and runs in the native core. */
export interface CompressionOptions {
  /** compact preserves all facts; focused/budgeted report every deliberate omission. */
  mode?: 'compact' | 'focused' | 'budgeted';
  /** Profile IDs to retain. Empty/absent leaves the domain scope unrestricted. */
  domains?: string[];
  /** Section IDs within the selected domains. */
  sections?: string[];
  /** Positive integer byte budget; mandatory evidence is never silently truncated. */
  maxBytes?: number;
  /** Positive integer estimate budget. This is not an exact model-specific token count. */
  maxTokens?: number;
}
export type ContextJsonValue = null | boolean | number | string | ContextJsonValue[]
  | { [key: string]: ContextJsonValue };
export interface ContextData {
  format: 'astro-context/1';
  mode: 'compact' | 'focused' | 'budgeted';
  /** Encoded retained engine envelope; use expandContext to recover its JSON structure. */
  payload: ContextJsonValue;
  dictionary: Record<string, ContextJsonValue>;
  coverage: {
    complete: boolean;
    retainedPaths: string[];
    scope: { domains: string[]; sections: string[]; };
  };
  omitted: Array<{ path: string; reason: string; }>;
  metrics: {
    inputBytes: number; outputBytes: number; estimatedTokens: number;
    tokenEstimateMethod: 'utf8-bytes-conservative';
  };
  budget: { maxBytes: number | null; maxTokens: number | null; exceeded: boolean; };
}
export interface ContextResult {
  schemaVersion: string;
  engineVersion: string;
  data: ContextData;
  warnings: string[];
  errors: Array<{ code: string; message: string; }>;
}
/** A scoped context may retain only part of the original data structure. */
export interface RetainedPayloadResult {
  schemaVersion: string; engineVersion: string;
  calculation?: ContextJsonValue;
  data: ContextJsonValue;
  warnings: string[];
  errors: Array<{ code: string; message: string; }>;
  [key: string]: ContextJsonValue | undefined;
}
/** JSON-compatible envelope; rejects non-finite numbers/unsupported JSON values. Validation errors throw with .code and .result. Does not mutate payload. */
export function compressPayload(payload: object, options?: CompressionOptions): ContextResult;
/** Preserves raw JSON number literals. Validation errors are returned in the envelope. */
export function compressPayloadJson(payloadJson: string, optionsJson?: string): string;
/** Reconstruct the retained engine envelope. Omitted facts cannot be restored. */
export function expandContext(context: ContextResult): RetainedPayloadResult;
export function expandContextJson(contextJson: string): string;
/** Synchronous calculation followed by context preparation. Keeps the original result for UI/audit. */
export type CalculationResultFor<R extends CalculationRequest> =
  R extends GeometryNormalizeRequest ? GeometryNormalizeResult :
  R extends GeometrySeparationRequest ? GeometrySeparationResult :
  R extends GeometryMidpointRequest ? GeometryMidpointResult :
  R extends AspectsBetweenRequest ? AspectsBetweenResult :
  R extends HousesLocateRequest ? HousesLocateResult :
  R extends AspectsInspectRequest ? AspectsInspectResult :
  R extends PointsInspectRequest ? PointsInspectResult :
  R extends HousesInspectRequest ? HousesInspectResult :
  R extends EventsRequest ? EventsResult :
  R extends ForecastRequest ? ForecastResult :
  R extends CoupleRequest & { composite: CompositeOptions; } ? CoupleWithCompositeResult :
  R extends CoupleRequest ? CoupleResult :
  R extends CompositeRequest ? CompositeResult :
  R extends DavisonRequest ? DavisonResult :
  R extends HoraryRequest ? HoraryResult :
  R extends NatalDomainsRequest ? NatalDomainsResult : Result;
export function calculateWithContext<R extends CalculationRequest>(input: R, options?: CompressionOptions): {
  result: CalculationResultFor<R>;
  context: ContextResult;
};
export function calculateWithContext<R extends Request>(input: R, options?: CompressionOptions): {
  result: CalculationResultFor<R>;
  context: ContextResult;
};

/** Optional offline civil-time services; calculation core still accepts UTC unchanged. */
export type CivilTime = NatalRequest['utc'];
export type BirthTimeInput = { local: CivilTime; disambiguation?: 'reject' | 'earlier' | 'later'; } & (
  | { timeZone: string; utcOffsetSeconds?: never; }
  | { timeZone?: never; utcOffsetSeconds: number; disambiguation?: 'reject'; }
);
export interface ResolvedBirthTime {
  utc: CivilTime; local: CivilTime; timeZone: string | null; utcOffsetSeconds: number;
  tzdbVersion: string | null; resolution: 'unique' | 'earlier' | 'later' | 'explicitOffset';
  precision: string; warnings: string[];
}
export type LocalBirthInput = Omit<BirthInput, 'utc'> & BirthTimeInput;
type LocalRequestFor<R> = R extends { utc: CivilTime } ? Omit<R, 'utc'> & BirthTimeInput :
  R extends { personA: BirthInput; personB: BirthInput } ? Omit<R, 'personA' | 'personB'> & (
    { personA: LocalBirthInput; personB: BirthInput | LocalBirthInput } | { personA: BirthInput; personB: LocalBirthInput }) :
  R extends { birth: BirthInput } ? Omit<R, 'birth'> & { birth: LocalBirthInput } : never;
export type LocalCalculationRequest = LocalRequestFor<Request>;
export type LocalDavisonRequest = LocalRequestFor<DavisonRequest>;
export type LocalHoraryRequest = Omit<HoraryRequest, 'moment'> & { moment: Omit<HoraryMoment, 'utc'> & BirthTimeInput };
export type AllLocalCalculationRequest = LocalCalculationRequest | LocalDavisonRequest | LocalHoraryRequest;
export type WithTimeResolution<T extends { calculation: object }> = T & {
  calculation: T['calculation'] & { timeResolution: Record<string, ResolvedBirthTime> };
};
export function resolveBirthTime(input: BirthTimeInput): ResolvedBirthTime;
/** Raw JSON services return standard result envelopes, including errors. */
export function resolveBirthTimeJson(inputJson: string): string;
export function calculateFromLocal(input: Omit<NatalRequest, 'utc' | 'operation'> & BirthTimeInput & { operation?: 'natal' }): WithTimeResolution<Result>;
export function calculateFromLocal(input: LocalDavisonRequest): WithTimeResolution<DavisonResult>;
export function calculateFromLocal(input: LocalHoraryRequest): WithTimeResolution<HoraryResult>;
export function calculateFromLocal<R extends AllLocalCalculationRequest>(input: R): WithTimeResolution<CalculationResultFor<Extract<CalculationRequest, { operation: R['operation'] }> & R>>;
export function calculateFromLocal<R extends LocalCalculationRequest>(input: R): WithTimeResolution<CalculationResultFor<Extract<Request, { operation: R['operation'] }> & R>>;
export function calculateFromLocalJson(inputJson: string): string;
export type VectorNodeName = 'path' | 'circle' | 'ellipse' | 'line' | 'rect' | 'polygon' | 'polyline';
export interface VectorSymbol {
  viewBox: [number, number, number, number];
  nodes: Array<[VectorNodeName, Record<string, string | number>]>;
  label?: string; english?: string; unicode?: string; signIndex?: number;
}
export type ZodiacSymbolId = 'aries' | 'taurus' | 'gemini' | 'cancer' | 'leo' | 'virgo' | 'libra' | 'scorpio' | 'sagittarius' | 'capricorn' | 'aquarius' | 'pisces';
export type AspectColorGroup = 'harmonious' | 'challenging' | 'neutral' | 'minor' | 'other';
export type AspectColorType = 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition' | 'semisextile' | 'semisquare' | 'quintile' | 'sesquiquadrate' | 'biquintile' | 'quincunx';
export interface SvgDisplayOptions {
  degreeTicks?: boolean; planetDegrees?: boolean; houses?: boolean; angles?: boolean;
  positionsTable?: boolean; housesTable?: boolean; aspectTable?: boolean; aspectMatrix?: boolean; legend?: boolean;
}
export type ChartPart = 'wheel' | 'positions' | 'houses' | 'aspectMatrix' | 'aspects' | 'houseFocus';
export type ChartFocus = ({ house: number; layer?: 'N' | 'A' | 'B' | 'C' | 'Q'; pointIds?: never; } | { pointIds: string[]; house?: never; layer?: never; }) & { mode?: 'highlight' | 'isolate'; };
export interface ChartCoordinate { x: number; y: number; }
export interface ChartSection { part: ChartPart; x: number; y: number; width: number; height: number; }
export interface ChartModelPoint {
  id: string; body: ChartBodyId; layer: string; longitude: number; house: number | null; isRetrograde: boolean | null;
  selected: boolean; opacity: number; signIndex: number; signId: ZodiacSymbolId; displayDms: string; labelPosition: ChartCoordinate | null; markerPosition: ChartCoordinate | null;
}
export interface ChartModelHouse {
  id: string; layer: string; number: number; longitude: number; width: number; occupantIds: string[];
  /** Directed span in degrees for a Horary house, from this cusp to the next. */
  signedWidth?: number;
  rulerId: string | null; rulerPlacement: { id: string; longitude: number; house: number | null; } | null;
  rulership: string | null; rulershipAvailable: boolean;
}
export interface ChartModel {
  modelVersion: string; chart: string; viewBox: [number, number, number, number]; sections: ChartSection[];
  points: ChartModelPoint[]; houses: ChartModelHouse[];
  aspects: Array<{ point1?: string; point2?: string; body1?: string; body2?: string; orb?: number; maxOrb?: number; applying?: boolean | null; endpoint1: string; endpoint2: string; angle: number;
    start: ChartCoordinate | null; end: ChartCoordinate | null;
    style: { type: string; group: string; color: string; width: number; opacity: number; dash: number[]; }; }>;
  angles: Array<{ id: string; layer: string; longitude: number; }>;
  focus: ContextJsonValue; selectedPointIds: string[]; relatedPointIds: string[]; shiftedLabels: number; houseContextAvailable: boolean;
  hitTargets: Array<{ kind: 'point' | 'house'; id: string; layer: string; house?: number; center: ChartCoordinate; radius: number; }>;
}
export interface SvgRenderOptions {
  /** Explicit ordered composition. Omit to retain detail preset composition. */
  sections?: ChartPart[];
  focus?: ChartFocus;
  detail?: 'basic' | 'advanced' | 'professional'; theme?: 'dark' | 'light'; locale?: 'vi' | 'en';
  /** Pixel width 128..4096; viewBox stays vector. */
  size?: number;
  title?: string; instanceId?: string;
  chart?: 'natal' | 'horary' | 'A' | 'B' | 'C' | 'synastry' | 'transits';
  orientation?: 'ascendant' | 'aries'; showAspects?: boolean;
  maxAspectLines?: number; aspectAngles?: number[]; bodyIds?: ChartBodyId[];
  /** CSS hex only. Specific type overrides group, then theme defaults. */
  aspectColors?: Partial<Record<AspectColorGroup | AspectColorType, string>>;
  aspectEndpoints?: 'bodies' | 'bodiesAndAngles' | 'all';
  aspectGroups?: AspectColorGroup[]; maxOrb?: number; aspectPhase?: 'applying' | 'separating' | 'unknown';
  display?: SvgDisplayOptions;
  /** Default 256; reports omitted rows. Does not limit wheel/matrix. */
  maxAspectRows?: number;
  zodiacSymbols?: Partial<Record<ZodiacSymbolId, VectorSymbol>>;
  planetSymbols?: Partial<Record<ChartBodyId, VectorSymbol>>;
}
export interface SvgRenderResult {
  svg: string; model: ChartModel; metadata: Record<string, ContextJsonValue>; warnings: string[];
  coverage: { availableAspects: number; renderedAspects: number; excluded: Record<string, number>;
    renderedAspectData: ContextJsonValue[]; availableBodies: number; renderedBodies: number; shiftedLabels: number; aspectTableRows: number; aspectTableOmitted: number; layers: string[]; };
}
/** Source-derived geometry/context and hit targets; does not generate SVG or calculate ephemeris. */
export function buildChartModel(payload: object, options?: SvgRenderOptions): ChartModel;
/** Standalone SVG for one functional part. */
export function renderChartPart(payload: object, part: ChartPart, options?: Omit<SvgRenderOptions, 'sections'>): string;
/** Standalone SVG with vector outlines. Does not calculate or mutate source data. */
export function renderChartSvg(payload: object, options?: SvgRenderOptions): string;
export function renderChartSvgResult(payload: object, options?: SvgRenderOptions): SvgRenderResult;
export function renderChartSvgJson(payloadJson: string, optionsJson?: string): string;
/** Raw {payload,options} JSON transport envelope; malformed input returns errors. */
export function renderChartSvgRequestJson(requestJson: string): string;
export function getCapabilities(): {
  abiVersion: number; browserWasm: boolean;
  civilTime: { iana: boolean; tzdbVersion: string; explicitOffsetSeconds: boolean; ambiguousTime: string; nonexistentTime: string; };
  additionalPoints: { operations: string[]; ids: AdditionalPointId[]; presets: string[]; embeddedChiron: boolean; };
  svg: { rendererVersion: string; details: string[]; charts: string[]; selfContained: boolean; customZodiacSymbols: boolean; customPlanetSymbols: boolean; aspectColorGroups: AspectColorGroup[]; displayOverrides: boolean; parts: ChartPart[]; modelVersion: string; houseFocus: boolean; };
};
