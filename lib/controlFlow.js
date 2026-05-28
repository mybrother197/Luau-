// Control flow obfuscation - flatten to state machine

export class ControlFlowObfuscator {
  constructor() {
    this.stateCounter = 0;
    this.statements = [];
    this.states = {};
  }

  generateStateNumber() {
    return ++this.stateCounter;
  }

  flattenControlFlow(code) {
    // Extract all statements from code
    const lines = code.split('\n').filter(line => line.trim());
    
    let state = this.generateStateNumber();
    let dispatcher = `
local _STATE = ${state}
local _RESULTS = {}

while true do
  if _STATE == 0 then break end
`;

    const stateBlocks = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const newState = this.generateStateNumber();
      
      stateBlocks.push(`
  if _STATE == ${state} then
    ${line}
    _STATE = ${newState}
  end
`);
      state = newState;
    }

    stateBlocks.push(`
  if _STATE == ${state} then
    _STATE = 0
  end
`);

    dispatcher += stateBlocks.join('\n') + `
end
`;

    return dispatcher;
  }

  insertOpaquePredicates(code) {
    // Insert conditions that always evaluate to true/false but appear complex
    const predicates = [
      `(2 + 2 == 4)`,
      `(1 == 1 and true)`,
      `(nil == false) == false`,
      `(tostring(1 + 1) == "2")`,
      `((function() return true end)())`,
      `(#{1,2,3} == 3)`,
      `not (false or false)`,
      `(type(function() end) == "function")`,
      `(pcall(function() return true end))`,
      `(math.abs(-5) == 5)`
    ];

    let modified = code;
    const insertPoints = [];

    // Find good places to insert opaque predicates (after statements)
    const lines = code.split('\n');
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].trim() && !lines[i].trim().startsWith('--')) {
        insertPoints.push(i);
      }
    }

    // Randomly insert predicates
    for (let i = 0; i < Math.min(5, insertPoints.length); i++) {
      const randomPredicate = predicates[Math.floor(Math.random() * predicates.length)];
      const randomInsertPoint = insertPoints[Math.floor(Math.random() * insertPoints.length)];
      const indent = lines[randomInsertPoint].match(/^\s*/)[0];
      lines.splice(randomInsertPoint + 1, 0, `${indent}if ${randomPredicate} then end -- opaque predicate`);
    }

    return lines.join('\n');
  }

  createStateMachine(code) {
    const lines = code.split('\n').filter(line => line.trim());
    
    let currentState = 0;
    const stateMap = new Map();
    
    for (let i = 0; i < lines.length; i++) {
      stateMap.set(i, currentState);
      currentState = Math.floor(Math.random() * 10000) + 1000;
    }

    let output = `
local __STATE__ = ${Array.from(stateMap.values())[0]}
local __RUN__ = true

while __RUN__ do
  if __STATE__ == 0 then __RUN__ = false break end
`;

    const states = [];
    const stateValues = Array.from(stateMap.values());

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const state = stateMap.get(i);
      const nextState = i + 1 < lines.length ? stateMap.get(i + 1) : 0;

      states.push(`  elseif __STATE__ == ${state} then
    ${line}
    __STATE__ = ${nextState}`);
    }

    output += states.join('\n') + `
  else
    __STATE__ = 0
  end
end
`;

    return output;
  }

  insertOpaqueIfStatements(code) {
    const opaqueConditions = [
      `(1 + 1 == 2)`,
      `(not false)`,
      `("a" == "a")`,
      `(true and true)`,
      `(0 == 0)`,
      `(nil ~= 0)`,
      `(type("") == "string")`,
      `(#{} == 0)`,
      `(string.len("test") == 4)`,
      `(math.floor(1.5) == 1)`
    ];

    let lines = code.split('\n');
    const newLines = [];

    for (let i = 0; i < lines.length; i++) {
      newLines.push(lines[i]);
      
      // Randomly insert opaque if statements
      if (Math.random() < 0.3 && lines[i].trim() && !lines[i].trim().startsWith('if ')) {
        const condition = opaqueConditions[Math.floor(Math.random() * opaqueConditions.length)];
        const indent = lines[i].match(/^\s*/)[0];
        newLines.push(`${indent}if ${condition} then -- T${Math.random().toString(36).slice(2)}`);
        newLines.push(`${indent}end`);
      }
    }

    return newLines.join('\n');
  }
}
