import { Command } from 'commander';
import chalk from 'chalk';
import { listKnowledge, getKnowledge, createKnowledge, updateKnowledge } from '../../core/store.js';
import { KnowledgeTypeEnum } from '../../core/knowledge.js';

export function register(program: Command) {
  const knowledgeCmd = program.command('knowledge').description('Manage knowledge entities (Project Knowledge Base)');

  knowledgeCmd
    .command('list')
    .description('List all knowledge entities')
    .option('--json', 'Output as JSON')
    .action(async (opts) => {
      const entries = await listKnowledge();
      if (opts.json) {
        console.log(JSON.stringify(entries, null, 2));
        return;
      }

      if (entries.length === 0) {
        console.log(chalk.yellow('No knowledge entities found.'));
        return;
      }

      console.log(chalk.bold('\n' + 'Knowledge Base'.padEnd(20) + 'Type'.padEnd(15) + 'Tags'));
      console.log('─'.repeat(60));
      for (const entry of entries) {
        const id = chalk.cyan(entry.id);
        const title = entry.title.length > 30 ? entry.title.slice(0, 27) + '...' : entry.title;
        const type = chalk.gray(entry.type);
        const tags = entry.tags.join(', ');
        console.log(`${id} ${title.padEnd(30)} ${type.padEnd(15)} ${tags}`);
      }
      console.log();
    });

  knowledgeCmd
    .command('show <id>')
    .description('Show a knowledge entity')
    .action(async (id) => {
      const entry = await getKnowledge(id);
      if (!entry) {
        console.error(chalk.red(`Knowledge entity ${id} not found.`));
        process.exit(1);
      }

      console.log(chalk.bold.cyan(`\n# ${entry.title} (${entry.id})`));
      console.log(chalk.gray(`Type: ${entry.type} | Tags: ${entry.tags.join(', ') || 'none'}`));
      if (entry.sources.length > 0) {
        console.log(chalk.gray(`Sources: ${entry.sources.join(', ')}`));
      }
      console.log('─'.repeat(40));
      console.log(entry.description);
      console.log();
    });

  knowledgeCmd
    .command('create <title>')
    .description('Create a new knowledge entity')
    .option('-t, --type <type>', 'Type of entity', 'concept')
    .option('--tags <tags>', 'Comma-separated tags')
    .option('--content <text>', 'Content for the entry')
    .action(async (title, opts) => {
      const typeResult = KnowledgeTypeEnum.safeParse(opts.type);
      if (!typeResult.success) {
        console.error(chalk.red(`Invalid type. Allowed: ${KnowledgeTypeEnum.options.join(', ')}`));
        process.exit(1);
      }

      const entry = await createKnowledge({
        title,
        type: typeResult.data,
        tags: opts.tags ? opts.tags.split(',').map((t: string) => t.trim()) : [],
        description: opts.content || '',
        related_tasks: [],
        references: [],
        sources: [],
        metadata: {},
      });

      console.log(chalk.green(`✓ Created ${entry.id}: ${entry._filePath}`));
    });

  knowledgeCmd
    .command('update <id>')
    .description('Update a knowledge entity')
    .option('--title <text>', 'New title')
    .option('--type <type>', 'New type')
    .option('--tags <tags>', 'Comma-separated tags')
    .option('--content <text>', 'New content')
    .action(async (id, opts) => {
      const patch: any = {};
      if (opts.title) patch.title = opts.title;
      if (opts.type) {
        const typeResult = KnowledgeTypeEnum.safeParse(opts.type);
        if (!typeResult.success) {
          console.error(chalk.red(`Invalid type. Allowed: ${KnowledgeTypeEnum.options.join(', ')}`));
          process.exit(1);
        }
        patch.type = typeResult.data;
      }
      if (opts.tags) patch.tags = opts.tags.split(',').map((t: string) => t.trim());
      if (opts.content) patch.description = opts.content;

      const entry = await updateKnowledge(id, patch);
      console.log(chalk.green(`✓ Updated ${entry.id}`));
    });
}
