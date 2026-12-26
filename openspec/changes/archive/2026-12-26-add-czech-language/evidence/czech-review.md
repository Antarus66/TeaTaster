# Czech tea ceremony wording by context

This is the implementation review of 244 interface strings and 170 wheel names. The two tables for the wheel show every occurrence in its own edition. See the [meaning decisions](../terminology.md). The [desktop and phone review](ceremony-walkthrough.md) records the findings and retests for task 5.7.

## Walkthrough

Use the Czech ceremony example on desktop and phone. For an actual save, use a test account and a disposable tea named Spring Mist. The preview uses local examples and never writes to the account.

1. Choose Čeština and begin a degustace. Use 4 g of tea and 150 ml of water. For the first nálev choose 85 °C and 20 s. Mark Limetka at 3 and Svíravý. Check what the intensity announcement means.
2. Add a second nálev at 90 °C for 30 s. Give Limetka a 2 and Vápno a 1. Add Hořký. Check the names without their parent categories, then inside removal actions and the assignment grid.
3. Compare Celé kolo vůní, Chuťový profil and Vývoj chuti ve 3D. Trace Limetka through both infusions. Check the numbers and the change in strength against the table.
4. Rate the tea and enter “V prvním nálevu vyniká limetka. Druhý má lehce minerální tón.” in Poznámky. Check the save prompt, the history card and the saved record. Share once with the notes hidden, then with consent. Revoke the link and check the unavailable message.
5. Record reviewer, date, exact resource revisions and publication IDs, both screen sizes, wording issues, corrections and retest outcomes in the [implementation record](../implementation.md). Resolve any new ambiguity before activation. Deployment needs separate approval.

## Resources

The hashes identify the reviewed files. Production UUIDs and the publication time are bound separately by each exported manifest.

- `frontend/src/shared/i18n/locales/cs.json` has SHA-256 `ad3b12a755c2fc4711940af85a9445b335327b667a4e4a5c72126502cd1f2bd4`
- `backend/tea/seed/cs.json` has SHA-256 `0f265207718e1bc86ff028087c6dd3861e0ee1505ec2d66bc176fda5d8e44e79`
- `backend/tea/seed/aroma-schema.json` has SHA-256 `0e304d1d0911af711e5a03cc08414c84950c6d8d152770ce72dc5f1572db8b03`
- `backend/tea/seed/print.json` has SHA-256 `1bb58cfa705423d4f56cdc3ec44232446f901306b85ef779fa032075064aaf6a`

## Interface

Read across each row as a prompt or control in the named part of the ceremony. Example values replace placeholders. Count examples use a grammatical number for each language. The fractional Czech form is included for completeness. The app counts whole selections and infusions.

### Greeting sample

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `hello-world` | Hello world! | Привіт, Світ! | Ahoj, světe! |

### Account and language menu

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `navbar.profile-menu` | Profile menu | Меню профілю | Nabídka profilu |
| `navbar.signin` | Sign in | Увійти | Přihlásit se |
| `navbar.signout` | Sign out | Вийти | Odhlásit se |
| `navbar.noname` | A stranger | Незнайомець | Host |
| `navbar.change-language` | Switch language | Змінити мову | Změnit jazyk |

### First tasting

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `degustation.no-degustations` | You have no degustations yet | В вас ще немає дегустацій | Zatím nemáte žádné degustace |
| `degustation.start-degustation` | Start a degustation | Почати дегустацію | Zahájit degustaci |

### Views, camera, tracing and accessible table

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `profile.view` | Tasting view | Вигляд дегустації | Zobrazení degustace |
| `profile.wheel` | Full wheel | Повне коло | Celé kolo vůní |
| `profile.plan` | Taste profile | Профіль смаку | Chuťový profil |
| `profile.tower` | Taste evolution 3D | Розвиток смаку 3D | Vývoj chuti ve 3D |
| `profile.towerTitle` | 3D taste profile | Профіль смаку в 3D | Chuťový profil ve 3D |
| `profile.planHelp` | Use + and − to zoom and Home to reset the view. Inspect each aroma in the table. | Змінюйте масштаб клавішами + і −. Натисніть Home, щоб відновити початковий вигляд. У таблиці можна переглянути кожний аромат. | Klávesami + a − změníte přiblížení. Klávesou Home obnovíte výchozí pohled. Jednotlivé vůně najdete v tabulce. |
| `profile.towerHelp` | Drag or use the arrow keys to rotate. Use + and − to zoom and Home to reset the view. Inspect each aroma in the table. | Перетягуйте або натискайте стрілки, щоб обертати. Змінюйте масштаб клавішами + і −. Натисніть Home, щоб відновити початковий вигляд. У таблиці можна переглянути кожний аромат. | Tažením nebo šipkami otočíte pohled. Klávesami + a − změníte přiblížení. Klávesou Home obnovíte výchozí pohled. Jednotlivé vůně najdete v tabulce. |
| `profile.camera` | View controls | Керування виглядом | Ovládání pohledu |
| `profile.zoomIn` | Zoom in | Збільшити | Přiblížit |
| `profile.zoomOut` | Zoom out | Зменшити | Oddálit |
| `profile.reset` | Reset view | Початковий вигляд | Obnovit pohled |
| `profile.rotate` | Drag to rotate | Тягніть, щоб обертати | Tažením otočíte pohled |
| `profile.names` | Names | Назви | Názvy |
| `profile.levels` | Infusion levels | Рівні проливів | Úrovně jednotlivých nálevů |
| `profile.panel` | Aromas by infusion | Аромати за проливами | Vůně podle nálevů |
| `profile.current` | Current tasting | Дегустація | Probíhající degustace |
| `profile.review` | Tasting review | Огляд дегустації | Přehled degustace |
| `profile.table` | Table | Таблиця | Tabulka |
| `profile.all` | All | Усі | Vše |
| `profile.trace` | Trace an aroma | Шлях аромату | Sledovat vůni |
| `profile.guidance` | Select an aroma to trace it, or a number to isolate one infusion. | Виберіть аромат, щоб простежити його, або номер, щоб переглянути окремий пролив. | Vyberte vůni a sledujte, jak se mění. Výběrem čísla zobrazíte jediný nálev. |
| `profile.sessionGuidance` | Select an aroma to inspect its intensity. | Виберіть аромат, щоб переглянути його інтенсивність. | Vyberte vůni a zobrazí se její intenzita. |
| `profile.unset` | Intensity unset, shown at 4 of 5 | Інтенсивність не вказано, показано на рівні 4 з 5 | Intenzita není zadaná. Graf ji zobrazuje jako 4 z 5. |
| `profile.empty` | No aromas selected | Ароматів не вибрано | Zatím jste nevybrali žádnou vůni |
| `profile.start` | Select an aroma on the full wheel to start your profile. | Виберіть аромат на повному колі, щоб побачити профіль. | Vyberte vůni na kole vůní a zobrazí se chuťový profil. |
| `profile.unavailable` | The profile could not be displayed. You can still inspect the table or return to the full wheel. | Не вдалося показати профіль. Можна переглянути таблицю або повернутися до повного кола. | Profil se nepodařilo zobrazit. Můžete si prohlédnout tabulku nebo se vrátit na kolo vůní. |

