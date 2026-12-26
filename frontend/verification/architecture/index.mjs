import { checkRegister } from '#verification/architecture/continuity/register.mjs';
import { verifySkills } from '#verification/architecture/skills.mjs';
import { inventory } from '#verification/architecture/inventory.mjs';
import { markup } from '#verification/architecture/markup.mjs';
import { components } from '#verification/architecture/components.mjs';
import { cycles, graph } from '#verification/architecture/graph/check.mjs';
import { services } from '#verification/architecture/graph/services.mjs';

const findings = [];

function report(rule, file, line, message, warning = false) {
  findings.push({ rule, file, line, message, warning });
}

try {
  verifySkills();
  checkRegister();
  const files = inventory(report);
  const edges = graph(files, report);
  services(files, report);
  markup(files, report);
  components(files, report, edges);
  cycles(edges, report);
  const messages = findings
    .map(({ rule, file, line, message, warning }) =>
      [warning ? 'WARN' : 'ERROR', rule, file + ':' + line, message].join(' '),
    )
    .sort();

  for (const message of messages) {
    console.log(message);
  }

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
