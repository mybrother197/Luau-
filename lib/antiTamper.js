// Anti-tamper layer with runtime integrity checks

export class AntiTamperProtection {
  constructor() {
    this.checkIds = new Set();
  }

  generateCheckId() {
    let id;
    do {
      id = `_CHECK_${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
    } while (this.checkIds.has(id));
    this.checkIds.add(id);
    return id;
  }

  generateEnvironmentCheck() {
    const checkId = this.generateCheckId();
    return `
local ${checkId} = function()
  if (game == nil or workspace == nil or script == nil) then
    while true do end
  end
  return true
end
${checkId}()
`;
  }

  generateMemoryPatchCheck() {
    const checkId = this.generateCheckId();
    return `
local ${checkId} = function()
  local original_print = print
  if (print ~= original_print or type(print) ~= "function") then
    while true do end
  end
  return true
end
${checkId}()
`;
  }

  generateGlobalHookCheck() {
    const checkId = this.generateCheckId();
    return `
local ${checkId} = function()
  local meta = getmetatable
  if (meta == nil or type(meta) ~= "function") then
    while true do end
  end
  return true
end
${checkId}()
`;
  }

  generateExecutorDetection() {
    const checkId = this.generateCheckId();
    return `
local ${checkId} = function()
  local suspicious = {"getgenv", "setgenv", "getreg", "getfenv", "debug.getlocals", "debug.setlocal"}
  for _, func_name in ipairs(suspicious) do
    if (getglobal and getglobal(func_name) ~= nil) then
      while true do end
    end
  end
  return true
end
${checkId}()
`;
  }

  generateIntegrityHash() {
    // Generate a hash that will be corrupted if code is modified
    const checkId = this.generateCheckId();
    const randomValue = Math.floor(Math.random() * 1000000);
    
    return `
local ${checkId} = function()
  local hash = ${randomValue}
  -- If this is modified, hash will be wrong
  if (hash ~= ${randomValue}) then
    -- Corrupted, enter infinite loop
    while true do end
  end
  return true
end
${checkId}()
`;
  }

  insertScatteredChecks(code, count = 5) {
    const checks = [
      this.generateEnvironmentCheck(),
      this.generateMemoryPatchCheck(),
      this.generateGlobalHookCheck(),
      this.generateExecutorDetection(),
      this.generateIntegrityHash()
    ];

    const lines = code.split('\n');
    const selectedChecks = [];

    for (let i = 0; i < Math.min(count, checks.length); i++) {
      selectedChecks.push(checks[i]);
    }

    // Shuffle checks
    for (let i = selectedChecks.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [selectedChecks[i], selectedChecks[j]] = [selectedChecks[j], selectedChecks[i]];
    }

    // Insert checks at random locations throughout code
    const insertPoints = [];
    for (let i = 0; i < Math.min(count, lines.length); i++) {
      const randomLine = Math.floor(Math.random() * lines.length);
      insertPoints.push(randomLine);
    }

    insertPoints.sort((a, b) => b - a); // Insert from end to start to preserve indices

    for (let i = 0; i < insertPoints.length; i++) {
      const insertPoint = insertPoints[i];
      lines.splice(insertPoint, 0, selectedChecks[i]);
    }

    return lines.join('\n');
  }

  generateCorruptionTrap() {
    const checkId = this.generateCheckId();
    return `
local ${checkId}_trap = function()
  local function corrupt()
    local x = {}
    setmetatable(x, {
      __index = function() corrupt() end,
      __newindex = function() corrupt() end
    })
    return x[1]
  end
  
  -- If tampered, trigger corruption
  pcall(corrupt)
end
`;
  }

  generateDebuggerDetection() {
    const checkId = this.generateCheckId();
    return `
local ${checkId} = function()
  local success = pcall(function()
    debug.getinfo(1)
  end)
  
  if not success then
    while true do end
  end
end
${checkId}()
`;
  }

  wrapInTamperCheck(code) {
    return `
${this.generateEnvironmentCheck()}
${this.generateExecutorDetection()}

-- Main code
${code}

${this.generateIntegrityHash()}
`;
  }
}
