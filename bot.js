import { Client, GatewayIntentBits, REST, Routes, SlashCommandBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } from 'discord.js';
import { config } from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { LuauObfuscator } from './lib/obfuscator.js';

config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.DirectMessages,
    GatewayIntentBits.MessageContent
  ]
});

const obfuscator = new LuauObfuscator();

const commands = [
  new SlashCommandBuilder()
    .setName('obfuscate')
    .setDescription('Obfuscate Luau code with advanced protection layers')
    .addAttachmentOption(option =>
      option
        .setName('file')
        .setDescription('Luau code file (.lua or .luau)')
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName('code')
        .setDescription('Paste Luau code directly')
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('verify')
    .setDescription('Verify and check Luau code syntax before obfuscation')
    .addAttachmentOption(option =>
      option
        .setName('file')
        .setDescription('Luau code file')
        .setRequired(false)
    )
    .addStringOption(option =>
      option
        .setName('code')
        .setDescription('Paste code directly')
        .setRequired(false)
    )
];

const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_TOKEN);

async function deployCommands() {
  try {
    console.log('Deploying slash commands...');
    
    // 글로벌 커맨드로 배포 (권한 필요 없음)
    await rest.put(
      Routes.applicationCommands(process.env.CLIENT_ID),
      { body: commands.map(cmd => cmd.toJSON()) }
    );

    console.log('✅ Commands deployed successfully! (권한 필요 없음)');
  } catch (error) {
    console.error('Error deploying commands:', error);
  }
}

client.on('ready', () => {
  console.log(`✓ Bot logged in as ${client.user.tag}`);
  deployCommands();
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  try {
    if (interaction.commandName === 'obfuscate') {
      await handleObfuscateCommand(interaction);
    } else if (interaction.commandName === 'verify') {
      await handleVerifyCommand(interaction);
    }
  } catch (error) {
    console.error('Interaction error:', error);
    if (!interaction.replied && !interaction.deferred) {
      await interaction.reply({
        content: `❌ Error: ${error.message}`,
        ephemeral: true
      });
    }
  }
});

async function handleObfuscateCommand(interaction) {
  await interaction.deferReply({ ephemeral: false });

  let code = interaction.options.getString('code');
  const file = interaction.options.getAttachment('file');

  if (file) {
    const response = await fetch(file.url);
    code = await response.text();
  }

  if (!code) {
    return await interaction.editReply({
      content: '❌ Please provide either a file or code text to obfuscate.'
    });
  }

  // Validate code length
  if (code.length > 500000) {
    return await interaction.editReply({
      content: '❌ Code is too large (max 500KB). Please use a smaller file.'
    });
  }

  try {
    await interaction.editReply({
      content: '🔄 Obfuscating your code... This may take a moment.'
    });

    const obfuscatedCode = obfuscator.obfuscate(code);

    // Check if result is too large for Discord
    if (obfuscatedCode.length > 2000) {
      // Save to file
      const fileName = `obfuscated_${Date.now()}.lua`;
      fs.writeFileSync(fileName, obfuscatedCode);

      await interaction.editReply({
        content: '✅ Obfuscation complete! Your code has been protected with:',
        embeds: [{
          color: 0x00FF00,
          fields: [
            {
              name: 'Protection Layers Applied',
              value: `
✓ Anti-Tamper Runtime Checks
✓ Custom VM with Randomized Opcodes
✓ String/Constant XOR Encryption
✓ Control Flow Flattening
✓ Variable/Function Randomization
✓ Opaque Predicates & Junk Code`,
              inline: false
            },
            {
              name: 'Original Size',
              value: `${code.length} bytes`,
              inline: true
            },
            {
              name: 'Obfuscated Size',
              value: `${obfuscatedCode.length} bytes`,
              inline: true
            },
            {
              name: 'Uniqueness',
              value: `🔀 Every run produces unique output from same source`,
              inline: false
            }
          ]
        }],
        files: [fileName]
      });

      // Clean up temp file after a delay
      setTimeout(() => {
        if (fs.existsSync(fileName)) {
          fs.unlinkSync(fileName);
        }
      }, 60000);
    } else {
      await interaction.editReply({
        content: '✅ Obfuscation complete!\n\n```lua\n' + obfuscatedCode + '\n```',
        embeds: [{
          color: 0x00FF00,
          title: 'Protection Summary',
          fields: [
            {
              name: 'Layers Applied',
              value: '✓ Anti-Tamper\n✓ VM Runtime\n✓ Encryption\n✓ Control Flow\n✓ Randomization',
              inline: true
            },
            {
              name: 'Size',
              value: `${code.length} → ${obfuscatedCode.length} bytes`,
              inline: true
            }
          ]
        }]
      });
    }
  } catch (error) {
    console.error('Obfuscation error:', error);
    await interaction.editReply({
      content: `❌ Obfuscation failed: ${error.message}`
    });
  }
}

async function handleVerifyCommand(interaction) {
  await interaction.deferReply({ ephemeral: true });

  let code = interaction.options.getString('code');
  const file = interaction.options.getAttachment('file');

  if (file) {
    const response = await fetch(file.url);
    code = await response.text();
  }

  if (!code) {
    return await interaction.editReply({
      content: '❌ Please provide either a file or code text to verify.'
    });
  }

  try {
    const isValid = obfuscator.validateSyntax(code);

    if (isValid) {
      const basicStats = {
        lines: code.split('\n').length,
        functions: (code.match(/\bfunction\b/g) || []).length,
        locals: (code.match(/\blocal\b/g) || []).length,
        strings: (code.match(/["']/g) || []).length / 2,
        comments: (code.match(/--/g) || []).length
      };

      await interaction.editReply({
        content: '✅ Code syntax is valid and ready for obfuscation!',
        embeds: [{
          color: 0x00FF00,
          title: 'Code Statistics',
          fields: [
            { name: 'Lines of Code', value: basicStats.lines.toString(), inline: true },
            { name: 'Functions', value: basicStats.functions.toString(), inline: true },
            { name: 'Local Variables', value: basicStats.locals.toString(), inline: true },
            { name: 'Strings', value: basicStats.strings.toString(), inline: true },
            { name: 'Comments', value: basicStats.comments.toString(), inline: true },
            { name: 'Size', value: `${code.length} bytes`, inline: true }
          ]
        }]
      });
    } else {
      await interaction.editReply({
        content: '⚠️ Syntax validation warning: The code might have syntax issues. Attempting obfuscation anyway...',
        embeds: [{
          color: 0xFFAA00,
          description: 'Please review:\n- Check for matching `function` and `end` keywords\n- Verify proper syntax\n- Check for unclosed blocks'
        }]
      });
    }
  } catch (error) {
    console.error('Verification error:', error);
    await interaction.editReply({
      content: `❌ Verification failed: ${error.message}`
    });
  }
}

// Login to Discord
client.login(process.env.DISCORD_TOKEN);

console.log('🚀 Luau Obfuscator Bot starting...');
console.log(`TOKEN: ${process.env.DISCORD_TOKEN ? '✓ Loaded' : '✗ Missing'}`);
console.log(`CLIENT_ID: ${process.env.CLIENT_ID ? '✓ Loaded' : '✗ Missing'}`);
console.log(`GUILD_ID: ${process.env.GUILD_ID ? '✓ Loaded' : '✗ Missing'}`);
