// Snippable.js (c) 2015-2026 Bertrand Le Roy, under MIT. See LICENSE.txt for licensing details.
// A multipart text format that is human readable and writable

import path from "node:path";

/**
 @callback parser A part parser.
 @param {string} text The text to parse.
 @param {partParsed} done The function that is called with the parsed object once parsing is done.
 */

/**
 * Parses human-writable files in the Snippable format.
 */
export default class Snippable {
  constructor() {
    this.parsers = {
      json: JSON.parse
    };
  }

  /**
   * Registers a parser for a type of document part.
   * @param {string} format The name of the document part format this parser can parse.
   * @param {parser} parser The parsing function.
   */
  registerParser(format, parser) {
    this.parsers[format] = parser;
  }

  /**
   * Gets a list of formats from a file name or path.
   * @param {string} fileName The file name or path.
   * @returns {string[]} The list of formats.
   */
  getFormatsFromFileName(fileName) {
    return path.basename(fileName).split('.').slice(1);
  }

  /**
   * Parse a Snippable document.
   * @async
   * @param {string} path The path to the file to read and parse.
   * @param {string[]|string} [formatsOrFileName] list of formats for the parts,
   *   or filename with file extensions describing formats. Formats encoded within the file
   *   take priority over those values.
   * @yields {object} The parsed document parts.
   */
  async *parse(text, formatsOrFileName) {
    const splitExpression = /^-8<-+(-\^-([^-]+)-+)?(-v-([^-]+)-+)?-+$/gm;
    const formats = Array.isArray(formatsOrFileName)
      ? [...formatsOrFileName]
      : formatsOrFileName
        ? this.getFormatsFromFileName(formatsOrFileName)
        : ['json'];
    const partSources = [];
    let i = 0;
    let current = 0;
    let match;
    while ((match = splitExpression.exec(text)) != null) {
      if (match[2]) {
        formats[i] = match[2];
      }
      if (match[4]) {
        formats[i + 1] = match[4];
      }
      const partSource = text.substring(current, match.index).trim();
      const format = formats[i];
      const parser = Object.hasOwn(this.parsers, format) ? this.parsers[format] : null;
      yield parser ? await parser(partSource) : partSource;

      current = splitExpression.lastIndex;
      i++;
    }
    const lastChunk = text.substr(current).trim();
    const lastParser = Object.hasOwn(this.parsers, formats[i]) ? this.parsers[formats[i]] : null;
    yield lastParser ? await lastParser(lastChunk) : lastChunk;
  }
}
