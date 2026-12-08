/**
 * Marathi is the source language, not a translation target — the pilgrim reads
 * Marathi, so `mr` is written first and the other two follow its key set.
 * Copy avoids technical words: "फोटो नंतर पाठवले जातील", never "sync queue".
 */

export const LANGUAGES = ['mr', 'hi', 'en'] as const;
export type Lang = (typeof LANGUAGES)[number];

export const LANG_LABEL: Record<Lang, string> = {
  mr: 'मराठी',
  hi: 'हिंदी',
  en: 'English',
};

const mr = {
  // — common —
  save: 'जतन करा',
  saving: 'जतन करत आहे…',
  saved: 'जतन झाले',
  cancel: 'रद्द करा',
  delete: 'हटवा',
  edit: 'बदल करा',
  done: 'झाले',
  ok: 'ठीक',
  yes: 'होय',
  no: 'नाही',
  retry: 'पुन्हा प्रयत्न',
  close: 'बंद करा',
  loading: 'थांबा…',
  km: 'किमी',
  optional: 'ऐच्छिक',

  // — tabs —
  tabToday: 'आज',
  tabMap: 'नकाशा',
  tabPhotos: 'फोटो',
  tabSettings: 'सेटिंग',

  // — first run —
  setupTitle: 'नर्मदे हर 🙏',
  setupSubtitle: 'तुमची परिक्रमा नोंदवण्यासाठी थोडी माहिती द्या.',
  setupJourneyName: 'प्रवासाचे नाव',
  setupJourneyNameDefault: 'नर्मदा परिक्रमा',
  setupStartDate: 'सुरुवातीची तारीख',
  setupStartPlace: 'सुरुवातीचे ठिकाण',
  setupEstimated: 'अंदाजे एकूण अंतर (किमी)',
  setupStart: 'प्रवास सुरू करा',

  // — home —
  homeDay: 'प्रवासाचा दिवस',
  homeTodayDistance: 'आजचे अंतर',
  homeTotalDistance: 'एकूण अंतर',
  homeEntries: 'नोंदी',
  homeNewEntry: 'आजची नोंद करा',
  homeAddAnother: 'अजून एक नोंद करा',
  homeNoEntryToday: 'आज अजून नोंद केलेली नाही.',
  homeNoEntryHint: 'ठिकाण पिन करा, फोटो जोडा आणि अनुभव लिहा.',
  homeRecent: 'आधीच्या नोंदी',
  homeNoEntries: 'अजून एकही नोंद नाही.',
  homeProgress: 'अंदाजे प्रगती',
  homeProgressNote: 'हा अंदाज आहे, पूर्णत्वाचा पुरावा नाही.',

  // — entry form —
  entryNew: 'नवीन नोंद',
  entryEdit: 'नोंद बदला',
  entryDate: 'तारीख',
  entryLocation: 'ठिकाण',
  entryPin: 'ठिकाण पिन करा',
  entryPinning: 'ठिकाण शोधत आहे…',
  entryRepin: 'पुन्हा पिन करा',
  entryPinned: 'ठिकाण नोंदवले',
  entryAccuracy: 'अचूकता',
  entryAccuracyPoor: 'GPS कमजोर आहे. उघड्या जागी जाऊन पुन्हा प्रयत्न करा.',
  entryNoLocation: 'ठिकाण नोंदवलेले नाही',
  entryPlaceName: 'ठिकाणाचे नाव',
  entryPlaceHint: 'उदा. ओंकारेश्वर',
  entryMode: 'कसे आले?',
  entryNote: 'अनुभव',
  entryNoteHint: 'आजचा अनुभव, भेटलेली माणसे, मंदिरे…',
  entryHalt: 'मुक्काम',
  entryHaltHint: 'रात्री कुठे थांबले?',
  entryPhotos: 'फोटो',
  entryAddPhotos: 'फोटो जोडा',
  entryPhotoCount: 'फोटो जोडले',
  entryRemovePhoto: 'हा फोटो काढायचा?',
  entryNeedLocation: 'आधी ठिकाण पिन करा.',
  entryDeleteConfirm: 'ही नोंद कायमची हटवायची?',
  entryDeleted: 'नोंद हटवली',
  entrySavedLocally: 'फोनमध्ये जतन झाले',
  entryFromPrev: 'मागच्या ठिकाणापासून',

  // — travel modes —
  modeWalk: 'पायी',
  modeVehicle: 'वाहन',
  modeBoat: 'नाव',
  modeRest: 'विश्रांती',

  // — map —
  mapTitle: 'प्रवासाचा मार्ग',
  mapEmpty: 'नकाशा दाखवण्यासाठी अजून नोंदी नाहीत.',
  mapPoints: 'ठिकाणे',
  mapUnavailable: 'नकाशा उघडू शकत नाही. खालील यादी पहा.',
  mapOfflineNote: 'नकाशाची चित्रे दाखवण्यासाठी नेटवर्क लागते. नोंदी नेटवर्कशिवायही सुरक्षित आहेत.',

  // — gallery —
  galleryTitle: 'फोटो',
  galleryEmpty: 'अजून एकही फोटो जोडलेला नाही.',
  galleryMissing: 'मूळ फोटो फोनमध्ये सापडला नाही',

  // — settings —
  settingsTitle: 'सेटिंग',
  settingsLanguage: 'भाषा',
  settingsJourney: 'प्रवास',
  settingsBackup: 'बॅकअप',
  settingsTelegram: 'टेलिग्राम बॅकअप',
  settingsTelegramHelp:
    'नेटवर्क आल्यावर फोटो तुमच्या खाजगी टेलिग्राम ग्रुपमध्ये पाठवले जातात. फोनमधला मूळ फोटो तसाच राहतो.',
  settingsBotToken: 'बॉट टोकन',
  settingsChatId: 'ग्रुप आयडी',
  settingsTest: 'जोडणी तपासा',
  settingsTesting: 'तपासत आहे…',
  settingsTestOk: 'जोडणी ठीक आहे',
  settingsTestFail: 'जोडणी होत नाही',
  settingsSendNow: 'आता फोटो पाठवा',
  settingsSending: 'पाठवत आहे…',
  settingsPhotoStatus: 'फोटोंची स्थिती',
  settingsExport: 'माहिती बाहेर काढा',
  settingsExportDb: 'पूर्ण फाइल (.db)',
  settingsExportJson: 'वाचण्यायोग्य फाइल (.json)',
  settingsExportHelp: 'ही फाइल संगणकावर किंवा दुसऱ्या फोनवर सुरक्षित ठेवा.',
  settingsTileUrl: 'नकाशा सर्व्हर',
  settingsAbout: 'माहिती',
  settingsAboutText:
    'नर्मदा पथ सर्व नोंदी आधी फोनमध्ये जतन करते. नेटवर्क नसतानाही सर्व काम चालते.',

  // — photo status —
  photoLocal: 'फोनमध्ये',
  photoSent: 'पाठवले',
  photoFailed: 'पाठवता आले नाही',
  photoTooBig: 'खूप मोठा',
  photoPending: 'पाठवायचे आहे',

  // — sync banner —
  syncAllSafe: 'सर्व नोंदी सुरक्षित',
  syncPending: '{n} फोटो पाठवायचे आहेत',
  syncNoNetwork: 'नेटवर्क नाही — नंतर पाठवले जाईल',
  syncNotSetup: 'टेलिग्राम बॅकअप सुरू केलेला नाही',
  syncSentCount: '{n} फोटो पाठवले',
  syncFailedCount: '{n} फोटो राहिले',

  // — permissions / errors —
  permLocationTitle: 'ठिकाणाची परवानगी हवी',
  permLocationBody:
    'ठिकाण नोंदवण्यासाठी परवानगी द्या. ठिकाण फक्त तुमच्या फोनमध्ये जतन होते.',
  permPhotosTitle: 'गॅलरीची परवानगी हवी',
  permPhotosBody: 'फोटो जोडण्यासाठी गॅलरीची परवानगी द्या.',
  errGeneric: 'काहीतरी चुकले. पुन्हा प्रयत्न करा.',
  errLocation: 'ठिकाण मिळाले नाही. उघड्या जागी जाऊन पुन्हा प्रयत्न करा.',
} as const;