### Set and announce sensory intensity

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.intensityHint` | Hold an aroma on the wheel to set its intensity. | Утримуйте аромат на колі, щоб задати інтенсивність. | Podržte název vůně ve vnějším kruhu a nastavte její intenzitu. |
| `ui.intensityFor` | Intensity · Lime | Інтенсивність · Лайм | Intenzita · Limetka |
| `ui.intensityValue` | Intensity 3 of 5 · Distinct note | Інтенсивність 3 з 5 · Виразна нота | Intenzita 3 z 5 · Výrazný tón |
| `ui.intensityReset` | Lime · Intensity cleared | Лайм · Інтенсивність знято | Limetka · Intenzita byla vymazána |
| `ui.strength0` | Not set | Не вказано | Nezadáno |
| `ui.strength1` | Barely perceptible | Ледь відчутний | Sotva znatelný tón |
| `ui.strength2` | Subtle hint | Легкий відтінок | Jemný náznak |
| `ui.strength3` | Distinct note | Виразна нота | Výrazný tón |
| `ui.strength4` | Leading note | Провідна нота | Hlavní tón |
| `ui.strength5` | Dominates the infusion | Домінує в настої | V nálevu převládá |

### Sign in to keep the tasting

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.provider` | Sign in with Google | Увійти через Google | Přihlásit se přes Google |
| `ui.signInHistory` | Choose a service to keep tastings in your history. | Оберіть сервіс, щоб зберігати дегустації в історії. | Vyberte službu, přes kterou se přihlásíte. Degustace si pak můžete ukládat do historie. |
| `ui.signInOffline` | Sign-in requires a connection. | Для входу потрібне з’єднання. | K přihlášení potřebujete připojení k internetu. |
| `ui.signInUnavailable` | Sign-in is unavailable. Try reconnecting to your session. | Вхід недоступний. Спробуйте повторно підключитися до сеансу. | Přihlášení není dostupné. Zkuste obnovit relaci. |

### Resume, discard and retry

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.resume` | Resume | Продовжити | Pokračovat |
| `ui.discard` | Discard and start new | Відкинути й почати нову | Zahodit a začít znovu |
| `ui.reload` | Reload saved | Завантажити збережене | Načíst uloženou verzi |
| `ui.retry` | Retry | Повторити | Zkusit znovu |
| `ui.retrySession` | Retry session | Повторити вхід | Obnovit relaci |
| `ui.cancel` | Cancel | Скасувати | Zrušit |
| `ui.confirm` | Confirm | Підтвердити | Potvrdit |
| `ui.close` | Close | Закрити | Zavřít |

### Identify and edit the tea

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.myTeas` | My teas | Мої чаї | Moje čaje |
| `ui.addTea` | Add a tea | Додати чай | Přidat čaj |
| `ui.updateTea` | Update tea | Оновити чай | Uložit změny čaje |
| `ui.edit` | Edit | Редагувати | Upravit |
| `ui.archive` | Archive | Архівувати | Archivovat |
| `ui.teaName` | Tea name | Назва чаю | Název čaje |
| `ui.teaType` | Tea type | Тип чаю | Druh čaje |
| `ui.selectType` | Select type | Виберіть тип | Vyberte druh |
| `ui.producer` | Producer | Виробник | Výrobce |
| `ui.year` | Harvest year | Рік збору | Rok sklizně |
| `ui.teaScope` | Changes also update past and shared tastings of this tea. | Зміни також оновлять попередні та поширені дегустації цього чаю. | Změny se projeví i v dřívějších a sdílených degustacích tohoto čaje. |
| `ui.teaLogin` | Sign in to view your teas. | Увійдіть, щоб переглянути свої чаї. | Přihlaste se a zobrazí se vaše čaje. |
| `ui.overview` | Overview | Загальний вигляд | Přehled |

### Trash, archive and restoration

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.viewTrash` | View deleted tastings | Переглянути видалені дегустації | Zobrazit smazané degustace |
| `ui.deletedTastings` | Deleted tastings | Видалені дегустації | Smazané degustace |
| `ui.archivedTeas` | Archived teas | Архівні чаї | Archivované čaje |
| `ui.trash` | Trash | Кошик | Koš |
| `ui.emptyTrash` | Empty trash | Очистити кошик | Vysypat koš |
| `ui.restore` | Restore | Відновити | Obnovit |
| `ui.delete` | Delete permanently | Видалити назавжди | Trvale smazat |
| `ui.moveTrash` | Move to trash | Перемістити до кошика | Přesunout do koše |
| `ui.empty` | Trash is empty. | Кошик порожній. | Koš je prázdný. |
| `ui.trashLogin` | Sign in to review trash. | Увійдіть, щоб переглянути кошик. | Pro zobrazení koše se přihlaste. |

### History, saved detail and search

The profile uses `ui.aroma` and `ui.allAromas` to trace outer-ring aromas. The history filter and assignment grid use `ui.wheelChoice` for selections from all three rings. Try Hořký in the filter and Limetka in the profile.

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.history` | History | Історія | Historie |
| `ui.tastings` | Tasting history | Історія дегустацій | Historie degustací |
| `ui.again` | Taste again | Дегустувати знову | Ochutnat znovu |
| `ui.editDetails` | Edit metadata | Редагувати дані | Upravit údaje |
| `ui.apply` | Apply corrections | Застосувати зміни | Uložit opravy |
| `ui.detailLogin` | Sign in to review a tasting. | Увійдіть, щоб переглянути дегустацію. | Pro zobrazení degustace se přihlaste. |
| `ui.filter` | Filter | Фільтрувати | Filtrovat |
| `ui.clear` | Clear filters | Очистити фільтри | Zrušit filtry |
| `ui.previous` | Previous | Назад | Předchozí |
| `ui.next` | Next | Далі | Další |
| `ui.type` | Type | Тип | Druh |
| `ui.aroma` | Aroma | Аромат | Vůně |
| `ui.from` | From | З | Od |
| `ui.through` | Through | До | Do |
| `ui.rating` | Rating | Оцінка | Hodnocení |
| `ui.allRatings` | All ratings | Усі оцінки | Všechna hodnocení |
| `ui.allAromas` | All aromas | Усі аромати | Všechny vůně |
| `ui.wheelChoice` | Aroma | Аромат | Vjem |
| `ui.allWheelChoices` | All aromas | Усі аромати | Všechny vjemy |
| `ui.allTypes` | All types | Усі типи | Všechny druhy |
| `ui.noResults` | No tastings match these filters | За цими фільтрами дегустацій не знайдено | Zadaným filtrům neodpovídá žádná degustace |

### Track successive infusions and assign selections

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.track` | Track infusions | Відстежувати проливи | Sledovat nálevy |
| `ui.assign` | Assign infusions | Призначити настої | Přiřadit k nálevům |
| `ui.infusionRanges` | Infusions | Настої | Nálevy |
| `ui.rangeHasPicks` | Has picks | Є вибір | Obsahuje přiřazené vjemy |
| `ui.aromaActions` | Aroma actions | Дії з ароматом | Možnosti vjemu |
| `ui.chooseInfusion` | Choose an infusion | Оберіть настій | Vyberte jeden nebo více nálevů |
| `ui.assignEach` | Choose an infusion for each aroma. | Оберіть настій для кожного аромату. | U každého vjemu označte alespoň jeden nálev. |
| `ui.removeFromInfusions` | Remove Lime from all infusions | Прибрати «Вапно» з усіх настоїв | Odebrat ze všech nálevů položku „Vápno“ |
| `ui.removeAllAromas` | All aromas will be removed. | Усі аромати буде прибрано. | Odeberou se všechny vybrané vjemy. |
| `ui.removeUnassigned` | These aromas will be removed. Earlier assignments will be kept. | Ці аромати буде прибрано. Попередні призначення збережуться. | Nepřiřazené vjemy se odeberou. Předchozí přiřazení zůstanou zachována. |
| `ui.allInfusions` | All infusions | Усі проливи | Všechny nálevy |
| `ui.filterInfusions` | Filter infusions | Фільтр проливів | Filtrovat nálevy |
| `ui.prevInfusion` | Previous infusion | Попередній пролив | Předchozí nálev |
| `ui.nextInfusion` | Next infusion | Наступний пролив | Další nálev |
| `ui.number` | Infusion number | Номер проливу | Číslo nálevu |

### Save the tasting and write observations

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.save` | Save | Зберегти | Uložit |
| `ui.saveTasting` | Save tasting | Зберегти дегустацію | Uložit degustaci |
| `ui.retrySave` | Retry save | Повторити збереження | Zkusit uložit znovu |
| `ui.confirmSave` | Confirm save | Підтвердити збереження | Potvrdit uložení |
| `ui.personalTea` | Personal tea | Чай із колекції | Čaj ze sbírky |
| `ui.createTea` | Create tea | Створити чай | Přidat nový čaj |
| `ui.archived` | Archived or unavailable | В архіві або недоступний | Archivovaný nebo nedostupný čaj |
| `ui.chooseAnother` | Tea unavailable. Choose another tea. | Чай недоступний. Виберіть інший чай. | Tento čaj není dostupný. Vyberte jiný. |
| `ui.pending` | Save pending. | Очікуємо підтвердження. | Čeká se na potvrzení uložení. |
| `ui.notes` | Notes | Нотатки | Poznámky |
| `ui.unrated` | Unrated | Без оцінки | Bez hodnocení |

