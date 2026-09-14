<script setup lang="ts">
  import { computed, ref } from 'vue';
  import ProbeLevel1 from './dev/ProbeLevel1.vue';
  import {
    BUTTON_SIZES,
    BUTTON_VARIANTS,
    CButton,
    CConfigProvider,
    CField,
    CFieldRow,
    CInput,
    CTextarea,
    DENSITIES,
    THEMES,
    VERSION,
    useDensity,
    useTheme,
    type Density,
    type Theme,
  } from './index';

  const { theme, setTheme, resetTheme } = useTheme();
  const { density, setDensity } = useDensity();

  // v-model targets: the composable refs are read-only by design, so the
  // selectors go through the setters.
  const themeModel = computed<Theme>({
    get: () => theme.value,
    set: setTheme,
  });
  const densityModel = computed<Density>({
    get: () => density.value,
    set: setDensity,
  });

  const endpoint = ref('s3.eu-central-1.clyso.com');
  const bucket = ref('');
  const notes = ref('');
  const search = ref('');
  const secret = ref('hunter2');
  const size = ref('512');
  const secretVisible = ref(false);

  const SEMANTIC = ['primary', 'info', 'success', 'warning', 'error'] as const;
  const SURFACES = ['bg', 'bg-elev', 'bg-deep', 'card-bg'] as const;
  const DENSITY_TOKENS = [
    '--d-input-h',
    '--d-row-h',
    '--d-text-base',
    '--d-radius',
    '--d-check-size',
    '--d-ico',
  ];
</script>

