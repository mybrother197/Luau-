# 🚀 Luau Obfuscator Bot - Complete Setup Guide

## Quick Start (5 minutes)

### 1. Install Dependencies
```bash
npm install
```

This installs:
- `discord.js` v14 - Discord bot framework
- `dotenv` - Environment variable management

### 2. Get Discord Bot Token

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application"
3. Name it "Luau Obfuscator Bot"
4. Go to "Bot" tab → "Add Bot"
5. Click "Copy" under TOKEN
6. Paste into `.env` as `DISCORD_TOKEN`

### 3. Configure .env File
```
DISCORD_TOKEN=your_token_from_step_2
CLIENT_ID=your_app_id (found in General Information)
GUILD_ID=your_server_id (right-click server → Copy Server ID)
```

### 4. Set Bot Permissions

In Developer Portal:
1. Go to OAuth2 → URL Generator
2. Select scopes: `bot` and `applications.commands`
3. Select permissions:
   - ✓ Send Messages
   - ✓ Embed Links
   - ✓ Attach Files
   - ✓ Use Slash Commands
   - ✓ Read Message History

4. Copy the generated URL
5. Paste in browser to invite bot to your server

### 5. Start Bot
```bash
npm start
```

You should see:
```
🚀 Luau Obfuscator Bot starting...
TOKEN: ✓ Loaded
CLIENT_ID: ✓ Loaded
GUILD_ID: ✓ Loaded
✓ Bot logged in as LuauObfuscator#1234
Deploying slash commands...
Commands deployed successfully!
```

### 6. Test in Discord

In your test server:
- Type `/obfuscate` and press tab
- Or type `/verify` and press tab

✅ Done! Bot is ready to use.

---

## Detailed Setup (Troubleshooting)

### Getting Discord IDs

**Application ID (CLIENT_ID):**
- Developer Portal → Your App → General Information → Application ID

**Guild ID (GUILD_ID):**
1. Enable Developer Mode in Discord (User Settings → Advanced → Developer Mode)
2. Right-click any server
3. Click "Copy Server ID"

**Your User ID (optional):**
- Right-click your name/profile
- Click "Copy User ID"

### Fixing Common Issues

#### Bot not appearing in commands
```
Error: Commands deployed successfully! (but no commands show)
```
**Solution:**
- Ensure `GUILD_ID` is correct
- Try `/` to force reload
- Check bot has "applications.commands" permission

#### "Invalid token" error
```
Error: An invalid token was provided
```
**Solution:**
- Copy token again from Developer Portal
- Make sure no extra spaces in `.env`
- Don't share token with anyone!

#### Bot offline/disconnected
```
Trying to reconnect...
```
**Solution:**
- Check internet connection
- Verify token is still valid
- Discord may be down - wait a moment
- Restart bot: `npm start`

---

## How to Use the Bot

### Command 1: `/obfuscate`

**Via File Upload:**
```
/obfuscate file: [select your .lua file]
```

**Via Code Paste:**
```
/obfuscate code: print("hello world")
```

**What happens:**
1. ✓ Code is parsed and analyzed
2. ✓ Control flow flattened into state machine
3. ✓ Strings encrypted with XOR
4. ✓ Variables replaced with lookalikes
5. ✓ Anti-tamper checks injected
6. ✓ Result returned as file or message

**Output includes:**
- Obfuscated code
- Protection summary
- Size comparison
- Applied layers

---

### Command 2: `/verify`

**Via File:**
```
/verify file: [your code file]
```

**Via Code:**
```
/verify code: local x = 5
```

**What happens:**
1. Syntax validation
2. Code statistics shown
3. Ready-for-obfuscation confirmation
4. Any issues highlighted

---

## Running Tests

### Quick Test Suite
```bash
node test.js
```

**Tests performed:**
- ✓ Basic obfuscation
- ✓ Uniqueness verification
- ✓ String encryption
- ✓ Variable randomization
- ✓ Control flow obfuscation
- ✓ Anti-tamper insertion
- ✓ String extraction
- ✓ Complex code handling
- ✓ Number obfuscation
- ✓ Key generation

Expected output:
```
✅ Test suite completed!

Summary:
- Obfuscator successfully applies multiple protection layers
- Each obfuscation run produces unique output
- All security components are functional
```

---

## Development Mode

### Hot Reload (auto-restart on file changes)
```bash
npm run dev
```

This watches for changes and automatically restarts the bot.

### Testing Obfuscation Locally
```bash
node -e "
import { LuauObfuscator } from './lib/obfuscator.js';
const obf = new LuauObfuscator();
const code = 'print(\"hello\")';
console.log(obf.obfuscate(code));
" --input-type=module
```

---

## File Formats

### Supported Input Formats
- `.lua` - Standard Lua files
- `.luau` - Roblox Luau files
- Text paste (inline in Discord)
- Maximum size: 500 KB

