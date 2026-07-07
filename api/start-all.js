/**
 * Start All API Servers
 * ======================
 * Launches all grid API servers concurrently.
 * Each server runs on its own port (see list below).
 *
 * Usage:
 *   node start-all.js
 *
 * Or to start individual servers:
 *   node grids/auth/server.js
 *   node grids/assumptions/server.js
 *   ...etc
 */

const { spawn } = require('child_process');
const path = require('path');

const servers = [
  { name: 'Auth',               dir: 'grids/auth',              port: 5008 },
  { name: 'Assumptions',        dir: 'grids/assumptions',       port: 5004 },
  { name: 'Dependencies',       dir: 'grids/dependencies',      port: 5005 },
  { name: 'Features',           dir: 'grids/features',          port: 5006 },
  { name: 'Milestones',         dir: 'grids/milestones',        port: 5009 },
  { name: 'Out of Scope',       dir: 'grids/out-of-scope',      port: 5012 },
  { name: 'Project Schedule',   dir: 'grids/project-schedule',  port: 5011 },
  { name: 'Streams',            dir: 'grids/streams',           port: 5007 },
  { name: 'Queries & Resp',     dir: 'grids/queries-responses', port: 5002 },
  { name: 'Resources',          dir: 'grids/resources',         port: 5003 },
  { name: 'Projects',           dir: 'grids/projects',          port: 5001 },
  { name: 'Technical Stack',    dir: 'grids/technical-stack',   port: 5000 },
  { name: 'Questionnaire',      dir: 'grids/questionnaire',     port: 3001 },
];

const children = [];

console.log('═'.repeat(60));
console.log('  Project Management System - API Servers');
console.log('═'.repeat(60));
console.log(`  Starting ${servers.length} API servers...\n`);

function startServer(server) {
  const cwd = path.join(__dirname, server.dir);
  const child = spawn('node', ['server.js'], {
    cwd,
    stdio: ['ignore', 'pipe', 'pipe'],
    env: { ...process.env },
  });

  child.stdout.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach((line) => {
      if (line) {
        console.log(`[${server.name}] ${line}`);
      }
    });
  });

  child.stderr.on('data', (data) => {
    const lines = data.toString().trim().split('\n');
    lines.forEach((line) => {
      if (line) {
        console.error(`[${server.name}] ${line}`);
      }
    });
  });

  child.on('close', (code) => {
    console.log(`[${server.name}] Exited with code ${code}`);
  });

  children.push(child);
}

// Start all servers
servers.forEach(startServer);

// Handle shutdown
process.on('SIGINT', () => {
  console.log('\nShutting down all servers...');
  children.forEach((child) => child.kill('SIGINT'));
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\nShutting down all servers...');
  children.forEach((child) => child.kill('SIGTERM'));
  process.exit(0);
});

console.log(`  ✓ All ${servers.length} servers starting...`);
console.log('  Press Ctrl+C to stop all servers.\n');
console.log('═'.repeat(60));
console.log('  API Endpoints:');
servers.forEach((s) => {
  console.log(`    http://localhost:${s.port}/api/health  →  ${s.name}`);
});
console.log('═'.repeat(60));
