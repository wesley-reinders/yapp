import { ActionIcon, Button, createTheme, Modal, NativeSelect, Paper, TextInput, Title } from '@mantine/core';

export const codeColors = {
  background: '#1b2435',
  foreground: '#eaeafb',
};

export const theme = createTheme({
  fontFamily: 'Inter, Helvetica, Roboto, Arial, sans-serif',
  headings: { fontFamily: 'Inter, Helvetica, Roboto, Arial, sans-serif' },
  primaryColor: 'iris',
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
    iris: [
      '#f2efff', '#e5dfff', '#d6cbff', '#c3b4fa', '#ac99f1',
      '#967ee8', '#7d65d2', '#6550bb', '#5141a8', '#3d327c',
    ],
    gray: [
      '#f8f8fd', '#efeff8', '#e5e5f0', '#d6d7e6', '#c4c6d8',
      '#a4a7bc', '#71758e', '#575c75', '#414760', '#30364c',
    ],
    dark: [
      codeColors.foreground, '#d2d3e7', '#b6b8ca', '#9398b0', '#626984',
      '#3b435c', '#2b2d47', '#242d42', '#20283b', codeColors.background,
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