### Output Format
- `.lua` file (all cases)
- Contains obfuscated Luau code
- Fully executable
- May be 1.5-2.5x original size

---

## Project Structure

```
project/
├── bot.js                  ← Main Discord bot entry
├── lib/
│   ├── obfuscator.js      ← Main orchestrator
│   ├── parser.js          ← Luau AST parser
│   ├── vm.js              ← Bytecode compiler
│   ├── encryption.js      ← XOR cipher
│   ├── controlFlow.js     ← State machine & predicates
│   ├── variableRandomizer.js ← Unicode substitution
│   └── antiTamper.js      ← Runtime checks
├── config.js              ← Configuration & protection levels
├── test.js                ← Test suite
├── examples.lua           ← Example Luau code
├── package.json
├── .env
├── .gitignore
└── README.md
```

---

## Configuration

### Edit Protection Level

In `config.js`:

```javascript
// LIGHT protection
LuauObfuscator.protectionLevel = 'LIGHT'

// MEDIUM protection (default)
LuauObfuscator.protectionLevel = 'MEDIUM'

// HEAVY protection
LuauObfuscator.protectionLevel = 'HEAVY'
```

### Enable/Disable Features

In `config.js`, modify `ObfuscationConfig`:

```javascript
export const ObfuscationConfig = {
  controlFlow: {
    enableStateMachine: true,      // Toggle state machine
    enableOpaquePredicates: true,  // Toggle predicates
  },
  encryption: {
    enableStringEncryption: true,  // Toggle string encryption
    enableNumberObfuscation: true, // Toggle number obfuscation
  },
  antiTamper: {
    enableEnvironmentChecks: true, // Toggle environment checks
    checkCount: 6,                 // Number of checks
  },
  // ... more settings
};
```

---

## Performance Notes

| Metric | Value |
|--------|-------|
| Obfuscation time | ~100-500ms per 10KB |
| Output size multiplier | 1.5x - 2.5x |
| Runtime overhead | Negligible |
| Memory usage | ~50MB per bot instance |
| Concurrency | Handle 10+ simultaneous obfuscations |

---

## Security Best Practices

✅ **DO:**
- Store `.env` file securely (never commit)
- Rotate Discord token regularly
- Use on scripts you own
- Update bot regularly
- Monitor bot usage logs

❌ **DON'T:**
- Share your Discord token
- Obfuscate others' code without permission
- Use for malicious purposes
- Leave `.env` in git repository
- Run obfuscator on untrusted code without review

---

## Updating the Bot

### Get Latest Version
```bash
git pull origin main
npm install
npm start
```

### Clear Cache
```bash
rm -rf node_modules/
npm install
```

---

## Deployment Options

### Option 1: Local Machine (Testing)
```bash
npm start
```
- Good for development
- Bot online when your PC is on
- Easy debugging

### Option 2: VPS/Cloud Server
```
# Install Node.js
# Clone repository
# Configure .env
# npm install
# Use PM2 to keep running:
pm2 start bot.js
pm2 save
pm2 startup
```

### Option 3: Docker (Advanced)
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install
CMD ["npm", "start"]
```

```bash
docker build -t luau-obfuscator .
docker run -e DISCORD_TOKEN=xxx -e CLIENT_ID=xxx -e GUILD_ID=xxx luau-obfuscator
```

---

## Monitoring & Logging

### Enable Debug Logging
```bash
NODE_DEBUG=* npm start  # Very verbose
DEBUG=* npm start       # Discord.js debug info
```

### Log Obfuscations
Monitor bot console for:
- ✓ Obfuscation complete
- ✗ Obfuscation errors
- User interactions

---

## Troubleshooting Checklist

- [ ] `.env` file configured with all 3 values
- [ ] Bot has correct permissions in server
- [ ] Running `npm install` successfully
- [ ] Discord token is fresh (regenerate if unsure)
- [ ] Server ID is correct (right-click on server)
- [ ] Bot is actually in the server
- [ ] Slash commands enabled in bot's server settings
- [ ] Running latest Node.js 18+

---

## Getting Help

1. **Check logs:** Look at console output for errors
2. **Test suite:** Run `node test.js` to verify installation
3. **Review `.env`:** Verify all credentials
4. **Restart:** Kill bot (`Ctrl+C`) and restart (`npm start`)
5. **Regenerate token:** Create fresh token in Developer Portal

---

## Next Steps

1. ✅ Bot is running
2. ✅ Commands deployed
3. 📝 Try `/obfuscate` on example code
4. 🔍 Try `/verify` to check syntax
5. 🚀 Integrate into your workflow!

---

**Version:** 1.0.0  
**Last Updated:** May 2026  
**Status:** Production Ready ✅
