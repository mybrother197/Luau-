// Simplified Luau/Lua parser for building AST
// This is a basic tokenizer and parser for Luau code

class Token {
  constructor(type, value, line, column) {
    this.type = type;
    this.value = value;
    this.line = line;
    this.column = column;
  }
}

class Tokenizer {
  constructor(input) {
    this.input = input;
    this.position = 0;
    this.line = 1;
    this.column = 1;
    this.tokens = [];
  }

  getCurrentChar() {
    return this.input[this.position];
  }

  peekChar(offset = 1) {
    return this.input[this.position + offset];
  }

  advance() {
    if (this.input[this.position] === '\n') {
      this.line++;
      this.column = 1;
    } else {
      this.column++;
    }
    this.position++;
  }

  skipWhitespace() {
    while (this.position < this.input.length && /\s/.test(this.getCurrentChar())) {
      this.advance();
    }
  }

  skipComment() {
    if (this.getCurrentChar() === '-' && this.peekChar() === '-') {
      this.advance();
      this.advance();
      
      if (this.getCurrentChar() === '[' && this.peekChar() === '[') {
        this.advance();
        this.advance();
        while (this.position < this.input.length) {
          if (this.getCurrentChar() === ']' && this.peekChar() === ']') {
            this.advance();
            this.advance();
            break;
          }
          this.advance();
        }
      } else {
        while (this.position < this.input.length && this.getCurrentChar() !== '\n') {
          this.advance();
        }
      }
      return true;
    }
    return false;
  }

  readString() {
    const quote = this.getCurrentChar();
    this.advance();
    let value = '';
    
    while (this.position < this.input.length && this.getCurrentChar() !== quote) {
      if (this.getCurrentChar() === '\\') {
        this.advance();
        const escapeChar = this.getCurrentChar();
        switch (escapeChar) {
          case 'n': value += '\n'; break;
          case 't': value += '\t'; break;
          case 'r': value += '\r'; break;
          case '\\': value += '\\'; break;
          case quote: value += quote; break;
          default: value += escapeChar;
        }
        this.advance();
      } else {
        value += this.getCurrentChar();
        this.advance();
      }
    }
    
    if (this.getCurrentChar() === quote) {
      this.advance();
    }
    
    return value;
  }

  readNumber() {
    let value = '';
    
    while (this.position < this.input.length && /[0-9.]/.test(this.getCurrentChar())) {
      value += this.getCurrentChar();
      this.advance();
    }
    
    if (this.getCurrentChar() === 'e' || this.getCurrentChar() === 'E') {
      value += this.getCurrentChar();
      this.advance();
      if (this.getCurrentChar() === '+' || this.getCurrentChar() === '-') {
        value += this.getCurrentChar();
        this.advance();
      }
      while (this.position < this.input.length && /[0-9]/.test(this.getCurrentChar())) {
        value += this.getCurrentChar();
        this.advance();
      }
    }
    
    return parseFloat(value);
  }

  readIdentifier() {
    let value = '';
    
    while (this.position < this.input.length && /[a-zA-Z0-9_]/.test(this.getCurrentChar())) {
      value += this.getCurrentChar();
      this.advance();
    }
    
    return value;
  }

