import type { ComponentType } from 'react';

import { ButtonDemo } from './demos/button';
import { TextDemo } from './demos/text';
import { TokensDemo } from './demos/tokens';

export type DemoLevel = 'tokens' | 'atom' | 'pattern' | 'block' | 'layout';
export type DemoEntry = { name: string; title: string; level: DemoLevel; Demo: ComponentType };

export const DEMOS: DemoEntry[] = [
  { name: 'tokens', title: 'Tokens', level: 'tokens', Demo: TokensDemo },
  { name: 'text', title: 'Text', level: 'atom', Demo: TextDemo },
  { name: 'button', title: 'Button', level: 'atom', Demo: ButtonDemo },
];

export const LEVEL_TITLES: Record<DemoLevel, string> = {
  tokens: 'Tokens',
  atom: 'Atoms',
  pattern: 'Patterns',
  block: 'Blocks',
  layout: 'Layouts',
};
