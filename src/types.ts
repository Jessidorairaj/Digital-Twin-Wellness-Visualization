/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface WellnessMetrics {
  sleep: number;       // 0 to 10 hours
  stress: number;      // 1 to 10 level
  hydration: number;   // 0 to 4 Liters
  screenTime: number;  // 0 to 16 hours
  activity: number;    // 0 to 20,000 steps
}

export interface DemoScenario {
  name: string;
  description: string;
  metrics: WellnessMetrics;
  accentColor: string;
}

export const INITIAL_METRICS: WellnessMetrics = {
  sleep: 8.0,
  stress: 3.0,
  hydration: 2.5,
  screenTime: 4.0,
  activity: 10000,
};

export const OPTIMAL_METRICS: WellnessMetrics = {
  sleep: 8.5,
  stress: 2.0,
  hydration: 3.0,
  screenTime: 2.0,
  activity: 12000,
};

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    name: "Reset to Balanced",
    description: "Optimal rested and energized wellness baseline",
    accentColor: "emerald",
    metrics: {
      sleep: 8.5,
      stress: 2,
      hydration: 3.0,
      screenTime: 2.5,
      activity: 11000,
    },
  },
  {
    name: "Severe Burnout",
    description: "Low sleep, high stress, excessive screen time, and dehydration",
    accentColor: "red",
    metrics: {
      sleep: 3.5,
      stress: 9.5,
      hydration: 0.8,
      screenTime: 14.0,
      activity: 2000,
    },
  },
  {
    name: "Tech Crunch Marathon",
    description: "Insufficient sleep, moderate stress, extreme screens, low movement",
    accentColor: "blue",
    metrics: {
      sleep: 4.5,
      stress: 7.5,
      hydration: 1.2,
      screenTime: 15.0,
      activity: 1500,
    },
  },
  {
    name: "Dehydrated Explorer",
    description: "High physical activity but critical lack of hydration and sleep",
    accentColor: "amber",
    metrics: {
      sleep: 5.0,
      stress: 6.0,
      hydration: 0.5,
      screenTime: 3.0,
      activity: 18000,
    },
  },
];
