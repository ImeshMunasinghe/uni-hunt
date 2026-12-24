import { existsSync } from 'node:fs';

// Local settings live in apps/api/.env. The host sets real variables instead.
if (existsSync('.env')) process.loadEnvFile('.env');
