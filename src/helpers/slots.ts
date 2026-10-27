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
