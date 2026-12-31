import {APPROVED_PNJ_ALIASES,applyApprovedPnjMerges,approvedAliasArticle} from "./compendium-pnj-approved-merges.js";
import {restoreArmorProperties} from './compendium-armor-properties.js';
import { applyReviewedLoreTaxonomy } from "./compendium-reviewed-lore-taxonomy.js";
import { applyBestiaryBalance, BESTIARY_BALANCE_VERSION } from "./compendium-bestiary-balance.js";
import { applyReviewedRuleTaxonomy, repairReviewedAserynOverview } from "./compendium-reviewed-rule-taxonomy.js";
import { applyReviewedCatalogueBatch01, REVIEWED_CATALOGUE_BATCH_01_TAGS } from "./compendium-reviewed-catalogue-batch-01.js";
import { applyReviewedCatalogueBatch02, REVIEWED_CATALOGUE_BATCH_02_TAGS } from "./compendium-reviewed-catalogue-batch-02.js";
import { applyReviewedCatalogueBatch03, REVIEWED_CATALOGUE_BATCH_03_TAGS } from "./compendium-reviewed-catalogue-batch-03.js";
import { applyReviewedCatalogueBatch04, REVIEWED_CATALOGUE_BATCH_04_TAGS } from "./compendium-reviewed-catalogue-batch-04.js";
import { applyReviewedCatalogueBatch05, REVIEWED_CATALOGUE_BATCH_05_TAGS } from "./compendium-reviewed-catalogue-batch-05.js";
import { applyReviewedCatalogueBatch06, REVIEWED_CATALOGUE_BATCH_06_TAGS } from "./compendium-reviewed-catalogue-batch-06.js";
import {registerCanonicalNpcGenerator} from './canonical-npc-generator.js';
import {registerNpcProposalRoutes} from './npc-proposals.js';
import { addPortraitRefreshArticles, applyRefreshedPortrait, portraitRefreshNavigation, type PortraitRefresh } from "./compendium-portrait-refresh.js";
import { createHash, randomBytes } from "node:crypto";
import { mkdir, readFile, readdir, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { gunzipSync } from "node:zlib";
import type { FastifyInstance, FastifyReply } from "fastify";
import { currentUser, requireUser } from "./auth.js";
import { pool } from "./db.js";
import {
  archiveContentArticle, contentArticle, contentArticleExists, contentArticleRevision, contentArticleRevisions,
  createContentArticle, publishContentArticle,
  contentCorpusArticles, saveContentNavigationTitles, syncArticlesWithContent
} from "./content-articles.js";
import { contentRulesEnabled } from "./rules/content-rules.js";
import {
  COMPENDIUM_GUIDE_ARTICLES,
  COMPENDIUM_GUIDE_NAVIGATION,
  COMPENDIUM_PLAYER_START
} from "./compendium-onboarding.js";
import { generatedTalentHubCorpus } from "./compendium-talent-hubs.js";
import { generatedBuilderReferenceCorpus } from "./compendium-builder-references.js";
import { applyFinalEditorialCleanup } from "./compendium-final-editorial-cleanup.js";
import {
  applyLoreQualityCleanup,
  removeInternalPublicMetadata
} from "./compendium-lore-quality-cleanup.js";
import { applyCompendiumVeriteLogesMagesLore } from "./compendium-verite-loges-mages-lore.js";
import { applyCompendiumVeriteClosureLore } from "./compendium-verite-closure-lore.js";
import { applyCompendiumRealiteV9ClosureLore } from "./compendium-realite-v9-closure-lore.js";
import {
  COMPENDIUM_MOTEUR_V4_ARTICLES,
  COMPENDIUM_MOTEUR_V4_NAVIGATION
} from "./compendium-moteur-v4.js";
import {
  COMPENDIUM_REALITE_V9_LORE_ARTICLES,
  COMPENDIUM_REALITE_V9_LORE_NAVIGATION
} from "./compendium-realite-v9-lore.js";
import {
  COMPENDIUM_REALITE_V9_CORPORATIONS_HUB_ID,
  COMPENDIUM_REALITE_V9_CORPORATIONS_NAVIGATION
} from "./compendium-realite-v9-corporations.js";
import {
  COMPENDIUM_REALITE_V9_CORPORATIONS_EDITORIAL_HUB_ENRICHMENT,
  COMPENDIUM_REALITE_V9_CORPORATIONS_EDITORIAL_ARTICLES
} from "./compendium-realite-v9-corporations-editorial.js";
import {
  COMPENDIUM_REALITE_V9_CORPORATIONS_PNJ_ARTICLES,
  COMPENDIUM_REALITE_V9_CORPORATIONS_PNJ_NAVIGATION
} from "./compendium-realite-v9-corporations-pnj.js";
import {
  COMPENDIUM_REALITE_V9_PEGRE_ARTICLES,
  COMPENDIUM_REALITE_V9_PEGRE_NAVIGATION
} from "./compendium-realite-v9-pegre.js";
import {
  COMPENDIUM_REALITE_V9_PEGRE_PNJ_ARTICLES,
  COMPENDIUM_REALITE_V9_PEGRE_PNJ_NAVIGATION
} from "./compendium-realite-v9-pegre-pnj.js";
import {
  COMPENDIUM_REALITE_V9_POLICE_HUB_SECTIONS,
  COMPENDIUM_REALITE_V9_POLICE_ARTICLES,
  COMPENDIUM_REALITE_V9_POLICE_NAVIGATION
} from "./compendium-realite-v9-police.js";
import {
  COMPENDIUM_REALITE_V9_POLICE_PNJ_ARTICLES,
  COMPENDIUM_REALITE_V9_POLICE_PNJ_NAVIGATION,
  COMPENDIUM_REALITE_V9_POLICE_PNJ_ENRICHMENTS
} from "./compendium-realite-v9-police-pnj.js";
import {
  COMPENDIUM_REALITE_V9_GOVERNMENT_NAVIGATION
} from "./compendium-realite-v9-government.js";
import {
  COMPENDIUM_REALITE_V9_GOVERNMENT_PNJ_ARTICLES,
  COMPENDIUM_REALITE_V9_GOVERNMENT_PNJ_NAVIGATION,
  COMPENDIUM_REALITE_V9_GOVERNMENT_PNJ_ENRICHMENTS,
  COMPENDIUM_REALITE_V9_GOVERNMENT_TRUTH_PNJ_ENRICHMENTS
} from "./compendium-realite-v9-government-pnj.js";
import {
  COMPENDIUM_REALITE_V9_AGENCIES_HUB_ID,
  COMPENDIUM_REALITE_V9_AGENCIES_NAVIGATION
} from "./compendium-realite-v9-agencies.js";
import {
  COMPENDIUM_REALITE_V9_AGENCIES_PNJ_ARTICLES,
  COMPENDIUM_REALITE_V9_AGENCIES_PNJ_NAVIGATION,
  COMPENDIUM_REALITE_V9_AGENCIES_PNJ_ENRICHMENTS
} from "./compendium-realite-v9-agencies-pnj.js";
import {
  COMPENDIUM_REALITE_V9_CRAWLERS_HUB_ID,
  COMPENDIUM_REALITE_V9_CRAWLERS_HUB_SOURCE,
  COMPENDIUM_REALITE_V9_CRAWLERS_HUB_TAGS,
  COMPENDIUM_REALITE_V9_CRAWLERS_ARTICLES,
  COMPENDIUM_REALITE_V9_CRAWLERS_NAVIGATION
} from "./compendium-realite-v9-crawlers.js";
import {
  COMPENDIUM_REALITE_V9_AGENCIES_EDITORIAL_HUB as COMPENDIUM_REALITE_V9_AGENCIES_HUB,
  COMPENDIUM_REALITE_V9_AGENCIES_EDITORIAL_ARTICLES as COMPENDIUM_REALITE_V9_AGENCIES_ARTICLES,
  COMPENDIUM_REALITE_V9_GOVERNMENT_EDITORIAL_HUB_SECTIONS as COMPENDIUM_REALITE_V9_GOVERNMENT_HUB_SECTIONS,
  COMPENDIUM_REALITE_V9_GOVERNMENT_EDITORIAL_ARTICLES as COMPENDIUM_REALITE_V9_GOVERNMENT_ARTICLES,
  COMPENDIUM_REALITE_V9_CRAWLERS_EDITORIAL_HUB_SECTIONS as COMPENDIUM_REALITE_V9_CRAWLERS_HUB_SECTIONS,
  COMPENDIUM_REALITE_V9_CRAWLERS_EDITORIAL_ARTICLE_ENRICHMENTS as COMPENDIUM_REALITE_V9_CRAWLERS_ARTICLE_ENRICHMENTS,
  COMPENDIUM_VERITE_ANGELUS_EDITORIAL_ARTICLES as COMPENDIUM_VERITE_ANGELUS_ARTICLES,
  COMPENDIUM_VERITE_ANGELUS_EDITORIAL_ENRICHMENTS as COMPENDIUM_VERITE_ANGELUS_ENRICHMENTS,
  COMPENDIUM_VERITE_LOGES_MAGES_EDITORIAL_HUB_SECTIONS as COMPENDIUM_VERITE_LOGES_MAGES_HUB_SECTIONS
} from "./compendium-import-voice-institutions-editorial.js";
import {
  COMPENDIUM_REALITE_V9_CRAWLERS_PNJ_ARTICLES,
  COMPENDIUM_REALITE_V9_CRAWLERS_PNJ_NAVIGATION
} from "./compendium-realite-v9-crawlers-pnj.js";
import {
  COMPENDIUM_REALITE_V9_RELIGION_ARTICLES,
  COMPENDIUM_REALITE_V9_RELIGION_NAVIGATION
} from "./compendium-realite-v9-religions.js";
import {
  COMPENDIUM_REALITE_V9_RELIGION_PNJ_ARTICLES,
  COMPENDIUM_REALITE_V9_RELIGION_PNJ_NAVIGATION
} from "./compendium-realite-v9-religion-pnj.js";
import {
  COMPENDIUM_REALITE_V9_CHRISTIANITY_ARTICLES,
  COMPENDIUM_REALITE_V9_CHRISTIANITY_NAVIGATION
} from "./compendium-realite-v9-christianity.js";
import { COMPENDIUM_REALITE_V9_CHRISTIANITY_LORE_ARTICLE } from "./compendium-realite-v9-christianity-lore.js";
import {
  COMPENDIUM_REALITE_V9_RULE_ARTICLES,
  COMPENDIUM_REALITE_V9_RULE_NAVIGATION
} from "./compendium-realite-v9-rules.js";
import {
  COMPENDIUM_VERITE_V7_LORE_ARTICLES,
  COMPENDIUM_VERITE_V7_LORE_NAVIGATION
} from "./compendium-verite-v7-lore.js";
import {
  COMPENDIUM_VERITE_V7_RULE_ARTICLES,
  COMPENDIUM_VERITE_V7_RULE_NAVIGATION
} from "./compendium-verite-v7-rules.js";
import {
  COMPENDIUM_VERITE_V7_KHINAE_LORE_ARTICLES,
  COMPENDIUM_VERITE_V7_KHINAE_RULE_ARTICLES,
  COMPENDIUM_VERITE_V7_KHINAE_LORE_NAVIGATION,
  COMPENDIUM_VERITE_V7_KHINAE_RULE_NAVIGATION
} from "./compendium-verite-v7-khinae.js";
import {
  COMPENDIUM_VERITE_V7_MAGE_ARTICLES,
  COMPENDIUM_VERITE_V7_MAGE_NAVIGATION
} from "./compendium-verite-v7-mages.js";
import {
  COMPENDIUM_VERITE_LOGES_MAGES_SOURCE,
  COMPENDIUM_VERITE_LOGES_MAGES_HUB_ID,
  COMPENDIUM_VERITE_LOGES_MAGES_PNJ_ARTICLES,
  COMPENDIUM_VERITE_LOGES_MAGES_PNJ_NAVIGATION
} from "./compendium-verite-loges-mages.js";
import {
  COMPENDIUM_VERITE_V7_DAEMON_ARTICLES,
  COMPENDIUM_VERITE_V7_DAEMON_NAVIGATION
} from "./compendium-verite-v7-daemons.js";
import {
  COMPENDIUM_VERITE_V7_ANGELUS_ARTICLES,
  COMPENDIUM_VERITE_V7_ANGELUS_NAVIGATION
} from "./compendium-verite-v7-angelus.js";
import {
  COMPENDIUM_VERITE_ANGELUS_NAVIGATION
} from "./compendium-verite-angelus-source.js";
import {
  COMPENDIUM_VERITE_ANGELUS_PNJ_ARTICLES,
  COMPENDIUM_VERITE_ANGELUS_PNJ_NAVIGATION
} from "./compendium-verite-angelus-pnj.js";
import {
  COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_SOURCE,
  COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_ANGELUS_SOURCE,
  COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_HUB_ID,
  COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_HUB_SECTIONS,
  COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_LESLIE_ENRICHMENT,
  COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_ANGELUS_RELATIONS
} from "./compendium-verite-temples-daemoniaques.js";
import {
  COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_PNJ_ARTICLES,
  COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_PNJ_NAVIGATION
} from "./compendium-verite-temples-daemoniaques-pnj.js";
import {
  COMPENDIUM_TEN_BACKGROUND_ENRICHMENTS,
  COMPENDIUM_TEN_SVETLANA_ARTICLE,
  COMPENDIUM_TEN_SVETLANA_NAVIGATION,
  COMPENDIUM_TEN_ARKHANGEL_LINK
} from "./compendium-ten-backgrounds.js";
import {
  COMPENDIUM_TEN_PAGE_ARTICLE,
  COMPENDIUM_TEN_PAGE_NAVIGATION,
  COMPENDIUM_TEN_TRUTH_ENRICHMENTS
} from "./compendium-ten-canon.js";
import {
  COMPENDIUM_VERITE_TEN_SOURCE,
  COMPENDIUM_VERITE_TEN_CHRONOLOGY_ARTICLE,
  COMPENDIUM_VERITE_TEN_ENRICHMENTS,
  COMPENDIUM_VERITE_TEN_NAVIGATION
} from "./compendium-verite-ten-catastrophes.js";
import {
  COMPENDIUM_VERITE_V7_ASERYN_ARTICLES,
  COMPENDIUM_VERITE_V7_ASERYN_NAVIGATION
} from "./compendium-verite-v7-aseryns.js";
import {
  COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_SOURCE,
  COMPENDIUM_VERITE_ASERYN_HUB_ID,
  COMPENDIUM_VERITE_ASERYN_HUB_SECTIONS,
  COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_ARTICLES,
  COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_NAVIGATION
} from "./compendium-verite-aseryn-terres-temples.js";
import {
  COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_PNJ_ARTICLES,
  COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_PNJ_NAVIGATION
} from "./compendium-verite-aseryn-terres-temples-pnj.js";
import {
  COMPENDIUM_VERITE_GRANDS_EXILES_SOURCE,
  COMPENDIUM_VERITE_GRANDS_EXILES_HUB_ID,
  COMPENDIUM_VERITE_GRANDS_EXILES_HUB_SECTIONS,
  COMPENDIUM_VERITE_GRANDS_EXILES_ARTICLES,
  COMPENDIUM_VERITE_GRANDS_EXILES_NAVIGATION
} from "./compendium-verite-grands-exiles.js";
import {
  COMPENDIUM_VERITE_GRANDS_EXILES_HUB_LORE_SECTIONS,
  COMPENDIUM_VERITE_GRANDS_EXILES_ARTICLE_LORE_SECTIONS
} from "./compendium-verite-grands-exiles-lore.js";
import {
  COMPENDIUM_VERITE_GRANDS_EXILES_PNJ_ARTICLES,
  COMPENDIUM_VERITE_GRANDS_EXILES_PNJ_NAVIGATION
} from "./compendium-verite-grands-exiles-pnj.js";
import {
  COMPENDIUM_VERITE_V7_PASS_B_ARTICLES,
  COMPENDIUM_VERITE_V7_PASS_B_NAVIGATION
} from "./compendium-verite-v7-pass-b.js";
import {
  COMPENDIUM_VERITE_HUNTERS_SOURCE,
  COMPENDIUM_VERITE_HUNTERS_NAVIGATION
} from "./compendium-verite-hunters-source.js";
import {
  COMPENDIUM_VERITE_HUNTERS_LORE_ARTICLES,
  COMPENDIUM_VERITE_HUNTERS_LORE_ENRICHMENTS,
  COMPENDIUM_VERITE_HUNTERS_CHASSE_FANTASTIQUE_HUB_ENRICHMENT
} from "./compendium-verite-hunters-lore.js";
import {
  COMPENDIUM_VERITE_HUNTERS_PNJ_ARTICLES,
  COMPENDIUM_VERITE_HUNTERS_PNJ_NAVIGATION
} from "./compendium-verite-hunters-pnj.js";
import {
  COMPENDIUM_VERITE_FLEAUX_SOURCE,
  COMPENDIUM_VERITE_FLEAUX_EXISTING_PNJ_SOURCES,
  COMPENDIUM_VERITE_FLEAUX_NEW_PNJ_ARTICLES,
  COMPENDIUM_VERITE_FLEAUX_NAVIGATION,
  COMPENDIUM_VERITE_FLEAUX_PNJ_NAVIGATION
} from "./compendium-verite-fleaux-focus.js";
import {
  COMPENDIUM_VERITE_FLEAUX_LORE_ARTICLES,
  COMPENDIUM_VERITE_FLEAUX_LORE_ENRICHMENTS
} from "./compendium-verite-fleaux-lore.js";
import {
  COMPENDIUM_VERITE_V7_PASS_B_RULE_ARTICLES,
  COMPENDIUM_VERITE_V7_PASS_B_RULE_NAVIGATION
} from "./compendium-verite-v7-pass-b-rules.js";
import {
  COMPENDIUM_VERITE_SPECIES_LORE_NAVIGATION
} from "./compendium-verite-species-lore.js";
import {
  COMPENDIUM_VERITE_SPECIES_PNJ_ARTICLES,
  COMPENDIUM_VERITE_SPECIES_PNJ_NAVIGATION
} from "./compendium-verite-species-pnj.js";
import {
  COMPENDIUM_VERITE_FANTASTIQUES_NAVIGATION
} from "./compendium-verite-fantastiques-lore.js";
import {
  COMPENDIUM_VERITE_FANTASTIQUES_PNJ_ARTICLES,
  COMPENDIUM_VERITE_FANTASTIQUES_PNJ_NAVIGATION
} from "./compendium-verite-fantastiques-pnj.js";
import {
  COMPENDIUM_VERITE_EXTRATERRESTRES_NAVIGATION
} from "./compendium-verite-extraterrestres-lore.js";
import {
  COMPENDIUM_VERITE_SPECIES_EDITORIAL_ARTICLES,
  COMPENDIUM_VERITE_SPECIES_EDITORIAL_ENRICHMENTS,
  COMPENDIUM_VERITE_FANTASTIQUES_EDITORIAL_ARTICLES,
  COMPENDIUM_VERITE_FANTASTIQUES_EDITORIAL_ENRICHMENTS,
  COMPENDIUM_VERITE_EXTRATERRESTRES_EDITORIAL_ARTICLES,
  COMPENDIUM_VERITE_EXTRATERRESTRES_EDITORIAL_ENRICHMENTS
} from "./compendium-verite-import-voice-editorial.js";
import {
  COMPENDIUM_VERITE_EXTRATERRESTRES_PNJ_ARTICLES,
  COMPENDIUM_VERITE_EXTRATERRESTRES_PNJ_NAVIGATION
} from "./compendium-verite-extraterrestres-pnj.js";
import {
  COMPENDIUM_VERITE_GALACTIC_LORE_ARTICLES,
  COMPENDIUM_VERITE_GALACTIC_LORE_NAVIGATION
} from "./compendium-verite-galactic-factions-lore.js";
import {
  COMPENDIUM_VERITE_EXTRALS_GROUPS_PNJ_ARTICLES,
  COMPENDIUM_VERITE_EXTRALS_GROUPS_PNJ_NAVIGATION
} from "./compendium-verite-extrals-groups-pnj.js";
import {
  COMPENDIUM_VERITE_HUMAN_GALACTIC_PNJ_ARTICLES,
  COMPENDIUM_VERITE_HUMAN_GALACTIC_PNJ_NAVIGATION
} from "./compendium-verite-humans-galactic-pnj.js";
import { COMPENDIUM_VERITE_VAMPIRE_COURTS_SOURCE, COMPENDIUM_VERITE_VAMPIRE_COURTS_ENRICHMENTS, COMPENDIUM_VERITE_VAMPIRE_COURTS_NAVIGATION } from "./compendium-verite-vampire-courts-lore.js";
import { COMPENDIUM_VERITE_VAMPIRE_COURTS_EDITORIAL_ARTICLES } from "./compendium-verite-vampire-courts-editorial.js";
import { COMPENDIUM_VERITE_VAMPIRE_COURTS_PNJ_ARTICLES, COMPENDIUM_VERITE_VAMPIRE_COURTS_PNJ_NAVIGATION } from "./compendium-verite-vampire-courts-pnj.js";
import {
  COMPENDIUM_VERITE_PELAGES_NAVIGATION
} from "./compendium-verite-pelages-lore.js";
import {
  COMPENDIUM_VERITE_PELAGES_EDITORIAL_ARTICLES,
  COMPENDIUM_VERITE_PELAGES_EDITORIAL_ENRICHMENTS
} from "./compendium-verite-pelages-editorial.js";
import {
  COMPENDIUM_VERITE_PELAGES_PNJ_ARTICLES,
  COMPENDIUM_VERITE_PELAGES_PNJ_NAVIGATION
} from "./compendium-verite-pelages-pnj.js";
import {
  COMPENDIUM_POINTS_RENCONTRE_NAVIGATION
} from "./compendium-points-rencontre.js";
import { COMPENDIUM_POINTS_RENCONTRE_EDITORIAL_ARTICLES } from "./compendium-points-rencontre-editorial.js";
import {
  COMPENDIUM_POINTS_RENCONTRE_PNJ_ARTICLES,
  COMPENDIUM_POINTS_RENCONTRE_PNJ_NAVIGATION
} from "./compendium-points-rencontre-pnj.js";
import {
  COMPENDIUM_SHI_QI_NAVIGATION,
  COMPENDIUM_SHI_QI_ENRICHMENTS
} from "./compendium-shi-qi.js";
import { COMPENDIUM_SHI_QI_EDITORIAL_ARTICLES } from "./compendium-shi-qi-editorial.js";
import { applyCompendiumPnjRepairs } from "./compendium-pnj-repairs.js";
import { applyConfirmedPnjRealityAges } from "./compendium-pnj-ages-confirmed.js";
import { consolidateActivePnjSections } from "./compendium-pnj-consolidation.js";
import { applyCompendiumPnjStatProfiles, COMPENDIUM_PNJ_TALENTS_NAVIGATION } from "./compendium-pnj-stat-profiles.js";
import { applyCompendiumPnjTruthProfiles } from "./compendium-pnj-truth-profiles.js";
import { applyCompendiumTenProfiles } from "./compendium-ten-profiles.js";
import { applyCorporatePnjStats } from "./compendium-pnj-corporate-stats.js";
import { applyInstitutionPnjStats } from "./compendium-pnj-institutions-stats.js";
import { applyCrawlerStatBatch01 } from "./compendium-pnj-crawlers-stats-01.js";
import { applyCrawlerStatBatch02 } from "./compendium-pnj-crawlers-stats-02.js";
import { applyMixedPnjStatBatch03 } from "./compendium-pnj-mixed-stats-03.js";
import { applyCivilPnjStatBatch04 } from "./compendium-pnj-civil-stats-04.js";
import { applyPnjStatBatch05 } from "./compendium-pnj-mixed-stats-05.js";
import { applyPnjStatBatch06 } from "./compendium-pnj-truth-civilians-06.js";
import { applyPnjStatBatch07 } from "./compendium-pnj-truth-civilians-07.js";
import { applyPnjStatBatch08 } from "./compendium-pnj-truth-civilians-08.js";
import { applyPnjStatBatch09 } from "./compendium-pnj-truth-civilians-09.js";
import { applyPnjStatBatch10 } from "./compendium-pnj-truth-civilians-10.js";
import { applyPnjStatBatch11 } from "./compendium-pnj-truth-civilians-11.js";
import { applyPnjStatBatch12 } from "./compendium-pnj-truth-civilians-12.js";
import { applyPnjStatBatch13 } from "./compendium-pnj-truth-civilians-13.js";
import { applyPnjStatBatch14 } from "./compendium-pnj-truth-civilians-14.js";
import { applyPnjStatBatch15 } from "./compendium-pnj-truth-civilians-15.js";
import { applyPnjStatBatch16 } from "./compendium-pnj-truth-civilians-16.js";

type JsonObject = Record<string, any>;
export type Article = JsonObject & {
  id: string;
  title?: string;
  category?: string;
  sourceCategory?: string;
  dataset?: string;
  source?: string;
  status?: string;
  tags?: string[];
  sections?: JsonObject[];
};

type DatasetSpec = {
  id: string;
  prefix: string;
  parts: number;
  count: number;
};

type Manifest = {
  version: number;
  generated?: string;
  categories: string[];
  statusLabels?: Record<string, string>;
  datasets: DatasetSpec[];
  expectedTotal?: number;
};

type NavigationEntry = {
  id: string;
  dataset?: string;
  category?: string;
  group?: string;
  groupOrder?: number;
  subgroup?: string;
  subgroupOrder?: number;
  pageOrder?: number;
  displayTitle?: string;
};

type Corpus = {
  manifest: Manifest;
  articles: Article[];
  publicArticles: Article[];
  /** Vue des joueurs qui connaissent la Vérité : public + niveau Vérité, sans le MJ. */
  truthArticles: Article[];
  byId: Map<string, Article>;
  publicById: Map<string, Article>;
  truthById: Map<string, Article>;
  wikiIndexCompact: Array<Record<string, unknown>>;
  editorBaseById: Map<string, { hash: string; article: Article }>;
  retiredIds: Set<string>;
  navigation: Map<string, NavigationEntry>;
  categories: Array<{ name: string; count: number }>;
  manufacturers: Array<{ name: string; count: number }>;
  overrideSummary: { applied: number; conflicts: number; missing: number };
  databaseEditSummary: { applied: number; conflicts: number };
};

const LEGACY_CATEGORY = "OLD";
// Legacy labels outside this list can encode a hidden species or faction.
// Newly curated Reality tags have an explicit namespace.
const PUBLIC_PNJ_TAGS = new Set([
  "pnj", "realite", "crawlers", "anti systeme", "neopunks", "freerunners",
  "gundrivers", "deathrunners", "neurodivers", "meditechs", "fixers",
  "insurges", "enders", "corporations", "corporatiste", "pegre",
  "gouvernement", "police", "agences", "religions", "justice", "presidence",
  "associatif", "mafia", "journalisme", "citoyens", "transport"
]);
// Opaque public slugs for protected civilian identities. The source IDs stay
// stable for editorial overrides and existing references; public indexes use
// these slugs, while article lookups continue to accept older links.
const STATIC_PUBLIC_IDS: Record<string, string> = {
  "bestiaire-v15-delanial-le-faux-septieme-fleau": "bestiaire-v15-delanial-pere-de-l-ombre",
  "pnj-loges-mages-mike-michabou-28": "pnj-loges-mages-mike-28",
  "personnages-verite-fantastiques-tharlal-rark": "personnages-verite-fantastiques-thor",
  "personnages-verite-especes-ascanius": "personnages-verite-especes-nathan-chappelle",
  "personnages-verite-especes-anahita": "personnages-verite-especes-anna-hita",
  "personnages-verite-especes-mithridate": "personnages-verite-especes-mickael-date",
  "personnages-verite-fantastiques-izchara": "personnages-verite-fantastiques-neekolas-hara",
  "pnj-fleaux-siadara": "pnj-fleaux-sianna-danein",
  "pnj-fleaux-dagon": "pnj-fleaux-aberration-z-19",
  "pnj-fleaux-telipinu": "pnj-fleaux-aberration-z-75"
};
// L'identifiant de nombreuses fiches de PNJ trahit leur nature
// (personnages-verite-vampires-…, pnj-temples-daemoniaques-…). Pour les
// joueurs, ces fiches prennent une adresse tirée de leur nom de Réalité
// (pnj-anna-hita), calculée à chaque construction du corpus ; les liens des
// textes sont réécrits, et les anciennes adresses restent acceptées.
const REVEALING_PNJ_ID = /^(personnages-verite-|personnages-points-rencontre-|pnj-(truth|loges-mages|temples-daemoniaques|aseryns|grands-exiles|fleaux|portraits-chasseurs)-)/;
const PROTECTED_ARTICLE_PUBLIC_IDS: Record<string, string> = { ...STATIC_PUBLIC_IDS };
const PROTECTED_ARTICLE_SOURCE_IDS: Record<string, string> = {};

function refreshPublicArticleIds(articles: Article[]) {
  for (const key of Object.keys(PROTECTED_ARTICLE_PUBLIC_IDS)) delete PROTECTED_ARTICLE_PUBLIC_IDS[key];
  for (const key of Object.keys(PROTECTED_ARTICLE_SOURCE_IDS)) delete PROTECTED_ARTICLE_SOURCE_IDS[key];
  const taken = new Set(articles.map((article) => article.id));
  for (const article of [...articles].sort((a, b) => a.id.localeCompare(b.id))) {
    let publicId = STATIC_PUBLIC_IDS[article.id];
    if (article.category === "Personnages" && REVEALING_PNJ_ID.test(article.id)) {
      const base = `pnj-${norm(article.title ?? "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "personnage"}`;
      publicId = base;
      for (let n = 2; taken.has(publicId); n++) publicId = `${base}-${n}`;
      taken.add(publicId);
    }
    if (publicId) PROTECTED_ARTICLE_PUBLIC_IDS[article.id] = publicId;
  }
  // Anciennes adresses publiques (liste fixe) gardées comme alias.
  for (const [source, publicId] of Object.entries(STATIC_PUBLIC_IDS)) PROTECTED_ARTICLE_SOURCE_IDS[publicId] = source;
  for (const [source, publicId] of Object.entries(PROTECTED_ARTICLE_PUBLIC_IDS)) PROTECTED_ARTICLE_SOURCE_IDS[publicId] = source;
}

/** Adresse d'une fiche pour un joueur, depuis son identifiant ou une ancienne adresse. */
export function publicArticleId(id: string): string {
  const source = PROTECTED_ARTICLE_SOURCE_IDS[id] ?? id;
  return PROTECTED_ARTICLE_PUBLIC_IDS[source] ?? source;
}

// Les fichiers d'image portent souvent l'identifiant interne de la fiche
// (images/portraits/lot-2/mj/personnages-verite-angelus-….webp). Pour les
// joueurs, ces chemins deviennent un alias neutre, retraduit par les routes
// media et uploads (mêmes contrôles d'accès que le vrai fichier).
const REVEALING_MEDIA_PART = /(personnages-verite-|personnages-points-rencontre-|pnj-(truth|loges-mages|temples-daemoniaques|aseryns|grands-exiles|fleaux|portraits-chasseurs)-)/;
const MEDIA_ALIASES = new Map<string, string>();

export function mediaAlias(path: string): string {
  if (!REVEALING_MEDIA_PART.test(path)) return path;
  const extension = path.match(/\.[a-z0-9]+$/i)?.[0] ?? "";
  const hash = createHash("sha256").update(path).digest("hex").slice(0, 20);
  const upload = path.startsWith("/api/compendium/uploads/");
  const key = upload ? `a-${hash}${extension}` : `images/a/${hash}${extension}`;
  MEDIA_ALIASES.set(key, upload ? path.slice("/api/compendium/uploads/".length) : path);
  return upload ? `/api/compendium/uploads/${key}` : key;
}

/** Vrai chemin d'une image, depuis son alias public. */
export function mediaSourcePath(path: string): string {
  return MEDIA_ALIASES.get(path) ?? path;
}

/** Remplace, dans une copie de lecteur, les identifiants internes par les adresses publiques. */
function withPublicArticleIds<T>(value: T): T {
  if (typeof value === "string") {
    const replaced = PROTECTED_ARTICLE_PUBLIC_IDS[value] ??
      value.replace(/(article=)([a-z0-9-]+)/g, (match, prefix, id) =>
        PROTECTED_ARTICLE_PUBLIC_IDS[id] ? prefix + PROTECTED_ARTICLE_PUBLIC_IDS[id] : match)
        .replace(/(?:\/api\/compendium\/uploads\/|images\/)[A-Za-z0-9._\/-]+/g, mediaAlias);
    return replaced as T;
  }
  if (Array.isArray(value)) return value.map(withPublicArticleIds) as T;
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withPublicArticleIds(item)])) as T;
  }
  return value;
}
const RELIGION_ARCHIVE_ID_REMAP: Record<string, string> = {
  "pnj-059-bhima-shiravadakar": "pnj-religions-bhima-shiravadakar",
  "pnj-062-ciara-mcfarlane": "pnj-religions-ciara-mcfarlane"
};
const activeReligionPnjId = (id: string) => RELIGION_ARCHIVE_ID_REMAP[id] ?? id;
const MERGED_PNJ_ALIAS_IDS: Record<string, string> = {
  ...APPROVED_PNJ_ALIASES,
  "pnj-crawlers-antisysteme-p52-ciara-macfarlane": "pnj-religions-ciara-mcfarlane"
};
const PROTECTED_REBUILD_CATEGORIES = new Set(["Équipement & Objets", "Bestiaire"]);

