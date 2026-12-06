import {defineTheme} from '@astryxdesign/core/theme';

// Every value points at a token in src/styles/tokens.css, so the palette has one source.
export const eventivoreTheme = defineTheme({
  name: 'eventivore',

  typography: {
    scale: {base: 16, ratio: 1.25},
    body: {family: 'Barlow', fallbacks: 'ui-sans-serif, system-ui, sans-serif'},
    heading: {
      family: 'Sofia Sans Extra Condensed',
      fallbacks: 'ui-sans-serif, sans-serif',
      weight: 'normal',
    },
  },

  radius: {base: 4, multiplier: 0},

  motion: {fast: 120, medium: 220, slow: 420, ratio: 0.75},

  tokens: {
    '--color-accent': 'var(--brand-orange)',
    '--color-accent-muted': 'var(--brand-orange-deep)',
    '--color-on-accent': 'var(--brand-ground)',
    '--color-text-accent': 'var(--brand-orange)',
    '--color-icon-accent': 'var(--brand-orange)',
    '--color-background-body': 'var(--brand-ground)',
    '--color-background-surface': 'var(--brand-surface)',
    '--color-background-card': 'var(--brand-surface)',
    '--color-background-popover': 'var(--brand-surface-2)',
    '--color-background-muted': 'var(--brand-surface)',
    '--color-text-primary': 'var(--brand-ink)',
    '--color-text-secondary': 'var(--brand-muted)',
    '--color-icon-primary': 'var(--brand-ink)',
    '--color-icon-secondary': 'var(--brand-muted)',
    '--color-border': 'var(--brand-line)',
    '--color-border-emphasized': 'var(--brand-field-edge)',
    '--color-border-control': 'var(--brand-field-edge)',
    '--color-error': 'var(--brand-danger)',
    '--color-text-error': 'var(--brand-danger)',
    '--color-border-error': 'var(--brand-danger)',
    '--color-icon-error': 'var(--brand-danger)',
    '--color-success': 'var(--brand-success)',
    '--color-text-success': 'var(--brand-success)',
    '--color-border-success': 'var(--brand-success)',
    '--color-icon-success': 'var(--brand-success)',
    '--focus-outline-color': 'var(--brand-yellow)',
    '--focus-outline-width': '2px',
    '--size-element-lg': '48px',
  },

  components: {
    button: {
      base: {
        fontFamily: 'var(--font-display)',
        fontWeight: '400',
        fontSize: 'var(--text-lg)',
        textTransform: 'uppercase',
        letterSpacing: '0',
      },
      'variant:primary': {
        backgroundColor: 'var(--brand-orange)',
        color: 'var(--brand-ground)',
        ':hover': {backgroundColor: 'var(--brand-orange-hover)'},
        ':active': {backgroundColor: 'var(--brand-orange-press)'},
      },
      'variant:secondary': {
        backgroundColor: 'transparent',
        color: 'var(--brand-ink)',
        borderWidth: '1px',
        borderStyle: 'solid',
        borderColor: 'var(--brand-ink)',
      },
    },
  },
});
