export interface Step {
  heading: string;
  instructions: string;
}

export interface Steps {
  [key: string]: Step;
}

export interface StepsResponse {
  tutorialDescription: string;
  steps: Steps;
}