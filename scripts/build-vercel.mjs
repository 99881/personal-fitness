import {cpSync, mkdirSync, writeFileSync} from 'node:fs';
mkdirSync('public', {recursive: true});
cpSync('web', 'public', {recursive: true});
cpSync('assets', 'public/assets', {recursive: true});
// Enables same-origin login only on the deployment with server functions.
writeFileSync('public/hosting.json', JSON.stringify({githubLogin: true}));
