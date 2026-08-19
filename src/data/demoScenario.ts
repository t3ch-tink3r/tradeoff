import { DecisionModel, PresetScenario } from "../types";

/**
 * The Primary Required Hackathon Demo Scenario
 * Deterministic and works 100% offline without any API call.
 */
export const HACKATHON_DEMO_SCENARIO: DecisionModel = {
  id: "hackathon-demo",
  name: "Small Project Team Launch",
  decision: {
    goal: "Choose the project with the best chance of successful launch without exceeding available resources.",
    options: [
      {
        id: "project_a",
        name: "Project A",
        description: "Lean MVP build with low cost, conservative timeline, and minimal team footprint.",
        tag: "Low Risk & Budget-Friendly",
      },
      {
        id: "project_b",
        name: "Project B",
        description: "Balanced feature-rich release with moderate timeline acceleration and moderate team requirements.",
        tag: "Balanced & Agile",
      },
      {
        id: "project_c",
        name: "Project C",
        description: "Aggressive fast-to-market sprint with premium feature set, high cost, and compressed timeline.",
        tag: "High Speed & Premium",
      },
    ],
  },
  resources: [
    {
      id: "budget",
      name: "Budget",
      value: 500000,
      unit: "₦",
      min: 100000,
      max: 1000000,
      step: 10000,
      default_value: 500000,
      is_hard_constraint: true,
    },
    {
      id: "timeline",
      name: "Timeline",
      value: 30,
      unit: "days",
      min: 10,
      max: 60,
      step: 1,
      default_value: 30,
      is_hard_constraint: true,
    },
    {
      id: "team_size",
      name: "Team Size",
      value: 2,
      unit: "devs",
      min: 1,
      max: 8,
      step: 1,
      default_value: 2,
      is_hard_constraint: true,
    },
  ],
  criteria: [
    {
      id: "budget_limit",
      name: "Budget Limit",
      importance: "high", // 0.5
      hard_constraint: true,
      resource_id: "budget",
      direction: "max",
      unit: "₦",
    },
    {
      id: "timeline_limit",
      name: "Timeline Limit",
      importance: "high", // 0.5
      hard_constraint: true,
      resource_id: "timeline",
      direction: "max",
      unit: "days",
    },
    {
      id: "min_team_size",
      name: "Minimum Team Size",
      importance: "high", // 0.5
      hard_constraint: true,
      resource_id: "team_size",
      direction: "min",
      unit: "devs",
    },
    {
      id: "risk_level",
      name: "Risk Profile",
      importance: "medium", // 0.3
      hard_constraint: false,
      direction: "max", // lower risk score is better
      unit: "pts",
      target_value: 1,
    },
    {
      id: "speed_advantage",
      name: "Delivery Speed Advantage",
      importance: "low", // 0.2
      hard_constraint: false,
      resource_id: "timeline",
      direction: "max", // fewer days required yields higher speed advantage
      unit: "days",
    },
  ],
  requirements: [
    // Project A
    {
      option_id: "project_a",
      criterion_id: "budget_limit",
      required_value: 250000,
      direction: "max",
      hard_constraint: true,
      explanation: "Cost: ₦250,000",
    },
    {
      option_id: "project_a",
      criterion_id: "timeline_limit",
      required_value: 30,
      direction: "max",
      hard_constraint: true,
      explanation: "Timeline: 30 days",
    },
    {
      option_id: "project_a",
      criterion_id: "min_team_size",
      required_value: 1,
      direction: "min",
      hard_constraint: true,
      explanation: "Minimum team: 1 developer",
    },
    {
      option_id: "project_a",
      criterion_id: "risk_level",
      required_value: 1, // 1 = Low Risk
      direction: "max",
      hard_constraint: false,
      explanation: "Risk: Low",
    },
    {
      option_id: "project_a",
      criterion_id: "speed_advantage",
      required_value: 30,
      direction: "max",
      hard_constraint: false,
      explanation: "Full 30-day window needed",
    },

    // Project B
    {
      option_id: "project_b",
      criterion_id: "budget_limit",
      required_value: 450000,
      direction: "max",
      hard_constraint: true,
      explanation: "Cost: ₦450,000",
    },
    {
      option_id: "project_b",
      criterion_id: "timeline_limit",
      required_value: 25,
      direction: "max",
      hard_constraint: true,
      explanation: "Timeline: 25 days",
    },
    {
      option_id: "project_b",
      criterion_id: "min_team_size",
      required_value: 2,
      direction: "min",
      hard_constraint: true,
      explanation: "Minimum team: 2 developers",
    },
    {
      option_id: "project_b",
      criterion_id: "risk_level",
      required_value: 2, // 2 = Medium Risk
      direction: "max",
      hard_constraint: false,
      explanation: "Risk: Medium",
    },
    {
      option_id: "project_b",
      criterion_id: "speed_advantage",
      required_value: 25,
      direction: "max",
      hard_constraint: false,
      explanation: "Fast 25-day delivery (5 days slack buffer)",
    },

    // Project C
    {
      option_id: "project_c",
      criterion_id: "budget_limit",
      required_value: 700000,
      direction: "max",
      hard_constraint: true,
      explanation: "Cost: ₦700,000",
    },
    {
      option_id: "project_c",
      criterion_id: "timeline_limit",
      required_value: 15,
      direction: "max",
      hard_constraint: true,
      explanation: "Timeline: 15 days",
    },
    {
      option_id: "project_c",
      criterion_id: "min_team_size",
      required_value: 2,
      direction: "min",
      hard_constraint: true,
      explanation: "Minimum team: 2 developers",
    },
    {
      option_id: "project_c",
      criterion_id: "risk_level",
      required_value: 3, // 3 = High Risk
      direction: "max",
      hard_constraint: false,
      explanation: "Risk: High",
    },
    {
      option_id: "project_c",
      criterion_id: "speed_advantage",
      required_value: 15,
      direction: "max",
      hard_constraint: false,
      explanation: "Ultra-fast 15-day sprint (15 days slack buffer)",
    },
  ],
};

