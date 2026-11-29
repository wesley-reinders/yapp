import { ActionIcon, Button, createTheme, Modal, NativeSelect, Paper, TextInput, Title } from '@mantine/core';

export const codeColors = {
  background: '#101f19',
  foreground: '#e2eee8',
};

export const theme = createTheme({
  fontFamily: 'Inter, Helvetica, Roboto, Arial, sans-serif',
  headings: { fontFamily: 'Inter, Helvetica, Roboto, Arial, sans-serif' },
  primaryColor: 'fern',
  primaryShade: 8,
  defaultRadius: 'md',
  focusRing: 'auto',
  spacing: {
    xs: '0.25rem',
    sm: '0.5rem',
    md: '0.75rem',
    lg: '1rem',
    xl: '1.25rem',
  },
  radius: {
    xs: '0.125rem',
    sm: '0.25rem',
    md: '0.375rem',
    lg: '0.5rem',
    xl: '3rem',
  },
  colors: {
    fern: [
      '#e8f8ee', '#cdf0db', '#a4e4bf', '#80d6a6', '#5bc68a',
      '#39b373', '#25985d', '#1c8351', '#177546', '#135e39',
    ],
    gray: [
      '#f7faf8', '#eef5f0', '#e3ede6', '#d3e2d8', '#bfcec4',
      '#a3b6a9', '#809589', '#647c6e', '#40594d', '#253a2f',
    ],
    dark: [
      codeColors.foreground, '#bacdc1', '#9ab1a4', '#7e988a', '#5b7668',
      '#3a5549', '#2b4238', '#20352c', '#172a22', codeColors.background,
    ],
  },
  components: {
    ActionIcon: ActionIcon.extend({ defaultProps: { variant: 'subtle' } }),
    Button: Button.extend({ defaultProps: { size: 'sm' } }),
    Modal: Modal.extend({
      defaultProps: { centered: true, radius: 'lg', padding: 'lg' },
      styles: { title: { fontWeight: 600 } },
    }),
    NativeSelect: NativeSelect.extend({ defaultProps: { size: 'sm' } }),
    Paper: Paper.extend({ defaultProps: { withBorder: true, radius: 'lg' } }),
    TextInput: TextInput.extend({ defaultProps: { size: 'sm' } }),
    Title: Title.extend({ styles: { root: { fontWeight: 600 } } }),
  },
});
