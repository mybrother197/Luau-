// Main obfuscator orchestrating all layers

import { VariableRandomizer } from './variableRandomizer.js';
import { ControlFlowObfuscator } from './controlFlow.js';
import { Cipher, extractStringsFromCode, extractNumbersFromCode } from './encryption.js';
import { AntiTamperProtection } from './antiTamper.js';
import { parseCode } from './parser.js';
import { BytecodeEmitter } from './vm.js';

export class LuauObfuscator {
  constructor() {
    this.variableRandomizer = new VariableRandomizer();
    this.controlFlow = new ControlFlowObfuscator();
    this.cipher = new Cipher();
    this.antiTamper = new AntiTamperProtection();
  }

  obfuscate(code) {
    try {
      // Step 1: Parse to AST (for validation and some transformations)
      const ast = parseCode(code);

      // Step 2: Apply control flow obfuscation
      let obfuscated = this.applyControlFlowObfuscation(code);

      // Step 3: Encrypt strings and constants
      obfuscated = this.encryptStringsAndConstants(obfuscated);

      // Step 4: Randomize variables and functions
      obfuscated = this.variableRandomizer.replaceIdentifiers(obfuscated);

      // Step 5: Insert anti-tamper checks
      obfuscated = this.antiTamper.insertScatteredChecks(obfuscated, 6);

      // Step 6: Add additional obfuscation layers
      obfuscated = this.addAdditionalObfuscation(obfuscated);

      return obfuscated;
    } catch (e) {
      console.error('Obfuscation error:', e);
      throw e;
    }
  }

  applyControlFlowObfuscation(code) {
    // Apply multiple control flow techniques
    let obfuscated = code;

    // Insert opaque predicates
    obfuscated = this.controlFlow.insertOpaquePredicates(obfuscated);

    // Flatten control flow (simplified version)
    const lines = obfuscated.split('\n').filter(l => l.trim());
    if (lines.length > 3) {
      obfuscated = this.controlFlow.createStateMachine(obfuscated);
    }

    // Insert opaque if statements
    obfuscated = this.controlFlow.insertOpaqueIfStatements(obfuscated);

    return obfuscated;
  }

  encryptStringsAndConstants(code) {
    // Extract strings
    const strings = extractStringsFromCode(code);
    const numbers = extractNumbersFromCode(code);

    let obfuscated = code;

    // Encrypt strings
    for (const str of strings) {
      const encrypted = this.cipher.encryptString(str);
      const encryptedArrayStr = `{${encrypted.join(',')}}`;
      const obfuscatedStr = `_decrypt(${encryptedArrayStr}, ${JSON.stringify(this.cipher.key)})`;

      // Replace string in code
      const escapedStr = this.escapeRegex(JSON.stringify(str));
      const regex = new RegExp(escapedStr, 'g');
      obfuscated = obfuscated.replace(regex, obfuscatedStr);
    }

    // Obfuscate numbers
    for (const num of numbers) {
      const obfuscatedNum = this.cipher.obfuscateNumber(num);
      const regex = new RegExp(`\\b${this.escapeRegex(num.toString())}\\b`, 'g');
      obfuscated = obfuscated.replace(regex, obfuscatedNum);
    }

    // Add decryption function
    const decryptorFunc = this.cipher.generateDecryptorFunction();
    obfuscated = decryptorFunc + '\n' + obfuscated;

    return obfuscated;
  }

  addAdditionalObfuscation(code) {
    // Add junk code
    let obfuscated = code;
    obfuscated += this.generateJunkCode();

    // Add comments that look like code
    obfuscated = this.addMisleadingComments(obfuscated);

    // Randomize whitespace
    obfuscated = this.randomizeWhitespace(obfuscated);

    return obfuscated;
  }

  generateJunkCode() {
    const junkTemplates = [
      `
local _junk1 = function()
  local a = {}
  for i = 1, 100 do
    table.insert(a, i)
  end
  return #a
end
_junk1()
`,
      `
local _junk2 = (function()
  local t = {}
  for k, v in pairs({1,2,3}) do
    t[k] = v * 2
  end
  return t
end)()
`,
      `
local _junk3 = math.random(1, 1000000)
if _junk3 > 0 then
  local _ = _junk3 * 2
end
`,
      `
local _junk4 = string.rep("x", math.random(1, 10))
local _ = string.len(_junk4)
`,
      `
local _junk5 = setmetatable({}, {
  __index = function() return nil end
})
`
    ];

    return junkTemplates[Math.floor(Math.random() * junkTemplates.length)];
  }

  addMisleadingComments(code) {
    const misleadingComments = [
      `-- local debug_mode = true`,
      `-- function unwrap_protection()`,
      `-- pcall(function() require("exploit") end)`,
      `-- XOR_KEY = 0x12345678`,
      `-- TODO: Implement encryption`,
      `-- deprecated: use new_function instead`,
      `-- FIXME: security flaw?`,
      `-- Note: Remove before shipping`,
      `-- [REDACTED] confidential algorithm`,
      `-- Reference: https://github.com/example/deobfuscator`
    ];

    let lines = code.split('\n');
    
    // Add random misleading comments
    for (let i = 0; i < Math.min(5, lines.length); i++) {
      const randomLine = Math.floor(Math.random() * lines.length);
      const comment = misleadingComments[Math.floor(Math.random() * misleadingComments.length)];
      lines.splice(randomLine, 0, comment);
    }

    return lines.join('\n');
  }

  randomizeWhitespace(code) {
    return code.split('\n').map(line => {
      // Randomly adjust indentation
      const match = line.match(/^(\s*)/);
      if (match && Math.random() < 0.3) {
        const baseIndent = match[1];
        const randomSpaces = ' '.repeat(Math.floor(Math.random() * 3));
        return randomSpaces + baseIndent + line.trim();
      }
      return line;
    }).join('\n');
  }

  escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  validateSyntax(code) {
    // Basic syntax check - in production would use proper Luau validator
    const luaKeywords = ['function', 'end', 'local', 'if', 'then', 'while', 'for', 'do'];
    
    let functionCount = (code.match(/\bfunction\b/g) || []).length;
    let endCount = (code.match(/\bend\b/g) || []).length;

    return functionCount === endCount;
  }
}