  tokenize() {
    const keywords = [
      'and', 'break', 'do', 'else', 'elseif', 'end', 'false', 'for',
      'function', 'if', 'in', 'local', 'nil', 'not', 'or', 'repeat',
      'return', 'then', 'true', 'until', 'while'
    ];

    while (this.position < this.input.length) {
      this.skipWhitespace();
      
      if (this.position >= this.input.length) break;
      
      if (this.skipComment()) continue;
      
      const line = this.line;
      const column = this.column;
      const char = this.getCurrentChar();

      if (char === '"' || char === "'") {
        const value = this.readString();
        this.tokens.push(new Token('STRING', value, line, column));
      } else if (/[0-9]/.test(char)) {
        const value = this.readNumber();
        this.tokens.push(new Token('NUMBER', value, line, column));
      } else if (/[a-zA-Z_]/.test(char)) {
        const value = this.readIdentifier();
        const type = keywords.includes(value) ? 'KEYWORD' : 'IDENTIFIER';
        this.tokens.push(new Token(type, value, line, column));
      } else if (char === '.' && this.peekChar() === '.' && this.peekChar(2) === '.') {
        this.advance();
        this.advance();
        this.advance();
        this.tokens.push(new Token('VARARGS', '...', line, column));
      } else if (char === '.' && this.peekChar() === '.') {
        this.advance();
        this.advance();
        this.tokens.push(new Token('CONCAT', '..', line, column));
      } else if (char === '=' && this.peekChar() === '=') {
        this.advance();
        this.advance();
        this.tokens.push(new Token('EQ', '==', line, column));
      } else if (char === '~' && this.peekChar() === '=') {
        this.advance();
        this.advance();
        this.tokens.push(new Token('NE', '~=', line, column));
      } else if (char === '<' && this.peekChar() === '=') {
        this.advance();
        this.advance();
        this.tokens.push(new Token('LE', '<=', line, column));
      } else if (char === '>' && this.peekChar() === '=') {
        this.advance();
        this.advance();
        this.tokens.push(new Token('GE', '>=', line, column));
      } else {
        const operators = ['(', ')', '{', '}', '[', ']', ';', ',', '.', '=', '+', '-', '*', '/', '%', '^', '#', '<', '>', ':'];
        if (operators.includes(char)) {
          this.tokens.push(new Token(char, char, line, column));
          this.advance();
        } else {
          this.advance();
        }
      }
    }
    
    this.tokens.push(new Token('EOF', null, this.line, this.column));
    return this.tokens;
  }
}

class ASTNode {
  constructor(type, properties = {}) {
    this.type = type;
    this.line = properties.line || 0;
    this.column = properties.column || 0;
    Object.assign(this, properties);
  }
}

class Parser {
  constructor(tokens) {
    this.tokens = tokens;
    this.position = 0;
  }

  getCurrentToken() {
    return this.tokens[this.position];
  }

  peekToken(offset = 1) {
    return this.tokens[this.position + offset];
  }

  advance() {
    this.position++;
  }

  match(type) {
    if (this.getCurrentToken().type === type) {
      const token = this.getCurrentToken();
      this.advance();
      return token;
    }
    return null;
  }

  expect(type) {
    const token = this.match(type);
    if (!token) {
      throw new Error(`Expected ${type}, got ${this.getCurrentToken().type} at line ${this.getCurrentToken().line}`);
    }
    return token;
  }

  parse() {
    return this.parseBlock();
  }

  parseBlock() {
    const statements = [];
    
    while (this.getCurrentToken().type !== 'EOF' && 
           this.getCurrentToken().value !== 'end' &&
           this.getCurrentToken().value !== 'else' &&
           this.getCurrentToken().value !== 'elseif' &&
           this.getCurrentToken().value !== 'until') {
      
      const stmt = this.parseStatement();
      if (stmt) statements.push(stmt);
    }
    
    return new ASTNode('Block', { statements });
  }

  parseStatement() {
    const token = this.getCurrentToken();

    if (token.value === 'local') {
      return this.parseLocal();
    } else if (token.value === 'if') {
      return this.parseIf();
    } else if (token.value === 'while') {
      return this.parseWhile();
    } else if (token.value === 'for') {
      return this.parseFor();
    } else if (token.value === 'repeat') {
      return this.parseRepeat();
    } else if (token.value === 'function') {
      return this.parseFunction();
    } else if (token.value === 'return') {
      return this.parseReturn();
    } else if (token.value === 'break') {
      this.advance();
      return new ASTNode('Break');
    } else if (token.value === 'do') {
      this.advance();
      const block = this.parseBlock();
      this.expect('end');
      return new ASTNode('Do', { block });
    } else {
      return this.parseExprStatement();
    }
  }

