// Configuration for obfuscation settings

export const ObfuscationConfig = {
  // Control Flow Settings
  controlFlow: {
    enableStateMachine: true,
    enableOpaquePredicates: true,
    opaquePredicateCount: 5,
    enableStateRandomization: true,
  },

  // Encryption Settings
  encryption: {
    enableStringEncryption: true,
    enableNumberObfuscation: true,
    cipherKeyLength: 32,
    xorKeyRandomization: true,
  },

  // Variable Randomization
  variableRandomization: {
    enableUnicodeLookalikes: true,
    enableStatementRandomization: true,
    enableCommentInsertion: true,
    maxCommentLength: 120,
  },

  // Anti-Tamper Settings
  antiTamper: {
    enableEnvironmentChecks: true,
    enableMemoryPatchDetection: true,
    enableExecutorDetection: true,
    enableDebuggerDetection: true,
    checkCount: 6,
    enableInfiniteLoopTrap: true,
  },

  // VM Settings
  vm: {
    enableCustomBytecode: true,
    randomizeOpcodes: true,
    enableOpcodeDispatcher: true,
  },

  // Junk Code Settings
  junkCode: {
    enableJunkCode: true,
    junkCodeCount: 3,
    enableJunkComments: true,
    junkCommentCount: 5,
  },

  // Output Settings
  output: {
    maxOutputSize: 2000000, // 2MB max
    enableBytecodeGeneration: true,
    beautifyOutput: false, // Can help debugging but reduces obfuscation
    preserveLineNumbers: false, // For debugging
  }
};

export const ProtectionLevels = {
  LIGHT: {
    description: 'Basic obfuscation',
    config: {
      controlFlow: { enableStateMachine: false, enableOpaquePredicates: true },
      encryption: { enableStringEncryption: true, enableNumberObfuscation: false },
      antiTamper: { checkCount: 2 },
      junkCode: { junkCodeCount: 1 },
    }
  },
  
  MEDIUM: {
    description: 'Standard protection',
    config: {
      controlFlow: { enableStateMachine: true, enableOpaquePredicates: true },
      encryption: { enableStringEncryption: true, enableNumberObfuscation: true },
      antiTamper: { checkCount: 4 },
      junkCode: { junkCodeCount: 2 },
    }
  },
  
  HEAVY: {
    description: 'Maximum protection',
    config: {
      controlFlow: { enableStateMachine: true, enableOpaquePredicates: true, opaquePredicateCount: 10 },
      encryption: { enableStringEncryption: true, enableNumberObfuscation: true, cipherKeyLength: 64 },
      antiTamper: { checkCount: 10, enableInfiniteLoopTrap: true },
      junkCode: { junkCodeCount: 5 },
    }
  }
};

export default ObfuscationConfig;
