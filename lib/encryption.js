// String and constant encryption with XOR cipher

export class Cipher {
  constructor() {
    this.key = this.generateRandomKey();
  }

  generateRandomKey(length = 32) {
    const chars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let key = '';
    for (let i = 0; i < length; i++) {
      key += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return key;
  }

  getKeyCode(i) {
    return this.key.charCodeAt(i % this.key.length);
  }

  encryptString(str) {
    let encrypted = [];
    for (let i = 0; i < str.length; i++) {
      encrypted.push(str.charCodeAt(i) ^ this.getKeyCode(i));
    }
    return encrypted;
  }

  decryptString(encrypted) {
    let decrypted = '';
    for (let i = 0; i < encrypted.length; i++) {
      decrypted += String.fromCharCode(encrypted[i] ^ this.getKeyCode(i));
    }
    return decrypted;
  }

  obfuscateNumber(num) {
    const randomOps = [
      () => `(${num}+0)`,
      () => `(${num}*1)`,
      () => `(${num}^0)`,
      () => {
        const a = Math.floor(Math.random() * 100);
        const b = num + a;
        return `(${b}-${a})`;
      },
      () => {
        const a = Math.floor(Math.random() * 100);
        const b = num * a;
        return `(${b}/${a})`;
      },
      () => {
        const bits = [];
        let n = num;
        while (n > 0) {
          bits.push(n & 1);
          n >>= 1;
        }
        let result = '';
        for (let i = bits.length - 1; i >= 0; i--) {
          result += bits[i];
        }
        // Return as binary calculation
        return `(tonumber('${result}', 2))`;
      }
    ];

    const choice = Math.floor(Math.random() * randomOps.length);
    return randomOps[choice]();
  }

  generateDecryptorFunction() {
    const keyStr = JSON.stringify(this.key);
    return `
local function _decrypt(encrypted, keyStr)
  local result = {}
  for i = 1, #encrypted do
    local keyIdx = ((i - 1) % #keyStr) + 1
    local keyCode = string.byte(keyStr, keyIdx)
    table.insert(result, string.char(encrypted[i] ~ keyCode))
  end
  return table.concat(result)
end
`;
  }

  generateKeyAsLua() {
    return JSON.stringify(this.key);
  }

  generateEncryptedStringsTable(strings) {
    const encrypted = {};
    for (const str of strings) {
      const encBytes = this.encryptString(str);
      encrypted[str] = encBytes;
    }
    return encrypted;
  }
}

export function extractStringsFromCode(code) {
  const stringRegex = /["']([^"'\\]|\\.)*["']/g;
  const strings = [];
  let match;

  while ((match = stringRegex.exec(code)) !== null) {
    const str = match[0].slice(1, -1); // Remove quotes
    strings.push(str);
  }

  return [...new Set(strings)]; // Remove duplicates
}

export function extractNumbersFromCode(code) {
  const numberRegex = /\b\d+\.?\d*\b/g;
  const numbers = [];
  let match;

  while ((match = numberRegex.exec(code)) !== null) {
    const num = parseFloat(match[0]);
    if (!isNaN(num)) {
      numbers.push(num);
    }
  }

  return [...new Set(numbers)];
}
