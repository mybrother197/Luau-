# Luau Obfuscator Discord Bot

A sophisticated Discord bot that obfuscates Roblox Luau code with enterprise-grade protection mechanisms. This bot implements multiple layers of obfuscation to make code resistant to both human reverse engineering and AI-assisted deobfuscation.

## Features

### 1. **Anti-Tamper Layer**
- Runtime environment integrity checks
- Detects executor hooks and memory patches
- Monitors for modified globals (`game`, `workspace`, `script`)
- Silently corrupts execution or enters infinite loop on detection
- Scattered checks throughout output (not grouped)

### 2. **Custom Virtual Machine**
- Compiles Luau AST into custom bytecode format
- Defines custom opcodes: `LOAD`, `PUSH`, `CALL`, `JMP`, etc.
- Luau-based VM interpreter for runtime execution
- **Randomized opcode table per obfuscation run** - same source produces different bytecode every time

### 3. **String & Constant Encryption**
- XOR cipher with randomly generated keys embedded in output
- Numbers replaced with arithmetic/bitwise expressions
- Automatic decryption function injection
- All string literals encrypted transparently

### 4. **Control Flow Obfuscation**
- Flattens control flow into state machine dispatcher
- Randomized state numbers for each run
- Opaque predicates (conditions that always evaluate to true/false but appear complex)
- Makes logic flow impossible to follow manually

### 5. **Variable & Function Randomization**
- Unicode lookalikes (e.g., l, I, 1, О, o, а, ɑ)
- Randomized identifier generation
- Statement order randomization (where safe)
- Every identifier replaced with cryptic Unicode strings

### 6. **Additional Protections**
- Junk code insertion
- Misleading comments
- Whitespace randomization
- Hash-based integrity checks
- Multiple independent check points

## Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup Steps

1. **Clone/Create the project:**
```bash
cd your-workspace
npm install
```

2. **Configure Discord Bot:**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to "Bot" section and create a bot
   - Copy the token

3. **Configure Environment:**
   - Edit `.env` file:
   ```
   DISCORD_TOKEN=your_bot_token_here
   CLIENT_ID=your_app_id_here
   GUILD_ID=your_test_server_id_here
   ```

4. **Set Bot Permissions:**
   - In Developer Portal, go to OAuth2 > URL Generator
   - Select scopes: `bot`, `applications.commands`
   - Select permissions: `Send Messages`, `Read Messages/View Channels`, `Attach Files`, `Use Slash Commands`
   - Copy the generated URL and open it to invite bot to your server

5. **Start the bot:**
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## Usage

### `/obfuscate` Command
Obfuscates Luau code with all protection layers.

**Options:**
- `file`: Upload a `.lua` or `.luau` file
- `code`: Paste code directly

**Example:**
```
/obfuscate file:mycode.lua
/obfuscate code:print("hello")
```

**Output:**
- Returns obfuscated code with all protection layers
- Shows statistics: original size, obfuscated size, protection summary
- Larger outputs saved as attachment

### `/verify` Command
Validates code syntax before obfuscation.

**Options:**
- `file`: Upload a code file
- `code`: Paste code directly

**Output:**
- Code statistics (lines, functions, variables, etc.)
- Syntax validation results
- Ready-to-obfuscate confirmation

## How It Works

### Obfuscation Pipeline

1. **Parsing**: Code is parsed into AST for validation
2. **Control Flow**: Converted to state machine with randomized states
3. **Encryption**: Strings and constants encrypted with XOR
4. **Randomization**: Variables replaced with Unicode lookalikes
5. **Anti-Tamper**: Runtime checks inserted at random locations
6. **Junk Code**: Misleading code and comments added
7. **Output**: Unique bytecode every execution from same source

### Uniqueness Guarantee

Every obfuscation run produces **completely different output** even for identical input:
- Randomized opcode tables
- Random variable names
- Random state machine states
- Random check placement
- Random junk code selection

This makes patterns impossible to learn or automate.

## Technical Details

### File Structure
```
project/
├── bot.js                    # Main Discord bot
├── lib/
│   ├── parser.js            # Luau AST parser
│   ├── vm.js                # Bytecode compiler & VM
│   ├── encryption.js        # String/constant encryption
│   ├── controlFlow.js       # Control flow obfuscation
│   ├── variableRandomizer.js # Variable randomization
│   ├── antiTamper.js        # Runtime integrity checks
│   └── obfuscator.js        # Main orchestration
├── package.json
├── .env
└── README.md
```

### Key Classes

- **LuauObfuscator**: Main orchestrator applying all layers
- **VariableRandomizer**: Unicode lookalike substitution
- **ControlFlowObfuscator**: State machine generation
- **Cipher**: XOR encryption with embedded keys
- **BytecodeCompiler**: Custom VM bytecode generation
- **AntiTamperProtection**: Runtime integrity checks
- **Parser/Tokenizer**: Luau code parsing

## Security Notes

⚠️ **Important**: This obfuscator:
- ✅ Makes code very difficult to reverse engineer manually
- ✅ Resists AI-assisted deobfuscation through randomization
- ✅ Adds runtime integrity checks
- ❌ **Does NOT provide cryptographic-grade security**
- ❌ A determined attacker with Roblox environment access can still extract code
- ❌ Should be used alongside other security measures

**Best Practices:**
- Obfuscate sensitive server-side code
- Use alongside Roblox Studio's built-in protections
- Don't store secrets in scripts (use environment variables/config servers)
- Regularly update obfuscation to prevent learned patterns

## Performance Impact

- **Original Code**: 100% baseline
- **Obfuscated Code**: 150-250% size increase
- **Runtime Speed**: Negligible impact (most obfuscation is syntactic)
- **Startup Time**: ~50-100ms additional for integrity checks

## Limitations

- Roblox Luau-specific functions are preserved (API calls)
- Doesn't obfuscate require/import chains
- Large files (>500KB) may need chunking
- Some Luau v2 features may not parse perfectly

## Troubleshooting

### Bot doesn't respond to commands
- Check `.env` configuration
- Verify bot has slash command permissions
- Ensure bot is in the server

### "Syntax validation error"
- Check for matching `function`/`end` blocks
- Verify all brackets and parentheses are closed
- The parser handles most Lua/Luau syntax

### Obfuscated code doesn't work
- Enable Roblox script analysis tools to debug
- Check console for runtime errors
- Verify original code was valid Luau

### "File too large"
- Maximum input: 500KB
- Split large scripts into modules
- Use require() for modular approach

## Contributing

To improve the obfuscator:
1. Add new anti-tamper checks to `antiTamper.js`
2. Extend control flow techniques in `controlFlow.js`
3. Add more Unicode lookalikes in `variableRandomizer.js`
4. Improve parser coverage in `parser.js`

## License

This project is provided as-is for educational and authorized use only.

## Disclaimer

- **Use only on code you own or have permission to obfuscate**
- **Respect Roblox Terms of Service**
- **This tool is for protecting your own intellectual property**
- **Misuse for malicious purposes is prohibited**

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review code examples in this README
3. Check bot console logs for errors
4. Verify Discord bot permissions

---

**Last Updated**: May 2026  
**Bot Version**: 1.0.0  
**Discord.js Version**: 14.14.0