  parseLocal() {
    this.match('local');
    const names = [];
    
    names.push(this.expect('IDENTIFIER').value);
    while (this.match(',')) {
      names.push(this.expect('IDENTIFIER').value);
    }

    let values = [];
    if (this.match('=')) {
      values = this.parseExprList();
    }

    return new ASTNode('Local', { names, values });
  }

  parseIf() {
    this.match('if');
    const condition = this.parseExpr();
    this.expect('then');
    const thenBlock = this.parseBlock();

    const elseifClauses = [];
    while (this.getCurrentToken().value === 'elseif') {
      this.advance();
      const elseifCondition = this.parseExpr();
      this.expect('then');
      const elseifBlock = this.parseBlock();
      elseifClauses.push({ condition: elseifCondition, block: elseifBlock });
    }

    let elseBlock = null;
    if (this.getCurrentToken().value === 'else') {
      this.advance();
      elseBlock = this.parseBlock();
    }

    this.expect('end');

    return new ASTNode('If', {
      condition,
      thenBlock,
      elseifClauses,
      elseBlock
    });
  }

  parseWhile() {
    this.match('while');
    const condition = this.parseExpr();
    this.expect('do');
    const block = this.parseBlock();
    this.expect('end');

    return new ASTNode('While', { condition, block });
  }

  parseFor() {
    this.match('for');
    const var1 = this.expect('IDENTIFIER').value;
    
    if (this.match('=')) {
      const start = this.parseExpr();
      this.expect(',');
      const end = this.parseExpr();
      
      let step = null;
      if (this.match(',')) {
        step = this.parseExpr();
      }

      this.expect('do');
      const block = this.parseBlock();
      this.expect('end');

      return new ASTNode('NumFor', {
        var: var1,
        start,
        end,
        step,
        block
      });
    } else {
      const vars = [var1];
      while (this.match(',')) {
        vars.push(this.expect('IDENTIFIER').value);
      }

      this.expect('in');
      const iterators = this.parseExprList();
      this.expect('do');
      const block = this.parseBlock();
      this.expect('end');

      return new ASTNode('ForIn', {
        vars,
        iterators,
        block
      });
    }
  }

  parseRepeat() {
    this.match('repeat');
    const block = this.parseBlock();
    this.expect('until');
    const condition = this.parseExpr();

    return new ASTNode('Repeat', { block, condition });
  }

  parseFunction() {
    this.match('function');
    const name = this.expect('IDENTIFIER').value;
    
    this.expect('(');
    const params = [];
    let varargs = false;

    if (this.getCurrentToken().type !== ')') {
      if (this.getCurrentToken().type === 'VARARGS') {
        this.advance();
        varargs = true;
      } else {
        params.push(this.expect('IDENTIFIER').value);
        while (this.match(',')) {
          if (this.getCurrentToken().type === 'VARARGS') {
            this.advance();
            varargs = true;
            break;
          }
          params.push(this.expect('IDENTIFIER').value);
        }
      }
    }

    this.expect(')');
    const block = this.parseBlock();
    this.expect('end');

    return new ASTNode('Function', {
      name,
      params,
      varargs,
      block
    });
  }

  parseReturn() {
    this.match('return');
    const values = [];

    if (this.getCurrentToken().type !== 'EOF' &&
        this.getCurrentToken().value !== 'end' &&
        this.getCurrentToken().value !== 'else' &&
        this.getCurrentToken().value !== 'elseif' &&
        this.getCurrentToken().value !== 'until' &&
        this.getCurrentToken().type !== ';') {
      values.push(this.parseExpr());
      while (this.match(',')) {
        values.push(this.parseExpr());
      }
    }

    return new ASTNode('Return', { values });
  }

  parseExprStatement() {
    const expr = this.parseExpr();

    if (this.match('=')) {
      const values = this.parseExprList();
      return new ASTNode('Assign', {
        targets: [expr],
        values
      });
    } else if (this.match(',')) {
      const targets = [expr];
      targets.push(this.parseExpr());

      while (this.match(',')) {
        targets.push(this.parseExpr());
      }

      this.expect('=');
      const values = this.parseExprList();
      return new ASTNode('Assign', { targets, values });
    }

    return new ASTNode('ExprStatement', { expr });
  }