<template>
  <CConfigProvider>
    <main class="dev">
      <header class="dev__head">
        <div>
          <h3 class="dev__title">Clyso UI Kit</h3>

          <p class="dev__meta mono-label">
            v{{ VERSION }} · phase 7 · input affixes · design system 2026-09
          </p>
        </div>

        <div class="dev__switchers">
          <label class="dev__field">
            <span class="mono-label">Theme</span>

            <select
              v-model="themeModel"
              class="dev__select"
            >
              <option
                v-for="t in THEMES"
                :key="t"
                :value="t"
              >
                {{ t }}
              </option>
            </select>
          </label>

          <label class="dev__field">
            <span class="mono-label">Density</span>

            <select
              v-model="densityModel"
              class="dev__select"
            >
              <option
                v-for="d in DENSITIES"
                :key="d"
                :value="d"
              >
                {{ d }}
              </option>
            </select>
          </label>

          <button
            type="button"
            class="dev__reset"
            @click="resetTheme"
          >
            follow system
          </button>
        </div>
      </header>

      <section class="dev__section">
        <p class="mono-label">CField + CInput / CTextarea</p>

        <div class="dev__stack">
          <CFieldRow>
            <CField
              label="Endpoint"
              hint="Host and port"
              required
            >
              <CInput v-model="endpoint" />
            </CField>

            <CField
              label="Bucket"
              error="Already taken"
            >
              <CInput
                v-model="bucket"
                placeholder="my-bucket"
              />
            </CField>
          </CFieldRow>
        </div>

        <div class="dev__stack">
          <CFieldRow>
            <CField
              label="Disabled"
              hint="Not editable"
            >
              <CInput
                model-value="locked"
                disabled
              />
            </CField>

            <CField label="Password">
              <CInput type="password" />
            </CField>
          </CFieldRow>
        </div>

        <div class="dev__stack">
          <CFieldRow>
            <CField label="Search">
              <CInput
                v-model="search"
                type="search"
                placeholder="Filter buckets"
              >
                <template #prefix>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <circle
                      cx="11"
                      cy="11"
                      r="7"
                    />

                    <path d="M20 20l-4.5-4.5" />
                  </svg>
                </template>
              </CInput>
            </CField>

            <CField
              label="Secret"
              hint="Suffix is a real button with a name"
            >
              <CInput
                v-model="secret"
                :type="secretVisible ? 'text' : 'password'"
                :suffix-label="secretVisible ? 'Hide secret' : 'Show secret'"
                @suffix-click="secretVisible = !secretVisible"
              >
                <template #suffix>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path
                      d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z"
                    />

                    <circle
                      cx="12"
                      cy="12"
                      r="2.5"
                    />
                  </svg>
                </template>
              </CInput>
            </CField>
          </CFieldRow>
        </div>

        <div class="dev__stack">
          <CFieldRow>
            <CField
              label="Size"
              hint="Plain suffix — a unit, not a control"
            >
              <CInput
                v-model="size"
                type="number"
              >
                <template #suffix>GB</template>
              </CInput>
            </CField>

            <CField label="Both affixes">
              <CInput
                model-value="chorus"
                suffix-label="Clear"
              >
                <template #prefix>@</template>

                <template #suffix>
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </template>
              </CInput>
            </CField>
          </CFieldRow>
        </div>

        <div class="dev__stack">
          <CField
            label="Notes"
            hint="Replaced by the error when there is one"
          >
            <CTextarea
              v-model="notes"
              placeholder="Anything the operator should know"
            />
          </CField>
        </div>
      </section>

      <section class="dev__section">
        <p class="mono-label">CButton — variants</p>

        <div class="dev__row">
          <CButton
            v-for="variant in BUTTON_VARIANTS"
            :key="variant"
            :variant="variant"
          >
            {{ variant }}
          </CButton>
        </div>

        <p class="mono-label dev__sublabel">Sizes — sm and lg bypass density</p>

        <div class="dev__row dev__row--baseline">
          <CButton
            v-for="size in BUTTON_SIZES"
            :key="size"
            variant="primary"
            :size="size"
          >
            {{ size }}
          </CButton>
        </div>

        <p class="mono-label dev__sublabel">States</p>

        <div class="dev__row">
          <CButton
            variant="primary"
            disabled
          >
            disabled
          </CButton>

          <CButton
            variant="primary"
            loading
          >
            loading
          </CButton>

          <CButton
            variant="secondary"
            loading
          >
            loading
          </CButton>

          <CButton
            variant="primary"
            icon-only
            label="Add"
          >
            <template #icon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <path d="M12 5v14M5 12h14" />
              </svg>
            </template>
          </CButton>

          <CButton as="a">as="a"</CButton>
        </div>

        <p class="mono-label dev__sublabel">With icon</p>

        <div class="dev__row">
          <CButton variant="primary">
            <template #icon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <path d="M5 13l4 4L19 7" />
              </svg>
            </template>

            Save
          </CButton>

          <CButton variant="danger">
            <template #icon>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.5"
              >
                <path d="M4 7h16M9 7V4h6v3M7 7l1 13h8l1-13" />
              </svg>
            </template>

            Delete
          </CButton>
        </div>
      </section>

      <section class="dev__section">
        <p class="mono-label">Semantic colours</p>

        <div class="dev__row">
          <div
            v-for="name in SEMANTIC"
            :key="name"
            class="swatch"
          >
            <span
              class="swatch__chip"
              :style="{ background: `var(--${name})` }"
            ></span>

            <span class="swatch__name mono">--{{ name }}</span>
          </div>
        </div>
      </section>

      <section class="dev__section">
        <p class="mono-label">Surfaces</p>

        <div class="dev__row">
          <div
            v-for="name in SURFACES"
            :key="name"
            class="swatch"
          >
            <span
              class="swatch__chip swatch__chip--bordered"
              :style="{ background: `var(--${name})` }"
            ></span>

            <span class="swatch__name mono">--{{ name }}</span>
          </div>
        </div>
      </section>

      <section class="dev__section">
        <p class="mono-label">Typography</p>

        <h1>NeueMachina h1</h1>

        <h3>NeueMachina h3</h3>

        <p>Noto Sans — body text. Migrate Ceph clusters without downtime.</p>

        <p class="mono">JetBrains Mono — 142 ops/s · 99.98% · tabular nums</p>
      </section>

      <section class="dev__section">
        <p class="mono-label">Density tokens — {{ density }}</p>

        <div class="dev__row">
          <div
            v-for="token in DENSITY_TOKENS"
            :key="token"
            class="dtoken"
          >
            <span class="dtoken__name mono">{{ token }}</span>

            <span
              class="dtoken__bar"
              :style="{ height: `var(${token})` }"
            ></span>
          </div>
        </div>

        <div class="fauxinput">field sized by var(--d-input-h)</div>
      </section>

      <section class="dev__section">
        <p class="mono-label">Injection — three levels below the provider</p>

        <div class="dev__stack">
          <ProbeLevel1 />
        </div>
      </section>

      <section class="dev__section">
        <p class="mono-label">Scoped provider — target="self", subtree only</p>

        <div class="dev__row">
          <CConfigProvider
            v-for="scoped in THEMES"
            :key="scoped"
            :theme="scoped"
            density="compact"
            target="self"
            class="scoped"
          >
            <p class="mono-label">{{ scoped }} · compact</p>

            <ProbeLevel1 />

            <div class="dev__row">
              <CButton
                v-for="variant in BUTTON_VARIANTS"
                :key="variant"
                :variant="variant"
                size="sm"
              >
                {{ variant }}
              </CButton>
            </div>
          </CConfigProvider>
        </div>
      </section>

      <section class="dev__section">
        <p class="mono-label">Pin classes — unaffected by the page theme</p>

        <div class="dev__row">
          <div class="pinned pin-light">light</div>

          <div class="pinned pin-dark">dark</div>

          <div class="pinned pin-hc">hc</div>
        </div>
      </section>
    </main>
  </CConfigProvider>
