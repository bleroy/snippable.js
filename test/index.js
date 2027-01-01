// Snippable.js (c) 2015 Bertrand Le Roy, under MIT. See LICENSE.txt for licensing details.
import Snippable from '../index.mjs';
import {describe, it} from 'node:test';
import assert from 'node:assert';

describe('Snippable.js', async () => {
  it('can register and use custom parsers', async function() {
    const parser = async text => `[${text}]`;
    const snippable = new Snippable();

    snippable.registerParser('bracket', parser);
    assert.equal(snippable.parsers.bracket, parser);

    const document = `will get brackets
-8<---
will not get brackets`;
    const parts = await Array.fromAsync(snippable.parse(document, ["bracket", "txt"]));
    assert.deepEqual(parts, ["[will get brackets]", "will not get brackets"]);
  });

  it('can natively parse JSON parts', function() {
    const partDocument = '{"foo": 42}';
    const snippable = new Snippable();

    const part = snippable.parsers.json(partDocument);
    assert.equal(part.foo, 42);
  });

  it('can get part formats from file extensions', function() {
    const path = 'path/to/document.yaml.json.md';
    const snippable = new Snippable();

    const formats = snippable.getFormatsFromFileName(path);
    assert.deepEqual(formats, ['yaml', 'json', 'md']);
  });

  it('can split multipart documents and pass-through unrecognized formats', async function() {
    const document = `
Some text
-8<--
Some *markdown*.
-8<--
{"foo": "fou"}`;
    const snippable = new Snippable();

    const parts = await Array.fromAsync(snippable.parse(document, ['txt', 'md', 'json']));
    assert.deepEqual(parts, [
      'Some text',
      'Some *markdown*.',
      {foo: 'fou'}
    ]);
  });

  it("won't split on bad separators", async function() {
    const document = `foo-8<--bar -8<-- baz
 -8<--
 -8<-- 
 -8<-
 8<--
 the end`;
    const snippable = new Snippable();

    const parts = await Array.fromAsync(snippable.parse(document, ['md']));
    assert.equal(parts[0], document);
  });

  it('will split on longer separators', async function() {
    const document = `foo
-8<-------------------
bar`;
    const snippable = new Snippable();

    const parts = await Array.fromAsync(snippable.parse(document, ['md', 'md']));
    assert.deepEqual(parts, ['foo', 'bar']);
  });

  it('will yield JSON and strings if no format is specified', async function() {
    const document = `{"foo": "bar"}
-8<--
bar`;
    const snippable = new Snippable();

    const parts = await Array.fromAsync(snippable.parse(document));
    assert.deepEqual(parts, [{foo: 'bar'}, 'bar']);
  });

  it('can use a path to infer part formats', async function() {
    var document = `
Some text
-8<--
Some *markdown*.
-8<--
{"foo": "fou"}`;
    var snippable = new Snippable();

    var parts = await Array.fromAsync(snippable.parse(document, 'path/to/documant.txt.md.json'));
    assert.deepEqual(parts, [
      'Some text',
      'Some *markdown*.',
      {foo: 'fou'}
    ]);
  });

  it('can get formats from separators', async function() {
    var document = `
Some text
-8<--^-txt--
Some *markdown*.
-8<--^-md--v-json--
{"foo": "fou"}
-8<--v-txt--
the end`;
    var snippable = new Snippable();

    var parts = await Array.fromAsync(snippable.parse(document));
    assert.deepEqual(parts, [
      'Some text',
      'Some *markdown*.',
      {foo: 'fou'},
      'the end'
    ]);
  });

  it("doesn't mutate the caller's formatsOrFileName array", async () => {
    const s = new Snippable();
    const callerFormats = ["text", "text"];
    const doc = `hello
-8<---^-text---v-json---
{"b":2}`;

    for await (const _ of s.parse(doc, callerFormats)) {}
    
    assert.deepEqual(callerFormats, ["text", "text"]);
  });

  it("doesn't resolve object prototype members as parsers", async () => {
    const s = new Snippable();
    const doc = `hello
-8<---v-toString---
world`;
    const parts = [];
    for await (const p of s.parse(doc, ["text"])) parts.push(p);

    assert.deepEqual(parts, ["hello", "world"])
  });
});