import { Comment, Fragment, Text, type VNode } from 'vue';

/**
 * Whether a slot rendered something a person sees: not a comment, not
 * whitespace. Slots are not reactive, so call it on every render.
 */
export function hasContent(nodes: VNode[] | undefined): boolean {
  return (nodes ?? []).some((node) => {
    if (node.type === Comment) {
      return false;
    }

    if (node.type === Text) {
      return String(node.children).trim() !== '';
    }

    if (node.type === Fragment) {
      return hasContent(node.children as VNode[]);
    }

    return true;
  });
}

/**
 * The first node that draws something: the element a component such as a
 * dropdown makes its trigger, skipping comments, blank text and fragments.
 */
export function firstNode(nodes: VNode[] | undefined): VNode | undefined {
  for (const node of nodes ?? []) {
    if (node.type === Comment) {
      continue;
    }

    if (node.type === Fragment) {
      const inner = firstNode(node.children as VNode[]);

      if (inner) {
        return inner;
      }

      continue;
    }

    if (node.type === Text && String(node.children).trim() === '') {
      continue;
    }

    return node;
  }

  return undefined;
}
