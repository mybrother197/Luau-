// Variable and function randomization with Unicode lookalikes

export class VariableRandomizer {
  constructor() {
    this.idMap = new Map();
    this.lookalikes = [
      // Latin and Cyrillic lookalikes
      ['a', 'а', 'ɑ'],
      ['b', 'Ь', 'В'],
      ['c', 'с', 'ϲ'],
      ['d', 'ԁ'],
      ['e', 'е', 'ё', 'ε'],
      ['f', 'ғ'],
      ['g', 'ց'],
      ['h', 'һ', 'ћ'],
      ['i', 'і', 'ı', 'ӏ'],
      ['j', 'ј'],
      ['k', 'κ', 'к'],
      ['l', '1', 'I', 'l', 'ӏ', 'і'],
      ['m', 'м', 'ᴍ'],
      ['n', 'п', 'η'],
      ['o', 'о', '0', 'О', 'θ'],
      ['p', 'р', 'ρ'],
      ['q', 'ԛ'],
      ['r', 'г', 'ᴦ'],
      ['s', 'ѕ', 'ς'],
      ['t', 'т', 'τ'],
      ['u', 'υ', 'ս'],
      ['v', 'ν', 'ѵ'],
      ['w', 'ω', 'ш'],
      ['x', 'х', 'χ', '✕'],
      ['y', 'у', 'ү', 'ү'],
      ['z', 'з', 'ζ'],
      ['A', 'А', 'Α'],
      ['B', 'В', 'Β'],
      ['C', 'С', 'Ϲ'],
      ['D', 'Ⅾ'],
      ['E', 'Е', 'Ε'],
      ['F', 'Ⅎ'],
      ['G', 'Ԍ'],
      ['H', 'Н', 'Η'],
      ['I', 'І', 'Ι', 'l', '1'],
      ['J', 'Ј'],
      ['K', 'К', 'Κ'],
      ['L', '1', 'I', 'ӏ'],
      ['M', 'М', 'Μ'],
      ['N', 'N', 'Ν'],
      ['O', 'О', '0', 'Θ'],
      ['P', 'Р', 'Ρ'],
      ['Q', 'Ԛ'],
      ['R', 'Я', 'Ρ'],
      ['S', 'Ѕ', 'Σ'],
      ['T', 'Т', 'Τ'],
      ['U', 'Υ', 'Ս'],
      ['V', 'Ѵ', 'Ν'],
      ['W', 'Ԝ', 'Ω'],
      ['X', 'Х', 'Χ'],
      ['Y', 'У', 'Υ'],
      ['Z', 'З', 'Ζ']
    ];
  }

  getRandomLookalike(char) {
    for (const group of this.lookalikes) {
      if (group.includes(char)) {
        return group[Math.floor(Math.random() * group.length)];
      }
    }
    return char;
  }

  generateRandomIdentifier() {
    const chars = [];
    const length = Math.floor(Math.random() * 4) + 3;

    for (let i = 0; i < length; i++) {
      const baseChars = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_';
      const baseChar = baseChars[Math.floor(Math.random() * baseChars.length)];
      chars.push(this.getRandomLookalike(baseChar));
    }

    return chars.join('');
  }

  replaceIdentifiers(code) {
    // Extract all identifiers
    const identifierRegex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
    const identifiers = new Set();

    let match;
    while ((match = identifierRegex.exec(code)) !== null) {
      const id = match[0];
      if (!this.isKeyword(id)) {
        identifiers.add(id);
      }
    }

    // Create mapping
    for (const id of identifiers) {
      if (!this.idMap.has(id)) {
        this.idMap.set(id, this.generateRandomIdentifier());
      }
    }

    // Replace in code
    let modified = code;
    for (const [original, randomized] of this.idMap) {
      // Use word boundary to avoid partial replacements
      const regex = new RegExp(`\\b${this.escapeRegex(original)}\\b`, 'g');
      modified = modified.replace(regex, randomized);
    }

    return modified;
  }

  escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  isKeyword(word) {
    const keywords = [
      'and', 'break', 'do', 'else', 'elseif', 'end', 'false', 'for',
      'function', 'if', 'in', 'local', 'nil', 'not', 'or', 'repeat',
      'return', 'then', 'true', 'until', 'while', 'table', 'string',
      'math', 'type', 'print', 'pairs', 'ipairs', 'next', 'tonumber',
      'tostring', 'pcall', 'require', 'import', 'script', 'game',
      'workspace', 'Instance', 'Vector3'
    ];
    return keywords.includes(word);
  }

  randomizeStatementOrder(code) {
    const lines = code.split('\n');
    const statements = [];
    let currentStatement = [];

    for (const line of lines) {
      currentStatement.push(line);
      
      // End of statement if line ends with 'end' or has semicolon
      if (line.trim().endsWith('end') || line.trim().endsWith(';') || 
          (line.trim() && !line.trim().startsWith('--') && this.isCompleteStatement(currentStatement))) {
        statements.push(currentStatement.join('\n'));
        currentStatement = [];
      }
    }

    if (currentStatement.length > 0) {
      statements.push(currentStatement.join('\n'));
    }

    // Randomize independent statements
    const randomized = this.canRandomize(statements) ? this.shuffleArray(statements) : statements;

    return randomized.join('\n');
  }

  isCompleteStatement(lines) {
    const text = lines.join('\n');
    // Simple heuristic - could be improved
    return !text.includes('if ') || text.includes('end');
  }

  canRandomize(statements) {
    // Don't randomize if there are dependencies
    for (let i = 0; i < statements.length - 1; i++) {
      for (let j = i + 1; j < statements.length; j++) {
        if (this.hasDepenency(statements[i], statements[j])) {
          return false;
        }
      }
    }
    return true;
  }

  hasDepenency(stmt1, stmt2) {
    const regex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
    const defined1 = this.extractVariables(stmt1);
    const used2 = this.extractVariables(stmt2);

    for (const var2 of used2) {
      if (defined1.has(var2)) {
        return true;
      }
    }
    return false;
  }

  extractVariables(code) {
    const regex = /\b[a-zA-Z_][a-zA-Z0-9_]*\b/g;
    const vars = new Set();
    let match;

    while ((match = regex.exec(code)) !== null) {
      vars.add(match[0]);
    }

    return vars;
  }

  shuffleArray(array) {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }
}
