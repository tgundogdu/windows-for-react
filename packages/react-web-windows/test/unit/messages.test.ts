import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import type { WebWindowMessages } from '../../src';
import { en } from '../../src/locales/en';
import { tr } from '../../src/locales/tr';
import { resolveMessages } from '../../src/messages';
import { createTestManager } from '../support/fixtures';

const localesDir = fileURLToPath(new URL('../../src/locales/', import.meta.url));
const localeCodes = readdirSync(localesDir).map((file) => file.replace(/\.ts$/, ''));

/** `pt-BR` → `ptBR`, `zh-CN` → `zhCN`. */
const toExportName = (code: string) => code.replace(/-(\w+)/, (_, region: string) => region);

const loadLocale = async (code: string): Promise<WebWindowMessages> => {
  const module: Record<string, WebWindowMessages> = await import(pathToFileURL(`${localesDir}${code}.ts`).href);
  return module[toExportName(code)];
};

const textKeys = (messages: WebWindowMessages) =>
  Object.entries(messages).flatMap(([section, texts]) => Object.keys(texts).map((key) => `${section}.${key}`));

describe('locale packs', () => {
  it('ships the 18 agreed languages', () => {
    expect(localeCodes.sort()).toEqual(
      ['ar', 'de', 'en', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'nl', 'pl', 'pt-BR', 'ru', 'sv', 'tr', 'uk', 'zh-CN'].sort()
    );
  });

  it.each(localeCodes)('%s exports a complete pack named after its code', async (code) => {
    const messages = await loadLocale(code);
    expect(messages).toBeDefined();
    expect(textKeys(messages)).toEqual(textKeys(en));
    for (const texts of Object.values(messages)) {
      for (const text of Object.values(texts as Record<string, string>)) expect(text.trim()).not.toBe('');
    }
  });

  it('has a package.json export for every pack', () => {
    const packageJson = JSON.parse(readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
    for (const code of localeCodes) {
      expect(packageJson.exports[`./locales/${code}`]).toEqual({
        types: `./dist/locales/${code}.d.ts`,
        default: `./dist/locales/${code}.js`
      });
    }
  });
});

describe('resolveMessages', () => {
  it('returns English without input', () => {
    expect(resolveMessages()).toEqual(en);
  });

  it('fills missing sections and texts from English', () => {
    const messages = resolveMessages({ window: { close: 'Kapat' }, fallback: { retry: 'Tekrar' } });
    expect(messages.window).toEqual({ ...en.window, close: 'Kapat' });
    expect(messages.dock).toEqual(en.dock);
    expect(messages.fallback).toEqual({ ...en.fallback, retry: 'Tekrar' });
  });
});

describe('manager messages', () => {
  it('defaults to English', () => {
    expect(createTestManager().getMessages()).toEqual(en);
  });

  it('starts with the configured messages', () => {
    expect(createTestManager({ messages: tr }).getMessages()).toEqual(tr);
    expect(createTestManager({ messages: { dock: { tile: 'Grid' } } }).getMessages().dock.tile).toBe('Grid');
  });

  it('setMessages replaces the messages and falls back to English, not to the previous ones', () => {
    const manager = createTestManager({ messages: tr });
    const listener = vi.fn();
    manager.store.subscribe(listener);

    manager.setMessages({ window: { close: 'Schließen' } });
    expect(manager.getMessages().window.close).toBe('Schließen');
    expect(manager.getMessages().window.minimize).toBe(en.window.minimize);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});

describe('entry texts', () => {
  it('uses the registry texts without getEntryText', () => {
    const manager = createTestManager();
    expect(manager.getEntryText('plain')).toEqual({ title: 'Plain', description: 'A plain window', keywords: ['simple'] });
    expect(manager.getEntryText('greeting')).toEqual({ title: 'Greeting', description: undefined, keywords: [] });
  });

  it('returns undefined for unknown keys, including Object.prototype names', () => {
    const manager = createTestManager();
    expect(manager.getEntryText('missing')).toBeUndefined();
    expect(manager.getEntryText('toString')).toBeUndefined();
  });

  it('applies getEntryText and keeps the registry value of omitted fields', () => {
    const getEntryText = vi.fn((key: string) => (key === 'plain' ? { title: 'Sade', keywords: ['basit'] } : {}));
    const manager = createTestManager({ getEntryText });

    expect(manager.getEntryText('plain')).toEqual({ title: 'Sade', description: 'A plain window', keywords: ['basit'] });
    expect(manager.getEntryText('greeting')?.title).toBe('Greeting');
    expect(getEntryText).toHaveBeenCalledWith('plain', expect.objectContaining({ title: 'Plain' }));
  });

  it('opens windows with the translated title', () => {
    const manager = createTestManager({ getEntryText: () => ({ title: 'Çeviri' }) });
    const handle = manager.openWindow('plain');
    expect(manager.getWindow(handle.id)?.config.title).toBe('Çeviri');
  });

  it('refreshEntryTexts updates open windows that use the registry title', () => {
    let language = 'en';
    const manager = createTestManager({
      getEntryText: (key, entry) => (language === 'tr' && key === 'plain' ? { title: 'Sade' } : { title: entry.title })
    });
    const registryTitled = manager.openWindow('plain');
    const optionTitled = manager.openWindow('plain', {}, { title: 'Own' });
    const renamed = manager.openWindow('plain');
    manager.updateWindow(renamed.id, { title: 'Renamed' });
    const updatedById = manager.openWindow('plain', {}, { id: 'fixed' });
    manager.openWindow('plain', {}, { id: 'fixed', ifExists: 'update', title: 'Updated' });
    const other = manager.openWindow('greeting', { name: 'Ada' });

    language = 'tr';
    const before = manager.getWindow(other.id);
    manager.refreshEntryTexts();

    expect(manager.getWindow(registryTitled.id)?.config.title).toBe('Sade');
    expect(manager.getWindow(optionTitled.id)?.config.title).toBe('Own');
    expect(manager.getWindow(renamed.id)?.config.title).toBe('Renamed');
    expect(manager.getWindow(updatedById.id)?.config.title).toBe('Updated');
    // Unchanged windows keep their reference.
    expect(manager.getWindow(other.id)).toBe(before);
    expect(manager.getEntryText('plain')?.title).toBe('Sade');
  });

  it('refreshEntryTexts leaves closing windows alone', async () => {
    let title = 'First';
    const manager = createTestManager({
      getEntryText: () => ({ title }),
      layout: { animation: { enter: 'fade', exit: 'fade', duration: 100 } }
    });
    const handle = manager.openWindow('plain');
    await manager.closeWindow(handle.id);
    expect(manager.getWindow(handle.id)?.status).toBe('closing');

    title = 'Second';
    manager.refreshEntryTexts();
    expect(manager.getWindow(handle.id)?.config.title).toBe('First');
  });

  it('search uses the translated texts and is rebuilt only after refreshEntryTexts', () => {
    let language = 'en';
    const manager = createTestManager({
      getEntryText: (key) => (language === 'tr' && key === 'plain' ? { title: 'Sade', keywords: ['basit'] } : {})
    });
    const first = manager.getSearchableEntries();
    expect(manager.getSearchableEntries()).toBe(first);
    expect(first.find((entry) => entry.key === 'plain')?.title).toBe('Plain');

    language = 'tr';
    manager.refreshEntryTexts();
    const second = manager.getSearchableEntries();
    expect(second).not.toBe(first);
    expect(second.find((entry) => entry.key === 'plain')).toMatchObject({ title: 'Sade', keywords: ['basit'], category: 'Basics' });
    expect(second.some((entry) => entry.key === 'hidden')).toBe(false);
  });
});

describe('layout snapshots and titles', () => {
  it('leaves registry titles out and keeps own titles', () => {
    const manager = createTestManager();
    manager.openWindow('plain', {}, { id: 'registry' });
    manager.openWindow('plain', {}, { id: 'own', title: 'Own' });
    manager.openWindow('plain', {}, { id: 'renamed' });
    manager.updateWindow('renamed', { title: 'Renamed' });

    const titles = Object.fromEntries(manager.getLayoutSnapshot().windows.map((window) => [window.id, window.options.title]));
    expect(titles).toEqual({ registry: undefined, own: 'Own', renamed: 'Renamed' });
  });

  it('drops the saved title when it is replaced with a React node', () => {
    const manager = createTestManager();
    manager.openWindow('plain', {}, { id: 'a', title: 'Text' });
    manager.updateWindow('a', { title: createElement('b', null, 'Bold') });
    expect(manager.getLayoutSnapshot().windows[0].options).not.toHaveProperty('title');
  });

  it('restores registry-titled windows with the current translation', () => {
    const source = createTestManager();
    source.openWindow('plain', {}, { id: 'a' });
    const snapshot = source.getLayoutSnapshot();

    const target = createTestManager({ getEntryText: () => ({ title: 'Sade' }) });
    target.restoreLayout(snapshot);
    expect(target.getWindow('a')?.config.title).toBe('Sade');
  });
});
