import { checkRegister } from './coverage/register.mjs';
import { verifySkills } from './skills.mjs';
import { inventory } from './inventory.mjs';
import { components } from './components.mjs';
import { graph, cycles } from './graph/check.mjs';
import { legacy, transition } from './migration/check.mjs';
import { production } from './policy.mjs';

const findings = [];
function report(rule, file, line, message, warning = false) {
  findings.push({ rule, file, line, message, warning });
}

try {
  verifySkills();
  checkRegister();
  const files = inventory(report, legacy);
  components(files, report);
  const edges = graph(files, report);
  cycles(edges, report, (file) => production(file) || legacy.includes(file.split('/')[0]));
  transition(files, edges, findings, report);
  const messages = findings
    .map(({ rule, file, line, message, warning }) =>
      [warning ? 'WARN' : 'ERROR', rule, file + ':' + line, message].join(' '),
    )
    .sort();
  for (const message of messages) console.log(message);
  console.log(
    'Checked',
    files.size,
    'sources,',
    findings.filter((f) => f.warning).length,
    'warnings',
  );
  if (findings.some((f) => !f.warning)) process.exitCode = 1;
} catch (error) {
  console.error('Architecture scan incomplete. Restore the required inputs.', error);
  process.exitCode = 1;
}
