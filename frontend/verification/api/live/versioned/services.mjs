import {
  readTeaTypesV2,
  readTeaPageV2,
  readTeaV2,
  createTeaV2,
  updateTeaV2,
} from '@/features/tea-collection/services/resources/api';
import { readTeaOptionsV2, submitTastingV2 } from '@/features/tasting/services/resources/api';
import { readSessionV2, endSessionV2 } from '@/features/account/services/resources/session';
import { readTimelineV2 } from '@/features/history/services/resources/timeline';
import { readTrashPageV2, purgeTrashV2 } from '@/features/history/services/resources/trash';
import { restoreTastingV2 } from '@/features/history/services/resources/state';
import { readTasting, correctTasting } from '@/features/review/services/resources/tastings';
import { readState, setState } from '@/features/review/services/resources/state';
import { readSharing, updateSharing } from '@/features/sharing/services/resources/grants';
import { readPublicTasting } from '@/features/sharing/services/resources/publicTasting';

// Successful requests pass through the typed feature boundary. Intentionally
// malformed inputs use the transport directly to reach real server validation.
export function featureRequest(key, variant, options = {}) {
  const { id, token, body, ifMatch } = options;
  const search = new URLSearchParams(options.query);
  const services = {
    types: () => readTeaTypesV2(),
    teas: () =>
      variant === 'Options'
        ? readTeaOptionsV2()
        : variant === 'Next'
          ? readTeaPageV2({ archived: false, cursor: search.get('cursor') })
          : readTeaPageV2({ archived: variant === 'Archived' }),
    tea: () => readTeaV2(id),
    create: () => createTeaV2(body),
    edit: () => updateTeaV2(id, body, ifMatch),
    save: () => submitTastingV2(body),
    session: () => readSessionV2(),
    leave: () => endSessionV2(),
    timeline: () =>
      readTimelineV2({
        zone: search.get('zone'),
        name: search.get('name'),
        aroma: search.get('aroma'),
        page: Number(search.get('page')),
      }),
    trash: () => readTrashPageV2(),
    purge: () =>
      purgeTrashV2(body.ids.map((id) => ({ id, entry_version: body.entry_versions[id] }))),

    detail: () => readTasting(id),
    correct: () => correctTasting(id, body, ifMatch),
    state: () => readState(id),
    move: () =>
      variant === 'Restored' ? restoreTastingV2(id, ifMatch) : setState(id, body, ifMatch),
    grant: () => readSharing(id),
    change: () => updateSharing(id, body, ifMatch),
    public: () => readPublicTasting(token),
  };

  if (!/^[A-Z]/.test(variant)) return;

  if (!services[key]) throw Error('Expected typed feature service for ' + key);

  if (options.ignored) {
    return async () => {
      await services[key]();
    };
  }

  return services[key];
}
