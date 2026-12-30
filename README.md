snippable.js
============

Snippable is a human-writable and readable multipart document
format.
The main goal of Snippable is to be able to add structured metadata
to an unstructured document while keeping it in a single file that
a non-technical person can edit.

Part formats
------------

The different parts of a Snippable document are each in a specific
format.
Snippable does not prescribe what format to use for the document
parts, only how to include and separate them.
Human-writable and readable formats such as Markdown and YAML are
preferred, but not mandatory.

Separator
---------

In a Snippable document, the different parts are separated by the
following separator, on its own line of text:

    -8<--------------

There may be arbitrary white space around this separator.
The number of dashes can be anything above 2, so the following are
equivalent:

    -8<--
    -8<--------------------------------------

Escaping the separator characters
---------------------------------

The separator needs to be on its own line, so you should rarely if
ever need to escape it.
It should usually be enough to add one or more spaces in front of
the sequence so that it ceases to be interpreted as a separator.

Specifying part formats
-----------------------

Formats are usually specified through the file extensions.
For example, a `document.yaml.md` file has a YAML header followed
by a Markdown section.

It is also possible to specify the formats from the document
itself, embedded in the separator.
Formats specified this way take precedence over formats specified
through other means.
The separator can contain format specifications for the part
before them, the part after them, or both:

    -8<--^-yaml--------
    -8<--v-md----------
    -8<--^-yaml--v-md--

Typical Snippable file
----------------------

A typical file consists in a JSON header, and a Markdown document.
For that reason, if no formats are specified or known, JSON and
Markdown are assumed for the first two parts of a document.

    -document.json.md-

    {
        "Title": "A simple snippable document",
        "Author": "Bertrand Le Roy",
        "Tags": ["snippable", "json", "markdown", "multipart"]
    }
    -8<-----------------------------------------------------

    A Snippable Document
    ====================

    This is what a snippable document looks like.
    This document has two parts:

    * a JSON header
    * this Markdown document

    It should not look too terrible to a regular Markdown parser
    and can be parsed to extract the header.

Using the library
-----------------

First, add the library to your project:

    npm install snippable --save

You can then import the library and parse files using it:

```javascript
import Snippable from 'snippable';
import fs from 'fs:promise';

const snippable = new Snippable();
const path = 'docs/document.json.md';

const data = await fs.readFile(path);
const parts = snippable.parse(data, path);

for await (const part of parts) {
    // Do something with the parts.
}
```

Note that the result of parse is an asynchronous iterable.
It is necessary to enumerate it asynchronously like above,
or to transform it into an array of parts if the performance
cost is not too high, which is the case with small payloads:

```javascript
const arrayOfParts = await Array.fromAsync(parts);
```

Adding a parser
---------------

If a format is not recognized, the part will be returned as an
unparsed string.
The library comes with a JSON parser and all others must be
provided separately by your own code.
Markdown is often assumed but its parsing must be done by your
own code: it will be handed out as a string.

You may add your own parsers:

```javascript
snippable.registerParser('csv', function(text) {
    const lines = splitLines(text);
    return lines.map(line => splitOnCommas(line));
});
```

Parsers can also be asynchronous. Here's a custom parser that
interprets the raw input as the path to a JSON file that contains
the actual data:

```javascript
snippable.registerParser('JSONfile', async path => {
    try {
        const json = await fs.readFile(path);
        return JSON.parse(json);
    }
    catch(e) {
        // Handle errors
    }
});
```

Dependency and AI policies
--------------------------

This library has no dependency other than what JavaScript and
Node.js provide out of the box, be it at runtime or at design
time.
This is to keep things as simple as possible and to avoid the
propagation of issues from dependencies.
Nobody likes to get emails from dependabot telling you to
upgrade a library you didn't even know you were using because
your test framework depends on it through five levels of
transitive dependencies.

As for AI, I don't use it at all, as a matter of principle.
This was written by a squishy meat brain, for better or for
worse.
I also don't take AI pull requests.
If a bot makes a good suggestion as a pull request, which can
happen, I'll take the idea and rewrite the code myself.

License
-------

Both the JavaScript library and the format specification are
released under MIT license, which allows you to do pretty much
as you like with it, including commercial and open-source
applications.