import { enableAutoUnmount, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  defineComponent,
  getCurrentInstance,
  h,
  onErrorCaptured,
  type AppConfig,
  type ComponentInternalInstance,
} from 'vue';
import { reportError } from '../reportError';

enableAutoUnmount(afterEach);

// Vue's development build warns of an error nothing above handled.
beforeEach(() => {
  vi.spyOn(console, 'warn').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

/** A component inside a parent: the child's instance, to report from. */
function child(
  options: {
    captured?: (error: unknown, from: unknown, info: string) => unknown;
    errorHandler?: AppConfig['errorHandler'];
  } = {},
): ComponentInternalInstance {
  let instance: ComponentInternalInstance | null = null;

  const Child = defineComponent({
    setup() {
      instance = getCurrentInstance();

      return () => h('span');
    },
  });

  const Parent = defineComponent({
    setup() {
      if (options.captured) {
        onErrorCaptured(options.captured as never);
      }

      return () => h(Child);
    },
  });

  mount(Parent, { global: { config: { errorHandler: options.errorHandler } } });

  return instance!;
}

describe('reportError', () => {
  it("goes through an ancestor's errorCaptured, then the app's errorHandler", () => {
    const failure = new Error('500 from the server');
    const captured = vi.fn();
    const errorHandler = vi.fn();
    const instance = child({ captured, errorHandler });

    reportError(failure, instance, 'CDialog @confirm');

    expect(captured).toHaveBeenCalledWith(
      failure,
      instance.proxy,
      expect.any(String),
    );
    expect(errorHandler).toHaveBeenCalledWith(
      failure,
      instance.proxy,
      expect.any(String),
    );
  });

  it('stops where an errorCaptured hook returns false', () => {
    const errorHandler = vi.fn();
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const instance = child({ captured: () => false, errorHandler });

    reportError(new Error('handled'), instance, 'CDialog @confirm');

    expect(errorHandler).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });

  it('goes to the console when the app has no errorHandler, and does not throw', () => {
    const failure = new Error('500 from the server');
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      reportError(failure, child(), 'CPopconfirm @confirm'),
    ).not.toThrow();
    expect(error).toHaveBeenCalledWith(failure);

    error.mockClear();
    expect(() =>
      reportError(failure, null, 'CPopconfirm @confirm'),
    ).not.toThrow();
    expect(error).toHaveBeenCalledWith(failure);
  });

  it("never throws, even when the app's errorHandler does", () => {
    const thrown = new Error('the handler broke');
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const instance = child({
      errorHandler: () => {
        throw thrown;
      },
    });

    expect(() =>
      reportError(new Error('500'), instance, 'CDialog @confirm'),
    ).not.toThrow();
    expect(error).toHaveBeenCalledWith('CDialog @confirm:', thrown);
  });
});
