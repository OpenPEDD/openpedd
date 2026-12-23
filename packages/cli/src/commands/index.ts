// The commands of `pedd`, in the order `pedd help` lists them. A new command is a file of commands/ and a line here.
import { affectedCommand } from './affected.js';
import { branchCommand } from './branch.js';
import { checkCommand } from './check.js';
import type { Command } from './command.js';
import { compareCommand } from './compare.js';
import { draftCommand } from './draft.js';
import { initCommand } from './init.js';
import { installCommand } from './install.js';
import { lockCommand } from './lock.js';
import { piecesCommand } from './pieces.js';
import { sizeCommand } from './size.js';
import { statusCommand } from './status.js';
import { stepCommand } from './step.js';
import { timeCommand } from './time.js';
import { viewCommand } from './view.js';

export const COMMANDS: Command[] = [
  checkCommand,
  lockCommand,
  viewCommand,
  draftCommand,
  affectedCommand,
  compareCommand,
  statusCommand,
  initCommand,
  branchCommand,
  stepCommand,
  timeCommand,
  sizeCommand,
  piecesCommand,
  installCommand,
];
