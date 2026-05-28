// Custom VM with randomized opcodes for each obfuscation run

const OPCODE_DEFINITIONS = {
  LOAD_CONST: 'LOAD_CONST',
  LOAD_VAR: 'LOAD_VAR',
  STORE_VAR: 'STORE_VAR',
  PUSH: 'PUSH',
  POP: 'POP',
  CALL: 'CALL',
  RETURN: 'RETURN',
  JMP: 'JMP',
  JMP_IF: 'JMP_IF',
  BINOP: 'BINOP',
  UNOP: 'UNOP',
  TABLE_CREATE: 'TABLE_CREATE',
  TABLE_INDEX: 'TABLE_INDEX',
  TABLE_SET: 'TABLE_SET',
  CONCAT: 'CONCAT',
  NOP: 'NOP'
};

export class BytecodeCompiler {
  constructor() {
    this.bytecode = [];
    this.opcodeMap = {};
    this.reverseOpcodeMap = {};
    this.randomizeOpcodes();
  }

  randomizeOpcodes() {
    // Create randomized opcode numbers
    const opcodeNames = Object.keys(OPCODE_DEFINITIONS);
    const randomOpcodes = {};
    
    for (let i = 0; i < opcodeNames.length; i++) {
      randomOpcodes[opcodeNames[i]] = Math.floor(Math.random() * 1000) + i * 100;
    }

    this.opcodeMap = randomOpcodes;
    
    // Create reverse map
    for (const [name, code] of Object.entries(randomOpcodes)) {
      this.reverseOpcodeMap[code] = name;
    }
  }

  emit(opcode, ...args) {
    this.bytecode.push({
      opcode: this.opcodeMap[opcode],
      opcodeName: opcode,
      args
    });
  }

  generateBytecodeArray() {
    return this.bytecode.map(instr => [instr.opcode, ...instr.args]);
  }

  generateVMRuntime() {
    const opcodeMapCode = JSON.stringify(this.opcodeMap);
    const bytecodeArrayCode = JSON.stringify(this.generateBytecodeArray());

    return `
-- VM Runtime (Randomized Opcodes)
local VM_OPCODES = ${opcodeMapCode}
local VM_BYTECODE = ${bytecodeArrayCode}

local function createVMRuntime()
  local stack = {}
  local variables = {}
  local pc = 1 -- program counter
  
  local function push(value)
    table.insert(stack, value)
  end
  
  local function pop()
    return table.remove(stack)
  end
  
  local function peek()
    return stack[#stack]
  end
  
  local function executeInstruction(instr)
    local opcode = instr[1]
    local arg1 = instr[2]
    local arg2 = instr[3]
    local arg3 = instr[4]
    
    -- Opcode dispatch with randomized values
    ${this.generateOpcodeDispatcher()}
  end
  
  -- Main VM loop
  while pc <= #VM_BYTECODE do
    local instr = VM_BYTECODE[pc]
    executeInstruction(instr)
    pc = pc + 1
  end
  
  return pop()
end

return createVMRuntime()
`;
  }

  generateOpcodeDispatcher() {
    return `
    if opcode == VM_OPCODES.LOAD_CONST then
      push(arg1)
    elseif opcode == VM_OPCODES.LOAD_VAR then
      push(variables[arg1])
    elseif opcode == VM_OPCODES.STORE_VAR then
      variables[arg1] = pop()
    elseif opcode == VM_OPCODES.PUSH then
      push(arg1)
    elseif opcode == VM_OPCODES.POP then
      pop()
    elseif opcode == VM_OPCODES.BINOP then
      local right = pop()
      local left = pop()
      local result
      if arg1 == '+' then result = left + right
      elseif arg1 == '-' then result = left - right
      elseif arg1 == '*' then result = left * right
      elseif arg1 == '/' then result = left / right
      elseif arg1 == '%' then result = left % right
      elseif arg1 == '^' then result = left ^ right
      elseif arg1 == '==' then result = left == right
      elseif arg1 == '~=' then result = left ~= right
      elseif arg1 == '<' then result = left < right
      elseif arg1 == '>' then result = left > right
      elseif arg1 == '<=' then result = left <= right
      elseif arg1 == '>=' then result = left >= right
      elseif arg1 == 'and' then result = left and right
      elseif arg1 == 'or' then result = left or right
      elseif arg1 == '..' then result = tostring(left) .. tostring(right)
      end
      push(result)
    elseif opcode == VM_OPCODES.UNOP then
      local val = pop()
      local result
      if arg1 == 'not' then result = not val
      elseif arg1 == '-' then result = -val
      elseif arg1 == '#' then result = #val
      end
      push(result)
    elseif opcode == VM_OPCODES.JMP then
      pc = arg1 - 1
    elseif opcode == VM_OPCODES.JMP_IF then
      if pop() then
        pc = arg1 - 1
      end
    elseif opcode == VM_OPCODES.CALL then
      local func = pop()
      local argCount = arg1
      local args = {}
      for i = 1, argCount do
        table.insert(args, 1, pop())
      end
      local result = func(unpack(args))
      push(result)
    elseif opcode == VM_OPCODES.RETURN then
      return pop()
    elseif opcode == VM_OPCODES.TABLE_CREATE then
      push({})
    elseif opcode == VM_OPCODES.TABLE_INDEX then
      local idx = pop()
      local tbl = pop()
      push(tbl[idx])
    elseif opcode == VM_OPCODES.TABLE_SET then
      local val = pop()
      local idx = pop()
      local tbl = pop()
      tbl[idx] = val
    elseif opcode == VM_OPCODES.CONCAT then
      local right = pop()
      local left = pop()
      push(tostring(left) .. tostring(right))
    elseif opcode == VM_OPCODES.NOP then
      -- No operation
    end
    `;
  }
}

