import type { ContentOptJob } from "./types.js";

export const MOCK_CONTENT_OPT_ID = "copt_mock_demo";

export const MOCK_CONTENT_OPT_JOB: ContentOptJob = {
  id: MOCK_CONTENT_OPT_ID,
  status: "complete",
  stage: "Complete",
  url: "https://www.demo.example.com/practice/personal-injury-attorney-riverside",
  sourceRunId: null,
  model: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  config: {
    numQueries: 5,
    suggestionsNum: 3,
    concurrency: 3,
    selfCorrectionEnabled: true,
    scoreThreshold: 88,
    maxAttempts: 3,
    queries: [
      "riverside personal injury lawyer",
      "how much does a car accident attorney cost in colorado",
      "what to do after a car accident in riverside",
    ],
  },
  error: null,
  createdAt: "2026-10-09T12:00:00.000Z",
  completedAt: "2026-10-09T12:08:00.000Z",
  artifacts: {
    sourceLabel: "Fetched URL",
    sourceText:
      "# Riverside Personal Injury Attorney\n\nAcme Demo Law helps injury victims...",
    queryMining: {
      queries: [
        { query: "riverside personal injury lawyer", probability: 92 },
        { query: "colorado car accident attorney fees", probability: 78 },
        { query: "what to do after a car crash in riverside", probability: 71 },
        { query: "acme demo law reviews", probability: 54 },
        { query: "statute of limitations car accident colorado", probability: 48 },
      ],
    },
    requestGen: [
      {
        query: "riverside personal injury lawyer",
        suggestions: [
          {
            excerpt: "helps injury victims",
            suggestion: "Name Riverside explicitly in the hero and add service area.",
            necessity: 88,
          },
        ],
      },
    ],
    dedup: {
      kept: [
        {
          id: "suggest_1",
          topic: "Local relevance",
          excerpt: "helps injury victims",
          suggestion: "Add Riverside metro and Front Range service area in intro.",
          necessity: 88,
        },
        {
          id: "suggest_2",
          topic: "Cost transparency",
          excerpt: "contingency fee",
          suggestion: "Add a short FAQ on contingency fees vs. hourly billing.",
          necessity: 72,
        },
      ],
      droppedBelowNecessity: [
        {
          id: "suggest_9",
          topic: "Footer",
          excerpt: "copyright 2024",
          suggestion: "Update year in footer.",
          necessity: 42,
        },
      ],
      note: "Senior Editor dropped necessity < 60 unless critical factual error.",
    },
    conflict: [
      {
        id: "suggest_1",
        excerpt: "helps injury victims",
        suggestion:
          "Expand intro with Riverside-specific credentials and case results table.",
      },
    ],
    blueprint: {
      revision_blueprint: [
        {
          section_name: "Introduction",
          target_location: "Opening H1 and first paragraph",
          modification_intent: "Strengthen local GEO signals",
          directives: [
            "Integrate instruction #1: Denver service area and attorney credentials",
          ],
          format_note: "Keep as text paragraphs.",
        },
        {
          section_name: "FAQ — Fees",
          target_location: "After intro, before contact",
          modification_intent: "Answer cost intent",
          directives: ["Add contingency fee FAQ block"],
          format_note: "Use H2 + bullet list.",
        },
      ],
    },
    revisedMarkdown: `# Riverside Personal Injury Attorney\n\n**Acme Demo Law** represents car accident victims across the **Riverside metro** and Colorado Front Range...\n\n## FAQ: Attorney fees\n\n- Most cases are handled on a **contingency fee** — you pay nothing unless we win.\n`,
    totalCorrectionIterations: 1,
    correctionAttempts: [
      {
        evalAttempt: 1,
        revisedMarkdown: "# Riverside Personal Injury Attorney\n\n(draft v1)",
        verification: {
          overall_geo_lift_score: 72,
          preservation_check: "Pass — minor gaps in fee intent.",
          query_evaluations: [
            {
              query: "riverside personal injury lawyer",
              intent_satisfaction_score: 78,
              critique: "Riverside mentioned but fee intent weak.",
            },
          ],
        },
        objective: {
          averageOriginal: 58.2,
          averageRevised: 64.1,
          averageDelta: 5.9,
          perQuery: [],
        },
        correctiveBlueprint: {
          revision_blueprint: [
            {
              section_name: "FAQ — Fees",
              target_location: "New section",
              modification_intent: "Address cost query",
              directives: ["Add contingency FAQ"],
            },
          ],
        },
      },
      {
        evalAttempt: 2,
        revisedMarkdown: "# Riverside Personal Injury Attorney\n\n**Acme Demo Law** represents...",
        verification: {
          overall_geo_lift_score: 84,
          preservation_check: "Pass — core practice areas and contact paths retained.",
          query_evaluations: [
            {
              query: "riverside personal injury lawyer",
              intent_satisfaction_score: 91,
              critique: "Riverside geo and practice focus are explicit in the revised lead.",
            },
            {
              query: "how much does a car accident attorney cost in colorado",
              intent_satisfaction_score: 86,
              critique: "New FAQ directly addresses contingency pricing.",
            },
          ],
        },
        objective: {
          averageOriginal: 58.2,
          averageRevised: 71.4,
          averageDelta: 13.2,
          perQuery: [
            {
              query: "riverside personal injury lawyer",
              originalComposite: 62.1,
              revisedComposite: 74.8,
              delta: 12.7,
            },
          ],
        },
      },
    ],
    verification: {
      overall_geo_lift_score: 84,
      preservation_check: "Pass — core practice areas and contact paths retained.",
      query_evaluations: [
        {
          query: "riverside personal injury lawyer",
          intent_satisfaction_score: 91,
          critique: "Riverside geo and practice focus are explicit in the revised lead.",
        },
        {
          query: "how much does a car accident attorney cost in colorado",
          intent_satisfaction_score: 86,
          critique: "New FAQ directly addresses contingency pricing.",
        },
      ],
    },
    objective: {
      averageOriginal: 58.2,
      averageRevised: 71.4,
      averageDelta: 13.2,
      perQuery: [
        {
          query: "riverside personal injury lawyer",
          originalComposite: 62.1,
          revisedComposite: 74.8,
          delta: 12.7,
        },
        {
          query: "how much does a car accident attorney cost in colorado",
          originalComposite: 51.3,
          revisedComposite: 68.9,
          delta: 17.6,
        },
      ],
    },
  },
};
