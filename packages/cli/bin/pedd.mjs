#!/usr/bin/env node
// pedd: the OpenPEDD command line. What is built is listed in `pedd help`; every command reads the
// spec through @openpedd/reader (DEC-26).
import { createInterface } from 'node:readline/promises';
import { main } from '../dist/cli.js';

// A person at the keyboard answers pedd init's questions; the proposal is taken by pressing enter.
const ask = process.stdin.isTTY
  ? async (question, proposal) => {
      const rl = createInterface({ input: process.stdin, output: process.stdout });
      try {
        return await rl.question(`${question}${proposal ? ` [${proposal}]` : ''} `);
      } finally {
        rl.close();
      }
    }
  : undefined;

process.exitCode = await main(process.argv.slice(2), { cwd: process.cwd(), out: console.log, err: console.error, ask });
