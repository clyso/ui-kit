/** One step of `CSteps`. */
export interface StepItem {
  /** The name of the step, such as "Map targets". */
  title: string;

  /** A line under the title: what the step asks for, or what was chosen in it. */
  description?: string;

  /** The step cannot be reached yet: a click on it does nothing, even with `clickable`. */
  disabled?: boolean;
}