</template>

<style scoped>
  .dev {
    max-width: 900px;
    padding: var(--space-7) var(--space-6);
    margin: 0 auto;
  }

  .dev__head {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    align-items: flex-end;
    justify-content: space-between;
    padding-bottom: var(--space-5);
    border-bottom: var(--bw-hair) solid var(--border);
  }

  .dev__title {
    margin: 0;
  }

  .dev__meta {
    margin: var(--space-1) 0 0;
  }

  .dev__switchers {
    display: flex;
    gap: var(--space-4);
  }

  .dev__field {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .dev__select {
    height: var(--d-input-h);
    padding: 0 var(--d-input-px);
    font-family: var(--font-sans);
    font-size: var(--d-text-base);
    color: var(--fg-1);
    background: var(--input-bg-subtle);
    border: var(--bw-hair) solid var(--input-border);
    border-radius: var(--d-radius);
  }

  .dev__select:focus-visible {
    border-color: var(--primary);
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .dev__section {
    margin-top: var(--d-section);
  }

  .dev__row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-4);
    margin-top: var(--d-stack);
  }

  .swatch {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
  }

  .swatch__chip {
    display: block;
    width: 72px;
    height: 44px;
    border-radius: var(--d-radius);
  }

  .swatch__chip--bordered {
    border: var(--bw-hair) solid var(--border-strong);
  }

  .swatch__name {
    font-size: var(--fs-2xs);
    color: var(--fg-3);
  }

  .dtoken {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    align-items: flex-start;
  }

  .dtoken__name {
    font-size: var(--fs-2xs);
    color: var(--fg-3);
  }

  .dtoken__bar {
    width: 40px;
    background: var(--primary);
    border-radius: var(--d-radius);
  }

  .fauxinput {
    display: flex;
    align-items: center;
    height: var(--d-input-h);
    padding: 0 var(--d-input-px);
    margin-top: var(--d-stack);
    font-size: var(--d-text-base);
    color: var(--fg-2);
    background: var(--input-bg-subtle);
    border: var(--bw-hair) solid var(--input-border);
    border-radius: var(--d-radius);
  }

  .dev__sublabel {
    margin-top: var(--d-section);
  }

  .dev__row--baseline {
    align-items: baseline;
  }

  .dev__stack {
    margin-top: var(--d-stack);
  }

  .dev__reset {
    height: var(--d-input-h);
    padding: 0 var(--d-input-px);
    font-family: var(--font-mono);
    font-size: var(--d-text-meta);
    color: var(--fg-2);
    cursor: pointer;
    background: transparent;
    border: var(--bw-hair) solid var(--input-border);
    border-radius: var(--d-radius);
  }

  .dev__reset:hover {
    color: var(--primary);
    border-color: var(--primary);
  }

  .dev__reset:focus-visible {
    outline: none;
    box-shadow: var(--focus-ring);
  }

  .scoped {
    display: flex;
    flex: 1 1 220px;
    flex-direction: column;
    gap: var(--space-2);
    padding: var(--space-4);
    color: var(--fg-1);
    background: var(--bg);
    border: var(--bw-hair) solid var(--card-border);
    border-radius: var(--radius-md);
  }

  .pinned {
    display: flex;
    flex: 1 1 160px;
    align-items: center;
    justify-content: center;
    min-height: 72px;
    font-family: var(--font-mono);
    font-size: var(--d-text-base);
    color: var(--fg-1);
    border: var(--bw-hair) solid var(--card-border);
    border-radius: var(--radius-md);
  }
</style>