export type StringKey = keyof typeof mr;
type Dict = Record<StringKey, string>;

const hi: Dict = {
  save: 'सहेजें',
  saving: 'सहेज रहे हैं…',
  saved: 'सहेजा गया',
  cancel: 'रद्द करें',
  delete: 'हटाएँ',
  edit: 'बदलें',
  done: 'हो गया',
  ok: 'ठीक',
  yes: 'हाँ',
  no: 'नहीं',
  retry: 'फिर कोशिश करें',
  close: 'बंद करें',
  loading: 'रुकें…',
  km: 'किमी',
  optional: 'वैकल्पिक',

  tabToday: 'आज',
  tabMap: 'नक्शा',
  tabPhotos: 'फ़ोटो',
  tabSettings: 'सेटिंग',

  setupTitle: 'नर्मदे हर 🙏',
  setupSubtitle: 'अपनी परिक्रमा दर्ज करने के लिए थोड़ी जानकारी दें।',
  setupJourneyName: 'यात्रा का नाम',
  setupJourneyNameDefault: 'नर्मदा परिक्रमा',
  setupStartDate: 'शुरू होने की तारीख',
  setupStartPlace: 'शुरू का स्थान',
  setupEstimated: 'अनुमानित कुल दूरी (किमी)',
  setupStart: 'यात्रा शुरू करें',

  homeDay: 'यात्रा का दिन',
  homeTodayDistance: 'आज की दूरी',
  homeTotalDistance: 'कुल दूरी',
  homeEntries: 'प्रविष्टियाँ',
  homeNewEntry: 'आज की प्रविष्टि करें',
  homeAddAnother: 'एक और प्रविष्टि करें',
  homeNoEntryToday: 'आज अभी कोई प्रविष्टि नहीं की गई।',
  homeNoEntryHint: 'स्थान पिन करें, फ़ोटो जोड़ें और अनुभव लिखें।',
  homeRecent: 'पिछली प्रविष्टियाँ',
  homeNoEntries: 'अभी कोई प्रविष्टि नहीं।',
  homeProgress: 'अनुमानित प्रगति',
  homeProgressNote: 'यह अनुमान है, पूर्णता का प्रमाण नहीं।',

  entryNew: 'नई प्रविष्टि',
  entryEdit: 'प्रविष्टि बदलें',
  entryDate: 'तारीख',
  entryLocation: 'स्थान',
  entryPin: 'स्थान पिन करें',
  entryPinning: 'स्थान खोज रहे हैं…',
  entryRepin: 'फिर पिन करें',
  entryPinned: 'स्थान दर्ज हुआ',
  entryAccuracy: 'सटीकता',
  entryAccuracyPoor: 'GPS कमज़ोर है। खुली जगह पर जाकर फिर कोशिश करें।',
  entryNoLocation: 'स्थान दर्ज नहीं है',
  entryPlaceName: 'स्थान का नाम',
  entryPlaceHint: 'जैसे ओंकारेश्वर',
  entryMode: 'कैसे आए?',
  entryNote: 'अनुभव',
  entryNoteHint: 'आज का अनुभव, मिले लोग, मंदिर…',
  entryHalt: 'रात्रि विश्राम',
  entryHaltHint: 'रात में कहाँ रुके?',
  entryPhotos: 'फ़ोटो',
  entryAddPhotos: 'फ़ोटो जोड़ें',
  entryPhotoCount: 'फ़ोटो जोड़े',
  entryRemovePhoto: 'यह फ़ोटो हटाना है?',
  entryNeedLocation: 'पहले स्थान पिन करें।',
  entryDeleteConfirm: 'यह प्रविष्टि हमेशा के लिए हटानी है?',
  entryDeleted: 'प्रविष्टि हटाई गई',
  entrySavedLocally: 'फ़ोन में सहेजा गया',
  entryFromPrev: 'पिछले स्थान से',

  modeWalk: 'पैदल',
  modeVehicle: 'वाहन',
  modeBoat: 'नाव',
  modeRest: 'विश्राम',

  mapTitle: 'यात्रा का मार्ग',
  mapEmpty: 'नक्शा दिखाने के लिए अभी प्रविष्टियाँ नहीं हैं।',
  mapPoints: 'स्थान',
  mapUnavailable: 'नक्शा नहीं खुल सका। नीचे सूची देखें।',
  mapOfflineNote:
    'नक्शे की तस्वीरों के लिए नेटवर्क चाहिए। प्रविष्टियाँ नेटवर्क के बिना भी सुरक्षित हैं।',

  galleryTitle: 'फ़ोटो',
  galleryEmpty: 'अभी कोई फ़ोटो नहीं जोड़ा गया।',
  galleryMissing: 'मूल फ़ोटो फ़ोन में नहीं मिला',

  settingsTitle: 'सेटिंग',
  settingsLanguage: 'भाषा',
  settingsJourney: 'यात्रा',
  settingsBackup: 'बैकअप',
  settingsTelegram: 'टेलीग्राम बैकअप',
  settingsTelegramHelp:
    'नेटवर्क आने पर फ़ोटो आपके निजी टेलीग्राम ग्रुप में भेजे जाते हैं। फ़ोन का मूल फ़ोटो वैसा ही रहता है।',
  settingsBotToken: 'बॉट टोकन',
  settingsChatId: 'ग्रुप आईडी',
  settingsTest: 'कनेक्शन जाँचें',
  settingsTesting: 'जाँच रहे हैं…',
  settingsTestOk: 'कनेक्शन ठीक है',
  settingsTestFail: 'कनेक्शन नहीं हो रहा',
  settingsSendNow: 'अब फ़ोटो भेजें',
  settingsSending: 'भेज रहे हैं…',
  settingsPhotoStatus: 'फ़ोटो की स्थिति',
  settingsExport: 'जानकारी बाहर निकालें',
  settingsExportDb: 'पूरी फ़ाइल (.db)',
  settingsExportJson: 'पढ़ने योग्य फ़ाइल (.json)',
  settingsExportHelp: 'इस फ़ाइल को कंप्यूटर या दूसरे फ़ोन में सुरक्षित रखें।',
  settingsTileUrl: 'नक्शा सर्वर',
  settingsAbout: 'जानकारी',
  settingsAboutText:
    'नर्मदा पथ सभी प्रविष्टियाँ पहले फ़ोन में सहेजता है। नेटवर्क न होने पर भी सब काम करता है।',

  photoLocal: 'फ़ोन में',
  photoSent: 'भेजा गया',
  photoFailed: 'भेजा नहीं जा सका',
  photoTooBig: 'बहुत बड़ा',
  photoPending: 'भेजना है',

  syncAllSafe: 'सभी प्रविष्टियाँ सुरक्षित',
  syncPending: '{n} फ़ोटो भेजने हैं',
  syncNoNetwork: 'नेटवर्क नहीं — बाद में भेजा जाएगा',
  syncNotSetup: 'टेलीग्राम बैकअप शुरू नहीं किया गया',
  syncSentCount: '{n} फ़ोटो भेजे',
  syncFailedCount: '{n} फ़ोटो रह गए',

  permLocationTitle: 'स्थान की अनुमति चाहिए',
  permLocationBody:
    'स्थान दर्ज करने के लिए अनुमति दें। स्थान केवल आपके फ़ोन में सहेजा जाता है।',
  permPhotosTitle: 'गैलरी की अनुमति चाहिए',
  permPhotosBody: 'फ़ोटो जोड़ने के लिए गैलरी की अनुमति दें।',
  errGeneric: 'कुछ गड़बड़ हुई। फिर कोशिश करें।',
  errLocation: 'स्थान नहीं मिला। खुली जगह पर जाकर फिर कोशिश करें।',
};