const CATEGORY_ORDER = [
  "Règles",
  "Réalité",
  "Vérité",
  "Personnages",
  "Équipement & Objets",
  "Bestiaire"
];

const EQUIPMENT_MANUFACTURERS = [
  "Raven-Sehdia",
  "Raven-Sunways",
  "BridgeElectrics",
  "Ocean Master",
  "ArcaNetwork",
  "SeaWares",
  "Phoenix",
  "Raven",
  "Owl",
  "Byron",
  "Biosun",
  "Sunways",
  "Icecorps",
  "Tala",
  "SBA",
  "SFU",
  "Monarch",
  "Tortoise"
];

// These nine Reality entries explicitly identify their equipment as North Korean.
const NORTH_KOREAN_EQUIPMENT_IDS = new Set([
  "equipement-313-eolgul-e", "equipement-311-jotkka", "equipement-304-bi",
  "equipement-307-bibal", "equipement-288-sal-in", "equipement-292-song-gos",
  "equipement-278-jagi", "equipement-319-soldier-armure-legere-nord-coreenne",
  "equipement-320-heavy-soldier-armure-lourde-nord-coreenne"
]);

const ARTICLE_TITLE_FIXES: Record<string, string> = {
  "regles-verite-angelus-sephirah-nesah-la-victoire": "Nesah — La Victoire"
};

const COMPENDIUM_DATA_DIR =
  process.env.COMPENDIUM_DATA_DIR ??
  (process.env.NODE_ENV === "production"
    ? "/app/compendium-data"
    : resolve(process.cwd(), "../../compendium/data"));

const COMPENDIUM_MEDIA_DIR =
  process.env.COMPENDIUM_MEDIA_DIR ??
  (process.env.NODE_ENV === "production"
    ? "/app/compendium-media"
    : resolve(process.cwd(), "../../compendium"));

const COMPENDIUM_UPLOAD_DIR =
  process.env.COMPENDIUM_UPLOAD_DIR ??
  (process.env.NODE_ENV === "production"
    ? "/app/editor-media"
    : resolve(process.cwd(), "../../.editor-media"));

let corpusPromise: Promise<Corpus> | null = null;
let portraitVisibilityPromise: Promise<PortraitOverride[]> | null = null;
let portraitVisibilityBySrc = new Map<string, "mj" | "public">();
let corpusGeneration = 0;
export function invalidateCompendiumCorpus() {
  const generation = ++corpusGeneration;
  corpusPromise = null;
  portraitVisibilityPromise = null;
  portraitVisibilityBySrc = new Map();
  // The old snapshot must not be served after a publication, deletion or
  // visibility change. Rebuild as soon as the write has committed instead of
  // making the next reader initiate all the work on its critical path.
  setImmediate(() => {
    if (generation !== corpusGeneration) return;
    void getCorpus().catch((cause) => {
      console.error("Compendium background refresh failed:", cause);
    });
  });
}

// A portrait decision changes one PNJ, not the thousands of canonical pages.
// Rebuilding the whole corpus here stalls the Node event loop and makes every
// concurrent article request wait several seconds.
export async function refreshCompendiumPortraits(articleId: string): Promise<void> {
  const corpus = await getCorpus();
  const current = corpus.byId.get(articleId);
  if (!current) return;
  portraitVisibilityPromise = null;
  const overrides = await portraitOverrides();
  const article = deepClone(current);
  applyPortraitOverrides(article, overrides.filter((row) => row.articleId === articleId), true);
  corpus.byId.set(articleId, article);
  const sourceIndex = corpus.articles.findIndex((entry) => entry.id === articleId);
  if (sourceIndex !== -1) corpus.articles[sourceIndex] = article;
  replaceInView(corpus.publicArticles, corpus.publicById, articleId, audienceCopy(article, false));
  replaceInView(corpus.truthArticles, corpus.truthById, articleId, audienceCopy(article, true));
}

type PortraitOverride = { articleId: string; src: string; visibility: "mj" | "public" | "removed"; uploaded: boolean };
function applyPortraitOverrides(article: Article, rows: PortraitOverride[], restoreMissing = false): void {
  for (const row of rows) {
    if (row.visibility === "removed") {
      if (portraitSourceKey(article.image) === row.src) delete article.image;
      if (portraitSourceKey(article.illustration) === row.src) delete article.illustration;
      if (article.pnj && portraitSourceKey(article.pnj.portrait) === row.src) delete article.pnj.portrait;
      article.gallery = (article.gallery ?? []).filter((media: JsonObject) => portraitSourceKey(media) !== row.src);
      continue;
    }
    const media = [article.image, article.illustration, ...(article.gallery ?? [])]
      .find((candidate) => portraitSourceKey(candidate) === row.src);
    if (media) media.portraitVisibility = row.visibility;
    else if (row.uploaded || restoreMissing) {
      const restored = { src: row.src, alt: article.title ?? article.id, portraitVisibility: row.visibility };
      if (!article.image && !article.illustration) article.image = restored;
      else article.gallery = [...(article.gallery ?? []), restored];
    }
  }
}
async function portraitOverrides(): Promise<PortraitOverride[]> {
  if (!portraitVisibilityPromise) portraitVisibilityPromise = pool.query<PortraitOverride>(
    `SELECT article_id AS "articleId", src, visibility, uploaded FROM compendium_portrait_visibility`
  ).then((result) => {
    const decisions = new Map<string, "mj" | "public">();
    for (const row of result.rows) if (row.visibility !== "removed" && decisions.get(row.src) !== "mj") decisions.set(row.src, row.visibility);
    portraitVisibilityBySrc = decisions;
    return result.rows;
  }).catch((cause) => { portraitVisibilityPromise = null; throw cause; });
  return portraitVisibilityPromise;
}

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function validCollectionName(value: unknown): value is string {
  return typeof value === "string" && value.trim().length >= 1 && value.trim().length <= 80;
}

function isEditorRole(role: unknown): boolean {
  return role === "editor" || role === "admin";
}

async function requireEditor(request: any, reply: FastifyReply) {
  const user = await requireUser(request, reply);
  if (!user) return null;
  if (!isEditorRole(user.role)) {
    await reply.code(403).send({ error: "editor_required" });
    return null;
  }
  return user;
}

// Verrou d'édition (06/11) : une seule personne modifie une page à la fois.
// Tenu par l'éditeur ouvert (renouvelé chaque minute), libéré à la fermeture.
// shortcut: gardé en mémoire de l'API (un seul processus) ; perdu au redémarrage, sans effet sur les textes.
const EDIT_LOCK_MS = 3 * 60_000;
const editLocks = new Map<string, { userId: string; name: string; since: string; until: number }>();

function otherEditLock(id: string, userId: string) {
  const lock = editLocks.get(id);
  if (!lock || lock.until < Date.now()) return null;
  return lock.userId === userId ? null : { by: lock.name, since: lock.since };
}

async function refuseIfLocked(id: string, userId: string, reply: FastifyReply): Promise<boolean> {
  const lock = otherEditLock(id, userId);
  if (!lock) return false;
  await reply.code(423).send({ error: "compendium_article_locked", ...lock });
  return true;
}

function canReadMj(role: unknown): boolean {
  return role === "gm" || role === "editor" || role === "admin";
}

async function knowsTruth(userId: string): Promise<boolean> {
  const { rows } = await pool.query<{ truth_access: boolean }>("SELECT truth_access FROM users WHERE id = $1", [userId]);
  return rows[0]?.truth_access === true;
}

/**
 * Ce qu'un lecteur voit : tout pour le MJ, la vue Vérité pour un joueur qui
 * connaît la Vérité (users.truth_access, réglable dans Directus), sinon le public.
 */
