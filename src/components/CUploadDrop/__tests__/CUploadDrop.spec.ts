import { mount } from '@vue/test-utils';
import { h } from 'vue';
import { describe, expect, it } from 'vitest';
import CField from '../../CField/CField.vue';
import CUploadDrop from '../CUploadDrop.vue';
import CConfigProvider from '../../CConfigProvider/CConfigProvider.vue';
import { en } from '../../../i18n/en';
import { extendLocale } from '../../../i18n/extend';

function file(name: string, size = 100, type = ''): File {
  return new File([new Uint8Array(size)], name, { type });
}

/** jsdom has no DragEvent with files: a plain event carrying them. */
function drop(target: Element, files: File[]): void {
  const event = new Event('drop', { bubbles: true, cancelable: true });

  Object.defineProperty(event, 'dataTransfer', {
    value: { files, types: ['Files'] },
  });
  target.dispatchEvent(event);
}

describe('CUploadDrop', () => {
  it('is a file input inside a label, with the zone text', () => {
    const wrapper = mount(CUploadDrop, {
      props: { accept: '.pem,.crt', maxSize: 262144, ariaLabel: 'Certificate' },
    });
    const input = wrapper.find('input');

    expect(wrapper.element.tagName).toBe('LABEL');
    expect(input.attributes('type')).toBe('file');
    expect(input.attributes('accept')).toBe('.pem,.crt');
    expect(input.attributes('aria-label')).toBe('Certificate');
    expect(wrapper.find('.c-upload-drop__meta').text()).toBe(
      '.pem · .crt · max 256 KiB',
    );
  });

  it('takes dropped files that pass, turns the rest down with a message', () => {
    const wrapper = mount(CUploadDrop, {
      props: { accept: '.pem', maxSize: 1000, multiple: true },
    });

    drop(wrapper.element, [
      file('ca.pem'),
      file('bundle.zip'),
      file('big.pem', 2000),
    ]);

    expect(wrapper.emitted('select')![0]![0]).toHaveLength(1);
    const rejections = wrapper.emitted('reject')![0]![0] as {
      reason: string;
    }[];

    expect(rejections.map((r) => r.reason)).toEqual(['type', 'size']);
    expect(wrapper.emitted('update:error')![0]).toEqual([
      '“bundle.zip” is not an accepted type.\n“big.pem” is larger than 1000 B.',
    ]);
  });

  it('names every file turned down, and counts past three', () => {
    const wrapper = mount(CUploadDrop, {
      props: { accept: '.pem', multiple: true },
    });

    drop(wrapper.element, [
      file('a.zip'),
      file('b.zip'),
      file('c.zip'),
      file('d.zip'),
      file('e.zip'),
    ]);

    expect(wrapper.emitted('update:error')![0]).toEqual([
      [
        '5 files were not added:',
        '“a.zip” is not an accepted type.',
        '“b.zip” is not an accepted type.',
        '“c.zip” is not an accepted type.',
        'and 2 more.',
      ].join('\n'),
    ]);
    expect(wrapper.emitted('reject')![0]![0]).toHaveLength(5);
  });

  it('says a line shared by several files once', () => {
    const wrapper = mount(CUploadDrop);

    drop(wrapper.element, [file('a.pem'), file('b.pem'), file('c.pem')]);

    expect(wrapper.emitted('update:error')![0]).toEqual([
      'Only one file can be added.',
    ]);
  });

  it('takes one file where multiple is off', () => {
    const wrapper = mount(CUploadDrop);

    drop(wrapper.element, [file('a.pem'), file('b.pem')]);

    expect(wrapper.emitted('select')![0]![0]).toHaveLength(1);
    expect(wrapper.emitted('update:error')![0]).toEqual([
      'Only one file can be added.',
    ]);
  });

  it('matches MIME rules and stops at maxCount', () => {
    const wrapper = mount(CUploadDrop, {
      props: { accept: 'image/*', multiple: true, maxCount: 1 },
    });

    drop(wrapper.element, [
      file('a.png', 10, 'image/png'),
      file('b.png', 10, 'image/png'),
    ]);

    expect(wrapper.emitted('select')![0]![0]).toHaveLength(1);
    expect(
      (wrapper.emitted('reject')![0]![0] as { reason: string }[])[0]!.reason,
    ).toBe('count');
  });

  it('clears its error on a pick taken whole', async () => {
    const wrapper = mount(CUploadDrop, {
      props: { error: 'Old', 'onUpdate:error': () => undefined },
    });

    expect(wrapper.classes()).toContain('c-upload-drop--invalid');
    drop(wrapper.element, [file('a.pem')]);
    expect(wrapper.emitted('update:error')![0]).toEqual([undefined]);
  });

  it('shows the drop line while files are dragged over', async () => {
    const wrapper = mount(CUploadDrop);
    const enter = new Event('dragenter', { bubbles: true, cancelable: true });

    Object.defineProperty(enter, 'dataTransfer', {
      value: { types: ['Files'] },
    });
    wrapper.element.dispatchEvent(enter);
    await wrapper.vm.$nextTick();

    expect(wrapper.classes()).toContain('c-upload-drop--dragover');
    expect(wrapper.find('.c-upload-drop__text').text()).toBe(
      'Drop your file here',
    );
  });

  it('ignores a drop while disabled', () => {
    const wrapper = mount(CUploadDrop, { props: { disabled: true } });

    drop(wrapper.element, [file('a.pem')]);
    expect(wrapper.emitted('select')).toBeUndefined();
    expect(wrapper.find('input').attributes('disabled')).toBeDefined();
  });

  it('is named and described by its field', () => {
    const wrapper = mount(CField, {
      props: { label: 'CA certificate', error: 'Expired' },
      slots: { default: () => h(CUploadDrop, { accept: '.pem' }) },
    });
    const input = wrapper.find('input');

    expect(wrapper.find('label.c-field__label').attributes('for')).toBe(
      input.attributes('id'),
    );
    expect(input.attributes('aria-invalid')).toBe('true');
    expect(input.attributes('aria-describedby')!.split(' ')).toHaveLength(2);
  });

  it('keeps its text out of the name the field gives it', () => {
    const wrapper = mount(CField, {
      props: { label: 'CA certificate' },
      slots: { default: () => h(CUploadDrop, { accept: '.pem' }) },
    });

    expect(
      wrapper.find('.c-upload-drop__content').attributes('aria-hidden'),
    ).toBe('true');
    expect(wrapper.find('input').attributes('aria-label')).toBeUndefined();
    expect(mount(CUploadDrop).find('input').attributes('aria-label')).toBe(
      'Drag and drop your file here',
    );
  });

  it('opens dropped folders, with files beside them, and keeps the paths', async () => {
    const wrapper = mount(CUploadDrop, {
      props: { multiple: true, accept: '.pem' },
    });
    const ca = file('ca.pem');
    const key = file('notes.txt');
    const loose = file('loose.pem');
    const fileEntry = (f: File, fullPath: string) => ({
      isFile: true,
      isDirectory: false,
      fullPath,
      file: (ok: (f: File) => void) => ok(f),
    });
    let read = false;
    const folder = {
      isFile: false,
      isDirectory: true,
      fullPath: '/certs',
      createReader: () => ({
        // Batches until an empty one, as a browser hands them over.
        readEntries: (ok: (e: unknown[]) => void) => {
          ok(
            read
              ? []
              : [
                  fileEntry(ca, '/certs/eu/ca.pem'),
                  fileEntry(key, '/certs/notes.txt'),
                  fileEntry(file('.DS_Store'), '/certs/.DS_Store'),
                ],
          );
          read = true;
        },
      }),
    };
    const event = new Event('drop', { bubbles: true, cancelable: true });

    Object.defineProperty(event, 'dataTransfer', {
      value: {
        types: ['Files'],
        files: [],
        items: [
          {
            kind: 'file',
            getAsFile: () => null,
            webkitGetAsEntry: () => folder,
          },
          {
            kind: 'file',
            getAsFile: () => loose,
            webkitGetAsEntry: () => fileEntry(loose, '/loose.pem'),
          },
        ],
      },
    });
    wrapper.element.dispatchEvent(event);
    await new Promise((resolve) => setTimeout(resolve));

    const [files, paths] = wrapper.emitted('select')![0]! as [File[], string[]];

    expect(files).toEqual([ca, loose]);
    expect(paths).toEqual(['certs/eu/ca.pem', 'loose.pem']);
    expect(
      (wrapper.emitted('reject')![0]![0] as { path: string }[]).map(
        (r) => r.path,
      ),
    ).toEqual(['certs/notes.txt']);
  });

  it('stays its colour when its error is not bound', () => {
    const wrapper = mount(CUploadDrop, { props: { accept: '.pem' } });

    drop(wrapper.element, [file('pic.png')]);
    expect(wrapper.emitted('reject')).toHaveLength(1);
    expect(wrapper.classes()).not.toContain('c-upload-drop--invalid');
  });

  it('is named by its slot and points at no missing meta', () => {
    const wrapper = mount(CUploadDrop, {
      props: { accept: '.pem' },
      slots: { default: '<b>Add a certificate</b>' },
    });
    const input = wrapper.find('input');

    expect(input.attributes('aria-label')).toBeUndefined();
    expect(input.attributes('aria-describedby')).toBeUndefined();
    expect(
      wrapper.find('.c-upload-drop__content').attributes('aria-hidden'),
    ).toBeUndefined();
  });

  it('with directory, a click chooses a folder and its files keep their paths', async () => {
    const wrapper = mount(CUploadDrop, { props: { directory: true } });
    const input = wrapper.find('input');

    expect(input.attributes('webkitdirectory')).toBeDefined();
    expect(input.attributes('multiple')).toBeDefined();
    expect(wrapper.text()).toContain('click to choose one');

    const a = file('a.jpg');
    const b = file('b.jpg');

    Object.defineProperty(a, 'webkitRelativePath', { value: 'photos/a.jpg' });
    Object.defineProperty(b, 'webkitRelativePath', {
      value: 'photos/2026/b.jpg',
    });
    Object.defineProperty(input.element, 'files', { value: [a, b] });
    await input.trigger('change');

    expect(wrapper.emitted('select')?.[0]).toEqual([
      [a, b],
      ['photos/a.jpg', 'photos/2026/b.jpg'],
    ]);
  });
});

describe('CUploadDrop readonly', () => {
  it('takes no dropped file when readonly', () => {
    const wrapper = mount(CUploadDrop, { props: { readonly: true } });

    drop(wrapper.get('.c-upload-drop').element, [file('a.txt')]);

    expect(wrapper.emitted('select')).toBeUndefined();
    expect(wrapper.get('input').attributes('disabled')).toBeUndefined();
  });
});

describe('CUploadDrop in a locale', () => {
  it('takes its words from the locale it stands in', () => {
    const locale = extendLocale(en, {
      uploadDrop: {
        text: 'Put a file here',
        maxSize: (size: string) => `up to ${size}`,
      },
    });
    const root = mount(
      () =>
        h(CConfigProvider, { locale }, () =>
          h(CUploadDrop, { maxSize: 262144 }),
        ),
      { attachTo: document.body },
    );

    expect(root.get('.c-upload-drop__text').text()).toBe('Put a file here');
    expect(root.get('.c-upload-drop__meta').text()).toBe('up to 256 KiB');
    root.unmount();
  });
});