const en: Dict = {
  save: 'Save',
  saving: 'Saving…',
  saved: 'Saved',
  cancel: 'Cancel',
  delete: 'Delete',
  edit: 'Edit',
  done: 'Done',
  ok: 'OK',
  yes: 'Yes',
  no: 'No',
  retry: 'Try again',
  close: 'Close',
  loading: 'Please wait…',
  km: 'km',
  optional: 'optional',

  tabToday: 'Today',
  tabMap: 'Map',
  tabPhotos: 'Photos',
  tabSettings: 'Settings',

  setupTitle: 'Narmade Har 🙏',
  setupSubtitle: 'A little information to begin recording your parikrama.',
  setupJourneyName: 'Journey name',
  setupJourneyNameDefault: 'Narmada Parikrama',
  setupStartDate: 'Start date',
  setupStartPlace: 'Starting place',
  setupEstimated: 'Estimated total distance (km)',
  setupStart: 'Begin journey',

  homeDay: 'Journey day',
  homeTodayDistance: "Today's distance",
  homeTotalDistance: 'Total distance',
  homeEntries: 'Entries',
  homeNewEntry: "Record today's entry",
  homeAddAnother: 'Add another entry',
  homeNoEntryToday: 'No entry recorded today yet.',
  homeNoEntryHint: 'Pin the location, add photos and write the experience.',
  homeRecent: 'Earlier entries',
  homeNoEntries: 'No entries yet.',
  homeProgress: 'Estimated progress',
  homeProgressNote: 'This is an estimate, not proof of completion.',

  entryNew: 'New entry',
  entryEdit: 'Edit entry',
  entryDate: 'Date',
  entryLocation: 'Location',
  entryPin: 'Pin location',
  entryPinning: 'Finding location…',
  entryRepin: 'Pin again',
  entryPinned: 'Location recorded',
  entryAccuracy: 'Accuracy',
  entryAccuracyPoor: 'GPS is weak. Move to open sky and try again.',
  entryNoLocation: 'No location recorded',
  entryPlaceName: 'Place name',
  entryPlaceHint: 'e.g. Omkareshwar',
  entryMode: 'How did you travel?',
  entryNote: 'Experience',
  entryNoteHint: "Today's experience, people met, temples…",
  entryHalt: 'Night halt',
  entryHaltHint: 'Where did you stay the night?',
  entryPhotos: 'Photos',
  entryAddPhotos: 'Add photos',
  entryPhotoCount: 'photos added',
  entryRemovePhoto: 'Remove this photo?',
  entryNeedLocation: 'Pin the location first.',
  entryDeleteConfirm: 'Delete this entry permanently?',
  entryDeleted: 'Entry deleted',
  entrySavedLocally: 'Saved on this phone',
  entryFromPrev: 'From previous place',

  modeWalk: 'Walking',
  modeVehicle: 'Vehicle',
  modeBoat: 'Boat',
  modeRest: 'Rest',

  mapTitle: 'Journey route',
  mapEmpty: 'No entries to show on the map yet.',
  mapPoints: 'Places',
  mapUnavailable: 'The map could not open. See the list below.',
  mapOfflineNote:
    'Map images need a network. Your entries are safe without one.',

  galleryTitle: 'Photos',
  galleryEmpty: 'No photos added yet.',
  galleryMissing: 'Original photo not found on this phone',

  settingsTitle: 'Settings',
  settingsLanguage: 'Language',
  settingsJourney: 'Journey',
  settingsBackup: 'Backup',
  settingsTelegram: 'Telegram backup',
  settingsTelegramHelp:
    'When a network is available, photos are sent to your private Telegram group. The original on this phone is left untouched.',
  settingsBotToken: 'Bot token',
  settingsChatId: 'Group ID',
  settingsTest: 'Test connection',
  settingsTesting: 'Testing…',
  settingsTestOk: 'Connection works',
  settingsTestFail: 'Connection failed',
  settingsSendNow: 'Send photos now',
  settingsSending: 'Sending…',
  settingsPhotoStatus: 'Photo status',
  settingsExport: 'Export data',
  settingsExportDb: 'Full file (.db)',
  settingsExportJson: 'Readable file (.json)',
  settingsExportHelp: 'Keep this file safe on a computer or another phone.',
  settingsTileUrl: 'Map server',
  settingsAbout: 'About',
  settingsAboutText:
    'NarmadaPath saves every entry to this phone first. Everything works without a network.',

  photoLocal: 'On phone',
  photoSent: 'Sent',
  photoFailed: 'Could not send',
  photoTooBig: 'Too large',
  photoPending: 'To send',

  syncAllSafe: 'All entries safe',
  syncPending: '{n} photos to send',
  syncNoNetwork: 'No network — will send later',
  syncNotSetup: 'Telegram backup is not set up',
  syncSentCount: '{n} photos sent',
  syncFailedCount: '{n} photos remaining',

  permLocationTitle: 'Location permission needed',
  permLocationBody:
    'Allow location to record where you are. It is saved only on your phone.',
  permPhotosTitle: 'Gallery permission needed',
  permPhotosBody: 'Allow gallery access to add photos.',
  errGeneric: 'Something went wrong. Please try again.',
  errLocation: 'Could not get location. Move to open sky and try again.',
};

const DICTS: Record<Lang, Dict> = { mr, hi, en };

/** Looks up `key`, substituting `{name}` placeholders from `vars`. */
export function translate(
  lang: Lang,
  key: StringKey,
  vars?: Record<string, string | number>,
): string {
  const raw = DICTS[lang][key] ?? DICTS.mr[key] ?? key;
  if (!vars) return raw;
  return raw.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in vars ? String(vars[name]) : match,
  );
}