const SHARE_IMAGE = "/brand/apercu-terra-umbra.jpg";
const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// Texte lisible d'un paragraphe : sans liens [[…|…]], gras ni balises.
const plainText = (value: string) =>
  value.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2").replace(/\[\[([^\]]+)\]\]/g, "$1")
    .replace(/<[^>]+>/g, "").replace(/[*_`#>]+/g, "").replace(/\s+/g, " ").trim();

/** Page lue par les aperçus de lien : titre, résumé, image, puis renvoi vers l'article. */
export function shareCard(article: Article | undefined, origin: string, requestedId: string): string {
  const url = article ? `${origin}/compendium?article=${encodeURIComponent(article.id)}` : `${origin}/compendium${requestedId ? `?article=${encodeURIComponent(requestedId)}` : ""}`;
  const title = article ? `${String(article.title ?? "Article")} · Terra Umbra` : "Terra Umbra · Compendium";
  let description = "Terra Umbra California : un jeu de rôle en 2035, entre Réalité et Vérité.";
  let image = "";
  for (const section of Array.isArray(article?.sections) ? article!.sections : []) {
    for (const block of Array.isArray(section?.blocks) ? section.blocks : []) {
      if (!image && block?.type === "image" && typeof block.src === "string" && /^images\//.test(block.src)) image = `/api/compendium/media/${block.src}`;
      if (description.startsWith("Terra Umbra California") && block?.type === "p" && typeof block.text === "string") {
        const text = plainText(block.text);
        if (text.length > 40) description = text.length > 220 ? `${text.slice(0, 217).replace(/\s+\S*$/, "")}…` : text;
      }
    }
  }
  const cover = typeof article?.image === "string" && /^images\//.test(article.image) ? `/api/compendium/media/${article.image}` : image;
  const imageUrl = `${origin}${cover || SHARE_IMAGE}`;
  const tags = [
    ["og:type", "article"], ["og:site_name", "Terra Umbra"], ["og:locale", "fr_FR"],
    ["og:title", title], ["og:description", description], ["og:url", url], ["og:image", imageUrl]
  ].map(([property, content]) => `<meta property="${property}" content="${escapeHtml(content)}">`).join("\n");
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>${escapeHtml(title)}</title>
<meta name="description" content="${escapeHtml(description)}">
${tags}
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#58dcc5">
<link rel="canonical" href="${escapeHtml(url)}">
<meta http-equiv="refresh" content="0; url=${escapeHtml(url)}">
</head><body><a href="${escapeHtml(url)}">${escapeHtml(title)}</a></body></html>`;
}

async function readerView(corpus: Corpus, user: { id: string } | null, includeMj: boolean) {
  if (includeMj) return { articles: corpus.articles, byId: corpus.byId };
  if (user && await knowsTruth(user.id)) return { articles: corpus.truthArticles, byId: corpus.truthById };
  return { articles: corpus.publicArticles, byId: corpus.publicById };
}

function isMjOnlyArticle(article: Article): boolean { return article?.audience === "mj"; }
// Niveau intermédiaire : réservé aux joueurs qui connaissent la Vérité
// (users.truth_access), invisible au public et aux joueurs d'une campagne profane.
function isTruthOnlyArticle(article: Article): boolean { return article?.audience === "verite"; }

/** Copie d'un article pour un lecteur non MJ, avec ou sans accès à la Vérité. */
function audienceCopy(article: Article, truth: boolean): Article | null {
  if (isMjOnlyArticle(article) || (!truth && isTruthOnlyArticle(article))) return null;
  const copy = articleForAudience(article, false, truth);
  copy.__searchText = norm(flattenText(copy));
  return copy;
}

/** Remplace (ou retire) un article dans une vue de lecteur, liste et index. */
function replaceInView(list: Article[], byId: Map<string, Article>, articleId: string, next: Article | null) {
  const previous = byId.get(publicArticleId(articleId));
  if (previous) byId.delete(previous.id);
  if (next) byId.set(next.id, next);
  const index = list.findIndex((entry) => entry.id === (previous?.id ?? next?.id));
  if (index !== -1) {
    if (next) list[index] = next;
    else list.splice(index, 1);
  } else if (next) list.push(next);
}
function hasProtectedPnjIdentity(article: Article): boolean {
  if (article.category !== "Personnages" || !article.pnj || typeof article.pnj !== "object") return false;
  const pnj = article.pnj as JsonObject;
  if (pnj.protect_truth_metadata === true) return true;
  const realName = norm(pnj.real_name ?? pnj.nom_reel ?? pnj.nom_realite ?? "");
  const truthName = norm(pnj.nom_verite ?? "");
  return Boolean(realName && truthName && realName !== truthName);
}

const TRUTH_PNJ_GROUPS = new Set(["Personnages de Vérité", "Figures de Vérité", "Corruption & menaces", "Chasseurs"]);
function hasTruthPnjNavigation(article: Article): boolean {
  if (article.category !== "Personnages") return false;
  const navigation = article.navigation as JsonObject | undefined;
  return TRUTH_PNJ_GROUPS.has(String(navigation?.group ?? ""));
}

function articleForAudience(article: Article, includeMj: boolean, includeTruth = includeMj): Article {
  const result = deepClone(article);
  // Étiquettes de niveau Vérité : ajoutées aux étiquettes visibles pour qui y a accès.
  const truthTags: string[] = Array.isArray(result.truthTags) ? result.truthTags : [];
  delete result.truthTags;
  if (!includeMj) {
    const isPrivatePortrait = (media: unknown) =>
      (media as JsonObject | null)?.portraitVisibility === "mj" ||
      (portraitVisibilityBySrc.get(portraitSourceKey(media)) === "mj") ||
      ((media as JsonObject | null)?.portraitVisibility !== "public" &&
       portraitVisibilityBySrc.get(portraitSourceKey(media)) !== "public" &&
       /(?:^|\/)images\/portraits\/lot-[^/]+\/mj\//.test(String(typeof media === "string" ? media : (media as JsonObject | null)?.src ?? "")));
    const publicPortrait = result.gallery?.find((media: JsonObject) =>
      media?.src && !isPrivatePortrait(media)) as JsonObject | undefined;
    if (isPrivatePortrait(result.image)) {
      if (publicPortrait) result.image = publicPortrait;
      else delete result.image;
    }
    if (isPrivatePortrait(result.illustration)) {
      if (publicPortrait) result.illustration = publicPortrait;
      else delete result.illustration;
    }
    if (Array.isArray(result.gallery)) result.gallery = result.gallery.filter((media) => !isPrivatePortrait(media));
    // La rubrique d'un PNJ rangé par sa nature de Vérité (« Personnages de
    // Vérité · Pelages roux ») trahirait son secret : même traitement qu'une
    // identité protégée.
    const protectedIdentity = hasProtectedPnjIdentity(article) || hasTruthPnjNavigation(article);
    if (Array.isArray(result.sections)) {
      result.sections = result.sections.filter((section) =>
        section?.audience !== "mj" && (includeTruth || section?.audience !== "verite"));
    }
    if (result.pnj && typeof result.pnj === "object") {
      const pnj = result.pnj as JsonObject;
      const portrait = pnj.portrait && !isPrivatePortrait(pnj.portrait) ? pnj.portrait : String(publicPortrait?.src ?? "");
      result.pnj = {...(portrait?{portrait}:{}),...(pnj.portrait_alt?{portrait_alt:pnj.portrait_alt}:{}),...(pnj.portrait_caption?{portrait_caption:pnj.portrait_caption}:{})};
    }
    if (protectedIdentity) {
      delete result.dataset;
      delete result.source;
      delete result.sourceCategory;
      result.tags = (result.tags ?? []).filter((tag: string) => tag.startsWith("réalité/"));
      if (result.navigation && typeof result.navigation === "object") {
        const navigation = result.navigation as JsonObject;
        result.navigation = {
          group: "Personnages",
          groupOrder: navigation.groupOrder ?? 45,
          subgroup: "",
          subgroupOrder: navigation.subgroupOrder ?? 0,
          pageOrder: navigation.pageOrder ?? 0
        };
      }
    }
  }
  if (!includeMj) {
    applyLoreQualityCleanup(result);
    removeInternalPublicMetadata(result);
    delete result.secretTags;
    if (result.category === "Personnages") {
      result.tags = (result.tags ?? []).filter((tag: string) =>
        tag.startsWith("réalité/") || PUBLIC_PNJ_TAGS.has(norm(tag)));
    }
  }
  else delete result.__searchText;
  if (includeTruth && truthTags.length) result.tags = [...new Set([...(result.tags ?? []), ...truthTags])];
  if (!includeMj) return withPublicArticleIds(result);
  return result;
}

function canonicalCategory(article: Article): string {
  return String(article.legacyCategory ?? article.category ?? "");
}

export async function findCompendiumMatches(
  label: string,
  category = ""
): Promise<Array<{ id: string; title: string; category: string }>> {
  const target = norm(label);
  if (!target) return [];
  const corpus = await getCorpus();
  let matches = corpus.articles.filter((article) => norm(article.title) === target);
  if (category) {
    const categorized = matches.filter((article) => canonicalCategory(article) === category);
    if (categorized.length) matches = categorized;
  }
  return matches.map((article) => ({
    id: article.id,
    title: String(article.title ?? article.id),
    category: String(article.category ?? "")
  }));
}

export async function resolveCompendiumId(
  label: string,
  category = ""
): Promise<string | null> {
  const matches = await findCompendiumMatches(label, category);
  return matches.length === 1 ? matches[0].id : null;
}

export async function findActiveCompendiumArticleById(
  id: string
): Promise<{ id: string; title: string; category: string } | null> {
  const target = String(id ?? "").trim();
  if (!target) return null;
  const corpus = await getCorpus();
  const article = corpus.byId.get(MERGED_PNJ_ALIAS_IDS[target] ?? target);
  if (!article || article.category === LEGACY_CATEGORY) return null;
  return {
    id: article.id,
    title: String(article.title ?? article.id),
    category: String(article.category ?? "")
  };
}


type HubLabelForm = { value: string; depth: number };

function hubLabelForms(label: string): HubLabelForm[] {
  const raw = String(label ?? "").trim();
  if (!raw) return [];

  const forms = new Map<string, number>();
  const push = (value: string, depth: number) => {
    const cleaned = value
      .replace(/\s+[—-]\s+\d+\s*PTV\b/gi, "")
      .replace(/^Facette\s*:\s*/i, "")
      .replace(/^Nature\s*:\s*/i, "")
      .replace(/\s+[—-]\s+Talents? de Cour\s*$/i, "")
      .replace(/\s+[—-]\s+Talents? de Lignée\s*$/i, "")
      .trim();
    const normalized = norm(cleaned);
    if (normalized.length < 4) return;
    forms.set(normalized, Math.max(forms.get(normalized) ?? 0, depth));
  };

  const segments = raw.split(/\s*›\s*/).filter(Boolean);
  push(raw, segments.length + 1);
  segments.forEach((segment, index) => push(segment, index + 1));

  if (/\bcommun(?:e|s)?\b/i.test(raw)) push("Talents communs", segments.length + 2);

  return [...forms.entries()]
    .map(([value, depth]) => ({ value, depth }))
    .sort((a, b) => b.depth - a.depth || b.value.length - a.value.length);
}

function articleMatchesNatureHub(articleId: string, natureId: string): boolean {
  if (!natureId) return true;
  const id = norm(articleId).replace(/\s+/g, "-");
  const nature = norm(natureId).replace(/\s+/g, "-");
  if (!nature) return true;

  const prefixes = new Set([
    `regles-verite-${nature}-`,
    `regles-verite-v7-${nature}-`,
    `regles-verite-v6-${nature}-`,
    `regles-verite-nature-${nature}`
  ]);
  if (nature === "humain") prefixes.add("regles-verite-chasseur-");

  return [...prefixes].some((prefix) => id.includes(prefix));
}

export async function findCompendiumHubMatches(
  label: string,
  natureId = "",
  includeLegacy = false
): Promise<Array<{ id: string; title: string; category: string }>> {
  const exact = (await findCompendiumMatches(label, "Règles"))
    .filter((article) => includeLegacy || article.category !== LEGACY_CATEGORY);
  if (exact.length) return exact;

  const forms = hubLabelForms(label);
  if (!forms.length) return [];

  const corpus = await getCorpus();
  const scored = corpus.articles
    .filter((article) =>
      includeLegacy
        ? canonicalCategory(article) === "Règles"
        : article.category === "Règles"
    )
    .filter((article) => articleMatchesNatureHub(article.id, natureId))
    .map((article) => {
      const navTitle = corpus.navigation.get(article.id)?.displayTitle ?? "";
      const sectionTitles = (article.sections ?? [])
        .map((section) => norm(section?.title ?? ""))
        .filter(Boolean);
      const labels = [
        norm(article.title ?? ""),
        norm(navTitle),
        ...sectionTitles
      ].filter(Boolean);

      let score = 0;
      for (const form of forms) {
        const depthBonus = form.depth * 1000;
        for (const candidate of labels) {
          if (candidate === form.value) {
            score = Math.max(score, 100000 + depthBonus + form.value.length);
          } else if (candidate.includes(form.value)) {
            const extra = Math.max(0, candidate.length - form.value.length);
            score = Math.max(score, 50000 + depthBonus + form.value.length - extra);
          } else if (form.value.includes(candidate) && candidate.length >= 7) {
            score = Math.max(score, 40000 + depthBonus + candidate.length);
          }
        }
      }
      return { article, score };
    })
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score || compareArticles(a.article, b.article));

  if (!scored.length) return [];
  const best = scored[0].score;
  return scored
    .filter((row) => row.score === best)
    .map(({ article }) => ({
      id: article.id,
      title: String(article.title ?? article.id),
      category: String(article.category ?? "")
    }));
}

export async function resolveCompendiumHubId(
  label: string,
  natureId = ""
): Promise<string | null> {
  const matches = await findCompendiumHubMatches(label, natureId, true);
  if (matches.length === 1) return matches[0].id;

  // Builder provenance remains traceable while a legacy family is awaiting
  // its V2 hub. Interactive hub audits call findCompendiumHubMatches directly
  // and therefore still require an active page.
  if (!matches.length) {
    const historical = await findCompendiumMatches(label, "Règles");
    if (historical.length === 1) return historical[0].id;
  }
  return null;
}

function mediaSource(media: unknown): string {
  if (typeof media === "string") return media.trim();
  if (media && typeof media === "object") return String((media as JsonObject).src ?? "").trim();
  return "";
}

function portraitSourceKey(media: unknown): string {
  return mediaSource(media).replace(/^\/?compendium\//, "").replace(/^\/api\/compendium\/media\//, "");
}

function isPlaceholderMedia(media: unknown): boolean {
  return /(?:bestiary|equipment|augmentation|truth-(?:artifact|catalog))-placeholder\.svg(?:$|[?#])/i.test(
    mediaSource(media)
  );
}

function editableArticle(base: Article, input: unknown): Article {
  const source = input && typeof input === "object" ? (input as JsonObject) : {};
  const result = deepClone(base);
  const simpleFields = [
    "title", "category", "source", "status", "tags", "truthTags", "secretTags", "audience",
    "sections", "pnj", "image", "illustration"
  ];

  for (const field of simpleFields) {
    if (!Object.prototype.hasOwnProperty.call(source, field)) continue;
    const value = deepClone(source[field]);
    if (value === null || value === undefined || value === "") delete result[field];
    else result[field] = value;
  }

  result.id = base.id;
  result.dataset = base.dataset;
  result.category = String(result.category ?? base.category ?? "Réalité");
  result.sourceCategory = result.category;
  delete result.navigation;
  delete result.manufacturer;
  delete result.__searchText;
  delete result.__wikiPublishedEdit;
  return result;
}

function slugifyArticleTitle(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

async function editorBaseFor(
  id: string,
  corpus: Corpus
): Promise<{ hash: string; article: Article } | null> {
  // Site d'essai : la base de contenu est la référence de l'éditeur.
  if (contentRulesEnabled()) {
    const article = await contentArticle(id);
    return article ? { hash: articleHash(article), article } : null;
  }
  if (corpus.retiredIds.has(id)) return null;
  const existing = corpus.editorBaseById.get(id);
  if (existing) return existing;

  const custom = await pool.query<{ baseDocument: Article }>(
    `SELECT base_document AS "baseDocument"
     FROM compendium_custom_articles
     WHERE article_id = $1`,
    [id]
  );
  const article = custom.rows[0]?.baseDocument;
  if (!article || article.category === LEGACY_CATEGORY) return null;
  return { hash: articleHash(article), article: deepClone(article) };
}

async function editorCurrentArticle(id: string, corpus: Corpus): Promise<Article | null> {
  const current = corpus.byId.get(id);
  if (current) return current;
  const base = await editorBaseFor(id, corpus);
  return base?.article ?? null;
}

function validEditableArticle(value: unknown): value is Article {
  if (!value || typeof value !== "object") return false;
  const article = value as JsonObject;
  const title = String(article.title ?? "").trim();
  if (String(article.category ?? "").trim() === LEGACY_CATEGORY) return false;
  if (!title || title.length > 240) return false;
  for (const field of ["tags", "truthTags", "secretTags"]) {
    const tags = article[field];
    if (tags === undefined) continue;
    if (!Array.isArray(tags) || tags.length > 100) return false;
    if (tags.some((tag: unknown) => typeof tag !== "string" || tag.length > 120)) return false;
  }
  // "" = public : l'éditeur l'envoie pour retirer une visibilité réservée.
  if (article.audience !== undefined && !["", "mj", "verite"].includes(String(article.audience))) return false;
  if (article.sections !== undefined) {
    if (!Array.isArray(article.sections) || article.sections.length > 160) return false;
    for (const section of article.sections) {
      if (!section || typeof section !== "object") return false;
      if (section.audience !== undefined && !["mj", "verite"].includes(String(section.audience))) return false;
      if (!Array.isArray(section.blocks) || section.blocks.length > 300) return false;
      for (const block of section.blocks) {
        if (!block || typeof block !== "object") return false;
        if (!["p", "table", "image"].includes(String(block.type ?? ""))) return false;
        if (block.type === "p" && String(block.text ?? "").length > 120000) return false;
        if (block.type === "table" && !Array.isArray(block.rows)) return false;
        if (block.type === "image" && (typeof block.src !== "string" ||
          block.src.length > 2048 || !/^(?:images\/|assets\/|\/api\/compendium\/uploads\/)/.test(block.src) ||
          String(block.alt ?? "").length > 500 || String(block.caption ?? "").length > 1000)) return false;
      }
    }
  }
  return true;
}

function safeMediaRelativePath(value: string): string | null {
  const clean = value.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!clean || clean.includes("\0") || clean.split("/").includes("..")) return null;
  if (!clean.startsWith("images/") && !clean.startsWith("assets/")) return null;
  return clean;
}

function mediaContentType(path: string): string {
  const lower = path.toLowerCase();
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".svg")) return "image/svg+xml; charset=utf-8";
  return "application/octet-stream";
}

function uploadedImageExtension(data: Buffer): "jpg" | "png" | "webp" | "gif" | null {
  if (data.length >= 3 && data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "jpg";
  if (
    data.length >= 8 &&
    data[0] === 0x89 &&
    data[1] === 0x50 &&
    data[2] === 0x4e &&
    data[3] === 0x47 &&
    data[4] === 0x0d &&
    data[5] === 0x0a &&
    data[6] === 0x1a &&
    data[7] === 0x0a
  ) return "png";
  if (
    data.length >= 12 &&
    data.subarray(0, 4).toString("ascii") === "RIFF" &&
    data.subarray(8, 12).toString("ascii") === "WEBP"
  ) return "webp";
  if (data.length >= 6) {
    const signature = data.subarray(0, 6).toString("ascii");
    if (signature === "GIF87a" || signature === "GIF89a") return "gif";
  }
  return null;
}

function safeUploadFilename(value: string): string | null {
  const clean = value.trim();
  if (!/^[a-zA-Z0-9_.-]+\.(?:jpg|png|webp|gif)$/i.test(clean)) return null;
  return clean;
}

function bad(reply: FastifyReply, error: string) {
  return reply.code(400).send({ error });
}

function deepClone<T>(value: T): T {
  if (value === undefined || value === null) return value;
  return JSON.parse(JSON.stringify(value)) as T;
}

const normalizedPnjIdentityCache = new Map<string, string>();
function normalizedPnjIdentity(value: unknown): string {
  const source = String(value ?? "");
  const cached = normalizedPnjIdentityCache.get(source);
  if (cached !== undefined) return cached;
  const normalized = source
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9']+/g, " ")
    .trim();
  if (normalizedPnjIdentityCache.size >= 20_000) normalizedPnjIdentityCache.clear();
  normalizedPnjIdentityCache.set(source, normalized);
  return normalized;
}

function usablePnjIdentity(value: unknown): string | null {
  const normalized = normalizedPnjIdentity(value);
  if (!normalized || normalized === "?" || normalized === "_" || normalized.length < 4) return null;
  // Les imports conservent parfois des marqueurs de champ ou des taxons dans
  // identity_keys. Ce ne sont jamais des identités et ils ne doivent surtout
  // pas provoquer une fusion entre deux PNJ sans rapport.
  if (
    /^(?:non renseigne(?:e|es)?|inconnu(?:e|es)?|aucune couverture(?: humaine)?(?: connue| renseignee)?|sans identite(?: connue)?)$/.test(normalized) ||
    /^(?:humain|humaine|humains|humaines|nain|naine|nains|naines|elfe|elfes|elfique|gobelin|gobeline|gobelins|gobelines|orc|orque|orcs|orques|vampire|vampires|mage|mages|angelus|daemon|daemons|aseryn|aseryne|aseryns|atlante|atlantes)$/.test(normalized)
  ) return null;
  return normalized;
}

function articlePnjIdentityKeys(article: Article): Set<string> {
  const keys = new Set<string>();
  const add = (value: unknown) => {
    const key = usablePnjIdentity(value);
    if (key) keys.add(key);
  };

  add(article.title);
  const pnj = article.pnj ?? {};
  for (const field of ["real_name", "nom_reel", "nom_realite", "nom_verite", "name", "alias"]) add(pnj[field]);
  for (const value of Array.isArray(pnj.identity_keys) ? pnj.identity_keys : []) add(value);

  for (const section of article.sections ?? []) {
    for (const block of section?.blocks ?? []) {
      if (block?.type !== "table" || !Array.isArray(block.rows)) continue;
      for (const row of block.rows) {
        if (!Array.isArray(row) || row.length < 2) continue;
        const label = normalizedPnjIdentity(row[0]);
        if (
          label.includes("nom de la realite") ||
          label.includes("nom de la verite") ||
          label === "nom" ||
          label.includes("identite")
        ) {
          add(row[1]);
        }
      }
    }
  }

  return keys;
}

function mergeUniqueTextBlocks(target: JsonObject, blocks: JsonObject[]) {
  target.blocks = Array.isArray(target.blocks) ? target.blocks : [];
  const existing = new Set(
    target.blocks
      .map((block: JsonObject) => (block?.type === "p" ? String(block.text ?? "").trim() : ""))
      .filter(Boolean)
  );
  for (const block of blocks) {
    const text = block?.type === "p" ? String(block.text ?? "").trim() : "";
    if (text && existing.has(text)) continue;
    target.blocks.push(deepClone(block));
    if (text) existing.add(text);
  }
}

function mergeCrawlerPnj(target: Article, source: Article): Article {
  const merged = deepClone(target);
  merged.tags = [...new Set([...(merged.tags ?? []), ...(source.tags ?? [])])];

  const sources = [merged.source, source.source]
    .flatMap((value) => String(value ?? "").split(" ; "))
    .map((value) => value.trim())
    .filter(Boolean);
  merged.source = [...new Set(sources)].join(" ; ");
  if (new Set(sources).size > 1) merged.tags = [...new Set([...(merged.tags ?? []), "Multi-source"])];

  merged.pnj = { ...(merged.pnj ?? {}), ...(source.pnj ?? {}) };
  merged.pnj.identity_keys = [
    ...new Set([
      ...articlePnjIdentityKeys(merged),
      ...articlePnjIdentityKeys(source)
    ])
  ];

  const sections = [...(merged.sections ?? [])];
  const existingIds = new Set(sections.map((section) => String(section?.id ?? "")));
  const protectedTarget = hasProtectedPnjIdentity(target);
  const targetRealityIdentity = usablePnjIdentity(target.pnj?.real_name ?? target.pnj?.nom_reel ?? target.pnj?.nom_realite);
  const sourceRealityIdentity = usablePnjIdentity(source.pnj?.real_name ?? source.pnj?.nom_reel ?? source.pnj?.nom_realite);
  const conflictingRealityCover = Boolean(
    protectedTarget && targetRealityIdentity && sourceRealityIdentity && targetRealityIdentity !== sourceRealityIdentity
  );
  const containsTruthMetadata = (section: JsonObject) => {
    const content = normalizedPnjIdentity(JSON.stringify(section?.blocks ?? []));
    return /nom de la verite|ethnie reelle|nature reelle|statut fonction veritable|age complet/.test(content);
  };

  const insertPublicSection = (section: JsonObject) => {
    const copy = deepClone(section);
    const mjIndex = sections.findIndex((item) => item?.audience === "mj");
    if (mjIndex >= 0) sections.splice(mjIndex, 0, copy);
    else sections.push(copy);
    existingIds.add(String(copy?.id ?? ""));
  };

  for (const section of source.sections ?? []) {
    const id = String(section?.id ?? "");
    if (!id || id === "profil-statistique" || section?.audience === "mj" || existingIds.has(id)) continue;
    if (protectedTarget && (conflictingRealityCover || containsTruthMetadata(section))) {
      sections.push({ ...deepClone(section), audience: "mj" });
      existingIds.add(id);
      continue;
    }
    insertPublicSection(section);
  }

  for (const section of source.sections ?? []) {
    const id = String(section?.id ?? "");
    if (!id || id === "profil-statistique" || section?.audience !== "mj" || existingIds.has(id)) continue;
    const blocks = Array.isArray(section?.blocks) ? section.blocks : [];
    if (!blocks.length) continue;
    sections.push(deepClone(section));
    existingIds.add(id);
  }

  if (!existingIds.has("profil-statistique")) {
    sections.push({
      id: "profil-statistique",
      title: "Profil statistique",
      level: 2,
      audience: "mj",
      blocks: []
    });
  }

  merged.sections = sections;
  merged.status = "canon_enrichi";
  merged.rebuildV2 = true;
  return merged;
}

function mergeCorporationPnj(target: Article, source: Article): Article {
  const merged = mergeCrawlerPnj(target, source);
  merged.pnj = { ...(source.pnj ?? {}), ...(target.pnj ?? {}) };
  merged.pnj.identity_keys = [
    ...new Set([
      ...articlePnjIdentityKeys(target),
      ...articlePnjIdentityKeys(source),
      ...articlePnjIdentityKeys(merged)
    ])
  ];
  return merged;
}

export function mergeFleauxPnj(target: Article, source: Article): Article {
  const merged = mergeCrawlerPnj(target, source);
  const targetPnj = target.pnj ?? {};
  const sourcePnj = source.pnj ?? {};
  merged.pnj = { ...sourcePnj, ...targetPnj };
  merged.pnj.tags = [
    ...new Set([...(sourcePnj.tags ?? []), ...(targetPnj.tags ?? [])])
  ];
  merged.pnj.relations = [
    ...new Set([...(sourcePnj.relations ?? []), ...(targetPnj.relations ?? [])])
  ];
  merged.pnj.identity_keys = [
    ...new Set([
      ...articlePnjIdentityKeys(target),
      ...articlePnjIdentityKeys(source),
      ...articlePnjIdentityKeys(merged)
    ])
  ];
  merged.status = "canon_enrichi";
  merged.rebuildV2 = true;
  return merged;
}

function mergeVampireCourtPnj(target: Article, source: Article): Article {
  const merged = mergeFleauxPnj(target, source);
  const sectionTargets = source.merge_section_targets;
  if (sectionTargets && typeof sectionTargets === "object" && !Array.isArray(sectionTargets)) {
    const sourceSections = new Map(
      (source.sections ?? []).map((section) => [String(section?.id ?? ""), section])
    );
    const sourceIds = new Set(Object.keys(sectionTargets));
    const sections = (merged.sections ?? []).filter(
      (section) => !sourceIds.has(String(section?.id ?? ""))
    );

    for (const [sourceId, rawTargetId] of Object.entries(sectionTargets)) {
      const targetId = String(rawTargetId ?? "");
      const sourceSection = sourceSections.get(sourceId);
      const targetIndex = sections.findIndex((section) => String(section?.id ?? "") === targetId);
      if (!sourceSection || !targetId || targetIndex < 0) {
        throw new Error(`Fusion de section vampirique invalide: ${source.id} (${sourceId} → ${targetId})`);
      }
      const targetSection = sections[targetIndex];
      sections[targetIndex] = {
        ...deepClone(sourceSection),
        id: targetId,
        title: targetSection.title ?? sourceSection.title,
        level: targetSection.level ?? sourceSection.level
      };
    }
    merged.sections = sections;
  }
  const targetRealityIdentity = usablePnjIdentity(target.pnj?.real_name) ?? usablePnjIdentity(target.pnj?.nom_reel) ?? usablePnjIdentity(target.pnj?.nom_realite);
  const sourceRealityIdentity = String(source.pnj?.real_name ?? "").trim();
  if (!targetRealityIdentity && sourceRealityIdentity) merged.title = sourceRealityIdentity;
  if (source.audience === "mj" && !targetRealityIdentity && !sourceRealityIdentity) merged.audience = "mj";
  return merged;
}
function findMatchingAserynPnj(byId: Map<string, Article>, source: Article): Article | null {
  const standard = findMatchingActivePnj(byId, source);
  if (standard) return standard;

  const sourceKeys = articlePnjIdentityKeys(source);
  if (!sourceKeys.size) return null;

  const candidates = [...byId.values()].filter((candidate) => {
    if (candidate.id === source.id || candidate.rebuildV2 !== true) return false;
    const category = String(candidate.category ?? candidate.sourceCategory ?? "");
    return category === "Personnages" || String(candidate.dataset ?? "").includes("pnj");
  });

  const scored: Array<{ article: Article; score: number }> = [];
  for (const candidate of candidates) {
    const candidateKeys = articlePnjIdentityKeys(candidate);
    const overlap = [...sourceKeys].filter((key) => candidateKeys.has(key));
    if (!overlap.length) continue;

    let score = overlap.length * 10;
    const directCandidate = new Set<string>();
    const add = (value: unknown) => {
      const key = usablePnjIdentity(value);
      if (key) directCandidate.add(key);
    };
    add(candidate.title);
    for (const field of ["real_name", "nom_reel", "nom_realite", "nom_verite", "name", "alias"]) {
      add(candidate.pnj?.[field]);
    }
    if (overlap.some((key) => directCandidate.has(key))) score += 100;
    scored.push({ article: candidate, score });
  }

  if (!scored.length) return null;
  const bestScore = Math.max(...scored.map((row) => row.score));
  const best = scored.filter((row) => row.score === bestScore);
  if (best.length > 1) {
    throw new Error(
      `Identité PNJ Aseryn ambiguë pour ${source.title ?? source.id}: ${best.map((row) => row.article.id).join(", ")}`
    );
  }
  return best[0].article;
}

function mergeAserynPnj(target: Article, source: Article): Article {
  const obsoleteSpeciesSections: Record<string, Set<string>> = {
    "personnages-verite-especes-lorinae-athegos": new Set(["info-realite", "informations-mj"]),
    "personnages-verite-especes-kyriakos-zenos": new Set(["informations-mj"]),
    "personnages-verite-especes-veronica-silver": new Set(["informations-mj"]),
    "personnages-verite-especes-iwashita-koji": new Set(["profil"]),
    "personnages-verite-chasseurs-neera-athren": new Set(["chasseurs-profil-source", "chasseurs-informations-realite"])
  };
  const obsolete = obsoleteSpeciesSections[String(target.id ?? "")];
  const currentTarget = obsolete
    ? { ...target, sections: (target.sections ?? []).filter((section) => !obsolete.has(String(section?.id ?? ""))) }
    : target;
  const merged = mergeFleauxPnj(currentTarget, source);
  const targetPnj = target.pnj ?? {};
  const sourcePnj = source.pnj ?? {};

  const sourceDocuments = [
    ...((Array.isArray(targetPnj.source_documents) ? targetPnj.source_documents : []) as string[]),
    ...((Array.isArray(sourcePnj.source_documents) ? sourcePnj.source_documents : []) as string[]),
    ...String(target.source ?? "").split(" ; "),
    ...String(source.source ?? "").split(" ; ")
  ].map((value) => String(value ?? "").trim()).filter(Boolean);

  const sourceAffiliations = [
    ...((Array.isArray(targetPnj.source_affiliations) ? targetPnj.source_affiliations : []) as string[]),
    ...((Array.isArray(sourcePnj.source_affiliations) ? sourcePnj.source_affiliations : []) as string[]),
    targetPnj.affiliations,
    sourcePnj.affiliations
  ].map((value) => String(value ?? "").trim()).filter(
    (value) => value && !["_", "?", "-", "???", "????"].includes(value)
  );

  merged.pnj = {
    ...(merged.pnj ?? {}),
    source_documents: [...new Set(sourceDocuments)],
    source_affiliations: [...new Set(sourceAffiliations)]
  };

  const secretLabels = [
    "nom de la verite",
    "nature reelle",
    "ethnie reelle",
    "statut verite",
    "identite de verite"
  ];

  merged.sections = (merged.sections ?? []).map((section) => {
    if (section?.audience === "mj") return section;
    const copy = deepClone(section) as JsonObject;
    copy.blocks = (copy.blocks ?? []).map((block: JsonObject) => {
      if (block?.type !== "table" || !Array.isArray(block.rows)) return block;
      const rows = block.rows.filter((row: unknown[]) => {
        const label = normalizedPnjIdentity(row?.[0]);
        return !secretLabels.some((secret) => label.includes(secret));
      });
      return { ...block, rows };
    });
    return copy;
  });

  return merged;
}

function mergePelagePnj(target: Article, source: Article): Article {
  const merged = mergeVampireCourtPnj(target, source);

  // Older active species sheets sometimes exposed Truth rows in their public
  // profile section. Keep all source information but remove those rows from
  // the public profile when this newer Pelages source is merged.
  merged.sections = (merged.sections ?? []).map((section) => {
    const copy = deepClone(section) as JsonObject;

    if (String(copy.id ?? "") === "profil") {
      copy.blocks = (copy.blocks ?? []).map((block: JsonObject) => {
        if (block?.type !== "table" || !Array.isArray(block.rows)) return block;
        const rows = block.rows.filter((row: unknown[]) => {
          const label = normalizedPnjIdentity(row?.[0]);
          return !(
            label.includes("nom de la verite") ||
            label.includes("nature reelle") ||
            label.includes("ethnie reelle") ||
            label.includes("grand meneur") ||
            label.includes("pouvoir du sang") ||
            label.includes("statut verite")
          );
        });
        return { ...block, rows };
      });
    }

    // Some previous "Informations Réalité" paragraphs mixed public biography
    // and supernatural identity. The new Pelages source provides a clean
    // public section, so retain the older mixed text as GM-only instead of
    // leaking it.
    if (String(copy.id ?? "") === "info-realite") {
      const sourceText = JSON.stringify(copy);
      if (/loup.?garou|garou|pelage|meute|meneur|sang vif|sang [a-z]|nature reelle|revele/i.test(sourceText)) {
        copy.audience = "mj";
        copy.title = "Informations source antérieure · MJ";
      }
    }

    return copy;
  });

  return merged;
}

function mergeAngelusPnj(target: Article, source: Article): Article {
  const merged = deepClone(target);
  merged.tags = [...new Set([...(merged.tags ?? []), ...(source.tags ?? [])])];

  const sources = [merged.source, source.source]
    .flatMap((value) => String(value ?? "").split(" ; "))
    .map((value) => value.trim())
    .filter(Boolean);
  merged.source = [...new Set(sources)].join(" ; ");
  if (new Set(sources).size > 1) {
    merged.tags = [...new Set([...(merged.tags ?? []), "Multi-source"])];
  }

  const targetPnj = merged.pnj ?? {};
  const sourcePnj = source.pnj ?? {};
  merged.pnj = { ...sourcePnj, ...targetPnj };
  merged.pnj.identity_keys = [
    ...new Set([
      ...articlePnjIdentityKeys(target),
      ...articlePnjIdentityKeys(source),
      ...articlePnjIdentityKeys(merged)
    ])
  ];
  merged.pnj.source_documents = [
    ...new Set([
      ...((Array.isArray(targetPnj.source_documents) ? targetPnj.source_documents : []) as string[]),
      ...((Array.isArray(sourcePnj.source_documents) ? sourcePnj.source_documents : []) as string[]),
      ...sources
    ])
  ];

  const sections = [...(merged.sections ?? [])];
  const sourceProfile = (source.sections ?? []).find((section) => section.id === "profil");
  const sourceReality = (source.sections ?? []).find((section) => section.id === "informations-realite");
  const sourceTruth = (source.sections ?? []).find((section) => section.id === "informations-mj");

  let mj = sections.find(
    (section) => section?.audience === "mj" && /mj|dossier|verite/i.test(String(section.id ?? ""))
  );
  if (!mj) {
    mj = {
      id: "informations-mj",
      title: "Informations MJ",
      level: 2,
      audience: "mj",
      blocks: []
    };
    sections.push(mj);
  }
  if (sourceTruth) mergeUniqueTextBlocks(mj, sourceTruth.blocks ?? []);

  const insertBeforeMj = (section: JsonObject) => {
    const index = sections.findIndex((item) => item?.audience === "mj");
    if (index >= 0) sections.splice(index, 0, section);
    else sections.push(section);
  };

  const existingIds = new Set(sections.map((section) => String(section?.id ?? "")));
  if (sourceReality?.blocks?.length && !existingIds.has("source-angelus-realite")) {
    insertBeforeMj({
      id: "source-angelus-realite",
      title: "Complément Réalité · dossier Angelus",
      level: 2,
      blocks: deepClone(sourceReality.blocks)
    });
    existingIds.add("source-angelus-realite");
  }

  if (sourceProfile && !existingIds.has("source-angelus-identite")) {
    const rows = (sourceProfile.blocks ?? [])
      .flatMap((block: JsonObject) => (block?.type === "table" && Array.isArray(block.rows) ? block.rows : []))
      .filter((row: unknown[]) => {
        const label = normalizedPnjIdentity(row?.[0]);
        return label.includes("age") || label.includes("affiliations") || label.includes("nationalite");
      });
    if (rows.length) {
      insertBeforeMj({
        id: "source-angelus-identite",
        title: "Complément de fiche · dossier Angelus",
        level: 2,
        blocks: [{ type: "table", rows }]
      });
    }
  }

  const secretLabels = [
    "nom de la verite",
    "nature reelle",
    "ethnie reelle",
    "archange tutelaire",
    "divinite",
    "pouvoir principal",
    "statut verite"
  ];
  merged.sections = sections.map((section) => {
    if (section?.audience === "mj") return section;
    const copy = deepClone(section) as JsonObject;
    copy.blocks = (copy.blocks ?? []).map((block: JsonObject) => {
      if (block?.type !== "table" || !Array.isArray(block.rows)) return block;
      return {
        ...block,
        rows: block.rows.filter((row: unknown[]) => {
          const label = normalizedPnjIdentity(row?.[0]);
          return !secretLabels.some((secret) => label.includes(secret));
        })
      };
    });
    return copy;
  });

  merged.status = "canon_enrichi";
  merged.rebuildV2 = true;
  return merged;
}

function mergeHunterPnj(target: Article, source: Article): Article {
  const merged = mergeFleauxPnj(target, source);
  const targetPnj = target.pnj ?? {};
  const sourcePnj = source.pnj ?? {};
  merged.pnj = {
    ...(merged.pnj ?? {}),
    hunter_source_extract: sourcePnj.source_extract ?? "",
    hunter_source_verite: deepClone(sourcePnj.source_verite ?? []),
    source_documents: [
      ...new Set([
        ...((Array.isArray(targetPnj.source_documents) ? targetPnj.source_documents : []) as string[]),
        ...((Array.isArray(sourcePnj.source_documents) ? sourcePnj.source_documents : []) as string[]),
        COMPENDIUM_VERITE_HUNTERS_SOURCE
      ])
    ]
  };
  merged.tags = [...new Set([...(merged.tags ?? []), "Chasseurs", "Lore Chasseurs 2026-09"])];
  return merged;
}

export function mergeExtraterrestrialPnj(target: Article, source: Article): Article {
  const merged = deepClone(target);
  merged.tags = [...new Set([...(merged.tags ?? []), ...(source.tags ?? [])])];

  const sources = [merged.source, source.source]
    .flatMap((value) => String(value ?? "").split(" ; "))
    .map((value) => value.trim())
    .filter(Boolean);
  merged.source = [...new Set(sources)].join(" ; ");

  merged.pnj = { ...(source.pnj ?? {}), ...(merged.pnj ?? {}) };
  const identityKeys = new Set<string>([
    ...articlePnjIdentityKeys(merged),
    ...articlePnjIdentityKeys(source)
  ]);
  merged.pnj.identity_keys = [...identityKeys];

  const sourceProfile = (source.sections ?? []).find((section) => section.id === "profil");
  const sourceTruth = (source.sections ?? []).find((section) => section.id === "informations-mj");
  const sourceReality = (source.sections ?? []).filter((section) =>
    section.id === "informations-realite" || section.id === "informations-seuil"
  );

  let mj = (merged.sections ?? []).find((section) => section?.audience === "mj" && /mj|dossier/i.test(String(section.id ?? "")));
  if (!mj) {
    mj = {
      id: "informations-mj",
      title: "Informations MJ",
      level: 2,
      audience: "mj",
      blocks: []
    };
    merged.sections = [...(merged.sections ?? []), mj];
  }

  const identityLines = [
    source.pnj?.nom_verite ? `Nom de la Vérité : ${source.pnj.nom_verite}` : "",
    source.pnj?.race ? `Nature réelle : ${source.pnj.race}` : ""
  ].filter(Boolean);
  if (identityLines.length) {
    mergeUniqueTextBlocks(mj, [{ type: "p", text: identityLines.join(" · ") }]);
  }
  if (sourceTruth) mergeUniqueTextBlocks(mj, sourceTruth.blocks ?? []);

  const insertPublicSectionBeforeMj = (section: JsonObject) => {
    const sections = [...(merged.sections ?? [])];
    const mjIndex = sections.findIndex((item) => item?.audience === "mj");
    if (mjIndex >= 0) sections.splice(mjIndex, 0, section);
    else sections.push(section);
    merged.sections = sections;
  };

  const existingSectionIds = new Set((merged.sections ?? []).map((section) => String(section?.id ?? "")));
  if (sourceReality.length && !existingSectionIds.has("source-extraterrestres-realite")) {
    insertPublicSectionBeforeMj({
      id: "source-extraterrestres-realite",
      // A protected identity may be consolidated from several canonical files.
      // The public article must present one coherent Reality biography, without
      // exposing the provenance or the existence of a second occult dossier.
      title: hasProtectedPnjIdentity(merged) ? "Informations Réalité" : "Complément Réalité · dossier extraterrestre",
      level: 2,
      blocks: sourceReality.flatMap((section) => deepClone(section.blocks ?? []))
    });
    existingSectionIds.add("source-extraterrestres-realite");
  }

  if (sourceProfile && sourceProfile.audience !== "mj" && !hasProtectedPnjIdentity(source) && !existingSectionIds.has("source-extraterrestres-identite")) {
    const rows = (sourceProfile.blocks ?? [])
      .flatMap((block: JsonObject) => (block?.type === "table" && Array.isArray(block.rows) ? block.rows : []))
      .filter((row: unknown[]) => {
        const label = normalizedPnjIdentity(row?.[0]);
        return label === "age" || label.includes("affiliations") || label.includes("nationalite") || label.includes("personnages lies") || label.includes("repere");
      });
    if (rows.length) {
      insertPublicSectionBeforeMj({
        id: "source-extraterrestres-identite",
        title: "Complément de fiche · dossier extraterrestre",
        level: 2,
        blocks: [{ type: "table", rows }]
      });
    }
  }

  return merged;
}

function findMatchingActivePnj(byId: Map<string, Article>, source: Article): Article | null {
  const realKey = usablePnjIdentity(source.pnj?.real_name);
  const truthKey = usablePnjIdentity(source.pnj?.nom_verite);
  if (!realKey && !truthKey) return null;

  const candidates = [...byId.values()].filter((candidate) => {
    if (candidate.id === source.id) return false;
    // OLD/legacy corpus is loaded before its final category remap. Only rebuilt V2
    // profiles may absorb a new cross-document source; archives remain audit-only.
    if (candidate.rebuildV2 !== true) return false;
    const category = String(candidate.category ?? candidate.sourceCategory ?? "");
    return category === "Personnages" || String(candidate.dataset ?? "").includes("pnj");
  });

  const directIdentityKeys = (candidate: Article) => {
    const keys = new Set<string>();
    const add = (value: unknown) => {
      const key = usablePnjIdentity(value);
      if (key) keys.add(key);
    };
    add(candidate.title);
    const pnj = candidate.pnj ?? {};
    for (const field of ["real_name", "nom_reel", "nom_realite", "nom_verite", "name", "alias"]) add(pnj[field]);
    return keys;
  };

  // Prefer a single explicit title/PNJ-field match over identities recovered from tables.
  // Some legacy sheets contain copied "Nom de la Réalité" rows from another character.
  for (const key of [truthKey, realKey].filter(Boolean) as string[]) {
    const direct = candidates.filter((candidate) => directIdentityKeys(candidate).has(key));
    if (direct.length === 1) return direct[0];
    if (direct.length > 1) {
      const titleMatches = direct.filter(
        (candidate) => usablePnjIdentity(candidate.title) === key
      );
      if (titleMatches.length === 1) return titleMatches[0];
    }
  }

  const matches: Array<{ article: Article; score: number }> = [];
  for (const candidate of candidates) {
    const keys = articlePnjIdentityKeys(candidate);
    let score = 0;
    if (truthKey && keys.has(truthKey)) score = Math.max(score, 5);
    if (realKey && keys.has(realKey)) score = Math.max(score, 4);
    if (score > 0) matches.push({ article: candidate, score });
  }

  if (!matches.length) return null;
  const bestScore = Math.max(...matches.map((match) => match.score));
  const best = matches.filter((match) => match.score === bestScore);
  if (best.length > 1) {
    throw new Error(
      `Identité PNJ ambiguë pour ${source.title ?? source.id}: ${best.map((match) => match.article.id).join(", ")}`
    );
  }
  return best[0].article;
}

function canonicalize(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonicalize);
  if (value && typeof value === "object") {
    const output: JsonObject = {};
    for (const key of Object.keys(value as JsonObject).sort()) {
      if (key === "dataset") continue;
      output[key] = canonicalize((value as JsonObject)[key]);
    }
    return output;
  }
  return value;
}

function stableStringify(value: unknown): string {
  return JSON.stringify(canonicalize(value));
}

function articleHash(article: Article): string {
  return createHash("sha256").update(stableStringify(article)).digest("hex");
}

function decodePointerToken(token: string): string {
  return token.replace(/~1/g, "/").replace(/~0/g, "~");
}

function pointerParts(path: string): string[] {
  if (!path.startsWith("/")) throw new Error(`Chemin JSON Pointer invalide: ${path}`);
  if (path === "/") return [""];
  return path.slice(1).split("/").map(decodePointerToken);
}

function resolveParent(root: JsonObject, path: string, create = false) {
  const parts = pointerParts(path);
  const key = parts.pop() ?? "";
  let node: any = root;

  for (const part of parts) {
    if (Array.isArray(node)) {
      const index = Number(part);
      if (!Number.isInteger(index) || index < 0 || index >= node.length) {
        throw new Error(`Index introuvable: ${part}`);
      }
      node = node[index];
      continue;
    }

    if (!node || typeof node !== "object") {
      throw new Error(`Parent non objet pour ${path}`);
    }

    if (!Object.prototype.hasOwnProperty.call(node, part)) {
      if (!create) throw new Error(`Chemin introuvable: ${path}`);
      node[part] = {};
    }

    node = node[part];
  }

  return { parent: node, key };
}

function arrayIndex(key: string, length: number, allowEnd = false): number {
  if (key === "-" && allowEnd) return length;
  const index = Number(key);
  const max = allowEnd ? length : length - 1;
  if (!Number.isInteger(index) || index < 0 || index > max) {
    throw new Error(`Index de tableau invalide: ${key}`);
  }
  return index;
}

function applyOperation(target: JsonObject, operation: JsonObject): void {
  const op = String(operation.op ?? "");
  const path = String(operation.path ?? "");
  if (!["add", "replace", "remove"].includes(op)) {
    throw new Error(`Opération inconnue: ${op}`);
  }

  const { parent, key } = resolveParent(target, path, op === "add");

  if (Array.isArray(parent)) {
    if (op === "add") {
      parent.splice(arrayIndex(key, parent.length, true), 0, deepClone(operation.value));
    } else {
      const index = arrayIndex(key, parent.length);
      if (op === "replace") parent[index] = deepClone(operation.value);
      else parent.splice(index, 1);
    }
    return;
  }

  if (!parent || typeof parent !== "object") {
    throw new Error(`Parent non objet pour ${path}`);
  }

  if (op === "remove") {
    if (!Object.prototype.hasOwnProperty.call(parent, key)) {
      throw new Error(`Chemin introuvable: ${path}`);
    }
    delete parent[key];
  } else if (op === "replace") {
    if (!Object.prototype.hasOwnProperty.call(parent, key)) {
      throw new Error(`Chemin introuvable: ${path}`);
    }
    parent[key] = deepClone(operation.value);
  } else {
    parent[key] = deepClone(operation.value);
  }
}

function norm(value: unknown): string {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function organisationRealm(article: Article): string {
  const tags = (article.tags ?? []).map(norm);
  if (tags.includes("verite")) return "Vérité";
  if (tags.includes("realite")) return "Réalité";

  const text = norm(`${article.title ?? ""} ${(article.tags ?? []).join(" ")} ${article.source ?? ""}`);
  return /vampir|garou|loup garou|mage|daemon|angelus|aseryn|atlante|exile|extral|chasseur|fleau|occulte|khinae/.test(
    text
  )
    ? "Vérité"
    : "Réalité";
}

function displayCategory(article: Article): string {
  const source = article.sourceCategory ?? article.category ?? "";
  if (["Équipement", "Augmentations", "Catalogue Vérité"].includes(source)) {
    return "Équipement & Objets";
  }
  if (source === "Organisations") return organisationRealm(article);
  return source;
}

function manufacturerFromTitle(title: unknown): string {
  const raw = String(title ?? "").trim();
  const key = norm(raw);

  for (const manufacturer of EQUIPMENT_MANUFACTURERS) {
    const maker = norm(manufacturer);
    if (key === maker || key.startsWith(`${maker} `)) return manufacturer;
  }

  const suffix = raw.split(/\s+[—–-]\s+/).at(-1);
  const suffixKey = norm(suffix);
  return EQUIPMENT_MANUFACTURERS.find((manufacturer) => norm(manufacturer) === suffixKey) ?? "";
}

function manufacturerFor(article: Article): string {
  return article.dataset === "equipement" || article.dataset === "verite-catalogue"
    ? manufacturerFromTitle(article.title) : "";
}

function applyNavigationTaxonomy(article: Article, entry?: NavigationEntry): void {
  const subgroup = String(entry?.subgroup ?? "").trim();
  if (article.dataset !== "equipement" || !/^Armement\s+—\s+/i.test(subgroup)) return;

  if (Array.isArray(article.tags)) {
    let replaced = false;
    article.tags = article.tags.map((tag) => {
      if (/^(?:Armes|Armement)\s+—\s+/i.test(String(tag ?? ""))) {
        replaced = true;
        return subgroup;
      }
      return tag;
    });
    if (!replaced) article.tags.push(subgroup);
  }

  for (const section of article.sections ?? []) {
    for (const block of section.blocks ?? []) {
      if (block?.type !== "table" || !Array.isArray(block.rows)) continue;
      block.rows = block.rows.map((row: unknown) => {
        if (!Array.isArray(row) || row.length < 2 || norm(row[0]) !== "categorie") return row;
        if (!/^(?:Armes|Armement)\s+—\s+/i.test(String(row[1] ?? ""))) return row;
        const copy = [...row];
        copy[1] = subgroup;
        return copy;
      });
    }
  }
}

function applyTargetedEditorialCorrections(article: Article): void {
  applyFinalEditorialCleanup(article);

  if (article.id !== "equipement-045-owl-sg-016-boss") return;

  for (const section of article.sections ?? []) {
    for (const block of section.blocks ?? []) {
      if (block?.type !== "p" || typeof block.text !== "string") continue;
      block.text = block.text.replace(
        /Sa grande réserve n[’']en fait pas une arme de moyenne portée\s*:\s*la philosophie du modèle reste celle d[’']un shotgun fiable, efficace tant qu[’']on accepte son domaine d[’']emploi très rapproché\.?/i,
        "Sa capacité de munitions supérieure à la moyenne limite les rechargements, mais ne change pas son domaine d’emploi : le Boss reste un shotgun fiable, conçu pour le combat à très courte portée."
      );
    }
  }
}

function publicSnippetText(value: unknown): string {
  return String(value ?? "")
    .replace(/\{\{Talents\|[^{}]*\}\}/gi, " ")
    .replace(/\{\{(?:MJ|Lore|Encadré)\}\}/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function flattenText(article: Article): string {
  const bits: string[] = [
    article.title ?? "",
    article.source ?? "",
    String(article.manufacturer ?? ""),
    ...(article.tags ?? []),
    ...(article.secretTags ?? [])
  ];

  const pnj = article.pnj as JsonObject | undefined;
  if (pnj) {
    bits.push(
      String(pnj.nom_verite ?? ""),
      String(pnj.race ?? ""),
      String(pnj.age ?? ""),
      String(pnj.origine ?? ""),
      String(pnj.statut ?? ""),
      String(pnj.statut_verite ?? ""),
      ...(Array.isArray(pnj.relations) ? pnj.relations.map(String) : [])
    );
  }

  for (const section of article.sections ?? []) {
    bits.push(String(section.title ?? ""));
    for (const block of section.blocks ?? []) {
      if (block?.type === "p") {
        const text = publicSnippetText(block.text);
        if (text) bits.push(text);
      }
      if (block?.type === "table" && Array.isArray(block.rows)) {
        for (const row of block.rows) {
          if (Array.isArray(row)) {
            bits.push(...row.map((cell) => publicSnippetText(cell)).filter(Boolean));
          }
        }
      }
    }
  }

  return bits.join(" ");
}

function articleSnippet(article: Article, query = "", limit = 260): string {
  const text = flattenText(article).replace(/\s+/g, " ").trim();
  if (!text) return "";

  if (query) {
    const normalizedText = norm(text);
    const firstToken = norm(query).split(" ").find(Boolean);
    if (firstToken) {
      const index = normalizedText.indexOf(firstToken);
      if (index > 80) {
        const start = Math.max(0, index - 70);
        const excerpt = text.slice(start, start + limit);
        return `…${excerpt}${start + limit < text.length ? "…" : ""}`;
      }
    }
  }

  return text.slice(0, limit) + (text.length > limit ? "…" : "");
}

function wikiPreviewText(article: Article, limit = 360, includeMj = false): string {
  const chunks: string[] = [];

  for (const section of article.sections ?? []) {
    if (section?.audience === "mj" && !includeMj) continue;

    for (const block of section.blocks ?? []) {
      if (block?.type === "p") {
        const text = publicSnippetText(block.text);
        if (text) chunks.push(text);
      }
      if (block?.type === "table" && Array.isArray(block.rows)) {
        const text = block.rows.slice(0, 4).map((row: unknown) =>
          Array.isArray(row) ? row.map(publicSnippetText).filter(Boolean).join(" · ") : ""
        ).filter(Boolean).join(" ; ");
        if (text) chunks.push(text);
      }
      if (chunks.join(" ").length >= limit * 1.4) break;
    }

    if (chunks.join(" ").length >= limit * 1.4) break;
  }

  const text = publicSnippetText(chunks.join(" ") || articleSnippet(article, "", limit));

  if (text.length <= limit) return text;
  return text.slice(0, limit).replace(/\s+\S*$/, "") + "…";
}

async function readJson<T>(filename: string): Promise<T> {
  return JSON.parse(await readFile(resolve(COMPENDIUM_DATA_DIR, filename), "utf8")) as T;
}

async function loadDataset(spec: DatasetSpec): Promise<Article[]> {
  const parts = await Promise.all(
    Array.from({ length: spec.parts }, async (_, index) => {
      const filename = `${spec.prefix}-${String(index).padStart(2, "0")}.b64part`;
      return readFile(resolve(COMPENDIUM_DATA_DIR, filename), "utf8");
    })
  );

  const compressed = Buffer.from(parts.join("").replace(/\s+/g, ""), "base64");
  const parsed = JSON.parse(gunzipSync(compressed).toString("utf8")) as Article[];
  if (!Array.isArray(parsed)) throw new Error(`${spec.id} · racine non tabulaire`);
  return parsed;
}

async function applyCommittedOverrides(
  articleMap: Map<string, Article>,
  payload: JsonObject
): Promise<{ applied: number; conflicts: number; missing: number }> {
  const entries = Array.isArray(payload.entries) ? payload.entries : [];
  const grouped = new Map<string, JsonObject[]>();

  for (const entry of entries) {
    if (!entry?.articleId) continue;
    const id = String(entry.articleId);
    const list = grouped.get(id) ?? [];
    list.push(entry);
    grouped.set(id, list);
  }

  let applied = 0;
  let conflicts = 0;
  let missing = 0;

  for (const [articleId, articleEntries] of grouped) {
    const base = articleMap.get(articleId);
    if (!base) {
      missing += 1;
      continue;
    }

    const baseHash = articleHash(base);
    const effective = deepClone(base);
    let appliedHere = 0;
    let mediaOverride = false;

    for (const entry of articleEntries) {
      if (entry.baseHash !== baseHash) {
        conflicts += 1;
        continue;
      }

      for (const operation of Array.isArray(entry.operations) ? entry.operations : []) {
        applyOperation(effective, operation);
        if (["/illustration", "/image"].includes(String(operation?.path ?? ""))) {
          mediaOverride = true;
        }
      }

      applied += 1;
      appliedHere += 1;
    }

    if (appliedHere > 0) {
      effective.dataset = effective.dataset ?? base.dataset;
      effective.__editorialOverride = true;
      effective.__editorialOverrideCount = appliedHere;
      effective.__editorialMediaOverride = mediaOverride;
      articleMap.set(articleId, effective);
    }
  }

  return { applied, conflicts, missing };
}

async function loadCorpus(): Promise<Corpus> {
  const manifest = await readJson<Manifest>("manifest-v3.json");
  const navigationPayload = await readJson<{ entries?: NavigationEntry[] }>("navigation-v1.json");
  const overridePayload = await readJson<JsonObject>("manual-overrides.json");

  if (!Array.isArray(manifest.datasets)) throw new Error("Manifest Compendium V3 invalide");

  // Site d'essai (CONTENT_SOURCE=db) : une fois les articles et les titres de
  // navigation en base, le compendium n'est plus composé depuis le code.
  const stored = await contentCorpusArticles();
  if (stored) {
    // Décisions sur les portraits (MJ, public, retiré) : elles alimentent aussi
    // portraitVisibilityBySrc, qui cache les portraits MJ aux joueurs.
    const portraitRows = await portraitOverrides();
    const overrideByArticle = new Map<string, PortraitOverride[]>();
    for (const row of portraitRows) overrideByArticle.set(row.articleId, [...(overrideByArticle.get(row.articleId) ?? []), row]);
    for (const [articleId, rows] of overrideByArticle) {
      const article = stored.byId.get(articleId);
      if (article) applyPortraitOverrides(article, rows);
    }
    console.log(`Compendium lu dans les tables de contenu : ${stored.byId.size} articles publiés, sans composition.`);
    return deriveCorpus({
      manifest,
      byId: stored.byId,
      navigation: new Map(Object.entries(stored.titles).map(([id, displayTitle]) => [id, { id, displayTitle }])),
      retiredIds: new Set(),
      editorBaseById: new Map(),
      overrideSummary: { applied: 0, conflicts: 0, missing: 0 },
      databaseEditSummary: { applied: 0, conflicts: 0 }
    });
  }

  const byId = new Map<string, Article>();
  const extraterrestrialPnjResolvedIds = new Map<string, string>();
  const extralsGroupsPnjResolvedIds = new Map<string, string>();
  const humanGalacticPnjResolvedIds = new Map<string, string>();
  const crawlerPnjResolvedIds = new Map<string, string>();
  const corporationPnjResolvedIds = new Map<string, string>();
  const hunterPnjResolvedIds = new Map<string, string>();
  const fleauxPnjResolvedIds = new Map<string, string>();
  const mageLogesPnjResolvedIds = new Map<string, string>();
  const vampireCourtPnjResolvedIds = new Map<string, string>();
  const pelagePnjResolvedIds = new Map<string, string>();
  const angelusPnjResolvedIds = new Map<string, string>();
  const templesDaemoniaquesPnjResolvedIds = new Map<string, string>();
  const aserynTerresTemplesPnjResolvedIds = new Map<string, string>();
  const grandsExilesPnjResolvedIds = new Map<string, string>();
  const pointsRencontrePnjResolvedIds = new Map<string, string>();
  const loaded = await Promise.all(
    manifest.datasets.map(async (spec) => [spec.id, await loadDataset(spec)] as const)
  );

  for (const [dataset, rows] of loaded) {
    for (const source of rows) {
      if (!source?.id) continue;
      const article = deepClone(source);
      article.dataset = article.dataset ?? dataset;
      byId.set(article.id, article);
    }
  }

  for (const guide of COMPENDIUM_GUIDE_ARTICLES) {
    if (!byId.has(guide.id)) byId.set(guide.id, deepClone(guide) as Article);
  }

  for (const article of COMPENDIUM_MOTEUR_V4_ARTICLES) {
    // The rebuilt Moteur corpus deliberately supersedes any legacy page with the same ID.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_REALITE_V9_LORE_ARTICLES) {
    // Reality V9 is the rebuilt canonical public lore corpus for this source.
    byId.set(article.id, deepClone(article) as Article);
  }

  const corporationsHub = byId.get(COMPENDIUM_REALITE_V9_CORPORATIONS_HUB_ID);
  if (corporationsHub) {
    const existingIds = new Set((corporationsHub.sections ?? []).map((section) => String(section?.id ?? "")));
    const additions = (COMPENDIUM_REALITE_V9_CORPORATIONS_EDITORIAL_HUB_ENRICHMENT.sections ?? [])
      .filter((section: JsonObject) => !existingIds.has(String(section?.id ?? "")));
    corporationsHub.sections = [...(corporationsHub.sections ?? []), ...(deepClone(additions) as JsonObject[])];
    const sources = [corporationsHub.source, COMPENDIUM_REALITE_V9_CORPORATIONS_EDITORIAL_HUB_ENRICHMENT.source]
      .flatMap((value) => String(value ?? "").split(" ; "))
      .map((value) => value.trim())
      .filter(Boolean);
    corporationsHub.source = [...new Set(sources)].join(" ; ");
    corporationsHub.tags = [...new Set([
      ...(corporationsHub.tags ?? []),
      ...(COMPENDIUM_REALITE_V9_CORPORATIONS_EDITORIAL_HUB_ENRICHMENT.tags ?? [])
    ])];
    corporationsHub.status = "canon_enrichi";
    corporationsHub.rebuildV2 = true;
  }

  for (const article of COMPENDIUM_REALITE_V9_CORPORATIONS_EDITORIAL_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_REALITE_V9_PEGRE_ARTICLES) {
    // Detailed California underworld pass: overrides the Reality hub and adds one page per criminal organization.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_REALITE_V9_PEGRE_PNJ_ARTICLES) {
    // Active underworld PNJs use dedicated IDs; archived PNJ pages remain audit material only.
    byId.set(article.id, deepClone(article) as Article);
  }

  const lausHub = byId.get("realite-v9-los-angeles-laus-securites");
  if (lausHub) {
    // Preserve the consolidated Reality page and append the source-complete Police/LAUS detail pass.
    lausHub.sections = [
      ...(lausHub.sections ?? []),
      ...(deepClone(COMPENDIUM_REALITE_V9_POLICE_HUB_SECTIONS) as JsonObject[])
    ];
  }

  for (const article of COMPENDIUM_REALITE_V9_POLICE_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_REALITE_V9_POLICE_PNJ_ARTICLES) {
    // Active Police/Most-Wanted profiles use dedicated IDs; matching OLD pages remain audit-only.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const enrichment of COMPENDIUM_REALITE_V9_POLICE_PNJ_ENRICHMENTS) {
    const target = byId.get(enrichment.id);
    if (!target) continue;
    target.sections = [
      ...(target.sections ?? []),
      deepClone(enrichment.section) as JsonObject
    ];
  }

  const governmentHub = byId.get("realite-v9-etat-institutions-grande-reserve");
  if (governmentHub) {
    governmentHub.sections = [
      ...(governmentHub.sections ?? []),
      ...(deepClone(COMPENDIUM_REALITE_V9_GOVERNMENT_HUB_SECTIONS) as JsonObject[])
    ];
    if (!String(governmentHub.source ?? "").includes("TUC_organisations_gouvernement(1).docx")) {
      governmentHub.source = [governmentHub.source, "TUC_organisations_gouvernement(1).docx"].filter(Boolean).join(" ; ");
    }
  }

  for (const article of COMPENDIUM_REALITE_V9_GOVERNMENT_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_REALITE_V9_GOVERNMENT_PNJ_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const enrichment of COMPENDIUM_REALITE_V9_GOVERNMENT_PNJ_ENRICHMENTS) {
    const target = byId.get(enrichment.id);
    if (!target) continue;
    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    if (!existingIds.has(String(enrichment.section?.id ?? ""))) {
      target.sections = [
        ...(target.sections ?? []),
        deepClone(enrichment.section) as JsonObject
      ];
    }
    if (!String(target.source ?? "").includes("TUC_organisations_gouvernement(1).docx")) {
      target.source = [target.source, "TUC_organisations_gouvernement(1).docx"].filter(Boolean).join(" ; ");
    }
    target.tags = Array.from(new Set([...(target.tags ?? []), "Gouvernement"]));
  }

  const agenciesHub = byId.get(COMPENDIUM_REALITE_V9_AGENCIES_HUB_ID);
  if (agenciesHub) {
    agenciesHub.title = String(COMPENDIUM_REALITE_V9_AGENCIES_HUB.title ?? agenciesHub.title);
    agenciesHub.source = String(COMPENDIUM_REALITE_V9_AGENCIES_HUB.source ?? agenciesHub.source);
    agenciesHub.tags = deepClone(COMPENDIUM_REALITE_V9_AGENCIES_HUB.tags ?? agenciesHub.tags ?? []);
    agenciesHub.sections = deepClone(COMPENDIUM_REALITE_V9_AGENCIES_HUB.sections ?? []) as JsonObject[];
    agenciesHub.status = "canon_enrichi";
    agenciesHub.rebuildV2 = true;
  }

  for (const article of COMPENDIUM_REALITE_V9_AGENCIES_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_REALITE_V9_AGENCIES_PNJ_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_REALITE_V9_RELIGION_ARTICLES) {
    // Religion consolidation overrides the Reality hub and adds one immersive page per major tradition.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const sourceArticle of COMPENDIUM_REALITE_V9_RELIGION_PNJ_ARTICLES) {
    // Active religious profiles never reuse archived legacy IDs: archives remain independent audit material.
    const article = deepClone(sourceArticle) as Article;
    article.id = activeReligionPnjId(article.id);
    // These source profiles were added after the original OLD snapshot. A new
    // database must promote them too, rather than archiving them on first boot.
    article.rebuildV2 = true;
    byId.set(article.id, article);
  }

  for (const article of COMPENDIUM_REALITE_V9_CHRISTIANITY_ARTICLES) {
    // Full Christianity pass: enriches the public Church page and adds active PNJs from the detailed source.
    byId.set(article.id, deepClone(article) as Article);
  }

  // Final source-complete public Reality consolidation for the unified Christian Church.
  byId.set(
    COMPENDIUM_REALITE_V9_CHRISTIANITY_LORE_ARTICLE.id,
    deepClone(COMPENDIUM_REALITE_V9_CHRISTIANITY_LORE_ARTICLE) as Article
  );

  for (const article of COMPENDIUM_REALITE_V9_RULE_ARTICLES) {
    // Transversal rules hidden among catalog chapters are promoted here without duplicating catalog entries.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_LORE_ARTICLES) {
    // Truth V7 is rebuilt source-first; it supersedes archived legacy pages without restoring the old corpus.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_RULE_ARTICLES) {
    // Common Truth rules are promoted from the canonical V7 source and remain separate from product catalogs.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_KHINAE_LORE_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_KHINAE_RULE_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_MAGE_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_DAEMON_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_ANGELUS_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const enrichment of COMPENDIUM_VERITE_ANGELUS_ENRICHMENTS) {
    const target = byId.get(String(enrichment.targetId ?? ""));
    if (!target) {
      throw new Error(`Cible d'enrichissement Angelus absente: ${String(enrichment.targetId ?? "")}`);
    }

    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    const sections = (deepClone(enrichment.sections ?? []) as JsonObject[]).filter(
      (section) => !existingIds.has(String(section?.id ?? ""))
    );
    if (sections.length) target.sections = [...(target.sections ?? []), ...sections];

    const sources = [target.source, enrichment.source]
      .flatMap((value) => String(value ?? "").split(" ; "))
      .map((value) => value.trim())
      .filter(Boolean);
    target.source = [...new Set(sources)].join(" ; ");
    target.tags = [
      ...new Set([
        ...(target.tags ?? []),
        ...(enrichment.tags ?? []),
        ...(new Set(sources).size > 1 ? ["Multi-source"] : [])
      ])
    ];
    target.status = "canon_enrichi";
    target.rebuildV2 = true;
  }

  for (const article of COMPENDIUM_VERITE_ANGELUS_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  for (const sourceArticle of COMPENDIUM_VERITE_ANGELUS_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingAserynPnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeAngelusPnj(existing, article));
      angelusPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    angelusPnjResolvedIds.set(article.id, article.id);
  }

  for (const article of COMPENDIUM_VERITE_V7_ASERYN_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  const aserynHub = byId.get(COMPENDIUM_VERITE_ASERYN_HUB_ID);
  if (!aserynHub) {
    throw new Error(`Hub Aseryn absent pour l'intégration des terres et temples: ${COMPENDIUM_VERITE_ASERYN_HUB_ID}`);
  }

  const aserynHubSectionIds = new Set(
    (aserynHub.sections ?? []).map((section) => String(section?.id ?? ""))
  );
  for (const section of COMPENDIUM_VERITE_ASERYN_HUB_SECTIONS) {
    const id = String(section?.id ?? "");
    if (!id || aserynHubSectionIds.has(id)) continue;
    aserynHub.sections = [...(aserynHub.sections ?? []), deepClone(section) as JsonObject];
    aserynHubSectionIds.add(id);
  }

  aserynHub.source = [
    ...new Set(
      [aserynHub.source, COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_SOURCE]
        .flatMap((value) => String(value ?? "").split(" ; "))
        .map((value) => value.trim())
        .filter(Boolean)
    )
  ].join(" ; ");
  aserynHub.tags = [
    ...new Set([...(aserynHub.tags ?? []), "Terres aserynes", "Temples aseryns", "Multi-source"])
  ];
  aserynHub.status = "canon_enrichi";
  aserynHub.rebuildV2 = true;

  for (const article of COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_PASS_B_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  const grandsExilesHub = byId.get(COMPENDIUM_VERITE_GRANDS_EXILES_HUB_ID);
  if (!grandsExilesHub) {
    throw new Error(`Hub Exilés absent pour l'intégration Grands Exilés: ${COMPENDIUM_VERITE_GRANDS_EXILES_HUB_ID}`);
  }
  const grandsExilesHubSectionIds = new Set(
    (grandsExilesHub.sections ?? []).map((section) => String(section?.id ?? ""))
  );
  for (const section of COMPENDIUM_VERITE_GRANDS_EXILES_HUB_SECTIONS) {
    const id = String(section?.id ?? "");
    if (!id || grandsExilesHubSectionIds.has(id)) continue;
    const repairedSection = COMPENDIUM_VERITE_GRANDS_EXILES_HUB_LORE_SECTIONS[id] ?? section;
    grandsExilesHub.sections = [
      ...(grandsExilesHub.sections ?? []),
      deepClone(repairedSection) as JsonObject
    ];
    grandsExilesHubSectionIds.add(id);
  }
  grandsExilesHub.source = [
    ...new Set(
      [grandsExilesHub.source, COMPENDIUM_VERITE_GRANDS_EXILES_SOURCE]
        .flatMap((value) => String(value ?? "").split(" ; "))
        .map((value) => value.trim())
        .filter(Boolean)
    )
  ].join(" ; ");
  grandsExilesHub.tags = [
    ...new Set([...(grandsExilesHub.tags ?? []), "Grands Exilés", "Factions exilées", "Multi-source"])
  ];
  grandsExilesHub.status = "canon_enrichi";
  grandsExilesHub.rebuildV2 = true;

  for (const article of COMPENDIUM_VERITE_GRANDS_EXILES_ARTICLES) {
    const id = String(article.id);
    const repairedSections = COMPENDIUM_VERITE_GRANDS_EXILES_ARTICLE_LORE_SECTIONS[id];
    byId.set(
      id,
      deepClone(repairedSections ? { ...article, sections: repairedSections } : article) as Article
    );
  }

  for (const article of COMPENDIUM_VERITE_HUNTERS_LORE_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_V7_PASS_B_RULE_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_SPECIES_EDITORIAL_ARTICLES) {
    // Detailed terrestrial-creature source: adds families not already promoted by Truth V7.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const enrichment of COMPENDIUM_VERITE_SPECIES_EDITORIAL_ENRICHMENTS) {
    const target = byId.get(enrichment.targetId);
    if (!target) continue;
    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    target.sections = [
      ...(target.sections ?? []),
      ...deepClone(enrichment.sections).filter((section: JsonObject) => !existingIds.has(String(section?.id ?? "")))
    ];
  }

  for (const article of COMPENDIUM_VERITE_SPECIES_PNJ_ARTICLES) {
    // These active PNJs are recreated from the detailed source and remain independent from OLD archives.
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const article of COMPENDIUM_VERITE_FANTASTIQUES_EDITORIAL_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const enrichment of COMPENDIUM_VERITE_FANTASTIQUES_EDITORIAL_ENRICHMENTS) {
    const target = byId.get(enrichment.targetId);
    if (!target) continue;
    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    target.sections = [
      ...(target.sections ?? []),
      ...deepClone(enrichment.sections).filter((section: JsonObject) => !existingIds.has(String(section?.id ?? "")))
    ];
  }

  for (const sourceArticle of COMPENDIUM_VERITE_FANTASTIQUES_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeFleauxPnj(existing, article));
      continue;
    }
    byId.set(article.id, article);
  }

  for (const article of COMPENDIUM_VERITE_EXTRATERRESTRES_EDITORIAL_ARTICLES) {
    byId.set(article.id, deepClone(article) as Article);
  }

  for (const enrichment of COMPENDIUM_VERITE_EXTRATERRESTRES_EDITORIAL_ENRICHMENTS) {
    const target = byId.get(enrichment.targetId);
    if (!target) continue;
    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    target.sections = [
      ...(target.sections ?? []),
      ...deepClone(enrichment.sections).filter((section: JsonObject) => !existingIds.has(String(section?.id ?? "")))
    ];
  }

  for (const sourceArticle of COMPENDIUM_VERITE_EXTRATERRESTRES_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeExtraterrestrialPnj(existing, article));
      extraterrestrialPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    extraterrestrialPnjResolvedIds.set(article.id, article.id);
  }

  for (const article of COMPENDIUM_VERITE_GALACTIC_LORE_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  for (const sourceArticle of COMPENDIUM_VERITE_EXTRALS_GROUPS_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeExtraterrestrialPnj(existing, article));
      extralsGroupsPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    extralsGroupsPnjResolvedIds.set(article.id, article.id);
  }

  for (const sourceArticle of COMPENDIUM_VERITE_HUMAN_GALACTIC_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeExtraterrestrialPnj(existing, article));
      humanGalacticPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    humanGalacticPnjResolvedIds.set(article.id, article.id);
  }

  for (const enrichment of COMPENDIUM_VERITE_HUNTERS_LORE_ENRICHMENTS) {
    const target = byId.get(String(enrichment.id ?? ""));
    if (!target) continue;

    const replaceTitles = new Set(
      (enrichment.replaceSections ?? []).map((title: unknown) => norm(title))
    );
    const incomingTitles = new Set(
      (enrichment.sections ?? []).map((section: JsonObject) => norm(section?.title ?? ""))
    );
    target.sections = [
      ...(target.sections ?? []).filter((section) => {
        const title = norm(section?.title ?? "");
        return !replaceTitles.has(title) && !incomingTitles.has(title);
      }),
      ...(deepClone(enrichment.sections ?? []) as JsonObject[])
    ];

    const sources = [target.source, COMPENDIUM_VERITE_HUNTERS_SOURCE]
      .flatMap((value) => String(value ?? "").split(" ; "))
      .map((value) => value.trim())
      .filter(Boolean);
    target.source = [...new Set(sources)].join(" ; ");

    const isRealityLore =
      target.category === "Réalité" ||
      (target.category === "Organisations" &&
        (target.tags ?? []).some((tag) => norm(tag) === "religions et neoreligions"));
    target.tags = [
      ...new Set([
        ...(target.tags ?? []),
        ...(isRealityLore ? ["Lore Chasseurs 2026-09"] : ["Vérité", "Chasseurs", "Lore Chasseurs 2026-09"])
      ])
    ];
    target.status = "canon_enrichi";
    // Do not promote a legacy archive merely because the Chasseurs source adds evidence to it.
    // Rebuilt active pages remain rebuilt; archived V3 pages keep their OLD status at cut-over.
  }

  const grandsExilesHunterTarget = byId.get(
    String(COMPENDIUM_VERITE_HUNTERS_CHASSE_FANTASTIQUE_HUB_ENRICHMENT.targetId ?? "")
  );
  if (!grandsExilesHunterTarget) {
    throw new Error(
      `Cible Chasse Fantastique absente: ${COMPENDIUM_VERITE_HUNTERS_CHASSE_FANTASTIQUE_HUB_ENRICHMENT.targetId}`
    );
  }
  const grandsExilesHunterSectionIds = new Set(
    (grandsExilesHunterTarget.sections ?? []).map((section) => String(section?.id ?? ""))
  );
  const grandsExilesHunterSections = deepClone(
    COMPENDIUM_VERITE_HUNTERS_CHASSE_FANTASTIQUE_HUB_ENRICHMENT.sections ?? []
  ).filter((section: JsonObject) => !grandsExilesHunterSectionIds.has(String(section?.id ?? "")));
  if (grandsExilesHunterSections.length) {
    grandsExilesHunterTarget.sections = [
      ...(grandsExilesHunterTarget.sections ?? []),
      ...grandsExilesHunterSections
    ];
  }
  grandsExilesHunterTarget.source = [
    ...new Set(
      [grandsExilesHunterTarget.source, COMPENDIUM_VERITE_GRANDS_EXILES_SOURCE]
        .flatMap((value) => String(value ?? "").split(" ; "))
        .map((value) => value.trim())
        .filter(Boolean)
    )
  ].join(" ; ");
  grandsExilesHunterTarget.tags = [
    ...new Set([
      ...(grandsExilesHunterTarget.tags ?? []),
      ...(COMPENDIUM_VERITE_HUNTERS_CHASSE_FANTASTIQUE_HUB_ENRICHMENT.tags ?? []),
      "Multi-source"
    ])
  ];
  grandsExilesHunterTarget.status = "canon_enrichi";
  grandsExilesHunterTarget.rebuildV2 = true;

  for (const enrichment of COMPENDIUM_REALITE_V9_GOVERNMENT_TRUTH_PNJ_ENRICHMENTS) {
    const target = byId.get(enrichment.id);
    if (!target) continue;
    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    if (!existingIds.has(String(enrichment.section?.id ?? ""))) {
      target.sections = [
        ...(target.sections ?? []),
        deepClone(enrichment.section) as JsonObject
      ];
    }
    if (!String(target.source ?? "").includes("TUC_organisations_gouvernement(1).docx")) {
      target.source = [target.source, "TUC_organisations_gouvernement(1).docx"].filter(Boolean).join(" ; ");
    }
    target.tags = Array.from(new Set([...(target.tags ?? []), "Gouvernement", "Réalité"]));
  }

  for (const enrichment of COMPENDIUM_REALITE_V9_AGENCIES_PNJ_ENRICHMENTS) {
    const target = byId.get(enrichment.id);
    if (!target) continue;
    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    const sections = deepClone(enrichment.sections ?? []).filter(
      (section: JsonObject) => !existingIds.has(String(section?.id ?? ""))
    );
    if (sections.length) {
      target.sections = [...(target.sections ?? []), ...sections];
    }
    if (enrichment.pnjPatch) {
      target.pnj = {
        ...(target.pnj ?? {}),
        ...deepClone(enrichment.pnjPatch)
      };
    }
    if (!String(target.source ?? "").includes("TUC_organisations_agences(1).docx")) {
      target.source = [target.source, "TUC_organisations_agences(1).docx"].filter(Boolean).join(" ; ");
    }
    target.tags = Array.from(new Set([...(target.tags ?? []), "Agences", "Réalité"]));
  }

  const crawlersHub = byId.get(COMPENDIUM_REALITE_V9_CRAWLERS_HUB_ID);
  if (crawlersHub) {
    const existingIds = new Set((crawlersHub.sections ?? []).map((section) => String(section?.id ?? "")));
    const sections = deepClone(COMPENDIUM_REALITE_V9_CRAWLERS_HUB_SECTIONS).filter(
      (section: JsonObject) => !existingIds.has(String(section?.id ?? ""))
    );
    if (sections.length) {
      crawlersHub.sections = [...(crawlersHub.sections ?? []), ...sections];
    }
    const sources = [crawlersHub.source, COMPENDIUM_REALITE_V9_CRAWLERS_HUB_SOURCE]
      .flatMap((value) => String(value ?? "").split(" ; "))
      .map((value) => value.trim())
      .filter(Boolean);
    crawlersHub.source = [...new Set(sources)].join(" ; ");
    crawlersHub.tags = [
      ...new Set([...(crawlersHub.tags ?? []), ...COMPENDIUM_REALITE_V9_CRAWLERS_HUB_TAGS])
    ];
    crawlersHub.status = "canon_enrichi";
    crawlersHub.rebuildV2 = true;
  }

  for (const enrichment of COMPENDIUM_REALITE_V9_CRAWLERS_ARTICLE_ENRICHMENTS) {
    const target = byId.get(String(enrichment.targetId ?? ""));
    if (!target) continue;

    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    const sections = deepClone(enrichment.sections ?? []).filter(
      (section: JsonObject) => !existingIds.has(String(section?.id ?? ""))
    );
    if (sections.length) {
      target.sections = [...(target.sections ?? []), ...sections];
    }

    const sources = [target.source, enrichment.source]
      .flatMap((value) => String(value ?? "").split(" ; "))
      .map((value) => value.trim())
      .filter(Boolean);
    target.source = [...new Set(sources)].join(" ; ");
    target.tags = [...new Set([...(target.tags ?? []), ...(enrichment.tags ?? [])])];
    target.status = "canon_enrichi";
    target.rebuildV2 = true;
  }

  for (const article of COMPENDIUM_REALITE_V9_CRAWLERS_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  for (const sourceArticle of COMPENDIUM_REALITE_V9_CRAWLERS_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeCrawlerPnj(existing, article));
      crawlerPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    crawlerPnjResolvedIds.set(article.id, article.id);
  }

  for (const sourceArticle of COMPENDIUM_REALITE_V9_CORPORATIONS_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeCorporationPnj(existing, article));
      corporationPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    corporationPnjResolvedIds.set(article.id, article.id);
  }

  for (const sourceArticle of COMPENDIUM_VERITE_HUNTERS_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeHunterPnj(existing, article));
      hunterPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    hunterPnjResolvedIds.set(article.id, article.id);
  }

  for (const article of COMPENDIUM_VERITE_FLEAUX_LORE_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  for (const enrichment of COMPENDIUM_VERITE_FLEAUX_LORE_ENRICHMENTS) {
    const target = byId.get(String(enrichment.targetId ?? ""));
    if (!target) {
      throw new Error(`Cible d'enrichissement Fléaux absente: ${String(enrichment.targetId ?? "")}`);
    }
    const incoming = deepClone(enrichment.section) as JsonObject;
    const incomingId = String(incoming?.id ?? "");
    const incomingTitle = norm(incoming?.title ?? "");
    const exists = (target.sections ?? []).some(
      (section) =>
        (incomingId && String(section?.id ?? "") === incomingId) ||
        (incomingTitle && norm(section?.title ?? "") === incomingTitle)
    );
    if (!exists) target.sections = [...(target.sections ?? []), incoming];

    const sources = [target.source, COMPENDIUM_VERITE_FLEAUX_SOURCE]
      .flatMap((value) => String(value ?? "").split(" ; "))
      .map((value) => value.trim())
      .filter(Boolean);
    target.source = [...new Set(sources)].join(" ; ");
    target.tags = [...new Set([...(target.tags ?? []), "Fléaux", "Focus Fléaux 2026-09"])];
    target.status = "canon_enrichi";
    target.rebuildV2 = true;
  }

  for (const sourceArticle of COMPENDIUM_VERITE_FLEAUX_EXISTING_PNJ_SOURCES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeFleauxPnj(existing, article));
      fleauxPnjResolvedIds.set(article.id, existing.id);
      continue;
    }

    const legacyTargetId = String(article.legacyTargetId ?? "");
    const legacy = legacyTargetId ? byId.get(legacyTargetId) : null;
    if (legacy) {
      const rebuilt = deepClone(legacy) as Article;
      rebuilt.id = article.id;
      rebuilt.dataset = article.dataset;
      rebuilt.category = "Personnages";
      rebuilt.sourceCategory = String(legacy.sourceCategory ?? "Vérité");
      rebuilt.rebuildV2 = true;
      delete rebuilt.__legacy;
      delete rebuilt.legacyCategory;
      byId.set(article.id, mergeFleauxPnj(rebuilt, article));
    } else {
      byId.set(article.id, article);
    }
    fleauxPnjResolvedIds.set(article.id, article.id);
  }

  for (const sourceArticle of COMPENDIUM_VERITE_FLEAUX_NEW_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeFleauxPnj(existing, article));
      fleauxPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    fleauxPnjResolvedIds.set(article.id, article.id);
  }

  const mageLogesHub = byId.get(COMPENDIUM_VERITE_LOGES_MAGES_HUB_ID);
  if (!mageLogesHub) {
    throw new Error(`Hub Mages absent pour l'intégration des Loges: ${COMPENDIUM_VERITE_LOGES_MAGES_HUB_ID}`);
  }
  const mageLogesSectionIds = new Set(
    (mageLogesHub.sections ?? []).map((section) => String(section?.id ?? ""))
  );
  for (const section of COMPENDIUM_VERITE_LOGES_MAGES_HUB_SECTIONS) {
    const id = String(section?.id ?? "");
    if (!id || mageLogesSectionIds.has(id)) continue;
    mageLogesHub.sections = [...(mageLogesHub.sections ?? []), deepClone(section) as JsonObject];
    mageLogesSectionIds.add(id);
  }
  mageLogesHub.source = [
    ...new Set(
      [mageLogesHub.source, COMPENDIUM_VERITE_LOGES_MAGES_SOURCE]
        .flatMap((value) => String(value ?? "").split(" ; "))
        .map((value) => value.trim())
        .filter(Boolean)
    )
  ].join(" ; ");
  mageLogesHub.tags = [
    ...new Set([...(mageLogesHub.tags ?? []), "Loges des Mages", "New-York", "Los Angeles", "San Diejuana", "Las Vegas", "Phoenix", "Grande Réserve"])
  ];
  mageLogesHub.status = "canon_enrichi";
  mageLogesHub.rebuildV2 = true;

  for (const sourceArticle of COMPENDIUM_VERITE_LOGES_MAGES_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeFleauxPnj(existing, article));
      mageLogesPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    mageLogesPnjResolvedIds.set(article.id, article.id);
  }

  const templesDaemoniaquesHub = byId.get(COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_HUB_ID);
  if (!templesDaemoniaquesHub) {
    throw new Error(`Hub Daemons absent pour l'intégration des Temples démoniaques: ${COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_HUB_ID}`);
  }
  const templesDaemoniaquesHubSectionIds = new Set(
    (templesDaemoniaquesHub.sections ?? []).map((section) => String(section?.id ?? ""))
  );
  for (const section of COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_HUB_SECTIONS) {
    const id = String(section?.id ?? "");
    if (!id || templesDaemoniaquesHubSectionIds.has(id)) continue;
    templesDaemoniaquesHub.sections = [
      ...(templesDaemoniaquesHub.sections ?? []),
      deepClone(section) as JsonObject
    ];
    templesDaemoniaquesHubSectionIds.add(id);
  }
  const templesDaemoniaquesHubSources = [
    templesDaemoniaquesHub.source,
    COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_SOURCE,
    COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_ANGELUS_SOURCE
  ]
    .flatMap((value) => String(value ?? "").split(" ; "))
    .map((value) => value.trim())
    .filter(Boolean);
  templesDaemoniaquesHub.source = [...new Set(templesDaemoniaquesHubSources)].join(" ; ");
  templesDaemoniaquesHub.tags = [
    ...new Set([
      ...(templesDaemoniaquesHub.tags ?? []),
      "Temples démoniaques",
      "Temples fantômes",
      "Multi-source"
    ])
  ];
  templesDaemoniaquesHub.status = "canon_enrichi";
  templesDaemoniaquesHub.rebuildV2 = true;

  for (const sourceArticle of COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    // Public PNJ metadata must not reveal daemon nature, patron deity or Temple.
    article.tags = (article.tags ?? []).filter((tag) => !/daemon|temple/i.test(String(tag)));

    const existing = findMatchingActivePnj(byId, article);
    if (existing && String(existing.dataset ?? "").includes("angelus")) {
      throw new Error(`Fusion Angelus/Daemon interdite pour ${article.title ?? article.id}: ${existing.id}`);
    }

    if (existing) {
      const merged = mergeCrawlerPnj(existing, article);
      const targetPnj = existing.pnj ?? {};
      const sourcePnj = article.pnj ?? {};
      merged.pnj = {
        ...targetPnj,
        ...sourcePnj,
        relations: [
          ...new Set([
            ...((Array.isArray(targetPnj.relations) ? targetPnj.relations : []) as string[]),
            ...((Array.isArray(sourcePnj.relations) ? sourcePnj.relations : []) as string[])
          ])
        ],
        source_documents: [
          ...new Set([
            ...((Array.isArray(targetPnj.source_documents) ? targetPnj.source_documents : []) as string[]),
            ...((Array.isArray(sourcePnj.source_documents) ? sourcePnj.source_documents : []) as string[]),
            ...String(existing.source ?? "").split(" ; "),
            ...String(article.source ?? "").split(" ; ")
          ].map((value) => String(value ?? "").trim()).filter(Boolean))
        ]
      };
      merged.pnj.identity_keys = [
        ...new Set([
          ...articlePnjIdentityKeys(existing),
          ...articlePnjIdentityKeys(article),
          ...articlePnjIdentityKeys(merged)
        ])
      ];
      if (String(sourcePnj.real_name ?? "").trim() === "Nick Edison") {
        merged.pnj.identity_keys = merged.pnj.identity_keys.filter(
          (key: string) => !normalizedPnjIdentity(key).includes("balam")
        );
        merged.pnj.nom_verite = sourcePnj.nom_verite;
        merged.pnj.nom_verite_source = sourcePnj.nom_verite_source;
      }
      byId.set(existing.id, merged);
      templesDaemoniaquesPnjResolvedIds.set(article.id, existing.id);
      continue;
    }

    if (String(article.pnj?.real_name ?? "").trim() === "Nick Edison") {
      article.pnj.identity_keys = (article.pnj.identity_keys ?? []).filter(
        (key: string) => !normalizedPnjIdentity(key).includes("balam")
      );
    }
    byId.set(article.id, article);
    templesDaemoniaquesPnjResolvedIds.set(article.id, article.id);
  }

  const leslieSourceId = String(COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_LESLIE_ENRICHMENT.targetId ?? "");
  const leslieResolvedId = mageLogesPnjResolvedIds.get(leslieSourceId) ?? leslieSourceId;
  const leslie = byId.get(leslieResolvedId);
  if (!leslie) {
    throw new Error(`Leslie Wright absente pour le lien Abrasax: ${leslieSourceId} -> ${leslieResolvedId}`);
  }
  const abrasaxSourceId = String(COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_LESLIE_ENRICHMENT.relationId ?? "");
  const abrasaxResolvedId =
    templesDaemoniaquesPnjResolvedIds.get(abrasaxSourceId) ??
    abrasaxSourceId;
  const abrasax = byId.get(abrasaxResolvedId);
  if (!abrasax) {
    throw new Error(`Abrasax absent pour le lien Leslie Wright: ${abrasaxSourceId} -> ${abrasaxResolvedId}`);
  }

  leslie.pnj = { ...(leslie.pnj ?? {}) };
  leslie.pnj.relations = [
    ...new Set([
      ...((Array.isArray(leslie.pnj.relations) ? leslie.pnj.relations : []) as string[]),
      abrasaxResolvedId
    ].filter(Boolean))
  ];
  abrasax.pnj = { ...(abrasax.pnj ?? {}) };
  abrasax.pnj.relations = [
    ...new Set([
      ...((Array.isArray(abrasax.pnj.relations) ? abrasax.pnj.relations : []) as string[])
        .filter((id) => id !== leslieSourceId || leslieSourceId === leslieResolvedId),
      leslieResolvedId
    ].filter(Boolean))
  ];
  leslie.pnj.source_documents = [
    ...new Set([
      ...((Array.isArray(leslie.pnj.source_documents) ? leslie.pnj.source_documents : []) as string[]),
      COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_SOURCE
    ])
  ];
  const leslieSection = deepClone(COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_LESLIE_ENRICHMENT.section) as JsonObject;
  if (!(leslie.sections ?? []).some((section) => String(section?.id ?? "") === String(leslieSection.id ?? ""))) {
    leslie.sections = [...(leslie.sections ?? []), leslieSection];
  }
  leslie.tags = [...new Set([...(leslie.tags ?? []), "Multi-source"])];
  leslie.status = "canon_enrichi";
  leslie.rebuildV2 = true;

  const addProtectedPnjRelation = (
    article: Article,
    relatedId: string,
    note: string,
    relationKey: string
  ) => {
    article.pnj = { ...(article.pnj ?? {}) };
    article.pnj.relations = [
      ...new Set([
        ...((Array.isArray(article.pnj.relations) ? article.pnj.relations : []) as string[]),
        relatedId
      ].filter(Boolean))
    ];
    article.pnj.source_documents = [
      ...new Set([
        ...((Array.isArray(article.pnj.source_documents) ? article.pnj.source_documents : []) as string[]),
        COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_SOURCE,
        COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_ANGELUS_SOURCE
      ])
    ];
    const sectionId = `temples-daemoniaques-relation-${relationKey.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
    if (!(article.sections ?? []).some((section) => String(section?.id ?? "") === sectionId)) {
      article.sections = [
        ...(article.sections ?? []),
        {
          id: sectionId,
          title: "Lien MJ · Angelus & Daemons",
          level: 2,
          audience: "mj",
          blocks: [{ type: "p", style: "lore", text: note }]
        }
      ];
    }
    article.status = "canon_enrichi";
    article.rebuildV2 = true;
  };

  for (const relation of COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_ANGELUS_RELATIONS) {
    const daemonId =
      templesDaemoniaquesPnjResolvedIds.get(String(relation.daemonSourceId ?? "")) ??
      String(relation.daemonSourceId ?? "");
    const angelusId =
      angelusPnjResolvedIds.get(String(relation.angelusId ?? "")) ??
      String(relation.angelusId ?? "");
    const daemon = byId.get(daemonId);
    const angelus = byId.get(angelusId);
    if (!daemon || !angelus) {
      throw new Error(`Relation Angelus/Daemon introuvable: ${daemonId} ↔ ${angelusId}`);
    }
    const key = `${String(relation.daemonSourceId ?? "")}-${String(relation.angelusId ?? "")}`;
    addProtectedPnjRelation(daemon, angelusId, String(relation.note ?? ""), key);
    addProtectedPnjRelation(angelus, daemonId, String(relation.note ?? ""), key);
  }

  for (const article of COMPENDIUM_VERITE_VAMPIRE_COURTS_EDITORIAL_ARTICLES) byId.set(String(article.id), deepClone(article) as Article);
  for (const enrichment of COMPENDIUM_VERITE_VAMPIRE_COURTS_ENRICHMENTS) {
    const target=byId.get(String(enrichment.targetId??"")); if(!target) throw new Error(`Cible d'enrichissement Cours vampiriques absente: ${String(enrichment.targetId??"")}`);
    const ids=new Set((target.sections??[]).map((section)=>String(section?.id??""))); const ss=deepClone(enrichment.sections??[]).filter((section:JsonObject)=>!ids.has(String(section?.id??""))); if(ss.length)target.sections=[...(target.sections??[]),...ss];
    const sources=[target.source,COMPENDIUM_VERITE_VAMPIRE_COURTS_SOURCE].flatMap((v)=>String(v??"").split(" ; ")).map((v)=>v.trim()).filter(Boolean); target.source=[...new Set(sources)].join(" ; "); target.tags=[...new Set([...(target.tags??[]),"Vampires","Cours vampiriques",...(new Set(sources).size>1?["Multi-source"]:[])])]; target.status="canon_enrichi"; target.rebuildV2=true;
  }
  for (const sourceArticle of COMPENDIUM_VERITE_VAMPIRE_COURTS_PNJ_ARTICLES) {
    const article=deepClone(sourceArticle) as Article; const existing=findMatchingActivePnj(byId,article);
    if(existing){byId.set(existing.id,mergeVampireCourtPnj(existing,article));vampireCourtPnjResolvedIds.set(article.id,existing.id);continue;}
    byId.set(article.id,article);vampireCourtPnjResolvedIds.set(article.id,article.id);
  }
  for (const article of COMPENDIUM_VERITE_PELAGES_EDITORIAL_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  for (const enrichment of COMPENDIUM_VERITE_PELAGES_EDITORIAL_ENRICHMENTS) {
    const target = byId.get(String(enrichment.targetId ?? ""));
    if (!target) {
      throw new Error(`Cible d'enrichissement Pelages absente: ${String(enrichment.targetId ?? "")}`);
    }

    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    const sections = deepClone(enrichment.sections ?? []).filter(
      (section: JsonObject) => !existingIds.has(String(section?.id ?? ""))
    );
    if (sections.length) target.sections = [...(target.sections ?? []), ...sections];

    const sources = [target.source, enrichment.source]
      .flatMap((value) => String(value ?? "").split(" ; "))
      .map((value) => value.trim())
      .filter(Boolean);
    target.source = [...new Set(sources)].join(" ; ");
    target.tags = [
      ...new Set([
        ...(target.tags ?? []),
        ...(enrichment.tags ?? []),
        ...(new Set(sources).size > 1 ? ["Multi-source"] : [])
      ])
    ];
    target.status = "canon_enrichi";
    target.rebuildV2 = true;
  }

  for (const sourceArticle of COMPENDIUM_VERITE_PELAGES_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingActivePnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergePelagePnj(existing, article));
      pelagePnjResolvedIds.set(article.id, existing.id);
      continue;
    }

    byId.set(article.id, article);
    pelagePnjResolvedIds.set(article.id, article.id);
  }

  for (const sourceArticle of COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingAserynPnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeAserynPnj(existing, article));
      aserynTerresTemplesPnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    aserynTerresTemplesPnjResolvedIds.set(article.id, article.id);
  }

  for (const sourceArticle of COMPENDIUM_VERITE_GRANDS_EXILES_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingAserynPnj(byId, article);
    if (existing) {
      const merged = mergeAserynPnj(existing, article);
      const sources = [existing.source, article.source]
        .flatMap((value) => String(value ?? "").split(" ; "))
        .map((value) => value.trim())
        .filter(Boolean);
      merged.source = [...new Set(sources)].join(" ; ");
      merged.tags = [
        ...new Set([
          ...(merged.tags ?? []),
          "Exilés",
          "Grands Exilés 2026-09",
          ...(new Set(sources).size > 1 ? ["Multi-source"] : [])
        ])
      ];
      merged.status = "canon_enrichi";
      merged.rebuildV2 = true;
      byId.set(existing.id, merged);
      grandsExilesPnjResolvedIds.set(article.id, existing.id);
      continue;
    }

    byId.set(article.id, article);
    grandsExilesPnjResolvedIds.set(article.id, article.id);
  }

  for (const article of COMPENDIUM_POINTS_RENCONTRE_EDITORIAL_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  for (const sourceArticle of COMPENDIUM_POINTS_RENCONTRE_PNJ_ARTICLES) {
    const article = deepClone(sourceArticle) as Article;
    const existing = findMatchingAserynPnj(byId, article);
    if (existing) {
      byId.set(existing.id, mergeAngelusPnj(existing, article));
      pointsRencontrePnjResolvedIds.set(article.id, existing.id);
      continue;
    }
    byId.set(article.id, article);
    pointsRencontrePnjResolvedIds.set(article.id, article.id);
  }

  for (const article of COMPENDIUM_SHI_QI_EDITORIAL_ARTICLES) {
    byId.set(String(article.id), deepClone(article) as Article);
  }

  const resolveShiQiTarget = (enrichment: JsonObject): Article | null => {
    const direct = byId.get(String(enrichment.id ?? ""));
    if (direct && direct.rebuildV2 !== false) return direct;
    const wanted = new Set(
      (enrichment.identityKeys ?? []).map((value: unknown) => normalizedPnjIdentity(value)).filter(Boolean)
    );
    if (!wanted.size) return null;
    for (const candidate of byId.values()) {
      if (candidate.rebuildV2 !== true || !candidate.pnj) continue;
      const keys = [
        candidate.title,
        candidate.pnj.real_name,
        candidate.pnj.nom_reel,
        candidate.pnj.nom_realite,
        candidate.pnj.nom_verite,
        ...(Array.isArray(candidate.pnj.identity_keys) ? candidate.pnj.identity_keys : [])
      ].map((value) => normalizedPnjIdentity(value)).filter(Boolean);
      if (keys.some((key) => wanted.has(key))) return candidate;
    }
    return null;
  };

  for (const enrichment of COMPENDIUM_SHI_QI_ENRICHMENTS) {
    const target = resolveShiQiTarget(enrichment);
    if (!target) throw new Error(`Shi/Qi · cible absente: ${String(enrichment.id ?? "")}`);

    const replacementId = String(enrichment.replaceSectionId ?? "");
    const incoming = deepClone(enrichment.sections ?? []) as JsonObject[];
    const incomingIds = new Set(incoming.map((section) => String(section?.id ?? "")).filter(Boolean));
    target.sections = [
      ...(target.sections ?? []).filter((section) => {
        const id = String(section?.id ?? "");
        if (replacementId && id === replacementId) return false;
        return !incomingIds.has(id);
      }),
      ...incoming
    ];

    target.source = [...new Set(
      [target.source, enrichment.source]
        .flatMap((value) => String(value ?? "").split(" ; "))
        .map((value) => value.trim())
        .filter(Boolean)
    )].join(" ; ");
    target.tags = [...new Set([...(target.tags ?? []), ...(enrichment.tags ?? []), "Shi/Qi 2026-09"])];
    target.status = "canon_enrichi";
    target.rebuildV2 = true;

    if (target.pnj) {
      target.pnj = { ...target.pnj };
      target.pnj.identity_keys = [...new Set([
        ...(Array.isArray(target.pnj.identity_keys) ? target.pnj.identity_keys : []),
        ...(enrichment.identityKeys ?? [])
      ])];
    }
  }

  const generatedTalentHubs = generatedTalentHubCorpus();
  for (const hub of generatedTalentHubs.articles) {
    if (!byId.has(hub.id)) byId.set(hub.id, deepClone(hub) as Article);
  }

  const generatedBuilderReferences = generatedBuilderReferenceCorpus();
  for (const reference of generatedBuilderReferences.articles) {
    if (!byId.has(String(reference.id))) {
      byId.set(String(reference.id), deepClone(reference) as Article);
    }
  }

  // Final lore-only closure. These idempotent passes run after source imports so
  // concurrent PNJ consolidations and generated Builder mechanics stay untouched.
  applyCompendiumVeriteLogesMagesLore(byId);
  applyCompendiumVeriteClosureLore(byId);
  applyCompendiumRealiteV9ClosureLore(byId);

  const portraitRefresh = JSON.parse(await readFile(
    resolve(COMPENDIUM_MEDIA_DIR, "source/portrait-refresh-20260926.json"), "utf8"
  )) as PortraitRefresh;
  const hunterPortraitRefresh = JSON.parse(await readFile(
    resolve(COMPENDIUM_MEDIA_DIR, "source/portrait-refresh-chasseurs-20260926.json"), "utf8"
  )) as PortraitRefresh;
  portraitRefresh.items.push(...hunterPortraitRefresh.items);
  portraitRefresh.articles.push(...hunterPortraitRefresh.articles);
  addPortraitRefreshArticles(byId, portraitRefresh);
  const refreshedPortraitsById = new Map(portraitRefresh.items.map((item) => [item.id, item]));

  applyBestiaryBalance(byId);
  const overrideSummary = await applyCommittedOverrides(byId, overridePayload);

  const customArticles = await pool.query<{ articleId: string; baseDocument: Article }>(
    `SELECT article_id AS "articleId", base_document AS "baseDocument"
     FROM compendium_custom_articles
     WHERE is_published = true`
  );
  const customArticleIds = new Set<string>();
  for (const row of customArticles.rows) {
    if (!row.baseDocument?.id || byId.has(row.articleId)) continue;
    const article = deepClone(row.baseDocument);
    article.dataset = "custom";
    byId.set(row.articleId, article);
    customArticleIds.add(row.articleId);
  }

  const editorBaseById = new Map<string, { hash: string; article: Article }>();
  for (const [id, article] of byId) {
    editorBaseById.set(id, { hash: articleHash(article), article: deepClone(article) });
  }

  for (const id of customArticleIds) {
    const article = byId.get(id);
    if (article) article.__customWikiPage = true;
  }

  let databaseEditApplied = 0;
  let databaseEditConflicts = 0;
  const publishedEdits = await pool.query<{
    articleId: string;
    baseHash: string;
    published: JsonObject;
  }>(
    `SELECT
       article_id AS "articleId",
       base_hash AS "baseHash",
       published
     FROM compendium_article_edits
     WHERE published IS NOT NULL`
  );

  for (const row of publishedEdits.rows) {
    const base = editorBaseById.get(row.articleId);
    const current = byId.get(row.articleId);
    if (!base || !current || String(row.published.category ?? "").trim() === LEGACY_CATEGORY) continue;
    if (row.baseHash !== base.hash) {
      databaseEditConflicts += 1;
      continue;
    }

    const effective = editableArticle(current, row.published);
    effective.__wikiPublishedEdit = true;
    byId.set(row.articleId, effective);
    databaseEditApplied += 1;
  }

  const corporationBranding = JSON.parse(await readFile(
    resolve(COMPENDIUM_MEDIA_DIR, "source/corporation-branding-v1.json"), "utf8"
  )) as { articles: Record<string, { name: string; logo?: string; charts?: Array<{ src: string }> }> };
  const weaponBrandLinks = JSON.parse(await readFile(
    resolve(COMPENDIUM_MEDIA_DIR, "source/weapon-brand-links-v1.json"), "utf8"
  )) as { equipmentById: Record<string, string> };
  const corporationIdFor = (slug: string) => slug === "space-force-union"
    ? "realite-v9-corporation-space-force-union"
    : `realite-v9-corporation-${slug}-corporation`;
  const corporationByManufacturer: Record<string, string> = {
    Raven: "raven-industries", Phoenix: "phoenix", Byron: "byron-industries",
    Biosun: "biosun", Sunways: "sunways", SeaWares: "seawares",
    Tala: "tala", Monarch: "monarch-systems", Tortoise: "tortoise-security",
    "Ocean Master": "ocean-master", SFU: "space-force-union"
  };
  const manufacturerByCorporation = Object.fromEntries(
    Object.entries(corporationByManufacturer).map(([manufacturer, slug]) => [slug, manufacturer])
  ) as Record<string, string>;
  const manualMediaFiles = new Set(
    await readdir(resolve(COMPENDIUM_MEDIA_DIR, "images/manual")).catch(() => [] as string[])
  );
  const ruleDiagrams = await readFile(resolve(COMPENDIUM_MEDIA_DIR, "source/rules-diagrams-v1.json"), "utf8")
    .then((content) => JSON.parse(content) as { diagrams?: Array<{ articleId: string; sectionId: string; src: string; mobileSrc: string; title: string; alt: string; caption: string }> })
    .then((data) => data.diagrams ?? [])
    .catch(() => []);
  const ruleDiagramsByArticle = new Map<string, typeof ruleDiagrams>();
  for (const diagram of ruleDiagrams) {
    if (!/^images\/rules\/regles-[a-z0-9-]+\.svg$/.test(diagram.src) ||
        !/^images\/rules\/regles-[a-z0-9-]+-mobile\.svg$/.test(diagram.mobileSrc)) continue;
    const entries = ruleDiagramsByArticle.get(diagram.articleId) ?? [];
    entries.push(diagram);
    ruleDiagramsByArticle.set(diagram.articleId, entries);
  }
  const loreIllustrations = await readFile(resolve(COMPENDIUM_MEDIA_DIR, "source/lore-illustrations-v1.json"), "utf8")
    .then((content) => JSON.parse(content) as { illustrations?: Array<{ articleId: string; sectionId: string; src: string; alt: string; caption: string; style?: string }> })
    .then((data) => data.illustrations ?? [])
    .catch(() => []);
  const loreIllustrationsByArticle = new Map<string, typeof loreIllustrations>();
  for (const illustration of loreIllustrations) {
    if (!/^images\/lore\/[a-z0-9-]+\.webp$/.test(illustration.src)) continue;
    const entries = loreIllustrationsByArticle.get(illustration.articleId) ?? [];
    entries.push(illustration);
    loreIllustrationsByArticle.set(illustration.articleId, entries);
  }
  const bestiaryArt = await readFile(resolve(COMPENDIUM_MEDIA_DIR, "source/bestiary-art-direction-v2.json"), "utf8")
    .then((content) => JSON.parse(content) as { items?: Array<{ id: string; src: string; alt: string; caption: string }> })
    .then((data) => new Map((data.items ?? []).filter((item) =>
      /^bestiaire-[a-z0-9-]+$/.test(item.id) && item.src === `images/manual/${STATIC_PUBLIC_IDS[item.id] ?? item.id}.webp`
    ).map((item) => [item.id, item])))
    .catch(() => new Map<string, { id: string; src: string; alt: string; caption: string }>());
  const portraitManifest = await readFile(resolve(COMPENDIUM_MEDIA_DIR, "images/portraits/manifest.json"), "utf8")
    .then((content) => JSON.parse(content) as { lot1?: { items?: Array<{ id: string; src: string; visibility: string }> }; lot2?: { items?: Array<{ id: string; src: string; visibility: string }> } })
    .catch(() => ({ lot1: { items: [] }, lot2: { items: [] } }));
  const portraitRows = await portraitOverrides();
  const overrideByArticle = new Map<string, PortraitOverride[]>();
  for (const row of portraitRows) overrideByArticle.set(row.articleId, [...(overrideByArticle.get(row.articleId) ?? []), row]);
  const portraitsByArticle = new Map<string, Array<{ src: string; visibility: string; lot: string }>>();
  for (const [lot, group] of Object.entries(portraitManifest)) {
    for (const item of group?.items ?? []) {
      if (!item.id || !/^images\/portraits\/lot-[12]\/(?:public|mj)\/[a-z0-9-]+\.webp$/.test(item.src)) continue;
      const items = portraitsByArticle.get(item.id) ?? [];
      items.push({ src: item.src, visibility: item.visibility, lot });
      portraitsByArticle.set(item.id, items);
    }
  }
  const manualGalleryByArticle = new Map<string, string[]>();
  for (const filename of manualMediaFiles) {
    if (!filename.endsWith(".webp")) continue;
    const marker = filename.indexOf("--");
    if (marker <= 0) continue;
    const articleId = filename.slice(0, marker);
    const gallery = manualGalleryByArticle.get(articleId) ?? [];
    gallery.push(filename);
    manualGalleryByArticle.set(articleId, gallery);
  }
  for (const gallery of manualGalleryByArticle.values()) gallery.sort();

  const mergeTenSource = (target: Article, source: string, tags: string[]) => {
    const sources = [target.source, source]
      .flatMap((value) => String(value ?? "").split(" ; "))
      .map((value) => value.trim())
      .filter(Boolean);
    target.source = [...new Set(sources)].join(" ; ");
    target.tags = [...new Set([...(target.tags ?? []), ...tags, ...(new Set(sources).size > 1 ? ["Multi-source"] : [])])];
    target.status = "canon_enrichi";
    target.rebuildV2 = true;
    target.pnj = { ...(target.pnj ?? {}) };
    target.pnj.source_documents = [
      ...new Set([
        ...((Array.isArray(target.pnj.source_documents) ? target.pnj.source_documents : []) as string[]),
        ...sources
      ])
    ];
  };

  const appendTenSections = (target: Article, sections: JsonObject[]) => {
    const existingIds = new Set((target.sections ?? []).map((section) => String(section?.id ?? "")));
    for (const sourceSection of sections) {
      const id = String(sourceSection?.id ?? "");
      if (!id || existingIds.has(id)) continue;
      const copy = deepClone(sourceSection) as JsonObject;
      if (copy.audience === "mj") {
        target.sections = [...(target.sections ?? []), copy];
      } else {
        const current = [...(target.sections ?? [])];
        const mjIndex = current.findIndex((section) => section?.audience === "mj");
        if (mjIndex >= 0) current.splice(mjIndex, 0, copy);
        else current.push(copy);
        target.sections = current;
      }
      existingIds.add(id);
    }
  };

  const mergeTenMjBlocks = (target: Article, sourceSection: JsonObject) => {
    const current = [...(target.sections ?? [])];
    let mjIndex = current.findIndex((section) => String(section?.id ?? "") === "dossier-mj");
    if (mjIndex < 0) {
      mjIndex = current.findIndex(
        (section) => section?.audience === "mj" && String(section?.id ?? "") !== "profil-statistique"
      );
    }
    const sourceBlocks = deepClone((sourceSection?.blocks ?? []) as JsonObject[]) as JsonObject[];
    if (mjIndex >= 0) {
      const existing = current[mjIndex] as JsonObject;
      const existingBlocks = ((existing?.blocks ?? []) as JsonObject[]).map((block) => deepClone(block) as JsonObject);
      const signatures = new Set(existingBlocks.map((block) => JSON.stringify(block)));
      for (const block of sourceBlocks) {
        const signature = JSON.stringify(block);
        if (signatures.has(signature)) continue;
        existingBlocks.push(block);
        signatures.add(signature);
      }
      current[mjIndex] = { ...existing, audience: "mj", blocks: existingBlocks };
    } else {
      const copy = deepClone(sourceSection) as JsonObject;
      copy.id = "dossier-mj";
      copy.title = "Dossier MJ · Vérité & informations cachées";
      copy.audience = "mj";
      const statsIndex = current.findIndex((section) => String(section?.id ?? "") === "profil-statistique");
      if (statsIndex >= 0) current.splice(statsIndex, 0, copy);
      else current.push(copy);
    }
    target.sections = current;
  };

  const svetlanaCandidates = [...byId.values()].filter((article) => {
    const names = [
      String(article?.title ?? ""),
      String(article?.pnj?.real_name ?? ""),
      ...((Array.isArray(article?.pnj?.identity_keys) ? article.pnj.identity_keys : []) as string[])
    ];
    return names.some(
      (name) => normalizedPnjIdentity(name) === normalizedPnjIdentity("Svetlana Konstantinovna")
    );
  });
  if (svetlanaCandidates.length !== 1) {
    throw new Error(`Ten · fiche Svetlana canonique ambiguë: ${svetlanaCandidates.map((article) => article.id).join(", ") || "aucune"}`);
  }
  const svetlana = svetlanaCandidates[0];

  // The legacy active sheet mixed public Reality fields with Truth/Arkhangel secrets.
  // The Ten pass replaces those mixed public sections with the clean Reality fiche below.
  svetlana.sections = (svetlana.sections ?? []).filter((sourceSection) => {
    if (sourceSection?.audience === "mj") return true;
    const id = normalizedPnjIdentity(String(sourceSection?.id ?? ""));
    const title = normalizedPnjIdentity(String(sourceSection?.title ?? ""));
    const payload = normalizedPnjIdentity(JSON.stringify(sourceSection ?? {}));
    const legacyProfile =
      (id === "profil" || title === "profil") &&
      (payload.includes("nom de la verite") ||
        payload.includes("nature reelle") ||
        payload.includes("mashia") ||
        payload.includes("arkhangel"));
    const legacyMixedReality =
      (id.includes("info-realite") || id.includes("informations-realite") || title.includes("informations realite")) &&
      payload.includes("arkhangel");
    return !(legacyProfile || legacyMixedReality);
  });

  for (const section of (COMPENDIUM_TEN_SVETLANA_ARTICLE.sections ?? []) as JsonObject[]) {
    const sectionId = String(section?.id ?? "");
    if (sectionId === "profil-statistique") continue;
    if (section?.audience === "mj") mergeTenMjBlocks(svetlana, section);
    else appendTenSections(svetlana, [deepClone(section) as JsonObject]);
  }
  mergeTenSource(
    svetlana,
    String(COMPENDIUM_TEN_SVETLANA_ARTICLE.source ?? ""),
    COMPENDIUM_TEN_SVETLANA_ARTICLE.tags ?? []
  );
  const svetlanaSourcePnj = deepClone(COMPENDIUM_TEN_SVETLANA_ARTICLE.pnj ?? {}) as JsonObject;
  const svetlanaExistingPnj = deepClone(svetlana.pnj ?? {}) as JsonObject;
  svetlana.pnj = { ...svetlanaSourcePnj, ...svetlanaExistingPnj };
  svetlana.pnj.identity_keys = [
    ...new Set([
      ...((Array.isArray(svetlanaSourcePnj.identity_keys) ? svetlanaSourcePnj.identity_keys : []) as string[]),
      ...((Array.isArray(svetlanaExistingPnj.identity_keys) ? svetlanaExistingPnj.identity_keys : []) as string[])
    ])
  ];

  const resolveTenTargetId = (sourceId: string) =>
    sourceId === String(COMPENDIUM_TEN_SVETLANA_ARTICLE.id)
      ? svetlana.id
      : crawlerPnjResolvedIds.get(sourceId) ??
        corporationPnjResolvedIds.get(sourceId) ??
        sourceId;

  for (const enrichment of COMPENDIUM_TEN_BACKGROUND_ENRICHMENTS) {
    const sourceTargetId = String(enrichment.targetId ?? "");
    const targetId = resolveTenTargetId(sourceTargetId);
    const target = byId.get(targetId);
    if (!target) throw new Error(`Ten · cible BG absente: ${sourceTargetId} -> ${targetId}`);
    appendTenSections(target, deepClone(enrichment.sections ?? []) as JsonObject[]);
    mergeTenSource(target, String(enrichment.source ?? ""), enrichment.tags ?? []);
  }

  const arkhangel = byId.get(String(COMPENDIUM_TEN_ARKHANGEL_LINK.targetId ?? ""));
  if (!arkhangel) throw new Error("Ten · lien Svetlana/Arkhangel impossible");
  mergeTenMjBlocks(arkhangel, deepClone(COMPENDIUM_TEN_ARKHANGEL_LINK.section) as JsonObject);
  mergeTenSource(arkhangel, String(COMPENDIUM_TEN_ARKHANGEL_LINK.source ?? ""), COMPENDIUM_TEN_ARKHANGEL_LINK.tags ?? []);
  arkhangel.pnj = { ...(arkhangel.pnj ?? {}) };
  svetlana.pnj = { ...(svetlana.pnj ?? {}) };
  arkhangel.pnj.relations = [...new Set([...(arkhangel.pnj.relations ?? []), svetlana.id])];
  svetlana.pnj.relations = [...new Set([...(svetlana.pnj.relations ?? []), arkhangel.id])];
  // Deliberately keep the identities separate: the secret is a protected relation, never a merge key.
  arkhangel.pnj.identity_keys = (arkhangel.pnj.identity_keys ?? []).filter((key: string) => normalizedPnjIdentity(key) !== normalizedPnjIdentity("Svetlana Konstantinovna"));
  svetlana.pnj.identity_keys = (svetlana.pnj.identity_keys ?? []).filter((key: string) => normalizedPnjIdentity(key) !== normalizedPnjIdentity("Arkhangel"));

  byId.set(COMPENDIUM_TEN_PAGE_ARTICLE.id, deepClone(COMPENDIUM_TEN_PAGE_ARTICLE) as Article);
  for (const enrichment of COMPENDIUM_TEN_TRUTH_ENRICHMENTS) {
    const sourceTargetId = String(enrichment.targetId ?? "");
    const targetId = resolveTenTargetId(sourceTargetId);
    const target = byId.get(targetId);
    if (!target) throw new Error(`Ten · cible canonique absente: ${sourceTargetId} -> ${targetId}`);
    mergeTenMjBlocks(target, deepClone(enrichment.section) as JsonObject);
    target.tags = [...new Set([...(target.tags ?? []), "Ten", "Ancre de Vérité"])];
    target.status = "canon_enrichi";
    target.rebuildV2 = true;
  }

  byId.set(COMPENDIUM_VERITE_TEN_CHRONOLOGY_ARTICLE.id, deepClone(COMPENDIUM_VERITE_TEN_CHRONOLOGY_ARTICLE) as Article);
  for (const enrichment of COMPENDIUM_VERITE_TEN_ENRICHMENTS) {
    const sourceTargetId = String(enrichment.targetId ?? "");
    const targetId = resolveTenTargetId(sourceTargetId);
    const target = byId.get(targetId);
    if (!target) throw new Error(`Ten · cible Catastrophes absente: ${sourceTargetId} -> ${targetId}`);
    appendTenSections(target, deepClone(enrichment.sections ?? []) as JsonObject[]);
    mergeTenSource(target, COMPENDIUM_VERITE_TEN_SOURCE, enrichment.tags ?? []);
  }

  const normalizeTenPresentation = (target: Article) => {
    const publicSections: JsonObject[] = [];
    const mjSections: JsonObject[] = [];
    const statsSections: JsonObject[] = [];

    for (const sourceSection of target.sections ?? []) {
      const section = deepClone(sourceSection) as JsonObject;
      const id = normalizedPnjIdentity(String(section?.id ?? ""));
      const title = normalizedPnjIdentity(String(section?.title ?? ""));
      if (id === "profil-statistique" || title === "profil statistique" || title === "statistiques") {
        statsSections.push(section);
      } else if (section?.audience === "mj") {
        mjSections.push(section);
      } else {
        publicSections.push(section);
      }
    }

    target.sections = [...publicSections, ...mjSections, ...statsSections];

    let sawMj = false;
    for (const section of target.sections) {
      const id = normalizedPnjIdentity(String(section?.id ?? ""));
      const title = normalizedPnjIdentity(String(section?.title ?? ""));
      const isStats = id === "profil-statistique" || title === "profil statistique" || title === "statistiques";
      if (section?.audience === "mj" || isStats) sawMj = true;
      else if (sawMj) throw new Error(`Ten · section publique après le MJ: ${target.id} / ${String(section?.id ?? section?.title ?? "?")}`);
    }
    if (statsSections.length && target.sections[target.sections.length - 1] !== statsSections[statsSections.length - 1]) {
      throw new Error(`Ten · statistiques non terminales: ${target.id}`);
    }
  };

  const tenPresentationIds = new Set<string>([
    svetlana.id,
    arkhangel.id,
    ...COMPENDIUM_TEN_BACKGROUND_ENRICHMENTS.map((entry) => resolveTenTargetId(String(entry.targetId ?? ""))),
    ...COMPENDIUM_TEN_TRUTH_ENRICHMENTS.map((entry) => resolveTenTargetId(String(entry.targetId ?? ""))),
    ...COMPENDIUM_VERITE_TEN_ENRICHMENTS.map((entry) => resolveTenTargetId(String(entry.targetId ?? "")))
  ]);
  for (const targetId of tenPresentationIds) {
    const target = byId.get(targetId);
    if (target) normalizeTenPresentation(target);
  }

  const svetlanaPublicSurface = normalizedPnjIdentity(
    JSON.stringify((svetlana.sections ?? []).filter((section) => section?.audience !== "mj"))
  );
  if (
    svetlanaPublicSurface.includes("arkhangel") ||
    svetlanaPublicSurface.includes("mashia") ||
    svetlanaPublicSurface.includes("nom de la verite") ||
    svetlanaPublicSurface.includes("nature reelle")
  ) {
    throw new Error("Ten · fuite publique détectée sur la fiche Svetlana");
  }

  applyCompendiumPnjRepairs(byId);
  consolidateActivePnjSections(byId);
  applyCompendiumPnjStatProfiles(byId);
  applyCorporatePnjStats(byId);
  applyInstitutionPnjStats(byId);
  applyCrawlerStatBatch01(byId);
  applyCrawlerStatBatch02(byId);
  applyMixedPnjStatBatch03(byId);
  applyCivilPnjStatBatch04(byId);
  applyPnjStatBatch05(byId);
  applyPnjStatBatch06(byId);
  applyPnjStatBatch07(byId);
  applyPnjStatBatch08(byId);
  applyPnjStatBatch09(byId);
  applyPnjStatBatch10(byId);
  applyPnjStatBatch11(byId);
  applyPnjStatBatch12(byId);
  applyPnjStatBatch13(byId);
  applyPnjStatBatch14(byId);
  applyPnjStatBatch15(byId);
  applyPnjStatBatch16(byId);
  applyConfirmedPnjRealityAges(byId);
  applyCompendiumPnjTruthProfiles(byId);
  // Final Ten calibration deliberately runs after generic profile passes so no
  // lower-tier batch can downgrade one of the ten canonical figures.
  applyCompendiumTenProfiles(byId, resolveTenTargetId);

  const portraitOnlyLot2 = await readFile(resolve(COMPENDIUM_MEDIA_DIR, "source/portrait-only-lot2-v1.json"), "utf8")
    .then((content) => JSON.parse(content) as { articles: Array<{ id: string; name: string; group: string; visibility: string; realm?: string }> });
  for (const entry of portraitOnlyLot2.articles) {
    if (byId.has(entry.id)) throw new Error(`Portrait transmis : fiche déjà existante ${entry.id}`);
    const faction = entry.realm === "Vérité" ? "Personnages de Vérité" : entry.group === "corporations" ? "Corporations" : "Crawlers & Underlife";
    byId.set(entry.id, {
      id: entry.id, title: entry.name, dataset: "pnj-portraits-lot2",
      category: "Personnages", sourceCategory: entry.realm ?? "Réalité", rebuildV2: true,
      status: "portrait_only", source: `Portrait transmis · lot 2 · ${faction}`,
      ...(entry.visibility === "mj" ? { audience: "mj" } : {}),
      tags: [entry.realm ?? "Réalité", "PNJ", faction, "Portrait seul", "À compléter"],
      pnj: { completeness: "portrait_only", real_name: entry.name,
        nature: "", organisation: "", statut: "", age: "", origine: "" },
      sections: [
        { id: "profil-statistique", title: "Tableau statistique · à compléter", level: 2, blocks: [
          { type: "table", rows: [["Champ", "Valeur"], ["Nom", entry.name],
            ["Nature", "À renseigner"], ["Affiliation", "À renseigner"],
            ["Âge", "À renseigner"], ["Statistiques", "À renseigner"]] }
        ] },
        { id: "dossier-mj", title: "Dossier MJ · à compléter", level: 2, audience: "mj", blocks: [
          { type: "table", rows: [["Champ", "Valeur"], ["Nature", "À renseigner"],
            ["Identité / secret", "À renseigner"], ["Rôle", "À renseigner"]] }
        ] },
        { id: "lore", title: "Lore · à compléter", level: 2, blocks: [] }
      ]
    } as Article);
  }

  const navigation = new Map(
    [
      ...(navigationPayload.entries ?? []),
      ...COMPENDIUM_GUIDE_NAVIGATION,
      ...COMPENDIUM_MOTEUR_V4_NAVIGATION,
      COMPENDIUM_PNJ_TALENTS_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_LORE_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_CORPORATIONS_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_CORPORATIONS_PNJ_NAVIGATION.filter(
        (entry) => corporationPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_REALITE_V9_PEGRE_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_PEGRE_PNJ_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_POLICE_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_POLICE_PNJ_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_GOVERNMENT_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_GOVERNMENT_PNJ_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_AGENCIES_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_AGENCIES_PNJ_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_CRAWLERS_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_CRAWLERS_PNJ_NAVIGATION.filter(
        (entry) => crawlerPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_REALITE_V9_RELIGION_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_RELIGION_PNJ_NAVIGATION.map((entry) => ({
        ...entry,
        id: activeReligionPnjId(entry.id)
      })),
      ...COMPENDIUM_REALITE_V9_CHRISTIANITY_NAVIGATION,
      ...COMPENDIUM_REALITE_V9_RULE_NAVIGATION,
      ...COMPENDIUM_VERITE_V7_LORE_NAVIGATION,
      ...COMPENDIUM_VERITE_V7_RULE_NAVIGATION,
      ...COMPENDIUM_VERITE_V7_KHINAE_LORE_NAVIGATION,
      ...COMPENDIUM_VERITE_V7_KHINAE_RULE_NAVIGATION,
      ...COMPENDIUM_VERITE_V7_MAGE_NAVIGATION,
      ...COMPENDIUM_VERITE_LOGES_MAGES_PNJ_NAVIGATION.filter(
        (entry) => mageLogesPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_TEMPLES_DAEMONIAQUES_PNJ_NAVIGATION.filter(
        (entry) => templesDaemoniaquesPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_TEN_PAGE_NAVIGATION,
      ...COMPENDIUM_TEN_SVETLANA_NAVIGATION.map((entry) => ({
        ...entry,
        id: svetlana.id,
        dataset: svetlana.dataset ?? entry.dataset
      })),
      ...COMPENDIUM_VERITE_TEN_NAVIGATION,
      ...COMPENDIUM_VERITE_VAMPIRE_COURTS_NAVIGATION,
      ...COMPENDIUM_VERITE_VAMPIRE_COURTS_PNJ_NAVIGATION.filter((entry) => vampireCourtPnjResolvedIds.get(entry.id) === entry.id),
      ...COMPENDIUM_VERITE_PELAGES_NAVIGATION,
      ...COMPENDIUM_VERITE_PELAGES_PNJ_NAVIGATION.filter(
        (entry) => pelagePnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_V7_DAEMON_NAVIGATION,
      ...COMPENDIUM_VERITE_V7_ANGELUS_NAVIGATION,
      ...COMPENDIUM_VERITE_ANGELUS_NAVIGATION,
      ...COMPENDIUM_VERITE_ANGELUS_PNJ_NAVIGATION.filter(
        (entry) => angelusPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_V7_ASERYN_NAVIGATION,
      ...COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_NAVIGATION,
      ...COMPENDIUM_VERITE_ASERYN_TERRES_TEMPLES_PNJ_NAVIGATION.filter(
        (entry) => aserynTerresTemplesPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_GRANDS_EXILES_NAVIGATION,
      ...COMPENDIUM_VERITE_GRANDS_EXILES_PNJ_NAVIGATION.filter(
        (entry) => grandsExilesPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_V7_PASS_B_NAVIGATION,
      ...COMPENDIUM_VERITE_HUNTERS_NAVIGATION,
      ...COMPENDIUM_VERITE_HUNTERS_PNJ_NAVIGATION.filter(
        (entry) => hunterPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_FLEAUX_NAVIGATION,
      ...COMPENDIUM_VERITE_FLEAUX_PNJ_NAVIGATION.filter(
        (entry) => fleauxPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_V7_PASS_B_RULE_NAVIGATION,
      ...COMPENDIUM_VERITE_SPECIES_LORE_NAVIGATION,
      ...COMPENDIUM_VERITE_SPECIES_PNJ_NAVIGATION.filter((entry) => byId.has(entry.id)),
      ...COMPENDIUM_VERITE_FANTASTIQUES_NAVIGATION,
      ...COMPENDIUM_VERITE_FANTASTIQUES_PNJ_NAVIGATION.filter((entry) => byId.has(entry.id)),
      ...COMPENDIUM_VERITE_EXTRATERRESTRES_NAVIGATION,
      ...COMPENDIUM_VERITE_EXTRATERRESTRES_PNJ_NAVIGATION.filter(
        (entry) => extraterrestrialPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_GALACTIC_LORE_NAVIGATION,
      ...COMPENDIUM_VERITE_EXTRALS_GROUPS_PNJ_NAVIGATION.filter(
        (entry) => extralsGroupsPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_VERITE_HUMAN_GALACTIC_PNJ_NAVIGATION.filter(
        (entry) => humanGalacticPnjResolvedIds.get(entry.id) === entry.id
      ),
      ...COMPENDIUM_POINTS_RENCONTRE_NAVIGATION,
      ...COMPENDIUM_SHI_QI_NAVIGATION,
      ...COMPENDIUM_POINTS_RENCONTRE_PNJ_NAVIGATION.filter(
        (entry) => pointsRencontrePnjResolvedIds.get(entry.id) === entry.id
      ),
      ...generatedTalentHubs.navigation,
      ...generatedBuilderReferences.navigation,
      ...portraitRefreshNavigation(portraitRefresh),
      ...portraitOnlyLot2.articles.map((entry, index) => ({
        id: entry.id, dataset: "pnj-portraits-lot2", category: "Personnages",
        group: entry.realm === "Vérité" ? "Personnages de Vérité" : entry.group === "corporations" ? "Corporations" : "Crawlers & Underlife",
        groupOrder: entry.realm === "Vérité" ? 45 : 6, subgroup: "Portraits à documenter", subgroupOrder: 98, pageOrder: index + 1
      }))
    ]
      .filter((entry) => entry?.id && byId.has(String(entry.id)))
      .map((entry) => [entry.id, entry as NavigationEntry])
  );

  for (const article of byId.values()) {
    if (article.category === "Réalité" || article.category === "Vérité") {
      for (const illustration of loreIllustrationsByArticle.get(article.id) ?? []) {
        const section = (article.sections ?? []).find((entry: JsonObject) => entry.id === illustration.sectionId);
        if (!section || !Array.isArray(section.blocks) || section.blocks.some((block: JsonObject) => block.src === illustration.src)) continue;
        section.blocks.splice(Math.min(1, section.blocks.length), 0, {
          type: "image", src: illustration.src, alt: illustration.alt,
          caption: illustration.caption, style: illustration.style === "lore-reference" ? "lore-reference" : "lore-illustration"
        });
      }
    }
    for (const diagram of ruleDiagramsByArticle.get(article.id) ?? []) {
      const section = (article.sections ?? []).find((entry: JsonObject) => entry.id === diagram.sectionId);
      if (!section || !Array.isArray(section.blocks) || section.blocks.some((block: JsonObject) => block.src === diagram.src)) continue;
      section.blocks.splice(Math.min(1, section.blocks.length), 0, {
        type: "image", src: diagram.src, mobileSrc: diagram.mobileSrc,
        alt: diagram.alt, caption: diagram.caption, style: "rule-diagram"
      });
    }
    if (article.category === "Augmentations" && Array.isArray(article.catalog?.variants)) {
      const variants = article.catalog.variants as JsonObject[];
      const variantImages = variants.map((variant) => {
        const suffix = variant.generation === 1 || variant.generation === 2 ? `--g${variant.generation}` : "";
        const filename = `${article.id}${suffix}.webp`;
        if (!manualMediaFiles.has(filename)) return null;
        const caption = `${article.title}${variant.generation ? ` — Génération ${variant.generation}` : ""}`;
        const media = { src: `images/manual/${filename}`, alt: caption, caption };
        if (!variant.illustration || isPlaceholderMedia(variant.illustration)) variant.illustration = media;
        return media;
      });
      const preferred = variantImages[variants.findIndex((variant) => variant.generation === 2)]
        ?? variantImages.find(Boolean);
      if (preferred && (!article.illustration || isPlaceholderMedia(article.illustration))) article.illustration = preferred;
      (article.sections ?? []).filter((section) => section.id !== "contexte").forEach((section, index) => {
        const media = variantImages[index];
        if (!media) return;
        const placeholder = section.blocks?.find((block: JsonObject) =>
          block.type === "p" && String(block.style ?? "").includes("illustration-placeholder"));
        if (placeholder) Object.assign(placeholder, { type: "image", src: media.src, alt: media.alt, caption: media.caption });
      });
    }
    const manualImage = `${article.id}.webp`;
    const currentMedia = article.illustration ?? article.image;
    if (manualMediaFiles.has(manualImage) && (!currentMedia || isPlaceholderMedia(currentMedia))) {
      const media = {
        src: `images/manual/${manualImage}`,
        alt: article.title ?? article.id,
        caption: article.title ?? article.id
      };
      if (Object.prototype.hasOwnProperty.call(article, "illustration")) article.illustration = media;
      else article.image = media;
    }

    if (article.id === "bestiaire-v15-delanial-le-faux-septieme-fleau") {
      const media = article.illustration ?? article.image;
      if (media?.src === "images/manual/bestiaire-v15-delanial-le-faux-septieme-fleau.webp") {
        media.src = "images/manual/bestiaire-v15-delanial-pere-de-l-ombre.webp";
      }
    }
    const bestiaryCaption = bestiaryArt.get(article.id);
    const resolvedMedia = article.illustration ?? article.image;
    if (article.category === "Bestiaire" && bestiaryCaption && resolvedMedia?.src === bestiaryCaption.src) {
      resolvedMedia.alt = bestiaryCaption.alt;
      resolvedMedia.caption = bestiaryCaption.caption;
    }

    const gallery = (manualGalleryByArticle.get(article.id) ?? [])
      .map((filename) => ({
        src: `images/manual/${filename}`,
        alt: article.title ?? article.id,
        caption: filename
          .slice(article.id.length + 2, -5)
          .replace(/[-_]+/g, " ")
          .replace(/^./, (value) => value.toUpperCase())
      }));
    if (gallery.length) article.gallery = [...(article.gallery ?? []), ...gallery];
    const portraits = portraitsByArticle.get(article.id) ?? [];
    const replacement = [...portraits].reverse().find((portrait) => portrait.lot === "lot2");
    const preferred = replacement ?? portraits.find((portrait) => portrait.lot === "lot1") ?? portraits[0];
    if (preferred) {
      const media = { src: preferred.src, alt: article.title ?? article.id,
        caption: preferred.lot === "lot2" ? "Portrait retravaillé · lot 2" : "Portrait original · lot 1" };
      const currentImage = article.image?.src;
      if (currentImage?.includes("images/portraits/lot-1/") || !article.image && !article.illustration && !article.pnj?.portrait) article.image = media;
      if (article.pnj?.portrait?.includes("images/portraits/lot-1/") && preferred.lot === "lot2") article.pnj.portrait = preferred.src;
    }
    for (const portrait of portraits) {
      if (portrait.src === article.image?.src || portrait.src === article.illustration?.src || portrait.src === article.pnj?.portrait) continue;
      if ((article.gallery ?? []).some((media: JsonObject) => media.src === portrait.src)) continue;
      article.gallery = [...(article.gallery ?? []), { src: portrait.src, alt: article.title ?? article.id,
        caption: portrait.lot === "lot1" ? "Portrait original · lot 1" : "Portrait retravaillé · lot 2" }];
    }

    applyPortraitOverrides(article, overrideByArticle.get(article.id) ?? []);

    article.title = ARTICLE_TITLE_FIXES[article.id] ?? article.title;
    article.sourceCategory = article.sourceCategory ?? article.category;

    const navEntry = navigation.get(article.id);
    article.category = navEntry?.category ?? displayCategory(article);
    if (navEntry) {
      article.navigation = {
        group: navEntry.group ?? "",
        groupOrder: navEntry.groupOrder ?? 0,
        subgroup: navEntry.subgroup ?? "",
        subgroupOrder: navEntry.subgroupOrder ?? 0,
        pageOrder: navEntry.pageOrder ?? 0
      };
    }

    applyNavigationTaxonomy(article, navEntry);
    applyTargetedEditorialCorrections(article);
    applyLoreQualityCleanup(article);
    article.manufacturer = manufacturerFor(article);
    const corporatePage = corporationBranding.articles[article.id];
    if (corporatePage) {
      if (corporatePage.logo) article.brandLogo = {
        src: corporatePage.logo, alt: `Logo de ${article.title ?? corporatePage.name}`
      };
      const branches = article.sections?.find((section) => section.id === "branches");
      for (const chart of corporatePage.charts ?? []) {
        if (!branches || branches.blocks?.some((block: JsonObject) => block.src === chart.src)) continue;
        branches.blocks ??= [];
        branches.blocks.splice(Math.min(1, branches.blocks.length), 0, {
          type: "image", style: "corporation-org-chart", src: chart.src,
          alt: `Organigramme de ${article.title ?? corporatePage.name}`,
          caption: `Organigramme de ${article.title ?? corporatePage.name} · d’après le document source`
        });
      }
    }
    if (article.dataset === "equipement" || article.dataset === "verite-catalogue") {
      const explicitSlug = weaponBrandLinks.equipmentById[article.id];
      const slug = explicitSlug ?? corporationByManufacturer[String(article.manufacturer ?? "")];
      const corporationId = slug ? corporationIdFor(slug) : "";
      const corporation = corporationBranding.articles[corporationId];
      if (corporation && byId.has(corporationId)) {
        if (!article.manufacturer && explicitSlug) article.manufacturer = manufacturerByCorporation[slug] ?? corporation.name;
        article.brandCorporationId = corporationId;
        if (corporation.logo) article.brandLogo = {
          src: corporation.logo, alt: `Logo de ${corporation.name}`
        };
      }
      if (article.manufacturer === "Owl") article.brandLogo = {
        src: "images/corporations/owl-logo.webp", alt: "Logo d’Owl Corporation"
      };
      if (article.manufacturer === "Raven-Sehdia") {
        article.brandLogo = {
          src: "images/corporations/raven-industries-logo.webp",
          alt: "Logo de Raven Industries, cofabricant Raven–Sehdia"
        };
        article.brandCorporationId = "realite-v9-corporation-raven-industries-corporation";
        article.brandMarks = [
          { ...article.brandLogo, corporationId: article.brandCorporationId },
          { src: "images/corporations/sehdia-logo.webp", alt: "Logo de Sehdia, cofabricant Raven–Sehdia" }
        ];
      }
      if (article.manufacturer === "Raven-Sunways") {
        article.brandLogo = {
          src: "images/corporations/raven-industries-logo.webp",
          alt: "Logo de Raven Industries, cofabricant Raven–Sunways"
        };
        article.brandCorporationId = "realite-v9-corporation-raven-industries-corporation";
        article.brandMarks = [
          { ...article.brandLogo, corporationId: article.brandCorporationId },
          { src: "images/corporations/sunways-logo.webp", alt: "Logo de Sunways, cofabricant Raven–Sunways",
            corporationId: "realite-v9-corporation-sunways-corporation" }
        ];
      }
      if (NORTH_KOREAN_EQUIPMENT_IDS.has(article.id)) article.brandLogo = {
        src: "images/corporations/north-korean-armaments-logo.webp",
        alt: "Emblème des armes nord-coréennes"
      };
    }
    const refreshedPortrait = refreshedPortraitsById.get(article.id);
    if (refreshedPortrait) applyRefreshedPortrait(article, refreshedPortrait);
    // Lot 2 replaces lot 1 even on articles without a lot 3 refresh.
    const selectedLot = Number(String(article.image?.src ?? article.pnj?.portrait ?? "")
      .match(/^images\/portraits\/lot-(\d+)\//)?.[1] ?? 0);
    if (selectedLot > 1 && article.gallery?.length) article.gallery = article.gallery.filter(
      (media: JsonObject) => {
        const lot = Number(String(media.src ?? "").match(/^images\/portraits\/lot-(\d+)\//)?.[1] ?? 0);
        return !lot || lot >= selectedLot;
      });
    article.__searchText = norm(flattenText(article));
  }

  const legacyRows = await pool.query<{ articleId: string }>(
    `SELECT article_id AS "articleId"
     FROM compendium_legacy_articles`
  );
  let legacyIds = new Set(legacyRows.rows.map((row) => row.articleId));

  // One-time cut-over: snapshot every article that exists at deployment time,
  // except Equipment and Bestiary. Future pages are not automatically archived.
  if (!legacyIds.size) {
    const initialLegacyIds = [...byId.values()]
      .filter((article) => !PROTECTED_REBUILD_CATEGORIES.has(String(article.category ?? "")))
      .filter((article) => article.rebuildV2 !== true)
      .map((article) => article.id);

    if (initialLegacyIds.length) {
      await pool.query(
        `INSERT INTO compendium_legacy_articles (article_id)
         SELECT unnest($1::text[])
         ON CONFLICT (article_id) DO NOTHING`,
        [initialLegacyIds]
      );
      legacyIds = new Set(initialLegacyIds);
    }
  }

  // The audited OLD corpus is retired from every reading/editorial surface.
  // Keep the snapshot as tombstones: erasing it would archive newer custom pages
  // at the next boot. Source imports above still supply rebuilt V2 profiles.
  const retiredIds = new Set(legacyIds);
  for (const article of byId.values()) {
    const retired = article.category === LEGACY_CATEGORY ||
      (legacyIds.has(article.id) && article.rebuildV2 !== true);
    if (!retired) {
      retiredIds.delete(article.id);
      continue;
    }
    retiredIds.add(article.id);
    byId.delete(article.id);
    editorBaseById.delete(article.id);
    navigation.delete(article.id);
  }

  // Reviewed Fléau rules: link the procedure actually invoked by each paragraph.
  // Keep the six Sources distinct; their similar wording does not make their
  // impulse or Rupture rules interchangeable.
  for (const source of ["vhodhal", "vaagor", "sharith", "vhadhi", "shaoggith", "thul"]) {
    const article = byId.get(`regles-verite-v7-fleau-${source}`);
    if (!article) continue;
    for (const section of article.sections ?? []) {
      if (section.id === "progression") {
        const paragraph = section.blocks?.find((block: JsonObject) => block.type === "p" && String(block.text).startsWith("Les Dons suivent"));
        if (paragraph && typeof paragraph.text === "string") {
          paragraph.text = paragraph.text
            .replace("la profondeur Marqué, Envahi puis Au bord", "[la profondeur Marqué, Envahi puis Au bord](/compendium?article=regles-verite-v7-corruption-integrite-bascule#wiki-section-profondeur)")
            .replace("les règles communes de Souillure", "[les règles communes de Souillure](/compendium?article=regles-verite-v7-corruption-integrite-bascule#wiki-section-souillure)");
        }
      }
      if (section.id === "rupture") {
        const paragraph = section.blocks?.find((block: JsonObject) => block.type === "p" && typeof block.text === "string");
        if (paragraph && typeof paragraph.text === "string") {
          paragraph.text = paragraph.text.replace(/\bLa Bascule\b|\bLa Rupture\b/, (label: string) =>
            `[${label}](/compendium?article=regles-verite-v7-corruption-integrite-bascule#wiki-section-bascule)`);
        }
      }
    }
  }

  applyReviewedRuleTaxonomy(byId);
  repairReviewedAserynOverview(byId);
  applyReviewedLoreTaxonomy(byId);
  applyReviewedCatalogueBatch01(byId);
  applyReviewedCatalogueBatch02(byId);
  applyReviewedCatalogueBatch03(byId);
  applyReviewedCatalogueBatch04(byId);
  applyReviewedCatalogueBatch05(byId);
  applyReviewedCatalogueBatch06(byId);
  restoreArmorProperties(byId);

  // Preserve removed truth labels for the GM. Public article serialization
  // strips secretTags, including in search and navigation responses.
  for (const entry of [
    ...REVIEWED_CATALOGUE_BATCH_01_TAGS, ...REVIEWED_CATALOGUE_BATCH_02_TAGS,
    ...REVIEWED_CATALOGUE_BATCH_03_TAGS, ...REVIEWED_CATALOGUE_BATCH_04_TAGS,
    ...REVIEWED_CATALOGUE_BATCH_05_TAGS, ...REVIEWED_CATALOGUE_BATCH_06_TAGS
  ]) {
    const article = byId.get(entry.articleId);
    if (!article || (article.category !== "Personnages" && article.category !== "Bestiaire")) continue;
    const removed = entry.previousTags.filter((tag: string) => !entry.tags.includes(tag));
    if (removed.length) article.secretTags = [...new Set([...(article.secretTags ?? []), ...removed])];
  }

  const deletedArticles = await pool.query<{ articleId: string }>(
    `SELECT article_id AS "articleId" FROM compendium_deleted_articles`
  );
  for (const { articleId } of deletedArticles.rows) {
    byId.delete(articleId);
    navigation.delete(articleId);
    retiredIds.add(articleId);
  }
  // The original external image host cannot enforce our MJ permissions.
  // Serve these historical PNJ portraits from our own protected media route.
  const legacyPortraits = JSON.parse(await readFile(
    resolve(COMPENDIUM_MEDIA_DIR, "source/portrait-legacy-mirrors-v1.json"), "utf8"
  )) as { items: Array<{ source: string; src: string }> };
  const localPortraits = new Map(legacyPortraits.items.map(({ source, src }) => [source, src]));
  for (const article of byId.values()) {
    if (article.category !== "Personnages") continue;
    for (const media of [article.image, article.illustration, ...(article.gallery ?? [])]) {
      if (media?.src && localPortraits.has(media.src)) media.src = localPortraits.get(media.src)!;
    }
    const portrait = article.pnj?.portrait;
    if (portrait && localPortraits.has(portrait)) article.pnj!.portrait = localPortraits.get(portrait)!;
  }
  // Published wiki edits can replace article media after the initial manifest pass.
  // Apply admin decisions again before deriving the public corpus.
  for (const article of byId.values()) {
    applyPortraitOverrides(article, overrideByArticle.get(article.id) ?? []);
  }
  applyApprovedPnjMerges(byId);
  for(const alias of Object.keys(APPROVED_PNJ_ALIASES))navigation.delete(alias);
  // Site d'essai (CONTENT_SOURCE=db) : les articles de la base font foi.
  const content = await syncArticlesWithContent(byId, isMjOnlyArticle);
  if (content) {
    for (const id of navigation.keys()) if (!byId.has(id)) navigation.delete(id);
    console.log(`Compendium lu dans les tables de contenu : ${content.loaded} articles publiés${content.seeded ? ` (${content.seeded} versés au premier démarrage)` : ""}.`);
    const titles: Record<string, string> = {};
    for (const [id, entry] of navigation) if (entry.displayTitle) titles[id] = entry.displayTitle;
    await saveContentNavigationTitles(titles);
  }
  return deriveCorpus({
    manifest, byId, navigation, retiredIds, editorBaseById, overrideSummary,
    databaseEditSummary: { applied: databaseEditApplied, conflicts: databaseEditConflicts }
  });
}

/** Vues de lecture, index et décomptes, à partir des articles retenus. */
function deriveCorpus({ manifest, byId, navigation, retiredIds, editorBaseById, overrideSummary, databaseEditSummary }: {
  manifest: Manifest;
  byId: Map<string, Article>;
  navigation: Map<string, NavigationEntry>;
  retiredIds: Set<string>;
  editorBaseById: Map<string, { hash: string; article: Article }>;
  overrideSummary: Corpus["overrideSummary"];
  databaseEditSummary: Corpus["databaseEditSummary"];
}): Corpus {
  const articles = [...byId.values()].sort(compareArticles);
  refreshPublicArticleIds(articles);
  // Une page enregistrée depuis l'éditeur n'a plus son index : sans lui, la recherche du MJ ne la trouvait pas.
  for (const article of articles) article.__searchText = norm(flattenText(article));
  const publicArticles = articles.map((article) => audienceCopy(article, false)).filter((article): article is Article => article !== null);
  const publicById = new Map(publicArticles.map((article) => [article.id, article]));
  const truthArticles = articles.map((article) => audienceCopy(article, true)).filter((article): article is Article => article !== null);
  const truthById = new Map(truthArticles.map((article) => [article.id, article]));
  const wikiIndexCompact = articles
    .filter((article) => article.category !== LEGACY_CATEGORY)
    .map((article) => {
      const navigation = article.navigation as JsonObject | undefined;
      return {
        id: article.id,
        title: article.title ?? article.id,
        category: article.category ?? "",
        dataset: article.dataset ?? "",
        group: navigation?.group ?? "",
        subgroup: navigation?.subgroup ?? "",
        manufacturer: String(article.manufacturer ?? "")
      };
    });

  const counts = new Map<string, number>();
  for (const article of articles) {
    if (article.category) counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
  }

  const categories = [
    ...CATEGORY_ORDER.filter((name) => counts.has(name)),
    ...[...counts.keys()].filter((name) => !CATEGORY_ORDER.includes(name)).sort((a, b) => a.localeCompare(b, "fr"))
  ].map((name) => ({ name, count: counts.get(name) ?? 0 }));

  const manufacturerCounts = new Map<string, number>();
  for (const article of articles) {
    const manufacturer = String(article.manufacturer ?? "");
    if (!manufacturer) continue;
    manufacturerCounts.set(manufacturer, (manufacturerCounts.get(manufacturer) ?? 0) + 1);
  }
  const manufacturers = [...manufacturerCounts.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, "fr"));

  return {
    manifest,
    articles,
    publicArticles,
    truthArticles,
    byId,
    publicById,
    truthById,
    wikiIndexCompact,
    editorBaseById,
    retiredIds,
    navigation,
    categories,
    manufacturers,
    overrideSummary,
    databaseEditSummary
  };
}

function getCorpus(): Promise<Corpus> {
  if (!corpusPromise) {
    const loading = loadCorpus().catch((cause) => {
      if (corpusPromise === loading) corpusPromise = null;
      throw cause;
    });
    corpusPromise = loading;
  }
  return corpusPromise;
}

// A newly published custom page has no static corpus transforms to rerun.
// Install it in the live snapshot immediately: rebuilding thousands of source
// pages on the event loop blocked every concurrent request for several seconds.
function addPublishedCustomArticle(corpus: Corpus, base: Article, draft: Article): void {
  const article = editableArticle(base, draft);
  article.__customWikiPage = true;
  article.__wikiPublishedEdit = true;
  article.category = displayCategory(article);
  article.manufacturer = manufacturerFor(article);
  article.__searchText = norm(flattenText(article));
  const publicArticle = audienceCopy(article, false);
  const truthArticle = audienceCopy(article, true);

  const articles = [...corpus.articles, article].sort(compareArticles);
  const publicArticles = publicArticle
    ? [...corpus.publicArticles, publicArticle].sort(compareArticles)
    : corpus.publicArticles;
  const truthArticles = truthArticle
    ? [...corpus.truthArticles, truthArticle].sort(compareArticles)
    : corpus.truthArticles;
  const byId = new Map(corpus.byId).set(article.id, article);
  const publicById = new Map(corpus.publicById);
  if (publicArticle) publicById.set(publicArticle.id, publicArticle);
  const truthById = new Map(corpus.truthById);
  if (truthArticle) truthById.set(truthArticle.id, truthArticle);
  const categories = corpus.categories.map((entry) => ({ ...entry }));
  const category = categories.find((entry) => entry.name === article.category);
  if (category) category.count += 1;
  else categories.push({ name: article.category, count: 1 });
  const wikiIndexCompact = [...corpus.wikiIndexCompact, {
    id: article.id, title: article.title ?? article.id, category: article.category ?? "",
    dataset: article.dataset ?? "", group: "", subgroup: "", manufacturer: article.manufacturer ?? ""
  }];
  corpusPromise = Promise.resolve({
    ...corpus, articles, publicArticles, truthArticles, byId, publicById, truthById, categories,
    wikiIndexCompact,
    editorBaseById: new Map(corpus.editorBaseById).set(article.id, {
      hash: articleHash(base), article: deepClone(base)
    }),
    databaseEditSummary: { ...corpus.databaseEditSummary, applied: corpus.databaseEditSummary.applied + 1 }
  });
}

export async function getCompendiumQualityCorpus() {
  const corpus = await getCorpus();
  return {
    articles: corpus.articles,
    publicArticles: corpus.publicArticles,
    navigationIds: [...corpus.navigation.keys()],
    databaseEditSummary: corpus.databaseEditSummary,
    overrideSummary: corpus.overrideSummary
  };
}

export async function preloadCompendium(): Promise<void> {
  const started = performance.now();
  const corpus = await getCorpus();
  const elapsed = Math.round(performance.now() - started);
  console.info(
    `Compendium preloaded: ${corpus.articles.length} articles in ${elapsed} ms`
  );
}

function navSort(article: Article): [number, number, number, string] {
  const navigation = article.navigation as JsonObject | undefined;
  return [
    Number(navigation?.groupOrder ?? 9999),
    Number(navigation?.subgroupOrder ?? 9999),
    Number(navigation?.pageOrder ?? 9999),
    article.title ?? article.id
  ];
}

function compareArticles(a: Article, b: Article): number {
  const left = navSort(a);
  const right = navSort(b);
  for (let index = 0; index < 3; index += 1) {
    const difference = Number(left[index]) - Number(right[index]);
    if (difference) return difference;
  }
  return String(left[3]).localeCompare(String(right[3]), "fr", {
    numeric: true,
    sensitivity: "base"
  });
}

function searchScore(article: Article, query: string): number {
  if (!query) return 0;
  const title = norm(article.title);
  const q = norm(query);
  let score = 0;
  if (title === q) score += 1000;
  else if (title.startsWith(q)) score += 500;
  else if (title.includes(q)) score += 250;

  // Truth names belong only to the MJ corpus. A match on the identity itself
  // should rank ahead of another dossier that merely mentions that identity.
  const truthName = norm(article.pnj?.nom_verite ?? "");
  if (truthName === q) score += 900;
  else if (truthName && truthName.includes(q)) score += 400;

  const tags = norm((article.tags ?? []).join(" "));
  if (tags.includes(q)) score += 100;

  const navigation = article.navigation as JsonObject | undefined;
  if (norm(`${navigation?.group ?? ""} ${navigation?.subgroup ?? ""}`).includes(q)) score += 80;

  return score;
}

function searchItem(article: Article, query: string) {
  const navigation = article.navigation as JsonObject | undefined;
  return {
    id: article.id,
    title: article.title ?? article.id,
    category: article.category ?? "",
    dataset: article.dataset ?? "",
    source: article.source ?? "",
    status: article.status ?? "",
    group: navigation?.group ?? "",
    subgroup: navigation?.subgroup ?? "",
    tags: article.tags ?? [],
    truthTags: article.secretTags ?? [],
    manufacturer: String(article.manufacturer ?? ""),
    edited: Boolean(article.__editorialOverride),
    snippet: articleSnippet(article, query)
  };
}

async function loadUserLibrary(userId: string, corpus: Corpus, includeMj: boolean) {
  const [favoriteRows, collectionRows, itemRows, historyRows] = await Promise.all([
    pool.query<{ articleId: string }>(
      `SELECT article_id AS "articleId"
       FROM compendium_favorites
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [userId]
    ),
    pool.query<{
      id: string;
      name: string;
      createdAt: string;
      updatedAt: string;
    }>(
      `SELECT
         id,
         name,
         created_at::text AS "createdAt",
         updated_at::text AS "updatedAt"
       FROM compendium_collections
       WHERE owner_id = $1
       ORDER BY updated_at DESC, name ASC`,
      [userId]
    ),
    pool.query<{ collectionId: string; articleId: string }>(
      `SELECT
         i.collection_id AS "collectionId",
         i.article_id AS "articleId"
       FROM compendium_collection_items i
       JOIN compendium_collections c ON c.id = i.collection_id
       WHERE c.owner_id = $1
       ORDER BY i.created_at DESC`,
      [userId]
    ),
    pool.query<{ articleId: string; viewedAt: string; viewCount: number }>(
      `SELECT
         article_id AS "articleId",
         viewed_at::text AS "viewedAt",
         view_count AS "viewCount"
       FROM compendium_history
       WHERE user_id = $1
       ORDER BY viewed_at DESC
       LIMIT 50`,
      [userId]
    )
  ]);

  // Même vue que la lecture d'une page : une page MJ ou Vérité mise en favori
  // (ou dans l'historique) par quelqu'un qui n'y a pas accès n'apparaît pas.
  const view = await readerView(corpus, { id: userId }, includeMj);
  const visibleItem = (id: string) => {
    const canonicalId = MERGED_PNJ_ALIAS_IDS[id] ?? id;
    const article = includeMj
      ? corpus.byId.get(canonicalId)
      : view.byId.get(publicArticleId(canonicalId));
    if (!article || article.category === LEGACY_CATEGORY) return null;
    return searchItem(includeMj ? articleForAudience(article, true) : article, "");
  };

  const favorites = favoriteRows.rows.map((row) => row.articleId).filter((id) => visibleItem(id));
  const favoriteItems = favorites
    .map(visibleItem)
    .filter((article): article is ReturnType<typeof searchItem> => Boolean(article));

  const idsByCollection = new Map<string, string[]>();
  for (const row of itemRows.rows) {
    const ids = idsByCollection.get(row.collectionId) ?? [];
    ids.push(row.articleId);
    idsByCollection.set(row.collectionId, ids);
  }

  const collections = collectionRows.rows.map((collection) => {
    const articleIds = (idsByCollection.get(collection.id) ?? []).filter((id) => visibleItem(id));
    return {
      ...collection,
      articleIds,
      items: articleIds
        .map(visibleItem)
        .filter((article): article is ReturnType<typeof searchItem> => Boolean(article))
    };
  });

  const recentItems = historyRows.rows
    .map((row) => {
      const item = visibleItem(row.articleId);
      return item ? { ...item, viewedAt: row.viewedAt, viewCount: row.viewCount } : null;
    })
    .filter((item): item is ReturnType<typeof searchItem> & { viewedAt: string; viewCount: number } => Boolean(item));

  return { favorites, favoriteItems, collections, recentItems };
}

async function ownedCollection(collectionId: string, userId: string): Promise<boolean> {
  const result = await pool.query(
    `SELECT 1
     FROM compendium_collections
     WHERE id = $1 AND owner_id = $2`,
    [collectionId, userId]
  );
  return Boolean(result.rowCount);
}

export async function registerCompendiumRoutes(app: FastifyInstance) {
  await registerCanonicalNpcGenerator(app);
  // PNJ proposés par les joueurs : « publié » = la page validée est au Compendium public.
  await registerNpcProposalRoutes(app, async (articleId) => (await getCorpus()).publicById.has(articleId));
  // Site d'essai : les articles s'éditent dans Directus. L'ancien éditeur écrirait
  // dans des tables que le compendium ne lit plus ; ses écritures sont refusées.
  // Aperçu de lien (06/11) : Discord, WhatsApp, Messenger… lisent cette page à la
  // place de l'application (Caddy la leur sert pour /compendium?article=…). Seul
  // ce qu'un visiteur sans compte peut lire y figure : jamais la Vérité ni le MJ.
  app.get<{ Querystring: { article?: string } }>("/api/compendium/share", async (request, reply) => {
    const host = ["terra-umbra.fr", "dev.terra-umbra.fr"].includes(request.hostname) ? request.hostname : "terra-umbra.fr";
    const origin = `https://${host}`;
    const id = String(request.query.article ?? "").trim().slice(0, 240);
    const corpus = await getCorpus();
    const view = await readerView(corpus, null, false);
    const article = id ? view.byId.get(publicArticleId(MERGED_PNJ_ALIAS_IDS[id] ?? id)) : undefined;
    const card = shareCard(article, origin, id);
    return reply.type("text/html; charset=utf-8").header("Cache-Control", "public, max-age=600").send(card);
  });

  app.get("/api/compendium/meta", async () => {
    const corpus = await getCorpus();
    return {
      version: corpus.manifest.version,
      bestiaryBalanceVersion: BESTIARY_BALANCE_VERSION,
      generated: corpus.manifest.generated ?? null,
      total: corpus.articles.length,
      archivedTotal: 0,
      expectedTotal: null,
      categories: corpus.categories,
      manufacturers: corpus.manufacturers,
      overrides: corpus.overrideSummary,
      databaseEdits: corpus.databaseEditSummary
    };
  });

  app.get<{
    Querystring: { compact?: string };
  }>("/api/compendium/wiki-index", async (request) => {
    const corpus = await getCorpus();
    const user = await currentUser(request);
    const includeMj = canReadMj(user?.role);
    const view = await readerView(corpus, user, includeMj);
    if (request.query.compact === "1") {
      if (includeMj) return { entries: corpus.wikiIndexCompact };
      return {
        entries: [...view.byId.values()]
          .filter((article) => article.category !== LEGACY_CATEGORY)
          .map((article) => {
            const navigation = article.navigation as JsonObject | undefined;
            return {
              id: article.id,
              title: article.title ?? article.id,
              category: article.category ?? "",
              dataset: article.dataset ?? "",
              group: navigation?.group ?? "",
              subgroup: navigation?.subgroup ?? "",
              manufacturer: String(article.manufacturer ?? "")
            };
          })
      };
    }
    const articles = view.articles
      .filter((article) => article.category !== LEGACY_CATEGORY);
    return {
      entries: articles.map((article) => {
        const navigation = article.navigation as JsonObject | undefined;
        return {
          id: article.id,
          title: article.title ?? article.id,
          category: article.category ?? "",
          dataset: article.dataset ?? "",
          group: navigation?.group ?? "",
          subgroup: navigation?.subgroup ?? "",
          manufacturer: String(article.manufacturer ?? ""),
          snippet: wikiPreviewText(article),
          media: article.illustration ?? article.image ?? null
        };
      })
    };
  });

  app.get<{
    Params: { id: string };
    Querystring: { section?: string };
  }>("/api/compendium/wiki-preview/:id", async (request, reply) => {
    const id = request.params.id.trim();
    if (!id || id.length > 240) return bad(reply, "invalid_compendium_article_id");

    const corpus = await getCorpus();
    const user = await currentUser(request);
    const includeMj = canReadMj(user?.role);
    const canonicalId = MERGED_PNJ_ALIAS_IDS[id] ?? id;
    const view = await readerView(corpus, user, includeMj);
    const resolved = includeMj
      ? corpus.byId.get(PROTECTED_ARTICLE_SOURCE_IDS[canonicalId] ?? canonicalId)
      : view.byId.get(publicArticleId(canonicalId));
    const article = resolved ? approvedAliasArticle(resolved,id) : undefined;
    if (!article) return reply.code(404).send({ error: "compendium_article_not_found" });

    const sectionId = String(request.query.section ?? "").trim();
    if (sectionId.length > 240) return bad(reply, "invalid_compendium_section_id");
    const sections = article.sections ?? [];
    const section = sectionId && (sections.find((item) => String(item?.id ?? "") === sectionId) ||
      sections.find((item, index) => {
        const name = String(item?.id ?? "").replace(/[^a-zA-Z0-9_-]+/g, "-") || String(index + 1);
        const previous = sections.slice(0, index).filter((earlier, earlierIndex) =>
          (String(earlier?.id ?? "").replace(/[^a-zA-Z0-9_-]+/g, "-") || String(earlierIndex + 1)) === name
        ).length;
        return `wiki-section-${name}${previous ? `--${previous + 1}` : ""}` === sectionId;
      }));
    if (sectionId && !section) return reply.code(404).send({ error: "compendium_section_not_found" });
    const sectionArticle = section ? { ...article, sections: [section] } : article;

    return {
      id: article.id,
      sectionId: section ? String(section.id ?? sectionId) : undefined,
      sectionTitle: section ? String(section.title ?? "") : undefined,
      snippet: section ? wikiPreviewText(sectionArticle, 360, includeMj) || String(section.title ?? "") : wikiPreviewText(article),
      media: article.illustration ?? article.image ?? null
    };
  });

  app.get<{
      Querystring: {
      q?: string;
      category?: string;
      group?: string;
      dataset?: string;
      manufacturer?: string;
      limit?: string;
      offset?: string;
    };
  }>("/api/compendium/search", async (request) => {
    const corpus = await getCorpus();
    const user = await currentUser(request);
    // Reading an editor dossier and searching the whole occult corpus are
    // distinct permissions. Administrators retain the GM search capability.
    const includeMj = user?.role === "gm" || user?.role === "admin";
    const query = String(request.query.q ?? "").trim();
    const tagSyntax = /(?:^|\s)tag:(?:"([^"]+)"|(\S+))/gi;
    const tagTerms = [...query.matchAll(tagSyntax)].map((match) => norm(match[1] ?? match[2])).filter(Boolean);
    const normalizedQuery = norm(query.replace(tagSyntax, " "));
    const category = String(request.query.category ?? "").trim();
    const group = String(request.query.group ?? "").trim();
    const dataset = String(request.query.dataset ?? "").trim();
    const manufacturer = String(request.query.manufacturer ?? "").trim();
    const limit = Math.min(100, Math.max(1, Number.parseInt(request.query.limit ?? "40", 10) || 40));
    const offset = Math.max(0, Number.parseInt(request.query.offset ?? "0", 10) || 0);
    const tokens = normalizedQuery.split(" ").filter(Boolean);

    let rows = (await readerView(corpus, user, includeMj)).articles;
    if (category) rows = rows.filter((article) => article.category === category);
    if (group) rows = rows.filter((article) => {
      const nav=article.navigation as JsonObject|undefined;
      let label=String(nav?.group??'Autres'),subgroup=String(nav?.subgroup??'');
      if(article.category==='Équipement & Objets'){
        const prefix=subgroup.split(' — ')[0];
        if((label==='Équipement de Réalité'||label==='Objets de Vérité')&&subgroup.includes(' — '))label=prefix;
        else if(label==='Augmentations'&&subgroup.includes(' — '))label=`Augmentations · ${prefix}`;
      }
      return label===group;
    });
    if (dataset) rows = rows.filter((article) => article.dataset === dataset);
    if (manufacturer) {
      const normalizedManufacturer = norm(manufacturer);
      rows = rows.filter((article) => norm(article.manufacturer) === normalizedManufacturer);
    }
    if (tagTerms.length) {
      rows = rows.filter((article) => {
        const tags = [...(article.tags ?? []), ...(includeMj ? article.secretTags ?? [] : [])]
          .map((tag) => norm(tag));
        return tagTerms.every((term) => tags.some((tag) => tag.includes(term)));
      });
    }
    if (tokens.length) {
      rows = rows.filter((article) => {
        const searchable = String(article.__searchText ?? "");
        return tokens.every((token) => searchable.includes(token));
      });
    }

    if (normalizedQuery) {
      // Calculate each score once; sort comparisons must not repeatedly normalize
      // the same titles, tags and private identities across thousands of rows.
      rows = rows.map(article => ({article, score: searchScore(article, query)}))
        .sort((a, b) => b.score - a.score || compareArticles(a.article, b.article))
        .map(row => row.article);
    }

    const total = rows.length;
    return {
      q: query,
      category,
      group,
      dataset,
      manufacturer,
      total,
      offset,
      limit,
      items: rows.slice(offset, offset + limit).map((article) => searchItem(article, query))
    };
  });


  app.get<{
    Querystring: { q?: string; maxTier?: string; minTier?: string };
  }>("/api/compendium/contact-npcs", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const maximum = String(request.query.maxTier ?? "elite");
    const ranks: Record<string, number> = {
      sbire: 0,
      lambda: 1,
      entraine: 2,
      elite: 3,
      "haute-elite": 4,
      heroique: 5,
      legendaire: 6,
      superieur: 7
    };
    if (!(maximum in ranks)) return bad(reply, "invalid_npc_contact_tier");
    const minimum = String(request.query.minTier ?? "sbire");
    if (!(minimum in ranks) || ranks[minimum] > ranks[maximum]) return bad(reply, "invalid_npc_contact_tier");
    const query = norm(String(request.query.q ?? "").trim());
    const corpus = await getCorpus();
    const rows = corpus.publicArticles
      .filter((article) => article.category === "Personnages")
      .map((article) => {
        const sourceId = PROTECTED_ARTICLE_SOURCE_IDS[article.id] ?? article.id;
        const source = corpus.byId.get(MERGED_PNJ_ALIAS_IDS[sourceId] ?? sourceId);
        const tierId = String(
          source?.__npcTier ?? source?.pnj?.generator_profile?.tierId ?? article.__npcTier ?? ""
        );
        return { article, tierId };
      })
      .filter(({ article, tierId }) =>
        tierId in ranks && ranks[tierId] >= ranks[minimum] && ranks[tierId] <= ranks[maximum] &&
        (!query || String(article.__searchText ?? "").includes(query))
      )
      .sort((left, right) => compareArticles(left.article, right.article));

    const labels: Record<string, string> = {
      sbire: "Sbire",
      lambda: "Ennemi lambda",
      entraine: "Entraîné",
      elite: "Élite",
      "haute-elite": "Haute élite",
      heroique: "Héroïque",
      legendaire: "Légendaire",
      superieur: "Supérieur"
    };
    return {
      total: rows.length,
      items: rows.map(({ article, tierId }) => ({
        articleId: article.id,
        title: String(article.title ?? article.id),
        tierId,
        tierLabel: labels[tierId],
        snippet: String(searchItem(article, "").snippet ?? "")
      }))
    };
  });

  app.get("/api/compendium/onboarding", async () => {
    const corpus = await getCorpus();
    const exists = (id?: string) => {
      if (!id) return false;
      const article = corpus.byId.get(id);
      return Boolean(article && article.category !== LEGACY_CATEGORY);
    };
    const activeCategories = new Set(
      corpus.articles
        .filter((article) => article.category !== LEGACY_CATEGORY)
        .map((article) => String(article.category ?? ""))
        .filter(Boolean)
    );
    const sanitizeNature = (item: JsonObject) => {
      const rulesId = exists(String(item.rulesId ?? "")) ? String(item.rulesId) : undefined;
      const loreId = exists(String(item.loreId ?? "")) ? String(item.loreId) : undefined;
      return rulesId || loreId ? { ...deepClone(item), rulesId, loreId } : null;
    };
    return {
      ...deepClone(COMPENDIUM_PLAYER_START),
      basics: COMPENDIUM_PLAYER_START.basics.filter((item) => exists(item.id)),
      loreHubs: COMPENDIUM_PLAYER_START.loreHubs.filter((item) => exists(item.id)),
      natures: COMPENDIUM_PLAYER_START.natures
        .map((item) => sanitizeNature(item as JsonObject))
        .filter(Boolean),
      restricted: COMPENDIUM_PLAYER_START.restricted
        .map((item) => sanitizeNature(item as JsonObject))
        .filter(Boolean),
      categories: COMPENDIUM_PLAYER_START.categories
        .filter((item) => activeCategories.has(item.category)),
      available: {
        basics: COMPENDIUM_PLAYER_START.basics.filter((item) => exists(item.id)).map((item) => item.id),
        loreHubs: COMPENDIUM_PLAYER_START.loreHubs.filter((item) => exists(item.id)).map((item) => item.id)
      }
    };
  });

  app.get("/api/compendium/library", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const corpus = await getCorpus();
    return loadUserLibrary(user.id, corpus, canReadMj(user.role));
  });

  app.put<{
    Params: { id: string };
  }>("/api/compendium/history/:id", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const id = request.params.id.trim();
    const corpus = await getCorpus();
    if (!id || id.length > 240 || !corpus.byId.has(id)) {
      return reply.code(404).send({ error: "compendium_article_not_found" });
    }

    await pool.query(
      `INSERT INTO compendium_history (user_id, article_id, viewed_at, view_count)
       VALUES ($1, $2, now(), 1)
       ON CONFLICT (user_id, article_id) DO UPDATE SET
         viewed_at = now(),
         view_count = compendium_history.view_count + 1`,
      [user.id, id]
    );

    await pool.query(
      `DELETE FROM compendium_history
       WHERE user_id = $1
         AND article_id NOT IN (
           SELECT article_id
           FROM compendium_history
           WHERE user_id = $1
           ORDER BY viewed_at DESC
           LIMIT 100
         )`,
      [user.id]
    );

    return { articleId: id, recorded: true };
  });

  app.delete("/api/compendium/history", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    await pool.query("DELETE FROM compendium_history WHERE user_id = $1", [user.id]);
    return { cleared: true };
  });

  app.put<{
    Params: { id: string };
  }>("/api/compendium/favorites/:id", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const id = request.params.id.trim();
    const corpus = await getCorpus();
    if (!id || id.length > 240 || !corpus.byId.has(id)) {
      return reply.code(404).send({ error: "compendium_article_not_found" });
    }

    await pool.query(
      `INSERT INTO compendium_favorites (user_id, article_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, article_id) DO NOTHING`,
      [user.id, id]
    );

    return { articleId: id, favorite: true };
  });

  app.delete<{ Params: { id: string } }>("/api/compendium/editor/articles/:id", async (request, reply) => {
    const user = await requireEditor(request, reply);
    if (!user) return;
    const id = request.params.id.trim();
    if (!id || id.length > 240) return bad(reply, "invalid_compendium_article_id");
    const corpus = await getCorpus();
    if (!await editorBaseFor(id, corpus)) return reply.code(404).send({ error: "compendium_article_not_found" });
    if (await refuseIfLocked(id, user.id, reply)) return;
    if (contentRulesEnabled()) {
      await archiveContentArticle(id, user.id);
      invalidateCompendiumCorpus();
      return { articleId: id, deleted: true };
    }
    await pool.query(
      `INSERT INTO compendium_deleted_articles (article_id, deleted_by) VALUES ($1, $2)
       ON CONFLICT (article_id) DO NOTHING`, [id, user.id]
    );
    invalidateCompendiumCorpus();
    return { articleId: id, deleted: true };
  });

  app.delete<{
    Params: { id: string };
  }>("/api/compendium/favorites/:id", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const id = request.params.id.trim();
    if (!id || id.length > 240) return bad(reply, "invalid_compendium_article_id");

    await pool.query(
      `DELETE FROM compendium_favorites
       WHERE user_id = $1 AND article_id = $2`,
      [user.id, id]
    );

    return { articleId: id, favorite: false };
  });

  app.post<{
    Body: { name?: string };
  }>("/api/compendium/collections", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const name = request.body?.name?.trim();
    if (!validCollectionName(name)) return bad(reply, "invalid_collection_name");

    try {
      const result = await pool.query<{
        id: string;
        name: string;
        createdAt: string;
        updatedAt: string;
      }>(
        `INSERT INTO compendium_collections (owner_id, name)
         VALUES ($1, $2)
         RETURNING
           id,
           name,
           created_at::text AS "createdAt",
           updated_at::text AS "updatedAt"`,
        [user.id, name]
      );
      return reply.code(201).send({
        collection: { ...result.rows[0], articleIds: [], items: [] }
      });
    } catch (cause: any) {
      if (cause?.code === "23505") {
        return reply.code(409).send({ error: "collection_name_conflict" });
      }
      throw cause;
    }
  });

  app.patch<{
    Params: { id: string };
    Body: { name?: string };
  }>("/api/compendium/collections/:id", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    if (!UUID_RE.test(request.params.id)) return bad(reply, "invalid_collection_id");
    const name = request.body?.name?.trim();
    if (!validCollectionName(name)) return bad(reply, "invalid_collection_name");

    try {
      const result = await pool.query<{
        id: string;
        name: string;
        createdAt: string;
        updatedAt: string;
      }>(
        `UPDATE compendium_collections
         SET name = $1, updated_at = now()
         WHERE id = $2 AND owner_id = $3
         RETURNING
           id,
           name,
           created_at::text AS "createdAt",
           updated_at::text AS "updatedAt"`,
        [name, request.params.id, user.id]
      );

      if (!result.rows[0]) {
        return reply.code(404).send({ error: "collection_not_found" });
      }

      return { collection: result.rows[0] };
    } catch (cause: any) {
      if (cause?.code === "23505") {
        return reply.code(409).send({ error: "collection_name_conflict" });
      }
      throw cause;
    }
  });

  app.delete<{
    Params: { id: string };
  }>("/api/compendium/collections/:id", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    if (!UUID_RE.test(request.params.id)) return bad(reply, "invalid_collection_id");

    const result = await pool.query(
      `DELETE FROM compendium_collections
       WHERE id = $1 AND owner_id = $2
       RETURNING id`,
      [request.params.id, user.id]
    );

    if (!result.rowCount) {
      return reply.code(404).send({ error: "collection_not_found" });
    }

    return { deleted: true, id: request.params.id };
  });

  app.put<{
    Params: { collectionId: string; articleId: string };
  }>("/api/compendium/collections/:collectionId/articles/:articleId", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const { collectionId } = request.params;
    const articleId = request.params.articleId.trim();
    if (!UUID_RE.test(collectionId)) return bad(reply, "invalid_collection_id");

    const corpus = await getCorpus();
    if (!articleId || articleId.length > 240 || !corpus.byId.has(articleId)) {
      return reply.code(404).send({ error: "compendium_article_not_found" });
    }

    if (!(await ownedCollection(collectionId, user.id))) {
      return reply.code(404).send({ error: "collection_not_found" });
    }

    await pool.query(
      `INSERT INTO compendium_collection_items (collection_id, article_id)
       VALUES ($1, $2)
       ON CONFLICT (collection_id, article_id) DO NOTHING`,
      [collectionId, articleId]
    );
    await pool.query(
      `UPDATE compendium_collections
       SET updated_at = now()
       WHERE id = $1`,
      [collectionId]
    );

    return { collectionId, articleId, included: true };
  });

  app.delete<{
    Params: { collectionId: string; articleId: string };
  }>("/api/compendium/collections/:collectionId/articles/:articleId", async (request, reply) => {
    const user = await requireUser(request, reply);
    if (!user) return;

    const { collectionId } = request.params;
    const articleId = request.params.articleId.trim();
    if (!UUID_RE.test(collectionId)) return bad(reply, "invalid_collection_id");

    if (!(await ownedCollection(collectionId, user.id))) {
      return reply.code(404).send({ error: "collection_not_found" });
    }

    await pool.query(
      `DELETE FROM compendium_collection_items
       WHERE collection_id = $1 AND article_id = $2`,
      [collectionId, articleId]
    );
    await pool.query(
      `UPDATE compendium_collections
       SET updated_at = now()
       WHERE id = $1`,
      [collectionId]
    );

    return { collectionId, articleId, included: false };
  });

  app.get<{
    Params: { "*": string };
  }>("/api/compendium/media/*", async (request, reply) => {
    const requested = safeMediaRelativePath(String(request.params["*"] ?? ""));
    if (!requested) return bad(reply, "invalid_compendium_media_path");
    const relative = MEDIA_ALIASES.get(requested) ?? requested;
    const isPortraitManifest = relative === "images/portraits/manifest.json";
    const isMjPortrait = /^images\/portraits\/lot-[^/]+\/mj\//.test(relative);
    // Editorial and imported portraits can live outside the portrait lots.
    // Check every media path against administrator decisions before serving it.
    const overrides = await portraitOverrides();
    const matches = overrides.filter((row) => row.src === relative);
    const isPrivate = matches.some((row) => row.visibility === "mj") ||
      (isMjPortrait && !matches.some((row) => row.visibility === "public"));
    const user = isPortraitManifest || isPrivate ? await currentUser(request) : null;

    if (isPrivate && !canReadMj(user?.role)) {
      return reply.code(403).send({ error: "mj_required" });
    }

    try {
      if (isPortraitManifest && !canReadMj(user?.role)) {
        const rawManifest = await readFile(resolve(COMPENDIUM_MEDIA_DIR, relative), "utf8");
        const manifest = JSON.parse(rawManifest) as Record<string, JsonObject>;
        const publicManifest = Object.fromEntries(
          Object.entries(manifest).map(([lotId, lot]) => [
            lotId,
            {
              ...lot,
              items: Array.isArray(lot?.items)
                ? lot.items.filter((item: JsonObject) =>
                    (overrides.find((row) => row.src === item?.src)?.visibility ?? item?.visibility) === "public"
                  ).map((item: JsonObject) => withPublicArticleIds({ ...item, visibility: "public" }))
                : []
            }
          ])
        );
        reply.header("Content-Type", "application/json; charset=utf-8");
        reply.header("Cache-Control", "public, max-age=300");
        return reply.send(publicManifest);
      }

      const body = await readFile(resolve(COMPENDIUM_MEDIA_DIR, relative));
      reply.header("Content-Type", mediaContentType(relative));
      reply.header("Cache-Control", isPrivate ? "private, no-store" : "public, max-age=300");
      return reply.send(body);
    } catch {
      return reply.code(404).send({ error: "compendium_media_not_found" });
    }
  });

  app.get<{
    Params: { "*": string };
  }>("/api/compendium/uploads/*", async (request, reply) => {
    const requested = safeUploadFilename(String(request.params["*"] ?? ""));
    if (!requested) return bad(reply, "invalid_compendium_upload_path");
    const filename = MEDIA_ALIASES.get(requested) ?? requested;

    const uploadRows = (await portraitOverrides()).filter((row) => row.src === `/api/compendium/uploads/${filename}`);
    if (uploadRows.length && uploadRows.every((row) => row.visibility === "removed")) {
      return reply.code(404).send({ error: "compendium_media_not_found" });
    }
    const isPrivate = uploadRows.some((row) =>
      row.src === `/api/compendium/uploads/${filename}` && row.visibility === "mj");
    if (isPrivate && !canReadMj((await currentUser(request))?.role)) return reply.code(403).send({ error: "mj_required" });

    try {
      const body = await readFile(resolve(COMPENDIUM_UPLOAD_DIR, filename));
      reply.header("Content-Type", mediaContentType(filename));
      reply.header("Cache-Control", isPrivate ? "private, no-store" : "public, max-age=300");
      reply.header("X-Content-Type-Options", "nosniff");
      return reply.send(body);
    } catch {
      return reply.code(404).send({ error: "compendium_media_not_found" });
    }
  });

  app.post<{
    Params: { id: string };
    Body: {
      data?: string;
      slot?: "page" | "portrait";
    };
  }>(
    "/api/compendium/editor/articles/:id/media",
    { bodyLimit: 24 * 1024 * 1024 },
    async (request, reply) => {
      const user = await requireEditor(request, reply);
      if (!user) return;

      const id = String(request.params.id ?? "").trim();
      if (!id || id.length > 240) return bad(reply, "invalid_compendium_article_id");

      const corpus = await getCorpus();
      const article = await editorCurrentArticle(id, corpus);
      if (!article) {
        return reply.code(404).send({ error: "compendium_article_not_found" });
      }

      const slot = request.body?.slot === "portrait" ? "portrait" : "page";
      const encoded = String(request.body?.data ?? "").trim();
      if (!encoded) return bad(reply, "compendium_image_required");
      if (encoded.length > 21 * 1024 * 1024) {
        return reply.code(413).send({ error: "compendium_image_too_large" });
      }

      const data = Buffer.from(encoded, "base64");
      if (!data.length) return bad(reply, "invalid_compendium_image");
      if (data.length > 15 * 1024 * 1024) {
        return reply.code(413).send({ error: "compendium_image_too_large" });
      }

      const extension = uploadedImageExtension(data);
      if (!extension) return bad(reply, "unsupported_compendium_image");

      const safeId = id.replace(/[^a-zA-Z0-9_.-]+/g, "-").slice(0, 180);
      const token = randomBytes(5).toString("hex");
      const filename = `${safeId}--${slot}-${Date.now()}-${token}.${extension}`;

      await mkdir(COMPENDIUM_UPLOAD_DIR, { recursive: true });
      await writeFile(resolve(COMPENDIUM_UPLOAD_DIR, filename), data, { flag: "wx" });

      return reply.code(201).send({
        src: `/api/compendium/uploads/${filename}`,
        filename,
        slot,
        contentType: mediaContentType(filename),
        size: data.length
      });
    }
  );

  app.post<{
    Body: {
      title?: string;
      category?: string;
      source?: string;
      status?: string;
      tags?: string[];
    };
  }>("/api/compendium/editor/articles", async (request, reply) => {
    const user = await requireEditor(request, reply);
    if (!user) return;

    const title = String(request.body?.title ?? "").trim();
    const category = String(request.body?.category ?? "Réalité").trim() || "Réalité";
    if (category === LEGACY_CATEGORY) return bad(reply, "invalid_compendium_article_category");
    const source = String(request.body?.source ?? "").trim();
    const status = String(request.body?.status ?? "canon_enrichi").trim() || "canon_enrichi";
    const tags = Array.isArray(request.body?.tags)
      ? request.body.tags.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 100)
      : [];

    if (!title || title.length > 240) return bad(reply, "invalid_compendium_article_title");

    const slug = slugifyArticleTitle(title);
    if (!slug) return bad(reply, "invalid_compendium_article_title");

    const corpus = await getCorpus();
    let id = `wiki-${slug}`;
    let suffix = 2;
    while (
      corpus.byId.has(id) ||
      (await pool.query("SELECT 1 FROM compendium_custom_articles WHERE article_id = $1", [id])).rowCount ||
      (contentRulesEnabled() && await contentArticleExists(id))
    ) {
      id = `wiki-${slug}-${suffix}`;
      suffix += 1;
    }

    const base: Article = {
      id,
      title,
      category,
      sourceCategory: category,
      dataset: "custom",
      source,
      status,
      tags,
      sections: []
    };
    if (contentRulesEnabled()) {
      // Site d'essai : la page naît en brouillon dans la base de contenu.
      await createContentArticle(base, user.id);
      const created = (await contentArticle(id))!;
      await pool.query(
        `INSERT INTO compendium_article_edits
           (article_id, base_hash, draft, draft_by, draft_updated_at, updated_at)
         VALUES ($1, $2, $3::jsonb, $4, now(), now())`,
        [id, articleHash(created), JSON.stringify(created), user.id]
      );
      return reply.code(201).send({ articleId: id, article: created });
    }
    const baseHash = articleHash(base);

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      await client.query(
        `INSERT INTO compendium_custom_articles
           (article_id, base_document, created_by)
         VALUES ($1, $2::jsonb, $3)`,
        [id, JSON.stringify(base), user.id]
      );
      await client.query(
        `INSERT INTO compendium_article_edits
           (article_id, base_hash, draft, draft_by, draft_updated_at, updated_at)
         VALUES ($1, $2, $3::jsonb, $4, now(), now())`,
        [id, baseHash, JSON.stringify(base), user.id]
      );
      await client.query("COMMIT");
    } catch (cause) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw cause;
    } finally {
      client.release();
    }

    return reply.code(201).send({ articleId: id, article: base });
  });

  app.get<{
    Params: { id: string };
  }>("/api/compendium/editor/articles/:id", async (request, reply) => {
    const user = await requireEditor(request, reply);
    if (!user) return;

    const requestedId = request.params.id.trim();
    const id = APPROVED_PNJ_ALIASES[requestedId] ?? requestedId;
    const corpus = await getCorpus();
    const article = await editorCurrentArticle(id, corpus);
    const base = await editorBaseFor(id, corpus);
    if (!article || !base) {
      return reply.code(404).send({ error: "compendium_article_not_found" });
    }

    const state = await pool.query<{
      baseHash: string;
      draft: Article | null;
      draftUpdatedAt: string | null;
      publishedAt: string | null;
      draftBy: string | null;
    }>(
      `SELECT
         e.base_hash AS "baseHash",
         e.draft,
         e.draft_updated_at::text AS "draftUpdatedAt",
         e.published_at::text AS "publishedAt",
         u.display_name AS "draftBy"
       FROM compendium_article_edits e
       LEFT JOIN users u ON u.id = e.draft_by
       WHERE e.article_id = $1`,
      [id]
    );

    const row = state.rows[0] ?? null;
    const publicArticle = deepClone(article);
    delete publicArticle.__searchText;

    return {
      article: publicArticle,
      baseHash: base.hash,
      draft: row?.draft ?? null,
      draftUpdatedAt: row?.draftUpdatedAt ?? null,
      draftBy: row?.draft ? row.draftBy : null,
      lock: otherEditLock(id, user.id),
      publishedAt: row?.publishedAt ?? null,
      // Seul un brouillon en cours peut être en conflit avec la page publiée.
      conflict: Boolean(row?.draft && row.baseHash !== base.hash)
    };
  });

  app.post<{ Params: { id: string }; Body: { force?: boolean } }>(
    "/api/compendium/editor/articles/:id/lock",
    async (request, reply) => {
      const user = await requireEditor(request, reply);
      if (!user) return;
      const id = APPROVED_PNJ_ALIASES[request.params.id.trim()] ?? request.params.id.trim();
      if (!request.body?.force && await refuseIfLocked(id, user.id, reply)) return;
      const mine = editLocks.get(id);
      const since = mine?.userId === user.id && mine.until >= Date.now() ? mine.since : new Date().toISOString();
      editLocks.set(id, { userId: user.id, name: user.displayName, since, until: Date.now() + EDIT_LOCK_MS });
      return { locked: true, until: EDIT_LOCK_MS };
    }
  );

  app.delete<{ Params: { id: string } }>("/api/compendium/editor/articles/:id/lock", async (request, reply) => {
    const user = await requireEditor(request, reply);
    if (!user) return;
    const id = APPROVED_PNJ_ALIASES[request.params.id.trim()] ?? request.params.id.trim();
    if (editLocks.get(id)?.userId === user.id) editLocks.delete(id);
    return { locked: false };
  });

  // Historique des versions publiées (site d'essai : base de contenu).
  app.get<{ Params: { id: string } }>("/api/compendium/editor/articles/:id/revisions", async (request, reply) => {
    const user = await requireEditor(request, reply);
    if (!user) return;
    if (!contentRulesEnabled()) return { revisions: [] };
    return { revisions: await contentArticleRevisions(request.params.id.trim()) };
  });

  app.get<{ Params: { id: string; version: string } }>(
    "/api/compendium/editor/articles/:id/revisions/:version",
    async (request, reply) => {
      const user = await requireEditor(request, reply);
      if (!user) return;
      const version = Number(request.params.version);
      if (!contentRulesEnabled() || !Number.isInteger(version) || version < 1) {
        return reply.code(404).send({ error: "compendium_revision_not_found" });
      }
      const article = await contentArticleRevision(request.params.id.trim(), version);
      if (!article) return reply.code(404).send({ error: "compendium_revision_not_found" });
      return { article };
    }
  );

  app.put<{
    Params: { id: string };
    Body: { article?: Article };
  }>("/api/compendium/editor/articles/:id/draft", async (request, reply) => {
    const user = await requireEditor(request, reply);
    if (!user) return;

    const requestedId = request.params.id.trim();
    const id = APPROVED_PNJ_ALIASES[requestedId] ?? requestedId;
    const corpus = await getCorpus();
    const current = await editorCurrentArticle(id, corpus);
    const base = await editorBaseFor(id, corpus);
    if (!current || !base) {
      return reply.code(404).send({ error: "compendium_article_not_found" });
    }

    if (!validEditableArticle(request.body?.article)) {
      return bad(reply, "invalid_compendium_article");
    }
    if (await refuseIfLocked(id, user.id, reply)) return;

    const draft = editableArticle(current, request.body.article);
    await pool.query(
      `INSERT INTO compendium_article_edits
         (article_id, base_hash, draft, draft_by, draft_updated_at, updated_at)
       VALUES ($1, $2, $3::jsonb, $4, now(), now())
       ON CONFLICT (article_id) DO UPDATE SET
         base_hash = EXCLUDED.base_hash,
         draft = EXCLUDED.draft,
         draft_by = EXCLUDED.draft_by,
         draft_updated_at = now(),
         updated_at = now()`,
      [id, base.hash, JSON.stringify(draft), user.id]
    );

    return { articleId: id, draft, saved: true };
  });

  app.delete<{
    Params: { id: string };
  }>("/api/compendium/editor/articles/:id/draft", async (request, reply) => {
    const user = await requireEditor(request, reply);
    if (!user) return;

    const requestedId = request.params.id.trim();
    const id = APPROVED_PNJ_ALIASES[requestedId] ?? requestedId;
    const corpus = await getCorpus();
    if (!(await editorBaseFor(id, corpus))) {
      return reply.code(404).send({ error: "compendium_article_not_found" });
    }
    if (await refuseIfLocked(id, user.id, reply)) return;
    await pool.query(
      `UPDATE compendium_article_edits
       SET draft = NULL,
           draft_by = NULL,
           draft_updated_at = NULL,
           updated_at = now()
       WHERE article_id = $1`,
      [id]
    );
    return { articleId: id, draft: null };
  });

  app.post<{
    Params: { id: string };
  }>("/api/compendium/editor/articles/:id/publish", async (request, reply) => {
    const user = await requireEditor(request, reply);
    if (!user) return;

    const requestedId = request.params.id.trim();
    const id = APPROVED_PNJ_ALIASES[requestedId] ?? requestedId;
    const corpus = await getCorpus();
    const base = await editorBaseFor(id, corpus);
    if (!base) return reply.code(404).send({ error: "compendium_article_not_found" });
    if (await refuseIfLocked(id, user.id, reply)) return;

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const state = await client.query<{
        baseHash: string;
        draft: Article | null;
      }>(
        `SELECT base_hash AS "baseHash", draft
         FROM compendium_article_edits
         WHERE article_id = $1
         FOR UPDATE`,
        [id]
      );
      const row = state.rows[0];
      if (!row?.draft) {
        await client.query("ROLLBACK");
        return reply.code(409).send({ error: "compendium_draft_required" });
      }
      if (row.baseHash !== base.hash) {
        await client.query("ROLLBACK");
        return reply.code(409).send({ error: "compendium_source_changed" });
      }
      if (!validEditableArticle(row.draft)) {
        await client.query("ROLLBACK");
        return bad(reply, "invalid_compendium_article");
      }

      if (contentRulesEnabled()) {
        // Site d'essai : la publication écrit dans la base de contenu (avec une
        // révision) ; le brouillon de l'éditeur est vidé.
        // Le brouillon est déjà l'article complet : le repasser sur la base
        // ferait revenir une visibilité retirée (« Public » n'est pas un champ).
        await publishContentArticle(client, { ...row.draft, id }, user.id);
        await client.query(
          `UPDATE compendium_article_edits
           SET draft = NULL, draft_by = NULL, draft_updated_at = NULL, updated_at = now()
           WHERE article_id = $1`,
          [id]
        );
        await client.query("COMMIT");
        invalidateCompendiumCorpus();
        const result = deepClone(row.draft);
        delete result.__searchText;
        result.__wikiPublishedEdit = true;
        return { article: result, published: true };
      }
      await client.query(
        `INSERT INTO compendium_article_edit_revisions
           (article_id, base_hash, document, published_by)
         VALUES ($1, $2, $3::jsonb, $4)`,
        [id, base.hash, JSON.stringify(row.draft), user.id]
      );

      await client.query(
        `UPDATE compendium_article_edits
         SET published = draft,
             published_by = $2,
             published_at = now(),
             draft = NULL,
             draft_by = NULL,
             draft_updated_at = NULL,
             updated_at = now()
         WHERE article_id = $1`,
        [id, user.id]
      );
      await client.query(
        `UPDATE compendium_custom_articles
         SET is_published = true,
             published_at = COALESCE(published_at, now()),
             updated_at = now()
         WHERE article_id = $1`,
        [id]
      );
      await client.query("COMMIT");
      if (base.article.dataset === "custom" && !corpus.byId.has(id) && corpusPromise) {
        addPublishedCustomArticle(await getCorpus(), base.article, row.draft);
      } else {
        invalidateCompendiumCorpus();
      }
      // The committed draft is ready to return; rebuilding the entire corpus
      // before responding made publication needlessly slow.
      const result = deepClone(row.draft);
      delete result.__searchText;
      result.__wikiPublishedEdit = true;
      return { article: result, published: true };
    } catch (cause) {
      await client.query("ROLLBACK").catch(() => undefined);
      throw cause;
    } finally {
      client.release();
    }

  });

  app.get<{
    Params: { id: string };
  }>("/api/compendium/articles/:id", async (request, reply) => {
    const id = request.params.id.trim();
    if (!id || id.length > 240) return bad(reply, "invalid_compendium_article_id");

    const corpus = await getCorpus();
    const user = await currentUser(request);
    const includeMj = canReadMj(user?.role);
    const canonicalId = MERGED_PNJ_ALIAS_IDS[id] ?? id;
    const view = await readerView(corpus, user, includeMj);
    const resolved = includeMj
      ? corpus.byId.get(PROTECTED_ARTICLE_SOURCE_IDS[canonicalId] ?? canonicalId)
      : view.byId.get(publicArticleId(canonicalId));
    const article = resolved ? approvedAliasArticle(resolved,id) : undefined;
    if (!article) {
      return reply.code(404).send({ error: "compendium_article_not_found" });
    }

    if (!includeMj) {
      const { __searchText: _searchText, ...publicArticle } = article;
      return { article: publicArticle };
    }
    return { article: articleForAudience(article, true) };
  });
}