### Record brewing measurements

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.brewing` | Brewing | Заварювання | Příprava čaje |
| `ui.temperature` | Temperature (°C) | Температура, °C | Teplota (°C) |
| `ui.volume` | Water (ml) | Вода, мл | Voda (ml) |
| `ui.weight` | Tea (g) | Чай, г | Čaj (g) |
| `ui.seconds` | Duration (s) | Час, с | Doba louhování (s) |

### Recover an unconfirmed save

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.cleanupFailed` | Could not verify local cleanup. Sign back in and retry from Local drafts. | Не вдалося перевірити видалення чернеток. Увійдіть знову та повторіть дію в розділі «Локальні чернетки». | Smazání místních konceptů se nepodařilo ověřit. Přihlaste se znovu a opakujte akci v části Místní koncepty. |
| `ui.pendingRetained` | An unconfirmed save stays on this browser until you retry it. | Непідтверджене збереження залишиться у браузері до повторної спроби. | Dokud uložení nezkusíte znovu, zůstane nepotvrzený záznam v tomto prohlížeči. |

### Private result and public link consent

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.privacy` | Privacy | Приватність | Soukromí |
| `ui.share` | Share tasting | Поділитися дегустацією | Sdílet degustaci |
| `ui.url` | Public link | Публічне посилання | Veřejný odkaz |
| `ui.getLink` | Create new link | Створити нове посилання | Vytvořit nový odkaz |
| `ui.shareNotice` | Anyone with the link can see the tea, results and brewing details. Moving this tasting to trash permanently revokes the link. | Кожен із посиланням бачить чай, результати та параметри заварювання. Переміщення в кошик назавжди відкликає посилання. | Každý, kdo má odkaz, uvidí údaje o čaji, výsledky i způsob přípravy. Přesunutím degustace do koše odkaz trvale zrušíte. |
| `ui.linkPrivate` | Private | Приватна | Soukromé |
| `ui.linkHidden` | Link active · Notes hidden | Посилання активне · Нотатки приховано | Odkaz je aktivní · Poznámky jsou skryté |
| `ui.linkVisible` | Link active · Notes visible | Посилання активне · Нотатки видно | Odkaz je aktivní · Poznámky jsou viditelné |
| `ui.includeNotes` | Include my notes | Показувати мої нотатки | Sdílet i mé poznámky |
| `ui.revoke` | Revoke link | Відкликати | Zrušit odkaz |
| `ui.confirmRevoke` | Stop sharing Spring Mist? The old link will never work again. | Закрити доступ до Spring Mist? Старе посилання більше не працюватиме. | Ukončit sdílení degustace čaje „Spring Mist“? Původní odkaz už nikdy nebude fungovat. |
| `ui.stopSharing` | Stop sharing | Закрити доступ | Ukončit sdílení |

### Local copies and privacy

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.localDrafts` | Local drafts | Локальні чернетки | Místní koncepty |
| `ui.draftAvailable` | 1 unsaved draft | 1 незбережена чернетка | 1 neuložený koncept |
| `ui.noDraft` | No local drafts | Чернеток немає | Žádné místní koncepty |
| `ui.draftPrivacy` | Anyone using this browser may read your drafts. They expire after 30 days without edits. | Користувачі цього браузера можуть прочитати ваші чернетки. Вони видаляються через 30 днів без змін. | Koncepty si může přečíst každý, kdo používá tento prohlížeč. Po 30 dnech bez úprav se smažou. |
| `ui.clearOnExit` | Clear my drafts on sign-out | Видаляти мої чернетки при виході | Při odhlášení smazat mé koncepty |
| `ui.clearDraft` | Clear draft now | Видалити чернетку | Smazat koncept nyní |
| `ui.confirmClear` | Delete your unsaved draft from this browser? Saved tastings will stay. | Видалити незбережену чернетку з цього браузера? Збережені дегустації залишаться. | Smazat neuložený koncept z tohoto prohlížeče? Uložené degustace zůstanou zachovány. |
| `ui.deleteDraft` | Delete draft | Видалити | Smazat koncept |
| `ui.privacyError` | Could not confirm sharing settings. Refresh before trying again. | Не вдалося підтвердити параметри доступу. Оновіть їх і спробуйте знову. | Nastavení sdílení se nepodařilo ověřit. Obnovte stránku a zkuste to znovu. |
| `ui.draftPrivacyError` | Could not confirm local changes. Check storage and retry. | Не вдалося підтвердити локальні зміни. Перевірте сховище та повторіть спробу. | Místní změny se nepodařilo ověřit. Zkontrolujte úložiště a zkuste to znovu. |

### Copy a public link

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.copy` | Copy link | Скопіювати посилання | Kopírovat odkaz |
| `ui.copied` | Copied | Скопійовано | Zkopírováno |
| `ui.manualCopy` | Select and copy the URL above. | Виділіть і скопіюйте посилання вище. | Označte a zkopírujte adresu výše. |

### Choose a draft and interact with the wheel

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.chooseDraft` | Choose a tasting to keep. Other drafts will be discarded. | Виберіть дегустацію, яку хочете залишити. Решту чернеток буде видалено. | Vyberte degustaci, kterou chcete zachovat. Ostatní koncepty se smažou. |
| `ui.continue` | Continue the current tasting? | Продовжити поточну дегустацію? | Pokračovat v této degustaci? |
| `ui.wheel` | Aroma wheel | Колесо ароматів | Kolo vůní |
| `ui.selections` | Selections | Вибрані аромати | Vybrané vjemy |
| `ui.wheelMissing` | Original wheel unavailable. | Початкове колесо недоступне. | Původní kolo vůní není dostupné. |
| `ui.loading` | Loading… | Завантаження… | Načítání… |
| `ui.unavailable` | Unavailable | Недоступно | Degustace není dostupná. |
| `ui.home` | Home | Головна | Domů |
| `ui.infusion` | Infusion 2 | Пролив 2 | 2. nálev |
| `ui.remove` | Remove Lime | Прибрати Вапно | Odebrat položku „Vápno“ |
| `ui.selected` | Lime, selected | Вапно, вибрано | Vápno · vybráno |
| `ui.deletePrompt` | Permanently delete the listed tastings (2)? | Назавжди видалити дегустації (2)? | Trvale smazat uvedené degustace (2)? |
| `ui.keepAccount` | Keep account tasting | Залишити дегустацію з облікового запису | Ponechat degustaci z účtu |
| `ui.keepGuest` | Keep guest tasting | Залишити гостьову дегустацію | Ponechat degustaci hosta |
| `ui.picks` | 2 picks | Вибрано ароматів: 2 | Vybrané vjemy · 2 |

