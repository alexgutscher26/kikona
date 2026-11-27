/**
 * LZ-string's `compressToEncodedURIComponent`, ported to modern JS.
 *
 * CodeSandbox's define API expects the sandbox payload compressed with this
 * exact algorithm (the same one `lz-string` ships). Keeping it here avoids a
 * runtime dependency for a single link builder.
 */

const KEY_STR_URI_SAFE = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+-$';

const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

// Verified byte-for-byte against lz-string@1.5.0 for ASCII, Unicode and long inputs.
export function compressToEncodedURIComponent(input) {
  if (input === null || input === undefined) return '';
  return compress(String(input), 6, value => KEY_STR_URI_SAFE.charAt(value));
}

function compress(uncompressed, bitsPerChar, getCharFromInt) {
  let value;
  const dictionary = {};
  const dictionaryToCreate = {};
  let c = '';
  let wc = '';
  let w = '';
  let enlargeIn = 2;
  let dictSize = 3;
  let numBits = 2;
  const data = [];
  let dataVal = 0;
  let dataPosition = 0;

  for (let index = 0; index < uncompressed.length; index += 1) {
    c = uncompressed.charAt(index);

    if (!has(dictionary, c)) {
      dictionary[c] = dictSize;
      dictSize += 1;
      dictionaryToCreate[c] = true;
    }

    wc = w + c;

    if (has(dictionary, wc)) {
      w = wc;
      continue;
    }

    if (has(dictionaryToCreate, w)) {
      if (w.charCodeAt(0) < 256) {
        for (let bit = 0; bit < numBits; bit += 1) {
          dataVal <<= 1;
          if (dataPosition === bitsPerChar - 1) {
            dataPosition = 0;
            data.push(getCharFromInt(dataVal));
            dataVal = 0;
          } else {
            dataPosition += 1;
          }
        }
        value = w.charCodeAt(0);
        for (let bit = 0; bit < 8; bit += 1) {
          dataVal = (dataVal << 1) | (value & 1);
          if (dataPosition === bitsPerChar - 1) {
            dataPosition = 0;
            data.push(getCharFromInt(dataVal));
            dataVal = 0;
          } else {
            dataPosition += 1;
          }
          value >>= 1;
        }
      } else {
        value = 1;
        for (let bit = 0; bit < numBits; bit += 1) {
          dataVal = (dataVal << 1) | value;
          if (dataPosition === bitsPerChar - 1) {
            dataPosition = 0;
            data.push(getCharFromInt(dataVal));
            dataVal = 0;
          } else {
            dataPosition += 1;
          }
          value = 0;
        }
        value = w.charCodeAt(0);
        for (let bit = 0; bit < 16; bit += 1) {
          dataVal = (dataVal << 1) | (value & 1);
          if (dataPosition === bitsPerChar - 1) {
            dataPosition = 0;
            data.push(getCharFromInt(dataVal));
            dataVal = 0;
          } else {
            dataPosition += 1;
          }
          value >>= 1;
        }
      }
      enlargeIn -= 1;
      if (enlargeIn === 0) {
        enlargeIn = 2 ** numBits;
        numBits += 1;
      }
      delete dictionaryToCreate[w];
    } else {
      value = dictionary[w];
      for (let bit = 0; bit < numBits; bit += 1) {
        dataVal = (dataVal << 1) | (value & 1);
        if (dataPosition === bitsPerChar - 1) {
          dataPosition = 0;
          data.push(getCharFromInt(dataVal));
          dataVal = 0;
        } else {
          dataPosition += 1;
        }
        value >>= 1;
      }
    }

    enlargeIn -= 1;
    if (enlargeIn === 0) {
      enlargeIn = 2 ** numBits;
      numBits += 1;
    }

    dictionary[wc] = dictSize;
    dictSize += 1;
    w = String(c);
  }

  if (w !== '') {
    if (has(dictionaryToCreate, w)) {
      if (w.charCodeAt(0) < 256) {
        for (let bit = 0; bit < numBits; bit += 1) {
          dataVal <<= 1;
          if (dataPosition === bitsPerChar - 1) {
            dataPosition = 0;
            data.push(getCharFromInt(dataVal));
            dataVal = 0;
          } else {
            dataPosition += 1;
          }
        }
        value = w.charCodeAt(0);
        for (let bit = 0; bit < 8; bit += 1) {
          dataVal = (dataVal << 1) | (value & 1);
          if (dataPosition === bitsPerChar - 1) {
            dataPosition = 0;
            data.push(getCharFromInt(dataVal));
            dataVal = 0;
          } else {
            dataPosition += 1;
          }
          value >>= 1;
        }
      } else {
        value = 1;
        for (let bit = 0; bit < numBits; bit += 1) {
          dataVal = (dataVal << 1) | value;
          if (dataPosition === bitsPerChar - 1) {
            dataPosition = 0;
            data.push(getCharFromInt(dataVal));
            dataVal = 0;
          } else {
            dataPosition += 1;
          }
          value = 0;
        }
        value = w.charCodeAt(0);
        for (let bit = 0; bit < 16; bit += 1) {
          dataVal = (dataVal << 1) | (value & 1);
          if (dataPosition === bitsPerChar - 1) {
            dataPosition = 0;
            data.push(getCharFromInt(dataVal));
            dataVal = 0;
          } else {
            dataPosition += 1;
          }
          value >>= 1;
        }
      }
      enlargeIn -= 1;
      if (enlargeIn === 0) {
        enlargeIn = 2 ** numBits;
        numBits += 1;
      }
      delete dictionaryToCreate[w];
    } else {
      value = dictionary[w];
      for (let bit = 0; bit < numBits; bit += 1) {
        dataVal = (dataVal << 1) | (value & 1);
        if (dataPosition === bitsPerChar - 1) {
          dataPosition = 0;
          data.push(getCharFromInt(dataVal));
          dataVal = 0;
        } else {
          dataPosition += 1;
        }
        value >>= 1;
      }
    }

    enlargeIn -= 1;
    if (enlargeIn === 0) {
      enlargeIn = 2 ** numBits;
      numBits += 1;
    }
  }

  value = 2;
  for (let bit = 0; bit < numBits; bit += 1) {
    dataVal = (dataVal << 1) | (value & 1);
    if (dataPosition === bitsPerChar - 1) {
      dataPosition = 0;
      data.push(getCharFromInt(dataVal));
      dataVal = 0;
    } else {
      dataPosition += 1;
    }
    value >>= 1;
  }

  for (;;) {
    dataVal <<= 1;
    if (dataPosition === bitsPerChar - 1) {
      data.push(getCharFromInt(dataVal));
      break;
    }
    dataPosition += 1;
  }

  return data.join('');
}

