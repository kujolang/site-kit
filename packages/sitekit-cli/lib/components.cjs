'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { exists, project, safePath } = require('./project.cjs');
const { hash } = require('./release.cjs');

const sourceRegistry = 'docs/sitekit-gap-closure/component-manifest.json';
const registryName = 'component-manifest.json';
const slugPattern = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/;

function findRegistry(cwd, requested) {
  if (requested) return path.resolve(cwd, requested);
  const candidates = [registryName, 'dist/' + registryName, sourceRegistry].map((file) => path.join(cwd, file));
  const local = candidates.find(exists);
  if (local) return local;
  const installed = project(cwd);
  const file = safePath(installed.root, installed.config.directory + '/' + registryName);
  if (exists(file)) return file;
  throw new Error('Installation has no component registry. Pass --registry with a generated component-manifest.json.');
}

function readJson(file, expectedHash) {
  const info = fs.lstatSync(file);
  if (!info.isFile() || info.size > 4 * 1024 * 1024) throw new Error('Invalid or oversized component metadata file');
  const bytes = fs.readFileSync(file);
  if (expectedHash && hash(bytes) !== expectedHash) throw new Error('Source schema differs from the registry; rebuild before rediscovery');
  return JSON.parse(bytes);
}

function registry(cwd, requested) {
  const file = findRegistry(cwd, requested);
  const data = readJson(file);
  if (data.schemaVersion !== 2 || !Array.isArray(data.components) || typeof data.libraryVersion !== 'string') {
    throw new Error('Unsupported component registry');
  }
  const slugs = new Set();
  for (const component of data.components) {
    if (!component || !slugPattern.test(component.slug || '') || slugs.has(component.slug) ||
        !['name', 'category', 'description'].every((key) => typeof component[key] === 'string') ||
        !Array.isArray(component.examples) || !Array.isArray(component.dependencies)) {
      throw new Error('Invalid or duplicate component record');
    }
    slugs.add(component.slug);
  }
  return { data, file };
}

function discovery(cwd, [action, value, ...extra], options) {
  if (extra.length || !['list', 'search', 'show', 'example', 'schema', 'dependencies'].includes(action) ||
      (action === 'list' ? value !== undefined : !value?.trim())) throw new Error('Use sitekit components list|search|show|example|schema|dependencies; see --help');
  const listing = action === 'list' || action === 'search';
  const staticOnly = options['static-only'];
  const requiresJs = options['requires-js'];
  if (staticOnly && requiresJs) throw new Error('--static-only and --requires-js are mutually exclusive');
  if (!listing && (options.category || staticOnly || requiresJs)) throw new Error('Component filters require list or search');
  const { data, file } = registry(cwd, options.registry);
  if (listing) {
    const category = options.category?.toLowerCase();
    const terms = action === 'search' ? value.toLowerCase().trim().split(/\s+/) : [];
    const components = data.components.filter((component) => {
      const { classification } = component;
      if (category && component.category.toLowerCase() !== category) return false;
      if (staticOnly && !['static-primitive', 'static-composition'].includes(classification)) return false;
      if (requiresJs && !['progressively-enhanced', 'stateful-widget', 'advanced-optional-module'].includes(classification)) return false;
      const searchText = [component.slug, component.name, component.category, component.description, component.guidance?.use].join(' ').toLowerCase();
      return terms.every((term) => searchText.includes(term));
    }).map(({ slug, name, category, description, classification }) => ({ slug, name, category, description, classification: classification ?? null }));
    return { action, version: data.libraryVersion, count: components.length, components };
  }
  const component = data.components.find(({ slug }) => slug === value);
  if (!component) throw new Error(`Unknown SiteKit component: ${value}`);
  if (action === 'schema') {
    const suffix = path.sep + sourceRegistry.split('/').join(path.sep);
    const base = file.endsWith(suffix) ? file.slice(0, -suffix.length) : cwd;
    const relative = `components/${component.slug}/${component.slug}.schema.json`;
    const schema = safePath(base, relative);
    if (!exists(schema)) throw new Error('Component schemas require a SiteKit source checkout');
    const expectedHash = component.sourceHashes?.[relative];
    if (!/^[0-9a-f]{64}$/.test(expectedHash || '')) throw new Error('Registry record is missing its source schema hash');
    return { component: component.slug, schema: readJson(schema, expectedHash) };
  }
  if (action === 'example') return { component: component.slug, examples: component.examples };
  if (action === 'dependencies') return { component: component.slug, dependencies: component.dependencies };
  return { component };
}

module.exports = { discovery };
