import { cp, rm } from 'node:fs/promises';

const output = 'dist-manometria';
await rm(output, { recursive: true, force: true });
await cp('site-manometria', output, { recursive: true });