  parseExprList() {
    const expressions = [this.parseExpr()];

    while (this.match(',')) {
      expressions.push(this.parseExpr());
    }

    return expressions;
  }

  parseExpr() {
    return this.parseOr();
  }

  parseOr() {
    let left = this.parseAnd();

    while (this.getCurrentToken().value === 'or') {
      this.advance();
      const right = this.parseAnd();
      left = new ASTNode('BinOp', {
        op: 'or',
        left,
        right
      });
    }

    return left;
  }

  parseAnd() {
    let left = this.parseEquality();

    while (this.getCurrentToken().value === 'and') {
      this.advance();
      const right = this.parseEquality();
      left = new ASTNode('BinOp', {
        op: 'and',
        left,
        right
      });
    }

    return left;
  }

  parseEquality() {
    let left = this.parseComparison();

    while (this.getCurrentToken().type === 'EQ' || this.getCurrentToken().type === 'NE') {
      const op = this.getCurrentToken().value;
      this.advance();
      const right = this.parseComparison();
      left = new ASTNode('BinOp', {
        op,
        left,
        right
      });
    }

    return left;
  }

  parseComparison() {
    let left = this.parseConcat();

    while (this.getCurrentToken().type === '<' || this.getCurrentToken().type === '>' ||
           this.getCurrentToken().type === 'LE' || this.getCurrentToken().type === 'GE') {
      const op = this.getCurrentToken().value;
      this.advance();
      const right = this.parseConcat();
      left = new ASTNode('BinOp', {
        op,
        left,
        right
      });
    }

    return left;
  }

  parseConcat() {
    let left = this.parseAdditive();

    while (this.getCurrentToken().type === 'CONCAT') {
      this.advance();
      const right = this.parseAdditive();
      left = new ASTNode('BinOp', {
        op: '..',
        left,
        right
      });
    }

    return left;
  }

  parseAdditive() {
    let left = this.parseMultiplicative();

    while (this.getCurrentToken().type === '+' || this.getCurrentToken().type === '-') {
      const op = this.getCurrentToken().value;
      this.advance();
      const right = this.parseMultiplicative();
      left = new ASTNode('BinOp', {
        op,
        left,
        right
      });
    }

    return left;
  }

  parseMultiplicative() {
    let left = this.parseExponentiation();

    while (this.getCurrentToken().type === '*' || this.getCurrentToken().type === '/' ||
           this.getCurrentToken().type === '%') {
      const op = this.getCurrentToken().value;
      this.advance();
      const right = this.parseExponentiation();
      left = new ASTNode('BinOp', {
        op,
        left,
        right
      });
    }

    return left;
  }

  parseExponentiation() {
    let left = this.parseUnary();

    if (this.getCurrentToken().type === '^') {
      this.advance();
      const right = this.parseExponentiation();
      left = new ASTNode('BinOp', {
        op: '^',
        left,
        right
      });
    }

    return left;
  }

  parseUnary() {
    if (this.getCurrentToken().value === 'not' || 
        this.getCurrentToken().type === '-' ||
        this.getCurrentToken().type === '#') {
      const op = this.getCurrentToken().value || this.getCurrentToken().type;
      this.advance();
      const expr = this.parseUnary();
      return new ASTNode('UnOp', { op, expr });
    }

    return this.parsePostfix();
  }

  parsePostfix() {
    let expr = this.parsePrimary();

    while (true) {
      if (this.match('[')) {
        const index = this.parseExpr();
        this.expect(']');
        expr = new ASTNode('Index', { expr, index });
      } else if (this.match('.')) {
        const property = this.expect('IDENTIFIER').value;
        expr = new ASTNode('Property', { expr, property });
      } else if (this.match(':')) {
        const method = this.expect('IDENTIFIER').value;
        const args = this.parseArgs();
        expr = new ASTNode('MethodCall', { expr, method, args });
      } else if (this.getCurrentToken().type === '(' ||
                 this.getCurrentToken().type === 'STRING' ||
                 this.getCurrentToken().type === '{') {
        const args = this.parseArgs();
        expr = new ASTNode('Call', { expr, args });
      } else {
        break;
      }
    }

    return expr;
  }