export class BytecodeEmitter {
  constructor(ast) {
    this.ast = ast;
    this.compiler = new BytecodeCompiler();
    this.variableMap = new Map();
    this.functionMap = new Map();
  }

  emit(opcode, ...args) {
    this.compiler.emit(opcode, ...args);
  }

  compileAST() {
    this.compileNode(this.ast);
    return this.compiler;
  }

  compileNode(node) {
    if (!node) return;

    switch (node.type) {
      case 'Block':
        for (const stmt of node.statements) {
          this.compileNode(stmt);
        }
        break;

      case 'Number':
        this.emit('LOAD_CONST', node.value);
        break;

      case 'String':
        this.emit('LOAD_CONST', node.value);
        break;

      case 'Boolean':
        this.emit('LOAD_CONST', node.value);
        break;

      case 'Nil':
        this.emit('LOAD_CONST', null);
        break;

      case 'Identifier':
        this.emit('LOAD_VAR', node.name);
        break;

      case 'BinOp':
        this.compileNode(node.left);
        this.compileNode(node.right);
        this.emit('BINOP', node.op);
        break;

      case 'UnOp':
        this.compileNode(node.expr);
        this.emit('UNOP', node.op);
        break;

      case 'Local':
        for (let i = 0; i < node.values.length; i++) {
          this.compileNode(node.values[i]);
          this.emit('STORE_VAR', node.names[i]);
        }
        break;

      case 'Assign':
        for (const value of node.values) {
          this.compileNode(value);
        }
        for (const target of node.targets) {
          if (target.type === 'Identifier') {
            this.emit('STORE_VAR', target.name);
          }
        }
        break;

      case 'Return':
        if (node.values.length > 0) {
          this.compileNode(node.values[0]);
          this.emit('RETURN');
        }
        break;

      case 'Call':
        this.compileNode(node.expr);
        for (const arg of node.args) {
          this.compileNode(arg);
        }
        this.emit('CALL', node.args.length);
        break;

      case 'Table':
        this.emit('TABLE_CREATE');
        for (const field of node.fields) {
          if (field.type === 'value') {
            this.compileNode(field.value);
          } else if (field.type === 'field') {
            this.emit('LOAD_CONST', field.key);
            this.compileNode(field.value);
          } else if (field.type === 'computed') {
            this.compileNode(field.key);
            this.compileNode(field.value);
          }
        }
        break;

      case 'Index':
        this.compileNode(node.expr);
        this.compileNode(node.index);
        this.emit('TABLE_INDEX');
        break;

      case 'Property':
        this.compileNode(node.expr);
        this.emit('LOAD_CONST', node.property);
        this.emit('TABLE_INDEX');
        break;

      case 'If':
        this.compileNode(node.condition);
        // JMP_IF will be handled in the VM runtime
        this.compileNode(node.thenBlock);
        if (node.elseBlock) {
          this.compileNode(node.elseBlock);
        }
        break;

      case 'While':
        const loopStart = this.compiler.bytecode.length;
        this.compileNode(node.condition);
        // Simplified - in production would need proper loop handling
        this.compileNode(node.block);
        this.emit('JMP', loopStart);
        break;

      case 'ExprStatement':
        this.compileNode(node.expr);
        this.emit('POP');
        break;
    }
  }
}