### Navigation and first-use guidance

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.menu` | Open menu | Відкрити меню | Otevřít nabídku |
| `ui.library` | Library | Бібліотека | Knihovna |
| `ui.keep` | Sign in to keep your history | Увійдіть, щоб зберігати історію | Přihlaste se a ukládejte si degustace |
| `ui.headline` | Name what you taste. | Опишіть свій смак. | Co v čaji cítíte? |
| `ui.intro` | Tap any flavor on the wheel and your tasting begins, with the clock started. No account needed to taste. | Торкніться будь-якого смаку на колі, щоб почати дегустацію та відлік часу. Обліковий запис не потрібен. | Výběrem na kole vůní zahájíte degustaci. Čas začátku se zaznamená automaticky. Ochutnávat můžete i bez účtu. |
| `ui.step1` | Pick the flavors | Виберіть смаки | Vyberte, co vnímáte |
| `ui.help1` | Aromas, taste and texture, and character, all on one wheel. | Аромати, смак і текстура та характер на одному колі. | Na kole najdete vůně, chutě, texturu i charakter čaje. |
| `ui.step2` | Follow each infusion | Стежте за кожним проливом | Sledujte každý nálev |
| `ui.help2` | Add infusions as you steep and note each one. | Додавайте проливи під час заварювання та робіть нотатки. | Při každém dalším zalití přidejte nálev a zaznamenejte, co v něm vnímáte. |
| `ui.step3` | Save when you are ready | Збережіть, коли будете готові | Nakonec degustaci uložte |
| `ui.help3` | Sign in then to keep the tasting in your history. | Увійдіть, щоб зберегти дегустацію в історії. | Po přihlášení ji můžete uložit do historie. |
| `ui.tap` | tap to start tasting | торкніться, щоб почати | klepnutím začněte ochutnávat |

### Apply a filter and inspect selection totals

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.filters` | Filters | Фільтри | Filtry |
| `ui.criterion` | Criterion | Критерій | Kritérium |
| `ui.clearAll` | Clear all | Очистити все | Vymazat vše |
| `ui.applyFilter` | Apply | Застосувати | Použít |
| `ui.fetchError` | Could not load data. | Не вдалося завантажити дані. | Data se nepodařilo načíst. |
| `ui.details` | Tasting details | Деталі дегустації | Podrobnosti degustace |
| `ui.currentNumber` | Current infusion | Поточний пролив | Aktuální nálev |
| `ui.current` | current | поточний | aktuální |
| `ui.count_one` | 1 pick | 1 вибір | 1 položka |
| `ui.count_other` | 5 picks | Вибрано 1,5 | 5 položek |

### Save errors and recovery actions

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.local` | The draft stays on this device. Nothing reaches your account until you press Save. | Чернетка лишається на цьому пристрої. До облікового запису нічого не потрапить, доки ви не натиснете «Зберегти». | Koncept zůstane v tomto zařízení, dokud aplikace nepotvrdí uložení degustace do účtu. |
| `ui.offline` | Saving requires a connection. | Для збереження потрібне з’єднання. | K uložení potřebujete připojení k internetu. |
| `ui.invalidMeasurement` | Enter a positive measurement. | Введіть додатне значення. | Zadejte hodnotu větší než nula. |
| `ui.invalidData` | Could not save. Check the fields and retry. | Не вдалося зберегти. Перевірте поля і повторіть. | Uložení se nezdařilo. Zkontrolujte údaje a zkuste to znovu. |
| `ui.conflict` | A different tasting was already saved for this draft. Your local copy has been kept. | Для цієї чернетки вже збережено іншу дегустацію. Локальну копію збережено. | Z tohoto konceptu už byla uložena jiná degustace. Místní kopie zůstala zachována. |
| `ui.uncertain` | Save not confirmed. Retry the original request. | Збереження не підтверджено. Повторіть запит. | Uložení se nepodařilo potvrdit. Zkuste znovu odeslat původní záznam. |

### Choose a tea and maintain the collection

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.tea` | Tea | Чай | Čaj |
| `ui.selectTea` | Select a tea | Оберіть чай | Vyberte čaj |
| `ui.chooseTea` | Choose a tea before saving. | Оберіть чай перед збереженням. | Před uložením vyberte čaj. |
| `ui.newTea` | New tea | Новий чай | Nový čaj |
| `ui.name` | Name | Назва | Název |
| `ui.showArchive` | Show archived teas | Показати архівні чаї | Zobrazit archivované čaje |
| `ui.hideArchive` | Hide archived teas | Сховати архівні чаї | Skrýt archivované čaje |
| `ui.restoreError` | Could not restore the tea. Try again. | Не вдалося відновити чай. Спробуйте ще раз. | Čaj se nepodařilo obnovit. Zkuste to znovu. |
| `ui.archiveHelp` | Archiving removes a tea from new tastings. Past tastings stay readable. | Архівний чай недоступний для нових дегустацій. Попередні дегустації залишаються доступними. | Archivovaný čaj nebude na výběr pro nové degustace. Dřívější degustace si můžete dál prohlížet. |
| `ui.noArchive` | No archived teas. | Немає архівних чаїв. | V archivu nejsou žádné čaje. |

### Concurrent edits and unavailable browser storage

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.changedBeforeSave` | Selections changed. Check your picks and save again. | Вибір змінився. Перевірте вибрані аромати й збережіть ще раз. | Výběr se změnil. Zkontrolujte ho a uložte degustaci znovu. |
| `ui.stale` | Changed in another tab. Reload to see saved work. | Зміни в іншій вкладці. Перезавантажте збережені дані. | V jiné kartě došlo ke změně. Načtěte uloženou verzi. |
| `ui.storageError` | Could not save locally. Free storage and retry. | Не вдалося зберегти локально. Звільніть місце й повторіть. | Koncept se nepodařilo uložit v prohlížeči. Uvolněte místo a zkuste to znovu. |
| `ui.startError` | Unable to start. Check connection and retry. | Не вдалося розпочати. Перевірте з’єднання й повторіть. | Degustaci se nepodařilo zahájit. Zkontrolujte připojení a zkuste to znovu. |
| `ui.draftError` | Local drafts unavailable or unreadable. Check browser storage. | Чернетки недоступні. Перевірте сховище браузера. | Místní koncepty nejsou dostupné nebo je nelze přečíst. Zkontrolujte úložiště prohlížeče. |

### Compact controls on the phone

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.shortStart` | Start | Почати | Začít |
| `ui.shortDetails` | Details | Деталі | Podrobnosti |
| `ui.shortLocal` | The draft stays on this device. | Чернетка лишається на цьому пристрої. | Koncept zůstane na tomto zařízení. |
| `ui.shortInfusion` | Infusion | Пролив | Nálev |
| `ui.addInfusion` | Add infusion | Додати пролив | Přidat nálev |
| `ui.noPicks` | no picks | немає виборів | nic nevybráno |
| `ui.pickHint` | Tap a flavor on the wheel to add it here. | Торкніться смаку на колі, щоб додати його сюди. | Na kole vůní vyberte, co v čaji vnímáte. |
| `ui.started` | Started | Початок | Začátek |

### Review a selection that occurs more than once

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.reviewTitle` | Infusions | Проливи | Nálevy |
| `ui.both` | Lime is in both. | Вапно є в обох проливах. | Vápno · v obou nálevech. |
| `ui.repeats` | Lime in infusions 1, 2, 4. | Вапно у проливах 1, 2, 4. | Vápno · čísla nálevů 1, 2, 4. |

### Infusion and selection counts

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.infusionCount_one` | 1 infusion | 1 пролив | 1 nálev |
| `ui.infusionCount_few` | 2 infusions | 2 проливи | 2 nálevy |
| `ui.infusionCount_many` | 5 infusions | 5 проливів | 1,5 nálevu |
| `ui.infusionCount_other` | 5 infusions | 1,5 проливу | 5 nálevů |
| `ui.count_few` | 2 picks | 2 вибори | 2 položky |
| `ui.count_many` | 5 picks | 5 виборів | 1,5 položky |

