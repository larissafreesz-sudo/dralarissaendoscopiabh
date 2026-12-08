import { cp, copyFile, rm } from 'node:fs/promises';

const output = 'dist-manometria';
await rm(output, { recursive: true, force: true });
await cp('site-manometria', output, { recursive: true });
await copyFile('fotos/larissa-jaleco.webp', output + '/larissa-freesz.webp');
await copyFile('compartilhamento.png', output + '/social.png');
