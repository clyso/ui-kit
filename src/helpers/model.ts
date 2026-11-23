import { getCurrentInstance } from 'vue';

/**
 * Whether the parent passed a prop at all: bound with `v-model`, or left
 * to the component. A bound value may well start out undefined, so the
 * value cannot tell. Call it in `setup`; it returns a check to call any
 * time.
 */
export function useBound(prop = 'modelValue'): () => boolean {
  const instance = getCurrentInstance();
  const kebab = prop.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);

  return () => {
    const given = instance?.vnode.props ?? {};

    return prop in given || kebab in given;
  };
}