export const PRESET_SCENARIOS: PresetScenario[] = [
  {
    id: "hackathon-demo",
    title: "Small Project Team Launch",
    subtitle: "Budget ₦500k · 30 Days · 2 Devs · 3 Project candidates",
    badge: "Official Demo",
    promptText: `Goal: Choose the project with the best chance of successful launch without exceeding available resources.
Available resources:
Budget: ₦500,000
Timeline: 30 days
Team size: 2 developers

Options:
Project A: Cost ₦250,000, Timeline 30 days, Minimum team 1, Risk: low
Project B: Cost ₦450,000, Timeline 25 days, Minimum team 2, Risk: medium
Project C: Cost ₦700,000, Timeline 15 days, Minimum team 2, Risk: high`,
    model: HACKATHON_DEMO_SCENARIO,
  },
  {
    id: "cloud-infrastructure",
    title: "Cloud Infrastructure Architecture",
    subtitle: "Monthly Budget $1,200 · Max Latency 150ms · 1 DevOps Engineer",
    badge: "Engineering",
    promptText: `Goal: Select cloud architecture stack for 100k daily active users with lowest total cost and operational overhead.
Available resources:
Monthly Cloud Budget: $1,200
Target P99 Latency: 150 ms
DevOps Staffing: 1 engineer

Options:
Serverless Edge: Cost $450/mo, Latency 40ms, Requires 1 DevOps, Complexity: low
Managed Kubernetes: Cost $950/mo, Latency 60ms, Requires 2 DevOps, Complexity: medium
Dedicated Bare-metal: Cost $1,500/mo, Latency 25ms, Requires 2 DevOps, Complexity: high`,
    model: {
      id: "cloud-infrastructure",
      name: "Cloud Architecture Stack",
      decision: {
        goal: "Select cloud architecture stack for 100k daily active users with lowest total cost and operational overhead.",
        options: [
          {
            id: "serverless_edge",
            name: "Serverless Edge",
            description: "Fully managed functions and global CDN edge routing with pay-per-request pricing.",
            tag: "Zero-Maintenance",
          },
          {
            id: "managed_k8s",
            name: "Managed Kubernetes (GKE)",
            description: "Autoscaling container pods across multiple zones with robust orchestrator control.",
            tag: "Standard Scalability",
          },
          {
            id: "bare_metal",
            name: "Dedicated Bare-Metal Cluster",
            description: "High-power dedicated hardware with ultra-low deterministic latency.",
            tag: "Maximum Power",
          },
        ],
      },
      resources: [
        {
          id: "cloud_budget",
          name: "Monthly Cloud Budget",
          value: 1200,
          unit: "$",
          min: 300,
          max: 3000,
          step: 50,
          default_value: 1200,
          is_hard_constraint: true,
        },
        {
          id: "latency_limit",
          name: "Max Allowable Latency",
          value: 150,
          unit: "ms",
          min: 30,
          max: 300,
          step: 10,
          default_value: 150,
          is_hard_constraint: true,
        },
        {
          id: "devops_capacity",
          name: "DevOps Staff Available",
          value: 1,
          unit: "engineers",
          min: 1,
          max: 5,
          step: 1,
          default_value: 1,
          is_hard_constraint: true,
        },
      ],
      criteria: [
        {
          id: "budget_crit",
          name: "Monthly Spend",
          importance: "high",
          hard_constraint: true,
          resource_id: "cloud_budget",
          direction: "max",
          unit: "$",
        },
        {
          id: "latency_crit",
          name: "Response Latency",
          importance: "high",
          hard_constraint: true,
          resource_id: "latency_limit",
          direction: "max",
          unit: "ms",
        },
        {
          id: "devops_crit",
          name: "DevOps Headcount Required",
          importance: "high",
          hard_constraint: true,
          resource_id: "devops_capacity",
          direction: "min",
          unit: "engineers",
        },
        {
          id: "maintenance_overhead",
          name: "Operational Simplicity",
          importance: "medium",
          hard_constraint: false,
          direction: "max", // lower score is simpler
          unit: "pts",
        },
      ],
      requirements: [
        // Serverless Edge
        {
          option_id: "serverless_edge",
          criterion_id: "budget_crit",
          required_value: 450,
          direction: "max",
          hard_constraint: true,
          explanation: "Cost: $450/mo",
        },
        {
          option_id: "serverless_edge",
          criterion_id: "latency_crit",
          required_value: 40,
          direction: "max",
          hard_constraint: true,
          explanation: "Latency: 40 ms",
        },
        {
          option_id: "serverless_edge",
          criterion_id: "devops_crit",
          required_value: 1,
          direction: "min",
          hard_constraint: true,
          explanation: "Requires 1 DevOps",
        },
        {
          option_id: "serverless_edge",
          criterion_id: "maintenance_overhead",
          required_value: 1,
          direction: "max",
          hard_constraint: false,
          explanation: "Low maintenance burden",
        },

        // Managed K8s
        {
          option_id: "managed_k8s",
          criterion_id: "budget_crit",
          required_value: 950,
          direction: "max",
          hard_constraint: true,
          explanation: "Cost: $950/mo",
        },
        {
          option_id: "managed_k8s",
          criterion_id: "latency_crit",
          required_value: 60,
          direction: "max",
          hard_constraint: true,
          explanation: "Latency: 60 ms",
        },
        {
          option_id: "managed_k8s",
          criterion_id: "devops_crit",
          required_value: 2,
          direction: "min",
          hard_constraint: true,
          explanation: "Requires 2 DevOps engineers",
        },
        {
          option_id: "managed_k8s",
          criterion_id: "maintenance_overhead",
          required_value: 2,
          direction: "max",
          hard_constraint: false,
          explanation: "Medium maintenance burden",
        },

        // Bare Metal
        {
          option_id: "bare_metal",
          criterion_id: "budget_crit",
          required_value: 1500,
          direction: "max",
          hard_constraint: true,
          explanation: "Cost: $1,500/mo",
        },
        {
          option_id: "bare_metal",
          criterion_id: "latency_crit",
          required_value: 25,
          direction: "max",
          hard_constraint: true,
          explanation: "Latency: 25 ms",
        },
        {
          option_id: "bare_metal",
          criterion_id: "devops_crit",
          required_value: 2,
          direction: "min",
          hard_constraint: true,
          explanation: "Requires 2 DevOps engineers",
        },
        {
          option_id: "bare_metal",
          criterion_id: "maintenance_overhead",
          required_value: 3,
          direction: "max",
          hard_constraint: false,
          explanation: "High maintenance burden",
        },
      ],
    },
  },
  {
    id: "ai-deployment",
    title: "AI Model Serving Strategy",
    subtitle: "Inference Budget $3,000/mo · Max Latency 800ms · 1 ML Engineer",
    badge: "AI & ML",
    promptText: `Goal: Deploy our GenAI text summarization service within latency and budget thresholds.
Available resources:
Monthly GPU/API Budget: $3,000
P95 Inference Latency: 800 ms
ML Ops Team: 1 specialist

Options:
Serverless Gemini Flash API: Cost $800/mo, Latency 350ms, Requires 1 ML dev, Privacy score: standard
Self-Hosted Llama-3 (A10G GPU): Cost $2,200/mo, Latency 700ms, Requires 2 ML devs, Privacy score: high (on-prem)
Dedicated Multi-H100 Cluster: Cost $6,500/mo, Latency 150ms, Requires 3 ML devs, Privacy score: highest`,
    model: {
      id: "ai-deployment",
      name: "AI Model Serving Strategy",
      decision: {
        goal: "Deploy our GenAI text summarization service within latency and budget thresholds.",
        options: [
          {
            id: "gemini_flash_api",
            name: "Serverless Gemini Flash API",
            description: "Managed high-throughput inference with instant scale-to-zero.",
            tag: "Cost-Optimized",
          },
          {
            id: "self_hosted_gpu",
            name: "Self-Hosted GPU Instance (A10G)",
            description: "Single-tenant cloud GPU instance running open weights with private VPC access.",
            tag: "Data Isolation",
          },
          {
            id: "dedicated_h100",
            name: "Dedicated Multi-H100 Cluster",
            description: "Ultra high-performance distributed tensor parallelism with zero queuing delay.",
            tag: "Maximum Throughput",
          },
        ],
      },
      resources: [
        {
          id: "gpu_budget",
          name: "Monthly AI Budget",
          value: 3000,
          unit: "$",
          min: 500,
          max: 10000,
          step: 100,
          default_value: 3000,
          is_hard_constraint: true,
        },
        {
          id: "latency_sla",
          name: "Max Latency SLA",
          value: 800,
          unit: "ms",
          min: 100,
          max: 2000,
          step: 50,
          default_value: 800,
          is_hard_constraint: true,
        },
        {
          id: "ml_staff",
          name: "ML Engineers Available",
          value: 1,
          unit: "specialists",
          min: 1,
          max: 5,
          step: 1,
          default_value: 1,
          is_hard_constraint: true,
        },
      ],
      criteria: [
        {
          id: "ai_cost",
          name: "Inference Cost",
          importance: "high",
          hard_constraint: true,
          resource_id: "gpu_budget",
          direction: "max",
          unit: "$",
        },
        {
          id: "ai_latency",
          name: "Response Latency",
          importance: "high",
          hard_constraint: true,
          resource_id: "latency_sla",
          direction: "max",
          unit: "ms",
        },
        {
          id: "ai_staff",
          name: "Engineering Support Required",
          importance: "high",
          hard_constraint: true,
          resource_id: "ml_staff",
          direction: "min",
          unit: "specialists",
        },
        {
          id: "data_privacy",
          name: "Data Privacy & Governance",
          importance: "medium",
          hard_constraint: false,
          direction: "min", // higher privacy rating is better
          unit: "pts",
        },
      ],
      requirements: [
        {
          option_id: "gemini_flash_api",
          criterion_id: "ai_cost",
          required_value: 800,
          direction: "max",
          hard_constraint: true,
          explanation: "Cost: $800/mo",
        },
        {
          option_id: "gemini_flash_api",
          criterion_id: "ai_latency",
          required_value: 350,
          direction: "max",
          hard_constraint: true,
          explanation: "Latency: 350 ms",
        },
        {
          option_id: "gemini_flash_api",
          criterion_id: "ai_staff",
          required_value: 1,
          direction: "min",
          hard_constraint: true,
          explanation: "Requires 1 ML engineer",
        },
        {
          option_id: "gemini_flash_api",
          criterion_id: "data_privacy",
          required_value: 2,
          direction: "min",
          hard_constraint: false,
          explanation: "Enterprise cloud compliance",
        },

        {
          option_id: "self_hosted_gpu",
          criterion_id: "ai_cost",
          required_value: 2200,
          direction: "max",
          hard_constraint: true,
          explanation: "Cost: $2,200/mo",
        },
        {
          option_id: "self_hosted_gpu",
          criterion_id: "ai_latency",
          required_value: 700,
          direction: "max",
          hard_constraint: true,
          explanation: "Latency: 700 ms",
        },
        {
          option_id: "self_hosted_gpu",
          criterion_id: "ai_staff",
          required_value: 2,
          direction: "min",
          hard_constraint: true,
          explanation: "Requires 2 ML engineers",
        },
        {
          option_id: "self_hosted_gpu",
          criterion_id: "data_privacy",
          required_value: 3,
          direction: "min",
          hard_constraint: false,
          explanation: "Dedicated isolated VPC",
        },

        {
          option_id: "dedicated_h100",
          criterion_id: "ai_cost",
          required_value: 6500,
          direction: "max",
          hard_constraint: true,
          explanation: "Cost: $6,500/mo",
        },
        {
          option_id: "dedicated_h100",
          criterion_id: "ai_latency",
          required_value: 150,
          direction: "max",
          hard_constraint: true,
          explanation: "Latency: 150 ms",
        },
        {
          option_id: "dedicated_h100",
          criterion_id: "ai_staff",
          required_value: 3,
          direction: "min",
          hard_constraint: true,
          explanation: "Requires 3 ML engineers",
        },
        {
          option_id: "dedicated_h100",
          criterion_id: "data_privacy",
          required_value: 4,
          direction: "min",
          hard_constraint: false,
          explanation: "Air-gapped on-premise hardware",
        },
      ],
    },
  },
];
