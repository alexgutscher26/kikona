import { createHighlighterCore } from 'shiki/core';
import { createJavaScriptRegexEngine } from 'shiki/engine/javascript';
import css from '@shikijs/langs/css';
import json from '@shikijs/langs/json';
import jsx from '@shikijs/langs/jsx';
import markdown from '@shikijs/langs/markdown';
import shellscript from '@shikijs/langs/shellscript';
import tsx from '@shikijs/langs/tsx';
import { reactBitsDarkTheme, reactBitsLightTheme } from './shiki-themes';

const LANGUAGE_ALIASES = {
  js: 'jsx',
  javascript: 'jsx',
  ts: 'tsx',
  typescript: 'tsx',
  bash: 'shellscript',
  sh: 'shellscript',
  shell: 'shellscript',
  zsh: 'shellscript',
  md: 'markdown'
};

let highlighterPromise = null;

export const renderCode = async (code, language = 'jsx') => {
  highlighterPromise ||= createHighlighterCore({
    themes: [reactBitsLightTheme, reactBitsDarkTheme],
    langs: [jsx, tsx, css, shellscript, json, markdown],
    engine: createJavaScriptRegexEngine()
  });
  const highlighter = await highlighterPromise;
  const lang = LANGUAGE_ALIASES[language] || language || 'jsx';

  return highlighter.codeToHtml(String(code), {
    lang,
    themes: {
      light: 'kinora-light',
      dark: 'kinora-dark'
    },
    defaultColor: false
  });
};
