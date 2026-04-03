import { discoverWorkspaces } from './src/core/discovery.js';
import path from 'path';

const target = process.argv[2] || process.cwd();
const workspaces = discoverWorkspaces(path.resolve(target));
console.log('Target:', path.resolve(target));
console.log('Workspaces:', JSON.stringify(workspaces, null, 2));
