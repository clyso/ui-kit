/** One step of `CSteps`. */
export interface StepItem {
  /** What the step is: "Map targets". */
  title: string;

  /** A line under it: what it asks, or what was chosen there. */
  description?: string;

  /** Not reachable yet: a clickable stepper does not go there. */
  disabled?: boolean;
}