  parsePrimary() {
    const token = this.getCurrentToken();

    if (token.type === 'NUMBER') {
      this.advance();
      return new ASTNode('Number', { value: token.value });
    } else if (token.type === 'STRING') {
      this.advance();
      return new ASTNode('String', { value: token.value });
    } else if (token.value === 'true') {
      this.advance();
      return new ASTNode('Boolean', { value: true });
    } else if (token.value === 'false') {
      this.advance();
      return new ASTNode('Boolean', { value: false });
    } else if (token.value === 'nil') {
      this.advance();
      return new ASTNode('Nil');
    } else if (token.type === 'VARARGS') {
      this.advance();
      return new ASTNode('Varargs');
    } else if (token.type === 'IDENTIFIER') {
      this.advance();
      return new ASTNode('Identifier', { name: token.value });
    } else if (this.match('{')) {
      return this.parseTable();
    } else if (this.match('(')) {
      const expr = this.parseExpr();
      this.expect(')');
      return expr;
    } else if (token.value === 'function') {
      return this.parseAnonymousFunction();
    }

    throw new Error(`Unexpected token: ${token.type} at line ${token.line}`);
  }

  parseTable() {
    const fields = [];

    if (this.getCurrentToken().type !== '}') {
      while (true) {
        if (this.getCurrentToken().type === '[') {
          this.advance();
          const key = this.parseExpr();
          this.expect(']');
          this.expect('=');
          const value = this.parseExpr();
          fields.push({ type: 'computed', key, value });
        } else if (this.getCurrentToken().type === 'IDENTIFIER' && this.peekToken().type === '=') {
          const key = this.expect('IDENTIFIER').value;
          this.expect('=');
          const value = this.parseExpr();
          fields.push({ type: 'field', key, value });
        } else {
          const value = this.parseExpr();
          fields.push({ type: 'value', value });
        }

        if (!this.match(',')) {
          if (!this.match(';')) {
            break;
          }
        }
      }
    }

    this.expect('}');
    return new ASTNode('Table', { fields });
  }

  parseAnonymousFunction() {
    this.match('function');
    this.expect('(');
    const params = [];
    let varargs = false;

    if (this.getCurrentToken().type !== ')') {
      if (this.getCurrentToken().type === 'VARARGS') {
        this.advance();
        varargs = true;
      } else {
        params.push(this.expect('IDENTIFIER').value);
        while (this.match(',')) {
          if (this.getCurrentToken().type === 'VARARGS') {
            this.advance();
            varargs = true;
            break;
          }
          params.push(this.expect('IDENTIFIER').value);
        }
      }
    }

    this.expect(')');
    const block = this.parseBlock();
    this.expect('end');

    return new ASTNode('AnonymousFunction', { params, varargs, block });
  }

  parseArgs() {
    if (this.getCurrentToken().type === '(') {
      this.advance();
      const args = [];

      if (this.getCurrentToken().type !== ')') {
        args.push(this.parseExpr());
        while (this.match(',')) {
          args.push(this.parseExpr());
        }
      }

      this.expect(')');
      return args;
    } else if (this.getCurrentToken().type === '{') {
      return [this.parsePrimary()];
    } else if (this.getCurrentToken().type === 'STRING') {
      this.advance();
      return [new ASTNode('String', { value: this.tokens[this.position - 1].value })];
    }

    return [];
  }
}

export function parseCode(code) {
  const tokenizer = new Tokenizer(code);
  const tokens = tokenizer.tokenize();
  const parser = new Parser(tokens);
  return parser.parse();
}

export { Tokenizer, Parser, ASTNode };
