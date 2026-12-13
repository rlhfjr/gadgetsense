import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import Module, { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
export const REPO_ROOT = path.resolve(__dirname, '..', '..');
const SRC_ROOT = path.join(REPO_ROOT, 'src');

const repoRequire = createRequire(path.join(REPO_ROOT, 'package.json'));

function resolveSrcFile(srcPathWithoutExt) {
  const candidates = [
    srcPathWithoutExt,
    `${srcPathWithoutExt}.ts`,
    `${srcPathWithoutExt}.tsx`,
    `${srcPathWithoutExt}.mts`,
    `${srcPathWithoutExt}.js`,
    path.join(srcPathWithoutExt, 'index.ts'),
    path.join(srcPathWithoutExt, 'index.tsx'),
  ];

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      return candidate;
    }
  }
  throw new Error(`Could not resolve src module: ${srcPathWithoutExt}`);
}

function transpileFileToTemp(srcFile, tempDir, compiledMap) {
  if (compiledMap.has(srcFile)) {
    return compiledMap.get(srcFile);
  }

  const relFromSrc = path.relative(SRC_ROOT, srcFile);
  if (relFromSrc.startsWith('..') || path.isAbsolute(relFromSrc)) {
    throw new Error(`Refusing to transpile file outside src/: ${srcFile}`);
  }

  const outFile = path.join(tempDir, `${relFromSrc}.cjs`);
  fs.mkdirSync(path.dirname(outFile), { recursive: true });

  const sourceText = fs.readFileSync(srcFile, 'utf8');
  const result = ts.transpileModule(sourceText, {
    fileName: srcFile,
    compilerOptions: {
      target: ts.ScriptTarget.ES2022,
      module: ts.ModuleKind.CommonJS,
      moduleResolution: ts.ModuleResolutionKind.Node10,
      jsx: ts.JsxEmit.ReactJSX,
      esModuleInterop: true,
      allowSyntheticDefaultImports: true,
      resolveJsonModule: true,
      isolatedModules: true,
      strict: true,
    },
  });

  fs.writeFileSync(outFile, result.outputText, 'utf8');
  compiledMap.set(srcFile, outFile);
  return outFile;
}

export function createSrcLoader(initialStubs = {}) {
  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'gadgetsense-test-'));
  const compiledMap = new Map();
  const outToSrc = new Map();
  const stubs = { ...initialStubs };

  const originalLoad = Module._load;

  function isInTempDir(parent) {
    return Boolean(parent?.filename && parent.filename.startsWith(tempDir));
  }

  Module._load = function patchedLoad(request, parent, isMain) {
    if (isInTempDir(parent)) {
      if (Object.prototype.hasOwnProperty.call(stubs, request)) {
        return stubs[request];
      }

      if (request.startsWith('@/')) {
        const targetSrc = resolveSrcFile(path.join(SRC_ROOT, request.slice(2)));
        const outFile = transpileFileToTemp(targetSrc, tempDir, compiledMap);
        outToSrc.set(outFile, targetSrc);
        return originalLoad.call(this, outFile, parent, isMain);
      }

      if (request.startsWith('./') || request.startsWith('../')) {
        const parentSrc = outToSrc.get(parent.filename);
        if (parentSrc) {
          const targetSrc = resolveSrcFile(path.resolve(path.dirname(parentSrc), request));
          const outFile = transpileFileToTemp(targetSrc, tempDir, compiledMap);
          outToSrc.set(outFile, targetSrc);
          return originalLoad.call(this, outFile, parent, isMain);
        }
      }

      if (!request.startsWith('node:') && !path.isAbsolute(request)) {
        const resolved = repoRequire.resolve(request);
        return originalLoad.call(this, resolved, parent, isMain);
      }
    }

    return originalLoad.call(this, request, parent, isMain);
  };

  function load(srcRelativePath) {
    const srcFile = resolveSrcFile(path.join(SRC_ROOT, srcRelativePath));
    const outFile = transpileFileToTemp(srcFile, tempDir, compiledMap);
    outToSrc.set(outFile, srcFile);
    return repoRequire(outFile);
  }

  function clearCache() {
    for (const key of Object.keys(repoRequire.cache)) {
      if (key.startsWith(tempDir)) {
        delete repoRequire.cache[key];
      }
    }
  }

  function setStub(specifier, value) {
    stubs[specifier] = value;
  }

  function dispose() {
    clearCache();
    Module._load = originalLoad;
    fs.rmSync(tempDir, { recursive: true, force: true });
  }

  return {
    load,
    clearCache,
    setStub,
    dispose,
  };
}