### No matches, dates and score

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.noResultsHelp` | Remove a filter, or clear them all to see every tasting. | Приберіть один фільтр або очистьте всі, щоб побачити всі дегустації. | Zkuste odebrat některý filtr nebo je zrušte všechny. |
| `ui.clearFields` | Clear | Очистити | Vymazat |
| `ui.closeFilters` | Close filters | Закрити фільтри | Zavřít filtry |
| `ui.invalidDates` | Choose an end date on or after the start date. | Кінцева дата має бути не раніше початкової. | Koncové datum nesmí předcházet počátečnímu datu. |
| `ui.ratingOf` | Rating 3 of 5 | Оцінка 3 з 5 | Hodnocení 3 z 5 |

### Older wheel before its first download

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `ui.legacyWheel` | Labels for this wheel are unavailable in the selected language. English labels are shown for now. | Назви на цьому колі поки недоступні вибраною мовою. Наразі вони відображаються англійською. | Názvy na kole vůní zatím nejsou v tomto jazyce dostupné. Zobrazují se anglicky. |

### Error page title

| Key | English | Українська | Čeština |
| --- | --- | --- | --- |
| `status.400` | Bad Request | Некоректний запит | Neplatný požadavek |
| `status.404` | This page could not be found | Сторінку не знайдено | Stránka nebyla nalezena |
| `status.405` | Method Not Allowed | Метод не дозволено | Tato metoda není povolena |
| `status.500` | Internal Server Error | Внутрішня помилка сервера | Vnitřní chyba serveru |
| `status.unknown` | An unexpected error has occurred | Сталася неочікувана помилка | Došlo k neočekávané chybě |

## Original edition

146 names in branch order. Check headings as categories and leaves as selections in the cup. Each path includes the node key. The print edition adds taste and texture, then character.

| Ring | Path | Role | English | Українська | Čeština |
| --- | --- | --- | --- | --- | --- |
| aroma | berries | category | Berries | Ягоди | Bobuloviny |
| aroma | berries › raspberry | leaf | Raspberry | Малина | Malina |
| aroma | berries › rowan | leaf | Rowan | Горобина | Jeřabina |
| aroma | berries › currant | leaf | Currant | Смородина | Rybíz |
| aroma | berries › gooseberry | leaf | Gooseberry | Агрус | Angrešt |
| aroma | berries › dog-rose | leaf | Dog-rose | Шипшина | Šípek |
| aroma | berries › dogwood | leaf | Dogwood | Кизил | Dřínky |
| aroma | berries › cranberries | leaf | Cranberries | Брусниця | Brusinky |
| aroma | berries › guelder-rose | leaf | Guelder rose | Калина | Kalina |
| aroma | fruits | category | Fruits | Фрукти | Ovoce |
| aroma | fruits › sour | category | Sour | Кислі | Kyselé ovoce |
| aroma | fruits › sour › lime-fruit | leaf | Lime | Лайм | Limetka |
| aroma | fruits › sour › lemon | leaf | Lemon | Лимон | Citron |
| aroma | fruits › sour › alicha | leaf | Alicha | Алича | Myrobalán |
| aroma | fruits › sour › bergamot | leaf | Bergamot | Бергамот | Bergamot |
| aroma | fruits › sweet | category | Sweet | Солодкі | Sladké ovoce |
| aroma | fruits › sweet › watermelon | leaf | Watermelon | Кавун | Meloun |
| aroma | fruits › sweet › tropical-fruits | leaf | Tropical fruits | Тропічні фрукти | Tropické ovoce |
| aroma | fruits › sweet › fig | leaf | Fig | Інжир | Fík |
| aroma | fruits › sweet › cherry | leaf | Cherry | Вишня | Višeň |
| aroma | fruits › dried | category | Dried | Сушені | Sušené ovoce |
| aroma | fruits › dried › date | leaf | Date fruit | Фінік | Datle |
| aroma | fruits › dried › raisin | leaf | Raisin | Родзинка | Rozinka |
| aroma | fruits › dried › prunes | leaf | Prunes | Чорнослив | Sušená švestka |
| aroma | fruits › dried › dried-apricots | leaf | Dried apricots | Курага | Sušená meruňka |
| aroma | fruits › dried › apple | leaf | Apple | Яблуко | Jablko |
| aroma | fruits › dried › pear | leaf | Pear | Груша | Hruška |
| aroma | fruits › dried › fruit-stone | leaf | Fruit stone | Фруктова кісточка | Pecka |
| aroma | vegetables | category | Vegetables | Овочі | Zelenina |
| aroma | vegetables › raw | category | Raw | Сирі | Syrová |
| aroma | vegetables › raw › fresh-herbs | leaf | Fresh herbs | Свіжа зелень | Čerstvé bylinky |
| aroma | vegetables › raw › green-peas | leaf | Green peas | Зелений горошок | Zelený hrášek |
| aroma | vegetables › raw › zucchini | leaf | Zucchini | Кабачок | Cuketa |
| aroma | vegetables › raw › pumpkin | leaf | Pumpkin | Гарбуз | Dýně |
| aroma | vegetables › cooked | category | Cooked | Готові | Tepelně upravená |
| aroma | vegetables › cooked › roasted-chestnut | leaf | Roasted chestnut | Печений каштан | Pečený kaštan |
| aroma | vegetables › cooked › boiled-peas | leaf | Boiled peas | Варений горох | Vařený hrách |
| aroma | vegetables › cooked › sun-dried-tomato | leaf | Sun-dried tomato | Вялений томат | Sušené rajče |
| aroma | vegetables › cooked › vegetable-grill | leaf | Vegetable grill | Овочевий гриль | Grilovaná zelenina |
| aroma | nuts/seeds | category | Nuts / seeds | Горіхи/насіння | Ořechy a semena |
| aroma | nuts/seeds › Walnut | leaf | Walnut | Грецький горіх | Vlašský ořech |
| aroma | nuts/seeds › pine-nut | leaf | Pine nut | Кедровий горіх | Piniový oříšek |
| aroma | nuts/seeds › hazelnut | leaf | Hazelnut | Лісовий горіх | Lískový oříšek |
| aroma | nuts/seeds › almond | leaf | Almond | Мигдаль | Mandle |
| aroma | nuts/seeds › sunflower-seeds | leaf | Sunflower seeds | Соняшникове насіння | Slunečnicová semínka |
| aroma | nuts/seeds › pumpkin-seeds | leaf | Pumpkin seeds | Гарбузове насіння | Dýňová semínka |
| aroma | nuts/seeds › roasted-sesame-seeds | leaf | Roasted sesame seeds | Смажений кунжут | Pražený sezam |
| aroma | nuts/seeds › nut-peel | leaf | Nut peel | Горіхова шкірка | Slupka ořechu |
| aroma | spices | category | Spices | Прянощі | Koření |
| aroma | spices › vanilla | leaf | Vanilla | Ваніль | Vanilka |
| aroma | spices › cinnamon | leaf | Cinnamon | Кориця | Skořice |
| aroma | spices › muscat | leaf | Muscat | Мускат | Muškátový oříšek |
| aroma | spices › cardamom | leaf | Cardamom | Кардамон | Kardamom |
| aroma | spices › camphor | leaf | Camphor | Камфора | Kafr |
| aroma | spices › menthol | leaf | Menthol | Ментол | Mentol |
| aroma | spices › Bay-leaf | leaf | Bay leaf | Лавровий лист | Bobkový list |
| aroma | spices › tobacco | leaf | Tobacco | Тютюн | Tabák |
| aroma | spices › pepper | leaf | Pepper | Перець | Pepř |
| aroma | alco | category | Alcohol | Алко | Alkoholické nápoje |
| aroma | alco › madeira | leaf | Madeira | Мадера | Madeira |
| aroma | alco › cognac | leaf | Cognac | Коньяк | Koňak |
| aroma | alco › wine | leaf | Wine | Вино | Víno |
| aroma | flowers | category | Flowers | Квіти | Květiny |
| aroma | flowers › rose | leaf | Rose | Троянда | Růže |
| aroma | flowers › clover | leaf | Clover | Конюшина | Jetel |
| aroma | flowers › dandelion | leaf | Dandelion | Кульбаба | Pampeliška |
| aroma | flowers › lilac | leaf | Lilac | Бузок | Šeřík |
| aroma | flowers › jasmine | leaf | Jasmine | Жасмин | Jasmín |
| aroma | flowers › elderflower | leaf | Elderflower | Цвіт бузини | Bezový květ |
| aroma | flowers › linden | leaf | Linden | Липа | Lipový květ |
| aroma | flowers › osmanthus | leaf | Osmanthus | Османтус | Osmantus |
| aroma | flowers › field-bouquet | leaf | Field bouquet | Польовий букет | Luční kvítí |
| aroma | plant | category | Plants | Рослинні | Rostlinné tóny |
| aroma | plant › earthy | category | Earthy | Землянисті | Zemité |
| aroma | plant › earthy › sand | leaf | Sand | Пісок | Písek |
| aroma | plant › earthy › raw-earth | leaf | Raw ground | Сира земля | Vlhká zemina |
| aroma | plant › earthy › lime | leaf | Lime | Вапно | Vápno |
| aroma | plant › earthy › dust | leaf | Dust | Пилюка | Prach |
| aroma | plant › forest | category | Forest | Лісові | Lesní |
| aroma | plant › forest › coal | leaf | Coal | Вугілля | Uhlí |
| aroma | plant › forest › ash | leaf | Ash | Попіл | Popel |
| aroma | plant › forest › fireplace | leaf | Fireplace | Вогнище | Ohniště |
| aroma | plant › forest › moss | leaf | Moss | Мох | Mech |
| aroma | plant › forest › mushrooms | leaf | Mushrooms | Гриби | Houby |
| aroma | plant › herbaceous | category | Herbaceous | Тряв'янисті | Travnaté |
| aroma | plant › herbaceous › mown-grass | leaf | Freshly mown grass | Свіжоскошена трава | Čerstvě posečená tráva |
| aroma | plant › herbaceous › bamboo | leaf | Bamboo | Бамбук | Bambus |
| aroma | plant › herbaceous › leaves | leaf | Fallen leaves | Опале листя | Spadané listí |
| aroma | plant › herbaceous › straw | leaf | Hay/Straw | Сіно/Солома | Seno a sláma |
| aroma | tree | category | Tree | Дерево | Dřevo |
| aroma | tree › paper | leaf | Paper | Папір | Papír |
| aroma | tree › tar | leaf | Tar | Дьоготь | Dehet |
| aroma | tree › resin | leaf | Resin | Смола | Pryskyřice |
| aroma | tree › needle | leaf | Needle | Хвоя | Jehličí |
| aroma | tree › eucalyptus | leaf | Eucalyptus | Евкаліпт | Eukalyptus |
| aroma | tree › sandal | leaf | Sandal | Сандал | Santalové dřevo |
| aroma | tree › steamed-bath | leaf | Steamed bath | Розпарена баня | Vyhřátá sauna |
| aroma | tree › oak-barrel | leaf | Oak barrel | Дубова бочка | Dubový sud |
| aroma | tree › wet-wood | leaf | Wet wood | Мокре дерево | Mokré dřevo |
| aroma | tree › heated-wood | leaf | Heated wood | Нагріте дерево | Prohřáté dřevo |
| aroma | tree › fresh-log | leaf | Fresh log house | Свіжий зруб | Čerstvý srub |
| aroma | air | category | Air | Повітря | Vzduch |
| aroma | air › wind | leaf | Wind | Вітер | Vítr |
| aroma | air › wet-asphalt | leaf | Wet asphalt | Мокрий асфальт | Mokrý asfalt |
| aroma | air › snow-peak | leaf | Snow-capped peak | Засніжена вершина | Zasněžený vrchol |
| aroma | air › field-fog | leaf | Field fog | Польовий туман | Mlha nad polem |
| aroma | air › forest-fog | leaf | Forest fog | Лісовий туман | Mlha v lese |
| aroma | sea | category | Sea | Море | Moře |
| aroma | sea › fish | leaf | Fish | Риба | Ryba |
| aroma | sea › algae | leaf | Algae | Водорості | Řasy |
| aroma | sea › salt | leaf | Salt | Сіль | Sůl |
| aroma | oxide | category | Oxide | Окис | Oxidace |
| aroma | oxide › skin | leaf | Skin | Шкіра | Kůže |
| aroma | oxide › barn | leaf | Barn | Хлів | Chlév |
| aroma | oxide › mildew | leaf | Mildew | Пліснява | Plíseň |
| aroma | oxide › fermentation | leaf | Fermentation | Бродіння | Kvašení |
| aroma | oxide › metal | leaf | Metal | Метал | Kov |
| aroma | chemical | category | Chemical | Хімія | Chemické tóny |
| aroma | chemical › soap | leaf | Soap | Мило | Mýdlo |
| aroma | chemical › alcohol | leaf | Alcohol | Спирт | Líh |
| aroma | chemical › rubber | leaf | Rubber | Резина | Guma |
| aroma | chemical › meds | leaf | Meds | Ліки | Léky |
| aroma | chemical › machine-oil | leaf | Machine oil | Машинне масло | Strojní olej |
| aroma | sweets | category | Sweets | Солодощі | Sladkosti |
| aroma | sweets › saccharine | category | Saccharine | Цукрові | Cukrové tóny |
| aroma | sweets › saccharine › malt | leaf | Malt | Солод | Slad |
| aroma | sweets › saccharine › caramel | leaf | Caramel | Карамель | Karamel |
| aroma | sweets › saccharine › salted-caramel | leaf | Salted caramel | Солона карамель | Slaný karamel |
| aroma | sweets › saccharine › burnt-sugar | leaf | Burnt sugar | Палений цукор | Pálený cukr |
| aroma | sweets › saccharine › rice-porridge | leaf | Rice porridge | Рисова каша | Rýžová kaše |
| aroma | sweets › lactic | category | Lactic | Молочні | Mléčné tóny |
| aroma | sweets › lactic › butter | leaf | Butter | Вершкове масло | Máslo |
| aroma | sweets › lactic › cream | leaf | Cream | Вершки | Smetana |
| aroma | sweets › lactic › ice-cream | leaf | Ice cream | Пломбір | Smetanová zmrzlina |
| aroma | sweets › lactic › boiled-milk | leaf | Boiled milk | Кип'ячене молоко | Vařené mléko |
| aroma | sweets › lactic › ran-over-milk | leaf | Ran over milk | Збігле молоко | Přeteklé mléko |
| aroma | sweets › coffee | leaf | Coffee | Кава | Káva |
| aroma | sweets › cocoa | category | Cocoa | Какао | Kakao |
| aroma | sweets › cocoa › milk chocolate | leaf | Milk chocolate | Молочний шоколад | Mléčná čokoláda |
| aroma | sweets › cocoa › dark chocolate | leaf | Dark chocolate | Чорний шоколад | Hořká čokoláda |
| aroma | sweets › bread | category | Bread | Хлібні | Pečivo |
| aroma | sweets › bread › bread-crust | leaf | Bread crust | Хлібна скоринка | Chlebová kůrka |
| aroma | sweets › bread › brown-bread | leaf | Brown bread | Чорний хліб | Tmavý chléb |
| aroma | sweets › bread › sponge-cake | leaf | Sponge cake | Бісквіт | Piškot |
| aroma | sweets › light-honey | leaf | Light honey | Світлий мед | Světlý med |
| aroma | sweets › dark-honey | leaf | Dark honey | Темний мед | Tmavý med |

## Print edition

170 names in branch order. Check headings as categories and leaves as selections in the cup. Each path includes the node key. The print edition adds taste and texture, then character.

| Ring | Path | Role | English | Українська | Čeština |
| --- | --- | --- | --- | --- | --- |
| aroma | berries | category | Berries | Ягоди | Bobuloviny |
| aroma | berries › raspberry | leaf | Raspberry | Малина | Malina |
| aroma | berries › rowan | leaf | Rowan | Горобина | Jeřabina |
| aroma | berries › currant | leaf | Currant | Смородина | Rybíz |
| aroma | berries › gooseberry | leaf | Gooseberry | Аґрус | Angrešt |
| aroma | berries › dog-rose | leaf | Dog-rose | Шипшина | Šípek |
| aroma | berries › dogwood | leaf | Dogwood | Кизил | Dřínky |
| aroma | berries › cranberries | leaf | Cranberries | Брусниця | Brusinky |
| aroma | berries › guelder-rose | leaf | Guelder rose | Калина | Kalina |
| aroma | fruits | category | Fruits | Фрукти | Ovoce |
| aroma | fruits › sour | category | Sour | Кислі | Kyselé ovoce |
| aroma | fruits › sour › lime-fruit | leaf | Lime | Лайм | Limetka |
| aroma | fruits › sour › lemon | leaf | Lemon | Лимон | Citron |
| aroma | fruits › sour › alicha | leaf | Alicha | Алича | Myrobalán |
| aroma | fruits › sour › bergamot | leaf | Bergamot | Бергамот | Bergamot |
| aroma | fruits › sweet | category | Sweet | Солодкі | Sladké ovoce |
| aroma | fruits › sweet › watermelon | leaf | Watermelon | Кавун | Meloun |
| aroma | fruits › sweet › tropical-fruits | leaf | Tropical fruits | Тропічні фрукти | Tropické ovoce |
| aroma | fruits › sweet › fig | leaf | Fig | Інжир | Fík |
| aroma | fruits › sweet › cherry | leaf | Cherry | Вишня | Višeň |
| aroma | fruits › dried | category | Dried | Сушені | Sušené ovoce |
| aroma | fruits › dried › date | leaf | Date fruit | Фінік | Datle |
| aroma | fruits › dried › raisin | leaf | Raisin | Родзинка | Rozinka |
| aroma | fruits › dried › prunes | leaf | Prunes | Чорнослив | Sušená švestka |
| aroma | fruits › dried › dried-apricots | leaf | Dried apricots | Курага | Sušená meruňka |
| aroma | fruits › dried › apple | leaf | Apple | Яблуко | Jablko |
| aroma | fruits › dried › pear | leaf | Pear | Груша | Hruška |
| aroma | fruits › dried › fruit-stone | leaf | Fruit stone | Фруктова кісточка | Pecka |
| aroma | vegetables | category | Vegetables | Овочі | Zelenina |
| aroma | vegetables › raw | category | Raw | Сирі | Syrová |
| aroma | vegetables › raw › fresh-herbs | leaf | Fresh herbs | Свіжа зелень | Čerstvé bylinky |
| aroma | vegetables › raw › green-peas | leaf | Green peas | Зелений горошок | Zelený hrášek |
| aroma | vegetables › raw › zucchini | leaf | Zucchini | Кабачок | Cuketa |
| aroma | vegetables › raw › pumpkin | leaf | Pumpkin | Гарбуз | Dýně |
| aroma | vegetables › cooked | category | Cooked | Готові | Tepelně upravená |
| aroma | vegetables › cooked › roasted-chestnut | leaf | Roasted chestnut | Печений каштан | Pečený kaštan |
| aroma | vegetables › cooked › boiled-peas | leaf | Boiled peas | Варений горох | Vařený hrách |
| aroma | vegetables › cooked › sun-dried-tomato | leaf | Sun-dried tomato | В’ялений томат | Sušené rajče |
| aroma | vegetables › cooked › vegetable-grill | leaf | Vegetable grill | Овочевий гриль | Grilovaná zelenina |
| aroma | nuts/seeds | category | Nuts / seeds | Горіхи / насіння | Ořechy a semena |
| aroma | nuts/seeds › Walnut | leaf | Walnut | Грецький горіх | Vlašský ořech |
| aroma | nuts/seeds › pine-nut | leaf | Pine nut | Кедровий горіх | Piniový oříšek |
| aroma | nuts/seeds › hazelnut | leaf | Hazelnut | Лісовий горіх | Lískový oříšek |
| aroma | nuts/seeds › almond | leaf | Almond | Мигдаль | Mandle |
| aroma | nuts/seeds › sunflower-seeds | leaf | Sunflower seeds | Соняшникове насіння | Slunečnicová semínka |
| aroma | nuts/seeds › pumpkin-seeds | leaf | Pumpkin seeds | Гарбузове насіння | Dýňová semínka |
| aroma | nuts/seeds › roasted-sesame-seeds | leaf | Roasted sesame seeds | Смажений кунжут | Pražený sezam |
| aroma | nuts/seeds › nut-peel | leaf | Nut peel | Горіхова шкірка | Slupka ořechu |
| aroma | spices | category | Spices | Прянощі | Koření |
| aroma | spices › vanilla | leaf | Vanilla | Ваніль | Vanilka |
| aroma | spices › cinnamon | leaf | Cinnamon | Кориця | Skořice |
| aroma | spices › muscat | leaf | Muscat | Мускат | Muškátový oříšek |
| aroma | spices › cardamom | leaf | Cardamom | Кардамон | Kardamom |
| aroma | spices › camphor | leaf | Camphor | Камфора | Kafr |
| aroma | spices › menthol | leaf | Menthol | Ментол | Mentol |
| aroma | spices › Bay-leaf | leaf | Bay leaf | Лавровий лист | Bobkový list |
| aroma | spices › tobacco | leaf | Tobacco | Тютюн | Tabák |
| aroma | spices › pepper | leaf | Pepper | Перець | Pepř |
| aroma | alco | category | Alcohol | Алко | Alkoholické nápoje |
| aroma | alco › madeira | leaf | Madeira | Мадера | Madeira |
| aroma | alco › cognac | leaf | Cognac | Коньяк | Koňak |
| aroma | alco › wine | leaf | Wine | Вино | Víno |
| aroma | flowers | category | Flowers | Квіти | Květiny |
| aroma | flowers › rose | leaf | Rose | Троянда | Růže |
| aroma | flowers › clover | leaf | Clover | Конюшина | Jetel |
| aroma | flowers › dandelion | leaf | Dandelion | Кульбаба | Pampeliška |
| aroma | flowers › lilac | leaf | Lilac | Бузок | Šeřík |
| aroma | flowers › jasmine | leaf | Jasmine | Жасмин | Jasmín |
| aroma | flowers › elderflower | leaf | Elderflower | Цвіт бузини | Bezový květ |
| aroma | flowers › linden | leaf | Linden | Липа | Lipový květ |
| aroma | flowers › osmanthus | leaf | Osmanthus | Османтус | Osmantus |
| aroma | flowers › field-bouquet | leaf | Field bouquet | Польовий букет | Luční kvítí |
| aroma | plant | category | Plants | Рослинні / похідні | Rostlinné tóny |
| aroma | plant › herbaceous | category | Herbaceous | Трав’янисті | Travnaté |
| aroma | plant › herbaceous › straw | leaf | Hay/Straw | Сіно / солома | Seno a sláma |
| aroma | plant › herbaceous › leaves | leaf | Fallen leaves | Опале листя | Spadané listí |
| aroma | plant › herbaceous › bamboo | leaf | Bamboo | Бамбук | Bambus |
| aroma | plant › herbaceous › mown-grass | leaf | Freshly mown grass | Свіжоскошена трава | Čerstvě posečená tráva |
| aroma | plant › forest | category | Forest | Лісові | Lesní |
| aroma | plant › forest › mushrooms | leaf | Mushrooms | Гриби | Houby |
| aroma | plant › forest › moss | leaf | Moss | Мох | Mech |
| aroma | plant › forest › fireplace | leaf | Fireplace | Вогнище | Ohniště |
| aroma | plant › forest › ash | leaf | Ash | Попіл | Popel |
| aroma | plant › forest › coal | leaf | Coal | Вугілля | Uhlí |
| aroma | plant › earthy | category | Earthy | Землянисті | Zemité |
| aroma | plant › earthy › dust | leaf | Dust | Пилюка | Prach |
| aroma | plant › earthy › lime | leaf | Lime | Вапно | Vápno |
| aroma | plant › earthy › raw-earth | leaf | Raw ground | Сира земля | Vlhká zemina |
| aroma | plant › earthy › sand | leaf | Sand | Пісок | Písek |
| aroma | tree | category | Tree | Дерево | Dřevo |
| aroma | tree › fresh-log | leaf | Fresh log house | Свіжий зруб | Čerstvý srub |
| aroma | tree › heated-wood | leaf | Heated wood | Нагріте дерево | Prohřáté dřevo |
| aroma | tree › wet-wood | leaf | Wet wood | Мокре дерево | Mokré dřevo |
| aroma | tree › oak-barrel | leaf | Oak barrel | Дубова бочка | Dubový sud |
| aroma | tree › steamed-bath | leaf | Steamed bath | Розпарена баня | Vyhřátá sauna |
| aroma | tree › sandal | leaf | Sandal | Сандал | Santalové dřevo |
| aroma | tree › eucalyptus | leaf | Eucalyptus | Евкаліпт | Eukalyptus |
| aroma | tree › needle | leaf | Needle | Хвоя | Jehličí |
| aroma | tree › resin | leaf | Resin | Смола | Pryskyřice |
| aroma | tree › tar | leaf | Tar | Дьоготь | Dehet |
| aroma | tree › paper | leaf | Paper | Папір | Papír |
| aroma | air | category | Air | Повітря | Vzduch |
| aroma | air › forest-fog | leaf | Forest fog | Лісовий туман | Mlha v lese |
| aroma | air › field-fog | leaf | Field fog | Польовий туман | Mlha nad polem |
| aroma | air › snow-peak | leaf | Snow-capped peak | Засніжена вершина | Zasněžený vrchol |
| aroma | air › wet-asphalt | leaf | Wet asphalt | Мокрий асфальт | Mokrý asfalt |
| aroma | air › wind | leaf | Wind | Вітер | Vítr |
| aroma | sea | category | Sea | Море | Moře |
| aroma | sea › salt | leaf | Salt | Сіль | Sůl |
| aroma | sea › algae | leaf | Algae | Водорості | Řasy |
| aroma | sea › fish | leaf | Fish | Риба | Ryba |
| aroma | oxide | category | Oxide | Окис | Oxidace |
| aroma | oxide › metal | leaf | Metal | Метал | Kov |
| aroma | oxide › fermentation | leaf | Fermentation | Бродіння | Kvašení |
| aroma | oxide › mildew | leaf | Mildew | Пліснява | Plíseň |
| aroma | oxide › barn | leaf | Barn | Хлів | Chlév |
| aroma | oxide › skin | leaf | Skin | Шкіра | Kůže |
| aroma | chemical | category | Chemical | Хімія | Chemické tóny |
| aroma | chemical › machine-oil | leaf | Machine oil | Машинне масло | Strojní olej |
| aroma | chemical › meds | leaf | Meds | Ліки | Léky |
| aroma | chemical › rubber | leaf | Rubber | Резина | Guma |
| aroma | chemical › alcohol | leaf | Alcohol | Спирт | Líh |
| aroma | chemical › soap | leaf | Soap | Мило | Mýdlo |
| aroma | sweets | category | Sweets | Солодощі | Sladkosti |
| aroma | sweets › dark-honey | leaf | Dark honey | Темний мед | Tmavý med |
| aroma | sweets › light-honey | leaf | Light honey | Світлий мед | Světlý med |
| aroma | sweets › bread | category | Bread | Хлібні | Pečivo |
| aroma | sweets › bread › sponge-cake | leaf | Sponge cake | Бісквіт | Piškot |
| aroma | sweets › bread › brown-bread | leaf | Brown bread | Чорний хліб | Tmavý chléb |
| aroma | sweets › bread › bread-crust | leaf | Bread crust | Хлібна скоринка | Chlebová kůrka |
| aroma | sweets › cocoa | category | Cocoa | Какао | Kakao |
| aroma | sweets › cocoa › dark chocolate | leaf | Dark chocolate | Чорний шоколад | Hořká čokoláda |
| aroma | sweets › cocoa › milk chocolate | leaf | Milk chocolate | Молочний шоколад | Mléčná čokoláda |
| aroma | sweets › coffee | leaf | Coffee | Кава | Káva |
| aroma | sweets › lactic | category | Lactic | Молочні | Mléčné tóny |
| aroma | sweets › lactic › ran-over-milk | leaf | Ran over milk | Збігле молоко | Přeteklé mléko |
| aroma | sweets › lactic › boiled-milk | leaf | Boiled milk | Кип'ячене молоко | Vařené mléko |
| aroma | sweets › lactic › ice-cream | leaf | Ice cream | Пломбір | Smetanová zmrzlina |
| aroma | sweets › lactic › cream | leaf | Cream | Вершки | Smetana |
| aroma | sweets › lactic › butter | leaf | Butter | Вершкове масло | Máslo |
| aroma | sweets › saccharine | category | Saccharine | Цукрові | Cukrové tóny |
| aroma | sweets › saccharine › rice-porridge | leaf | Rice porridge | Рисова каша | Rýžová kaše |
| aroma | sweets › saccharine › burnt-sugar | leaf | Burnt sugar | Палений цукор | Pálený cukr |
| aroma | sweets › saccharine › salted-caramel | leaf | Salted caramel | Солона карамель | Slaný karamel |
| aroma | sweets › saccharine › caramel | leaf | Caramel | Карамель | Karamel |
| aroma | sweets › saccharine › malt | leaf | Malt | Солод | Slad |
| taste | taste | category | Taste and texture | Смак і текстура | Chuť a textura |
| taste | taste › taste-sweet | leaf | Sweet | Солодкий | Sladký |
| taste | taste › taste-astringent | leaf | Astringent | Терпкий | Svíravý |
| taste | taste › taste-salty | leaf | Salty | Солоний | Slaný |
| taste | taste › taste-viscous | leaf | Viscous | В’язкий | Viskózní |
| taste | taste › taste-bitter | leaf | Bitter | Гіркий | Hořký |
| taste | taste › taste-buttery | leaf | Buttery | Маслянистий | Máslovitý |
| taste | taste › taste-sour | leaf | Sour | Кислий | Kyselý |
| taste | taste › taste-velvety | leaf | Velvety | Оксамитовий | Sametový |
| taste | taste › taste-umami | leaf | Umami | Умамі | Umami |
| taste | taste › taste-rough | leaf | Rough | Шорсткий | Drsný |
| character | character | category | Character | Характер | Charakter |
| character | character › character-lifeless | leaf | Lifeless | Безжиттєвий | Bez života |
| character | character › character-flat | leaf | Flat | Плоский | Plochý |
| character | character › character-mediocre | leaf | Mediocre | Посередній | Průměrný |
| character | character › character-empty | leaf | Empty | Пустий | Prázdný |
| character | character › character-dry | leaf | Dry | Сухий | Suchý |
| character | character › character-rich | leaf | Rich | Насичений | Bohatý |
| character | character › character-lively | leaf | Lively | Живий | Živý |
| character | character › character-bright | leaf | Bright | Яскравий | Jasný |
| character | character › character-distinctive | leaf | Distinctive | Характерний | Osobitý |
| character | character › character-full | leaf | Full | Наповнений | Plný |
| character | character › character-fresh | leaf | Fresh | Свіжий | Svěží |
| character | character › character-refined | leaf | Refined | Витончений | Vytříbený |
