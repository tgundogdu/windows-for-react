import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import { installDomEnvironment, resetDomEnvironment } from './support/dom-environment';

installDomEnvironment();

afterEach(() => {
  cleanup();
  resetDomEnvironment();
});
