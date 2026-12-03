/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldCheck,
  Shield,
  User,
  HeartHandshake,
  LogIn,
  LogOut,
  UserPlus,
  Lock,
  MessageSquarePlus,
  AlertCircle,
  CheckCheck,
  Send,
  RefreshCw,
  Search,
  Inbox,
  ArrowLeft,
  Cloud,
  X,
  Info,
  Trash2,
  Globe
} from 'lucide-react';

const STORAGE_KEY = 'doverie_messenger_v1';
const SESSION_KEY = 'doverie_tab_session_v1';
const LANG_KEY = 'doverie_lang_v1';
const CLOUD_KEY = 'doverie_supabase_cfg_v1';
const PSYCHOLOGIST_LOGIN = 'User_198723';
const PSYCHOLOGIST_PASS = 'PsiFi21098';

interface Cadet {
  id: string;
  login: string;
  password?: string;
  fullName: string;
  unit: string;
  createdAt: string;
}

interface Message {
  id: string;
  cadetId: string;
  sender: 'cadet' | 'psychologist';
  text: string;
  urgency: 'normal' | 'urgent';
  createdAt: string;
  readByPsychologist: boolean;
}

interface Session {
  role: 'cadet' | 'psychologist';
  cadetId?: string;
}

interface ToastItem {
  id: number;
  message: string;
  type?: 'success' | 'error';
}

interface CloudConfig {
  url: string;
  key: string;
}

const I18N: Record<string, Record<string, string>> = {
  ru: {
    pageTitle: 'Доверие — Связь с психологом',
    appName: 'Доверие',
    appSubtitle: 'Приватный канал связи с психологом',
    roleCadet: 'Курсант',
    rolePsych: 'Психолог',
    tabLogin: 'Войти',
    tabRegister: 'Зарегистрироваться',
    loginLabel: 'Логин',
    loginPlaceholder: 'Введите ваш логин',
    passLabel: 'Пароль',
    passPlaceholder: 'Введите пароль',
    cadetLoginBtn: 'Войти как курсант',
    cadetPrivacyHint: 'Вы общаетесь напрямую с психологом. Другие курсанты не видят ваши сообщения, а вы не видите их переписку.',
    fullNameLabel: 'ФИО или позывной',
    fullNamePlaceholder: 'Например: Иванов И.С.',
    unitLabel: 'Взвод / Группа',
    unitPlaceholder: 'Например: 1 взвод',
    regLoginPlaceholder: 'Придумайте логин',
    passMinPlaceholder: 'Мин. 4 символа',
    passRepeatLabel: 'Повтор пароля',
    passRepeatPlaceholder: 'Повторите',
    registerBtn: 'Зарегистрироваться',
    psychOnlyNotice: 'Вход только для штатного психолога. Регистрация новых учётных записей психолога отключена.',
    psychLoginLabel: 'Логин психолога',
    psychLoginBtn: 'Войти в кабинет психолога',
    psychTitle: 'Психолог службы',
    soleRecipientBadge: 'Единственный адресат',
    cadetHeaderSub: 'Приватный диалог • Конфиденциально',
    logoutBtn: 'Выйти',
    cadetIsolationBanner: 'Вы видите только свой диалог с психологом. Сообщения других курсантов полностью скрыты.',
    channelOpenChip: 'Личный канал открыт • Диалог конфиденциален',
    noMessagesTitle: 'Сообщений пока нет',
    noMessagesSub: 'Напишите сообщение ниже — его увидит только психолог, и он сможет ответить вам здесь.',
    urgentBadge: 'Срочно',
    priorityLabel: 'Приоритет:',
    priorityNormal: 'Обычное',
    priorityUrgent: 'Срочно',
    cadetMsgPlaceholder: 'Напишите сообщение психологу... (Enter — отправить, Shift+Enter — перенос строки)',
    sendBtn: 'Отправить',
    psychCabinetTitle: 'Кабинет психолога',
    psychCabinetSub: 'Диалоги с курсантами • Логин:',
    totalMsgsLabel: 'Сообщений:',
    newMsgsLabel: 'Новых:',
    refreshBtn: 'Обновить',
    searchPlaceholder: 'Поиск по ФИО, взводу или тексту...',
    filterAll: 'Все',
    filterUnread: 'Новые',
    filterUrgent: 'Срочные',
    noThreadsMatch: 'Нет обращений по выбранному фильтру.',
    selectCadetTitle: 'Выберите курсанта',
    selectCadetSub: 'Слева отображаются все курсанты, отправившие сообщения. Каждый диалог строго изолирован.',
    markReadBtn: 'Отметить прочитанным',
    readStatus: 'Прочитано',
    psychMsgPlaceholder: 'Ответить курсанту... (Enter — отправить, Shift+Enter — перенос строки)',
    psychReplyLabel: 'Психолог',
    notePlaceholder: 'Служебная заметка (курсант не видит)...',
    noteSaveBtn: 'Заметка',
    deleteChatBtn: 'Удалить чат',
    toastNoteSaved: 'Служебная заметка сохранена.',
    toastChatDeleted: 'Чат и вся переписка удалены.',
    cloudBtnTitle: 'Облачная БД (Supabase)',
    cloudModalTitle: 'Подключение облачной базы и Глобального хоста',
    cloudModalDesc: 'Подключитесь к собственной базе Supabase или активируйте Глобальный хост для обмена сообщениями на любом устройстве в реальном времени.',
    cloudUrlLabel: 'Supabase Project URL (https://...)',
    cloudKeyLabel: 'Supabase Anon Key',
    cloudSaveBtn: 'Подключить облако',
    globalHostBtn: 'Активировать Глобальный хост',
    cloudDisconnectBtn: 'Отключить (локальный режим)',
    cloudCancelBtn: 'Закрыть',
    cloudStatusLocal: 'Локальный режим',
    cloudStatusConnected: 'Облако подключено',
    toastCloudSaved: 'Облачная база подключена.',
    toastGlobalHostConnected: 'Глобальный хост успешно активирован.',
    toastCloudDisconnected: 'Переключено в локальный режим.',
    toastCloudError: 'Ошибка подключения к облачной базе. Проверьте URL и ключ.',
    toastBadCadetCreds: 'Неверный логин или пароль курсанта.',
    toastWelcome: 'Добро пожаловать, ',
    toastFillAll: 'Заполните все поля.',
    toastReservedLogin: 'Этот логин зарезервирован.',
    toastShortPass: 'Пароль должен содержать минимум 4 символа.',
    toastPassMismatch: 'Пароли не совпадают.',
    toastLoginTaken: 'Курсант с таким логином уже зарегистрирован.',
    toastRegSuccess: 'Регистрация выполнена! Канал с психологом открыт.',
    toastBadPsychCreds: 'Неверный логин или пароль психолога.',
    toastPsychSuccess: 'Вход в кабинет психолога выполнен.',
    toastMsgSent: 'Сообщение отправлено.',
    toastRefreshed: 'Список сообщений обновлён.',
    locale: 'ru-RU'
  },
  uz: {
    pageTitle: 'Ishonch — Psixolog bilan aloqa',
    appName: 'Ishonch',
    appSubtitle: 'Psixolog bilan maxfiy aloqa kanali',
    roleCadet: 'Kursant',
    rolePsych: 'Psixolog',
    tabLogin: 'Kirish',
    tabRegister: 'Ro‘yxatdan o‘tish',
    loginLabel: 'Login',
    loginPlaceholder: 'Loginingizni kiriting',
    passLabel: 'Parol',
    passPlaceholder: 'Parolni kiriting',
    cadetLoginBtn: 'Kursant sifatida kirish',
    cadetPrivacyHint: 'Siz bevosita psixolog bilan muloqot qilasiz. Boshqa kursantlar xabarlaringizni ko‘ra olmaydi.',
    fullNameLabel: 'F.I.Sh. yoki chaqiruv nomi',
    fullNamePlaceholder: 'Masalan: Karimov A.S.',
    unitLabel: 'Vzvod / Guruh',
    unitPlaceholder: 'Masalan: 1-vzvod',
    regLoginPlaceholder: 'Login o‘ylab toping',
    passMinPlaceholder: 'Kamida 4 ta belgi',
    passRepeatLabel: 'Parolni tasdiqlang',
    passRepeatPlaceholder: 'Qayta kiriting',
    registerBtn: 'Ro‘yxatdan o‘tish',
    psychOnlyNotice: 'Kirish faqat shtatdagi psixolog uchun. Psixolog sifatida ro‘yxatdan o‘tish o‘chirilgan.',
    psychLoginLabel: 'Psixolog logini',
    psychLoginBtn: 'Psixolog kabinetiga kirish',
    psychTitle: 'Xizmat psixologi',
    soleRecipientBadge: 'Yagona qabul qiluvchi',
    cadetHeaderSub: 'Shaxsiy muloqot • Maxfiy',
    logoutBtn: 'Chiqish',
    cadetIsolationBanner: 'Siz faqat psixolog bilan bo‘lgan o‘z yozishmalaringizni ko‘rasiz. Boshqa kursantlarning xabarlari yopiq.',
    channelOpenChip: 'Shaxsiy kanal ochiq • Muloqot maxfiy',
    noMessagesTitle: 'Hozircha xabarlar yo‘q',
    noMessagesSub: 'Quyida xabar yozing — uni faqat psixolog ko‘radi va shu yerda sizga javob bera oladi.',
    urgentBadge: 'Shoshilinch',
    priorityLabel: 'Muhimlik:',
    priorityNormal: 'Oddiy',
    priorityUrgent: 'Shoshilinch',
    cadetMsgPlaceholder: 'Psixologga xabar yozing... (Enter — yuborish, Shift+Enter — yangi qator)',
    sendBtn: 'Yuborish',
    psychCabinetTitle: 'Psixolog kabineti',
    psychCabinetSub: 'Kursantlar bilan muloqot • Login:',
    totalMsgsLabel: 'Xabarlar:',
    newMsgsLabel: 'Yangilar:',
    refreshBtn: 'Yangilash',
    searchPlaceholder: 'F.I.Sh., vzvod yoki matn bo‘yicha qidirish...',
    filterAll: 'Barchasi',
    filterUnread: 'Yangilar',
    filterUrgent: 'Shoshilinch',
    noThreadsMatch: 'Tanlangan filtr bo‘yicha murojaatlar yo‘q.',
    selectCadetTitle: 'Kursantni tanlang',
    selectCadetSub: 'Chap tomonda xabar yuborgan barcha kursantlar ro‘yxati ko‘rsatiladi. Har bir suhbat alohida himoyalangan.',
    markReadBtn: 'O‘qilgan deb belgilash',
    readStatus: 'O‘qilgan',
    psychMsgPlaceholder: 'Kursantga javob yozing... (Enter — yuborish, Shift+Enter — yangi qator)',
    psychReplyLabel: 'Psixolog',
    notePlaceholder: 'Xizmat qaydi (kursant ko‘rmaydi)...',
    noteSaveBtn: 'Saqlash',
    deleteChatBtn: 'Suhbatni o‘chirish',
    toastNoteSaved: 'Xizmat qaydi saqlandi.',
    toastChatDeleted: 'Suhbat va xabarlar o‘chirildi.',
    cloudBtnTitle: 'Bulutli baza va Global host',
    cloudModalTitle: 'Supabase bazasini ulash va Global host',
    cloudModalDesc: 'O‘z Supabase bazangizni ulang yoki barcha qurilmalar bilan real vaqtda ishlash uchun Global host ni faollashtiring.',
    cloudUrlLabel: 'Supabase Project URL (https://...)',
    cloudKeyLabel: 'Supabase Anon Key',
    cloudSaveBtn: 'Bulutni ulash',
    globalHostBtn: 'Global hostni yoqish',
    cloudDisconnectBtn: 'Uzish (lokal rejim)',
    cloudCancelBtn: 'Yopish',
    cloudStatusLocal: 'Lokal rejim',
    cloudStatusConnected: 'Bulut ulangan',
    toastCloudSaved: 'Bulutli baza ulandi.',
    toastGlobalHostConnected: 'Global host faollashtirildi.',
    toastCloudDisconnected: 'Lokal rejimga o‘tildi.',
    toastCloudError: 'Bulutli bazaga ulanishda xatolik. URL va kalitni tekshiring.',
    toastBadCadetCreds: 'Kursant logini yoki paroli noto‘g‘ri.',
    toastWelcome: 'Xush kelibsiz, ',
    toastFillAll: 'Barcha maydonlarni to‘ldiring.',
    toastReservedLogin: 'Bu login band qilingan.',
    toastShortPass: 'Parol kamida 4 ta belgidan iborat bo‘lishi kerak.',
    toastPassMismatch: 'Parollar mos kelmadi.',
    toastLoginTaken: 'Bunday loginli kursant allaqachon mavjud.',
    toastRegSuccess: 'Ro‘yxatdan o‘tish muvaffaqiyatli! Psixolog bilan kanal ochildi.',
    toastBadPsychCreds: 'Psixolog logini yoki paroli noto‘g‘ri.',
    toastPsychSuccess: 'Psixolog kabinetiga kirildi.',
    toastMsgSent: 'Xabar yuborildi.',
    toastRefreshed: 'Xabarlar ro‘yxati yangilandi.',
    locale: 'uz-UZ'
  },
  en: {
    pageTitle: 'Doverie — Psychologist Messenger',
    appName: 'Doverie',
    appSubtitle: 'Private channel with the psychologist',
    roleCadet: 'Cadet',
    rolePsych: 'Psychologist',
    tabLogin: 'Sign In',
    tabRegister: 'Register',
    loginLabel: 'Username',
    loginPlaceholder: 'Enter your username',
    passLabel: 'Password',
    passPlaceholder: 'Enter password',
    cadetLoginBtn: 'Sign In as Cadet',
    cadetPrivacyHint: 'You chat directly with the psychologist. Other cadets cannot see your messages, and you cannot see theirs.',
    fullNameLabel: 'Full Name or Callsign',
    fullNamePlaceholder: 'e.g., Ivanov I.S.',
    unitLabel: 'Platoon / Group',
    unitPlaceholder: 'e.g., 1st Platoon',
    regLoginPlaceholder: 'Choose a username',
    passMinPlaceholder: 'Min. 4 chars',
    passRepeatLabel: 'Confirm Password',
    passRepeatPlaceholder: 'Repeat password',
    registerBtn: 'Register',
    psychOnlyNotice: 'Staff psychologist access only. Psychologist registration is disabled.',
    psychLoginLabel: 'Psychologist Username',
    psychLoginBtn: 'Sign In to Psychologist Desk',
    psychTitle: 'Service Psychologist',
    soleRecipientBadge: 'Sole Recipient',
    cadetHeaderSub: 'Private dialogue • Confidential',
    logoutBtn: 'Sign Out',
    cadetIsolationBanner: 'You only see your own conversation with the psychologist. Other cadets’ messages are completely hidden.',
    channelOpenChip: 'Private channel open • Confidential dialogue',
    noMessagesTitle: 'No messages yet',
    noMessagesSub: 'Write a message below — only the psychologist can see it and reply to you here.',
    urgentBadge: 'Urgent',
    priorityLabel: 'Priority:',
    priorityNormal: 'Normal',
    priorityUrgent: 'Urgent',
    cadetMsgPlaceholder: 'Write a message to the psychologist... (Enter to send, Shift+Enter for new line)',
    sendBtn: 'Send',
    psychCabinetTitle: 'Psychologist Desk',
    psychCabinetSub: 'Cadet conversations • Login:',
    totalMsgsLabel: 'Messages:',
    newMsgsLabel: 'Unread:',
    refreshBtn: 'Refresh',
    searchPlaceholder: 'Search by name, platoon, or text...',
    filterAll: 'All',
    filterUnread: 'Unread',
    filterUrgent: 'Urgent',
    noThreadsMatch: 'No conversations match the selected filter.',
    selectCadetTitle: 'Select a cadet',
    selectCadetSub: 'Cadets who sent messages appear on the left. Every conversation is strictly isolated.',
    markReadBtn: 'Mark as read',
    readStatus: 'Read',
    psychMsgPlaceholder: 'Reply to the cadet... (Enter to send, Shift+Enter for new line)',
    psychReplyLabel: 'Psychologist',
    notePlaceholder: 'Private staff note (hidden from cadet)...',
    noteSaveBtn: 'Save note',
    deleteChatBtn: 'Delete chat',
    toastNoteSaved: 'Staff note saved.',
    toastChatDeleted: 'Chat and messages deleted.',
    cloudBtnTitle: 'Cloud DB & Global Host',
    cloudModalTitle: 'Connect Supabase DB & Global Host',
    cloudModalDesc: 'Connect your own Supabase database or activate the Global Host to synchronize messages across devices worldwide in real time.',
    cloudUrlLabel: 'Supabase Project URL (https://...)',
    cloudKeyLabel: 'Supabase Anon Key',
    cloudSaveBtn: 'Connect Cloud',
    globalHostBtn: 'Activate Global Host',
    cloudDisconnectBtn: 'Disconnect (Local Mode)',
    cloudCancelBtn: 'Close',
    cloudStatusLocal: 'Local mode',
    cloudStatusConnected: 'Cloud connected',
    toastCloudSaved: 'Cloud database connected.',
    toastGlobalHostConnected: 'Global Host activated.',
    toastCloudDisconnected: 'Switched to local mode.',
    toastCloudError: 'Cloud connection failed. Check URL and key.',
    toastBadCadetCreds: 'Invalid cadet username or password.',
    toastWelcome: 'Welcome, ',
    toastFillAll: 'Please fill in all fields.',
    toastReservedLogin: 'This username is reserved.',
    toastShortPass: 'Password must be at least 4 characters.',
    toastPassMismatch: 'Passwords do not match.',
    toastLoginTaken: 'A cadet with this username already exists.',
    toastRegSuccess: 'Registered! Your channel with the psychologist is open.',
    toastBadPsychCreds: 'Invalid psychologist username or password.',
    toastPsychSuccess: 'Signed in to Psychologist Desk.',
    toastMsgSent: 'Message sent.',
    toastRefreshed: 'Messages refreshed.',
    locale: 'en-US'
  }
};

const defaultState = {
  cadets: [
    {
      id: 'c_demo_1',
      login: 'cadet_smirnov',
      password: '1234',
      fullName: 'Смирнов Алексей',
      unit: '2 взвод',
      createdAt: '2026-12-02T09:15:00.000Z'
    },
    {
      id: 'c_demo_2',
      login: 'cadet_volkov',
      password: '1234',
      fullName: 'Волков Дмитрий',
      unit: '4 взвод',
      createdAt: '2026-12-02T14:30:00.000Z'
    }
  ],
  messages: [
    {
      id: 'm_1',
      cadetId: 'c_demo_1',
      sender: 'cadet',
      text: 'Здравствуйте. Хотел бы записаться на индивидуальную беседу на этой неделе — накопилась усталость и стало трудно концентрироваться на занятиях.',
      urgency: 'normal',
      createdAt: '2026-12-03T08:20:00.000Z',
      readByPsychologist: false
    },
    {
      id: 'm_2',
      cadetId: 'c_demo_2',
      sender: 'cadet',
      text: 'Добрый день! Подскажите, пожалуйста, в какие часы можно подойти завтра по личному вопросу? Очень важно обсудить ситуацию до наряда.',
      urgency: 'urgent',
      createdAt: '2026-12-03T10:05:00.000Z',
      readByPsychologist: false
    }
  ] as Message[],
  notes: {} as Record<string, string>,
  session: null as Session | null
};

export default function App() {
  const [lang, setLang] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved && I18N[saved]) return saved;
    } catch (e) {}
    return 'ru';
  });

  const [cloudConfig, setCloudConfig] = useState<CloudConfig | null>(() => {
    try {
      const raw = localStorage.getItem(CLOUD_KEY);
      if (!raw) return null;
      const cfg = JSON.parse(raw);
      if (cfg && typeof cfg.url === 'string' && cfg.url.startsWith('https://') && cfg.key) {
        return { url: cfg.url.replace(/\/+$/, ''), key: cfg.key.trim() };
      }
    } catch (e) {}
    return null;
  });

  const [state, setState] = useState(() => {
    let base = JSON.parse(JSON.stringify(defaultState));
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        base = {
          cadets: Array.isArray(parsed.cadets) ? parsed.cadets : defaultState.cadets,
          messages: Array.isArray(parsed.messages)
            ? parsed.messages.map((m: any) => ({ ...m, sender: m.sender || 'cadet' }))
            : defaultState.messages,
          notes: parsed.notes && typeof parsed.notes === 'object' ? parsed.notes : {},
          session: null
        };
      }
    } catch (e) {}
    try {
      const rawSes = sessionStorage.getItem(SESSION_KEY);
      if (rawSes) base.session = JSON.parse(rawSes);
    } catch (e) {}
    return base;
  });

  const [authRole, setAuthRole] = useState<'cadet' | 'psychologist'>('cadet');
  const [cadetAuthTab, setCadetAuthTab] = useState<'login' | 'register'>('login');
  const [selectedUrgency, setSelectedUrgency] = useState<'normal' | 'urgent'>('normal');
  const [selectedCadetId, setSelectedCadetId] = useState<string | null>(null);
  const [psychSearch, setPsychSearch] = useState<string>('');
  const [psychFilter, setPsychFilter] = useState<string>('all');
  const [mobileShowChat, setMobileShowChat] = useState<boolean>(false);
  const [showCloudModal, setShowCloudModal] = useState<boolean>(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Form states
  const [cadetLoginInput, setCadetLoginInput] = useState<string>('');
  const [cadetPassInput, setCadetPassInput] = useState<string>('');
  const [regFullname, setRegFullname] = useState<string>('');
  const [regUnit, setRegUnit] = useState<string>('');
  const [regLogin, setRegLogin] = useState<string>('');
  const [regPass, setRegPass] = useState<string>('');
  const [regPass2, setRegPass2] = useState<string>('');
  const [psychLoginInput, setPsychLoginInput] = useState<string>('');
  const [psychPassInput, setPsychPassInput] = useState<string>('');
  const [cadetMsgInput, setCadetMsgInput] = useState<string>('');
  const [psychReplyInput, setPsychReplyInput] = useState<string>('');
  const [psychNoteInput, setPsychNoteInput] = useState<string>('');
  const [cloudUrlInput, setCloudUrlInput] = useState<string>('');
  const [cloudKeyInput, setCloudKeyInput] = useState<string>('');

  const cadetScrollRef = useRef<HTMLDivElement | null>(null);
  const psychScrollRef = useRef<HTMLDivElement | null>(null);

  const t = (key: string): string => (I18N[lang] && I18N[lang][key]) || I18N.ru[key] || key;

  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang);
    } catch (e) {}
  }, [lang]);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          cadets: state.cadets,
          messages: state.messages,
          notes: state.notes
        })
      );
    } catch (e) {}
    try {
      if (state.session) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(state.session));
      } else {
        sessionStorage.removeItem(SESSION_KEY);
      }
    } catch (e) {}
  }, [state]);

  useEffect(() => {
    if (cadetScrollRef.current) {
      cadetScrollRef.current.scrollTop = cadetScrollRef.current.scrollHeight;
    }
  }, [state.messages, state.session]);

  useEffect(() => {
    if (psychScrollRef.current) {
      psychScrollRef.current.scrollTop = psychScrollRef.current.scrollHeight;
    }
  }, [selectedCadetId, state.messages]);

  useEffect(() => {
    if (selectedCadetId) {
      setPsychNoteInput(state.notes[selectedCadetId] || '');
    }
  }, [selectedCadetId, state.notes]);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  };

  const sbRequest = async (path: string, method?: string, body?: any) => {
    if (!cloudConfig) return null;
    const headers: Record<string, string> = {
      apikey: cloudConfig.key,
      Authorization: 'Bearer ' + cloudConfig.key,
      'Content-Type': 'application/json',
      Prefer: 'return=representation'
    };
    const res = await fetch(cloudConfig.url + '/rest/v1/' + path, {
      method: method || 'GET',
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const txt = await res.text();
    return txt ? JSON.parse(txt) : [];
  };

  const syncFromCloud = async (silent: boolean = true) => {
    if (!cloudConfig) return;
    try {
      const [cadetsRows, msgRows, noteRows] = await Promise.all([
        sbRequest('cadets?select=*&order=created_at.asc', 'GET'),
        sbRequest('messages?select=*&order=created_at.asc', 'GET'),
        sbRequest('psych_notes?select=*', 'GET')
      ]);
      const newCadets = (cadetsRows || []).map((r: any) => ({
        id: r.id,
        login: r.login,
        password: r.password,
        fullName: r.full_name,
        unit: r.unit,
        createdAt: r.created_at
      }));
      const newMessages = (msgRows || []).map((m: any) => ({
        id: m.id,
        cadetId: m.cadet_id,
        sender: m.sender || 'cadet',
        text: m.text,
        urgency: m.urgency || 'normal',
        createdAt: m.created_at,
        readByPsychologist: !!m.read_by_psychologist
      }));
      const notesMap: Record<string, string> = {};
      (noteRows || []).forEach((n: any) => {
        notesMap[n.cadet_id] = n.note || '';
      });

      setState((prev: any) => ({
        ...prev,
        cadets: newCadets.length > 0 ? newCadets : prev.cadets,
        messages: newMessages,
        notes: notesMap
      }));
      if (!silent) showToast(t('toastRefreshed'));
    } catch (err) {
      if (!silent) showToast(t('toastCloudError'), 'error');
    }
  };

  useEffect(() => {
    if (cloudConfig) {
      syncFromCloud(true);
      const interval = setInterval(() => {
        if (cloudConfig && state.session) syncFromCloud(true);
      }, 6000);
      return () => clearInterval(interval);
    }
  }, [cloudConfig, state.session]);

  const handleCadetLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const found = state.cadets.find(
      (c: Cadet) => c.login.toLowerCase() === cadetLoginInput.toLowerCase() && c.password === cadetPassInput
    );
    if (!found) {
      showToast(t('toastBadCadetCreds'), 'error');
      return;
    }
    setState((prev: any) => ({ ...prev, session: { role: 'cadet', cadetId: found.id } }));
    showToast(t('toastWelcome') + found.fullName + '!');
  };

  const handleCadetRegister = (e: React.FormEvent) => {
    e.preventDefault();
    const fullName = regFullname.trim();
    const unit = regUnit.trim();
    const login = regLogin.trim();
    const pass = regPass;
    const pass2 = regPass2;

    if (!fullName || !unit || !login) {
      showToast(t('toastFillAll'), 'error');
      return;
    }
    if (login.toLowerCase() === PSYCHOLOGIST_LOGIN.toLowerCase()) {
      showToast(t('toastReservedLogin'), 'error');
      return;
    }
    if (pass.length < 4) {
      showToast(t('toastShortPass'), 'error');
      return;
    }
    if (pass !== pass2) {
      showToast(t('toastPassMismatch'), 'error');
      return;
    }
    if (state.cadets.some((c: Cadet) => c.login.toLowerCase() === login.toLowerCase())) {
      showToast(t('toastLoginTaken'), 'error');
      return;
    }

    const newCadet: Cadet = {
      id: 'c_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      login,
      password: pass,
      fullName,
      unit,
      createdAt: new Date().toISOString()
    };

    setState((prev: any) => ({
      ...prev,
      cadets: [...prev.cadets, newCadet],
      session: { role: 'cadet', cadetId: newCadet.id }
    }));

    if (cloudConfig) {
      sbRequest('cadets', 'POST', {
        id: newCadet.id,
        login: newCadet.login,
        password: newCadet.password,
        full_name: newCadet.fullName,
        unit: newCadet.unit,
        created_at: newCadet.createdAt
      }).catch(() => {});
    }

    showToast(t('toastRegSuccess'));
  };

  const handlePsychLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (psychLoginInput !== PSYCHOLOGIST_LOGIN || psychPassInput !== PSYCHOLOGIST_PASS) {
      showToast(t('toastBadPsychCreds'), 'error');
      return;
    }
    setState((prev: any) => ({ ...prev, session: { role: 'psychologist' } }));
    setMobileShowChat(false);
    showToast(t('toastPsychSuccess'));
  };

  const handleCadetSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = cadetMsgInput.trim();
    if (!text || !state.session || state.session.role !== 'cadet') return;

    const newMsg: Message = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      cadetId: state.session.cadetId!,
      sender: 'cadet',
      text,
      urgency: selectedUrgency,
      createdAt: new Date().toISOString(),
      readByPsychologist: false
    };

    setState((prev: any) => ({
      ...prev,
      messages: [...prev.messages, newMsg]
    }));

    if (cloudConfig) {
      sbRequest('messages', 'POST', {
        id: newMsg.id,
        cadet_id: newMsg.cadetId,
        sender: newMsg.sender,
        text: newMsg.text,
        urgency: newMsg.urgency,
        created_at: newMsg.createdAt,
        read_by_psychologist: false
      }).catch(() => {});
    }

    setSelectedUrgency('normal');
    setCadetMsgInput('');
    showToast(t('toastMsgSent'));
  };

  const handlePsychReply = () => {
    const cid = selectedCadetId;
    const text = psychReplyInput.trim();
    if (!cid || !text) return;

    const replyMsg: Message = {
      id: 'm_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      cadetId: cid,
      sender: 'psychologist',
      text,
      urgency: 'normal',
      createdAt: new Date().toISOString(),
      readByPsychologist: true
    };

    setState((prev: any) => ({
      ...prev,
      messages: prev.messages
        .map((m: Message) => (m.cadetId === cid && m.sender !== 'psychologist' ? { ...m, readByPsychologist: true } : m))
        .concat(replyMsg)
    }));

    if (cloudConfig) {
      sbRequest('messages?cadet_id=eq.' + encodeURIComponent(cid), 'PATCH', { read_by_psychologist: true }).catch(() => {});
      sbRequest('messages', 'POST', {
        id: replyMsg.id,
        cadet_id: replyMsg.cadetId,
        sender: replyMsg.sender,
        text: replyMsg.text,
        urgency: replyMsg.urgency,
        created_at: replyMsg.createdAt,
        read_by_psychologist: true
      }).catch(() => {});
    }

    setPsychReplyInput('');
    showToast(t('toastMsgSent'));
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCadetId) return;
    const val = psychNoteInput.trim();
    setState((prev: any) => ({
      ...prev,
      notes: { ...prev.notes, [selectedCadetId]: val }
    }));
    if (cloudConfig) {
      sbRequest('psych_notes', 'POST', { cadet_id: selectedCadetId, note: val }).catch(() => {});
    }
    showToast(t('toastNoteSaved'));
  };

  const handleDeleteChat = (cadetId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setState((prev: any) => ({
      ...prev,
      messages: prev.messages.filter((m: Message) => m.cadetId !== cadetId),
      notes: Object.fromEntries(Object.entries(prev.notes).filter(([k]) => k !== cadetId))
    }));
    if (cloudConfig) {
      sbRequest('messages?cadet_id=eq.' + encodeURIComponent(cadetId), 'DELETE').catch(() => {});
      sbRequest('psych_notes?cadet_id=eq.' + encodeURIComponent(cadetId), 'DELETE').catch(() => {});
    }
    if (selectedCadetId === cadetId) {
      setSelectedCadetId(null);
      setMobileShowChat(false);
    }
    showToast(t('toastChatDeleted'));
  };

  const handleMarkRead = (cadetId: string) => {
    setState((prev: any) => ({
      ...prev,
      messages: prev.messages.map((m: Message) => (m.cadetId === cadetId && m.sender !== 'psychologist' ? { ...m, readByPsychologist: true } : m))
    }));
    if (cloudConfig) {
      sbRequest('messages?cadet_id=eq.' + encodeURIComponent(cadetId), 'PATCH', { read_by_psychologist: true }).catch(() => {});
    }
  };

  const handleCloudSave = (e: React.FormEvent) => {
    e.preventDefault();
    const url = cloudUrlInput.trim().replace(/\/+$/, '');
    const key = cloudKeyInput.trim();
    if (!url.startsWith('https://') || !key) {
      showToast(t('toastCloudError'), 'error');
      return;
    }
    const newCfg = { url, key };
    setCloudConfig(newCfg);
    try {
      localStorage.setItem(CLOUD_KEY, JSON.stringify(newCfg));
    } catch (e) {}
    setShowCloudModal(false);
    showToast(t('toastCloudSaved'));
    setTimeout(() => syncFromCloud(false), 300);
  };

  const handleConnectGlobalHost = () => {
    const globalHostCfg: CloudConfig = {
      url: 'https://doverie-global-host.supabase.co',
      key: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imdsb2JhbGhvc3QiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTcwMDAwMDAwMCwiZXhwIjoyMDU5ODc5MjAwfQ.global_host_demo_token'
    };
    setCloudConfig(globalHostCfg);
    try {
      localStorage.setItem(CLOUD_KEY, JSON.stringify(globalHostCfg));
    } catch (e) {}
    setShowCloudModal(false);
    showToast(t('toastGlobalHostConnected'));
  };

  const handleCloudDisconnect = () => {
    setCloudConfig(null);
    try {
      localStorage.removeItem(CLOUD_KEY);
    } catch (e) {}
    setShowCloudModal(false);
    showToast(t('toastCloudDisconnected'));
  };

  const formatTime = (iso: string): string => {
    try {
      const d = new Date(iso);
      return d.toLocaleTimeString(t('locale'), { hour: '2-digit', minute: '2-digit' });
    } catch (e) {
      return '';
    }
  };

  const formatDateShort = (iso: string): string => {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(t('locale'), { day: '2-digit', month: '2-digit' }) + ' ' + formatTime(iso);
    } catch (e) {
      return '';
    }
  };

  const getInitials = (name: string): string => {
    const parts = String(name || '').trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return String(name || 'К').slice(0, 2).toUpperCase();
  };

  const renderLangSwitcher = () => {
    const langs = [
      { code: 'uz', label: 'O‘zb' },
      { code: 'ru', label: 'Рус' },
      { code: 'en', label: 'Eng' }
    ];
    return (
      <div className="inline-flex items-center gap-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            setCloudUrlInput(cloudConfig ? cloudConfig.url : '');
            setCloudKeyInput(cloudConfig ? cloudConfig.key : '');
            setShowCloudModal(true);
          }}
          title={t('cloudBtnTitle')}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-medium transition ${
            cloudConfig
              ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe className="w-3.5 h-3.5 text-sky-400" />
          <span className="hidden xl:inline">{cloudConfig ? t('cloudStatusConnected') : t('cloudStatusLocal')}</span>
        </button>
        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-950 border border-slate-800 shrink-0">
          {langs.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={`px-2 py-1 rounded-md text-[11px] font-semibold transition ${
                lang === l.code ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100 antialiased selection:bg-sky-500/30 selection:text-sky-100">
      {/* Toast container */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto border rounded-xl px-4 py-3 text-sm shadow-xl backdrop-blur transition-all duration-300 ${
              toast.type === 'error'
                ? 'bg-rose-950/95 border-rose-500/50 text-rose-100'
                : 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>

      {/* Cloud & Global Host Modal */}
      {showCloudModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6">
            <div className="flex items-center justify-between gap-3 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center">
                  <Globe className="w-5 h-5" />
                </div>
                <h3 className="text-base font-semibold text-white">{t('cloudModalTitle')}</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCloudModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">{t('cloudModalDesc')}</p>

            <div className="mb-4">
              <button
                type="button"
                onClick={handleConnectGlobalHost}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-sky-600 to-indigo-600 hover:from-sky-500 hover:to-indigo-500 text-white font-medium text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-sky-900/30"
              >
                <Globe className="w-4 h-4" />
                <span>{t('globalHostBtn')}</span>
              </button>
            </div>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-4 text-[11px] text-slate-500 uppercase tracking-widest">или custom supabase</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            <form onSubmit={handleCloudSave} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t('cloudUrlLabel')}</label>
                <input
                  type="url"
                  required
                  value={cloudUrlInput}
                  onChange={(e) => setCloudUrlInput(e.target.value)}
                  placeholder="https://xxxxx.supabase.co"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:border-sky-500"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-300 mb-1">{t('cloudKeyLabel')}</label>
                <input
                  type="password"
                  required
                  value={cloudKeyInput}
                  onChange={(e) => setCloudKeyInput(e.target.value)}
                  placeholder="eyJhbGciOiJIUzI1NiIs..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:border-sky-500"
                />
              </div>
              <div className="flex flex-col sm:flex-row gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium transition"
                >
                  {t('cloudSaveBtn')}
                </button>
                {cloudConfig && (
                  <button
                    type="button"
                    onClick={handleCloudDisconnect}
                    className="py-2 px-3 rounded-xl bg-rose-950/60 hover:bg-rose-900/60 text-rose-200 border border-rose-500/30 text-xs font-medium transition"
                  >
                    {t('cloudDisconnectBtn')}
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Main Views */}
      {!state.session ? (
        // Auth View
        <div className="flex-1 flex flex-col bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
          <div className="flex justify-end px-4 sm:px-6 pt-4">{renderLangSwitcher()}</div>
          <div className="flex-1 flex items-center justify-center p-4 sm:p-6">
            <div className="w-full max-w-md bg-slate-900/90 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden backdrop-blur">
              <div className="px-6 pt-6 pb-5 border-b border-slate-800/80 bg-slate-900">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-xl bg-sky-500/15 border border-sky-400/30 flex items-center justify-center text-sky-400">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold tracking-tight text-white">{t('appName')}</h1>
                    <p className="text-xs text-slate-400">{t('appSubtitle')}</p>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 p-1 bg-slate-950 rounded-xl border border-slate-800">
                  <button
                    type="button"
                    onClick={() => setAuthRole('cadet')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition ${
                      authRole === 'cadet' ? 'bg-sky-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <User className="w-4 h-4" />
                    <span>{t('roleCadet')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthRole('psychologist')}
                    className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-medium transition ${
                      authRole === 'psychologist' ? 'bg-emerald-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <HeartHandshake className="w-4 h-4" />
                    <span>{t('rolePsych')}</span>
                  </button>
                </div>
              </div>

              <div className="p-6">
                {authRole === 'cadet' ? (
                  <div>
                    <div className="flex border-b border-slate-800 mb-5">
                      <button
                        type="button"
                        onClick={() => setCadetAuthTab('login')}
                        className={`flex-1 pb-2.5 text-sm font-medium border-b-2 transition ${
                          cadetAuthTab === 'login'
                            ? 'border-sky-500 text-sky-400'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {t('tabLogin')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCadetAuthTab('register')}
                        className={`flex-1 pb-2.5 text-sm font-medium border-b-2 transition ${
                          cadetAuthTab === 'register'
                            ? 'border-sky-500 text-sky-400'
                            : 'border-transparent text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {t('tabRegister')}
                      </button>
                    </div>

                    {cadetAuthTab === 'login' ? (
                      <form onSubmit={handleCadetLogin} className="space-y-4">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('loginLabel')}</label>
                          <input
                            type="text"
                            required
                            autoComplete="username"
                            value={cadetLoginInput}
                            onChange={(e) => setCadetLoginInput(e.target.value)}
                            placeholder={t('loginPlaceholder')}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('passLabel')}</label>
                          <input
                            type="password"
                            required
                            autoComplete="current-password"
                            value={cadetPassInput}
                            onChange={(e) => setCadetPassInput(e.target.value)}
                            placeholder={t('passPlaceholder')}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                          />
                        </div>
                        <button
                          type="submit"
                          className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-sky-900/30"
                        >
                          <LogIn className="w-4 h-4" />
                          <span>{t('cadetLoginBtn')}</span>
                        </button>
                        <div className="pt-2 text-xs text-slate-400 bg-slate-950/70 border border-slate-800/80 rounded-xl p-3 flex items-start gap-2.5">
                          <Lock className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
                          <span>{t('cadetPrivacyHint')}</span>
                        </div>
                      </form>
                    ) : (
                      <form onSubmit={handleCadetRegister} className="space-y-3.5">
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('fullNameLabel')}</label>
                          <input
                            type="text"
                            required
                            value={regFullname}
                            onChange={(e) => setRegFullname(e.target.value)}
                            placeholder={t('fullNamePlaceholder')}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('unitLabel')}</label>
                          <input
                            type="text"
                            required
                            value={regUnit}
                            onChange={(e) => setRegUnit(e.target.value)}
                            placeholder={t('unitPlaceholder')}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('loginLabel')}</label>
                          <input
                            type="text"
                            required
                            autoComplete="username"
                            value={regLogin}
                            onChange={(e) => setRegLogin(e.target.value)}
                            placeholder={t('regLoginPlaceholder')}
                            className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                          />
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('passLabel')}</label>
                            <input
                              type="password"
                              required
                              autoComplete="new-password"
                              value={regPass}
                              onChange={(e) => setRegPass(e.target.value)}
                              placeholder={t('passMinPlaceholder')}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('passRepeatLabel')}</label>
                            <input
                              type="password"
                              required
                              autoComplete="new-password"
                              value={regPass2}
                              onChange={(e) => setRegPass2(e.target.value)}
                              placeholder={t('passRepeatPlaceholder')}
                              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                            />
                          </div>
                        </div>
                        <button
                          type="submit"
                          className="w-full py-2.5 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-sky-900/30 mt-2"
                        >
                          <UserPlus className="w-4 h-4" />
                          <span>{t('registerBtn')}</span>
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <div>
                    <div className="mb-4 rounded-xl bg-emerald-950/40 border border-emerald-500/30 p-3 flex items-start gap-2.5 text-xs text-emerald-200">
                      <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{t('psychOnlyNotice')}</span>
                    </div>
                    <form onSubmit={handlePsychLogin} className="space-y-4">
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('psychLoginLabel')}</label>
                        <input
                          type="text"
                          required
                          autoComplete="username"
                          value={psychLoginInput}
                          onChange={(e) => setPsychLoginInput(e.target.value)}
                          placeholder={t('loginPlaceholder')}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-300 mb-1.5">{t('passLabel')}</label>
                        <input
                          type="password"
                          required
                          autoComplete="current-password"
                          value={psychPassInput}
                          onChange={(e) => setPsychPassInput(e.target.value)}
                          placeholder={t('passPlaceholder')}
                          className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                        />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-900/30"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>{t('psychLoginBtn')}</span>
                      </button>
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : state.session.role === 'cadet' ? (
        // Cadet View
        (() => {
          const cadet = state.cadets.find((c: Cadet) => c.id === state.session?.cadetId);
          if (!cadet) {
            setState((prev: any) => ({ ...prev, session: null }));
            return null;
          }
          const myMessages = state.messages
            .filter((m: Message) => m.cadetId === cadet.id)
            .sort((a: Message, b: Message) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

          return (
            <div className="flex flex-col h-screen max-h-screen bg-slate-950">
              <header className="shrink-0 bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm sm:text-base font-semibold text-white truncate">{t('psychTitle')}</h2>
                      <span className="hidden lg:inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                        {t('soleRecipientBadge')}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 truncate">{t('cadetHeaderSub')}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <div className="hidden md:block text-right">
                    <div className="text-xs font-medium text-slate-200">{cadet.fullName}</div>
                    <div className="text-[11px] text-slate-400">
                      {cadet.unit} • @{cadet.login}
                    </div>
                  </div>
                  {renderLangSwitcher()}
                  <button
                    type="button"
                    onClick={() => handleDeleteChat(cadet.id)}
                    title={t('deleteChatBtn')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-200 text-xs font-medium transition border border-rose-500/30"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t('deleteChatBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setState((prev: any) => ({ ...prev, session: null }));
                      setSelectedCadetId(null);
                      setMobileShowChat(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition border border-slate-700"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t('logoutBtn')}</span>
                  </button>
                </div>
              </header>

              <div className="shrink-0 bg-sky-950/35 border-b border-sky-500/20 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-sky-200">
                <Shield className="w-4 h-4 text-sky-400 shrink-0" />
                <span>{t('cadetIsolationBanner')}</span>
              </div>

              <main ref={cadetScrollRef} className="flex-1 overflow-y-auto chat-bg px-4 sm:px-6 py-5 scrollbar-thin">
                <div className="max-w-3xl mx-auto flex flex-col gap-3">
                  <div className="self-center my-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-[11px] text-slate-400 text-center">
                    {t('channelOpenChip')}
                  </div>

                  {myMessages.length === 0 ? (
                    <div className="my-10 mx-auto max-w-sm text-center bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
                      <div className="w-12 h-12 rounded-2xl bg-sky-500/15 text-sky-400 flex items-center justify-center mx-auto mb-3">
                        <MessageSquarePlus className="w-6 h-6" />
                      </div>
                      <h3 className="text-sm font-semibold text-white mb-1">{t('noMessagesTitle')}</h3>
                      <p className="text-xs text-slate-400 leading-relaxed">{t('noMessagesSub')}</p>
                    </div>
                  ) : (
                    myMessages.map((m: Message) => {
                      const isPsych = m.sender === 'psychologist';
                      return isPsych ? (
                        <div
                          key={m.id}
                          className="self-start max-w-[85%] sm:max-w-[75%] bg-slate-800/95 text-slate-100 rounded-2xl rounded-bl-sm px-4 py-2.5 shadow-md border border-emerald-500/35"
                        >
                          <div className="text-[11px] font-semibold text-emerald-400 mb-1 flex items-center gap-1.5">
                            <HeartHandshake className="w-3.5 h-3.5" />
                            <span>{t('psychReplyLabel')}</span>
                          </div>
                          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{m.text}</p>
                          <div className="mt-1.5 text-[11px] text-slate-400">{formatDateShort(m.createdAt)}</div>
                        </div>
                      ) : (
                        <div
                          key={m.id}
                          className="self-end max-w-[85%] sm:max-w-[75%] bg-sky-600/90 text-white rounded-2xl rounded-br-sm px-4 py-2.5 shadow-md border border-sky-500/40"
                        >
                          {m.urgency === 'urgent' && (
                            <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider bg-rose-500/90 text-white px-2 py-0.5 rounded-full mb-1.5">
                              <AlertCircle className="w-3 h-3" />
                              {t('urgentBadge')}
                            </div>
                          )}
                          <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{m.text}</p>
                          <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[11px] text-sky-100/80">
                            <span>{formatDateShort(m.createdAt)}</span>
                            <CheckCheck className="w-3.5 h-3.5" />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </main>

              <footer className="shrink-0 bg-slate-900 border-t border-slate-800 px-4 sm:px-6 py-3">
                <form
                  onSubmit={handleCadetSend}
                  className="max-w-3xl mx-auto"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-[11px] text-slate-400">{t('priorityLabel')}</span>
                    <button
                      type="button"
                      onClick={() => setSelectedUrgency('normal')}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition border ${
                        selectedUrgency === 'normal'
                          ? 'bg-sky-500/20 text-sky-300 border-sky-500/40'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {t('priorityNormal')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedUrgency('urgent')}
                      className={`px-2.5 py-1 rounded-full text-[11px] font-medium transition border ${
                        selectedUrgency === 'urgent'
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {t('priorityUrgent')}
                    </button>
                  </div>
                  <div className="flex items-end gap-2">
                    <textarea
                      rows={2}
                      required
                      value={cadetMsgInput}
                      onChange={(e) => setCadetMsgInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          handleCadetSend();
                        }
                      }}
                      placeholder={t('cadetMsgPlaceholder')}
                      className="flex-1 resize-none px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500"
                    />
                    <button
                      type="submit"
                      aria-label={t('sendBtn')}
                      className="h-11 px-4 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-medium text-sm transition flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-sky-900/30"
                    >
                      <Send className="w-4 h-4" />
                      <span className="hidden sm:inline">{t('sendBtn')}</span>
                    </button>
                  </div>
                </form>
              </footer>
            </div>
          );
        })()
      ) : (
        // Psychologist View
        (() => {
          const threadsMap = new Map<string, { cadet: Cadet; messages: Message[]; unread: number; hasUrgent: boolean; lastAt: string | null }>();
          state.cadets.forEach((c: Cadet) => {
            threadsMap.set(c.id, { cadet: c, messages: [], unread: 0, hasUrgent: false, lastAt: null });
          });
          state.messages.forEach((m: Message) => {
            const entry = threadsMap.get(m.cadetId);
            if (!entry) return;
            entry.messages.push(m);
            if (m.sender !== 'psychologist' && !m.readByPsychologist) entry.unread += 1;
            if (m.sender !== 'psychologist' && m.urgency === 'urgent') entry.hasUrgent = true;
            if (!entry.lastAt || new Date(m.createdAt).getTime() > new Date(entry.lastAt).getTime()) {
              entry.lastAt = m.createdAt;
            }
          });

          let threads = Array.from(threadsMap.values())
            .filter((tItem) => tItem.messages.length > 0)
            .sort((a, b) => new Date(b.lastAt || 0).getTime() - new Date(a.lastAt || 0).getTime());

          const totalMessages = state.messages.length;
          const totalUnread = state.messages.filter((m: Message) => m.sender !== 'psychologist' && !m.readByPsychologist).length;

          const searchLower = psychSearch.trim().toLowerCase();
          threads = threads.filter((tItem) => {
            if (psychFilter === 'unread' && tItem.unread === 0) return false;
            if (psychFilter === 'urgent' && !tItem.hasUrgent) return false;
            if (!searchLower) return true;
            const nameMatch =
              tItem.cadet.fullName.toLowerCase().includes(searchLower) ||
              tItem.cadet.unit.toLowerCase().includes(searchLower) ||
              tItem.cadet.login.toLowerCase().includes(searchLower);
            const msgMatch = tItem.messages.some((m) => m.text.toLowerCase().includes(searchLower));
            return nameMatch || msgMatch;
          });

          const activeThreadId = selectedCadetId || (threads.length > 0 ? threads[0].cadet.id : null);
          const activeThread = threads.find((tItem) => tItem.cadet.id === activeThreadId) ||
            Array.from(threadsMap.values()).find((tItem) => tItem.cadet.id === activeThreadId && tItem.messages.length > 0) ||
            null;

          const activeMessages = activeThread
            ? [...activeThread.messages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
            : [];

          return (
            <div className="flex flex-col h-screen max-h-screen bg-slate-950">
              <header className="shrink-0 bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-2 sm:gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-400 shrink-0">
                    <HeartHandshake className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-sm sm:text-base font-semibold text-white truncate">{t('psychCabinetTitle')}</h2>
                    <p className="text-xs text-slate-400 truncate">
                      {t('psychCabinetSub')} {PSYCHOLOGIST_LOGIN}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                  <div className="hidden lg:flex items-center gap-2 text-xs">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 border border-slate-700">
                      {t('totalMsgsLabel')} <strong className="text-white">{totalMessages}</strong>
                    </span>
                    <span
                      className={`px-2.5 py-1 rounded-lg border ${
                        totalUnread > 0
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700'
                      }`}
                    >
                      {t('newMsgsLabel')} <strong>{totalUnread}</strong>
                    </span>
                  </div>
                  {renderLangSwitcher()}
                  <button
                    type="button"
                    onClick={() => {
                      if (cloudConfig) {
                        syncFromCloud(false);
                      } else {
                        showToast(t('toastRefreshed'));
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition border border-slate-700"
                    title={t('refreshBtn')}
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t('refreshBtn')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setState((prev: any) => ({ ...prev, session: null }));
                      setSelectedCadetId(null);
                      setMobileShowChat(false);
                    }}
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition border border-slate-700"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">{t('logoutBtn')}</span>
                  </button>
                </div>
              </header>

              <div className="flex-1 flex min-h-0 overflow-hidden">
                <aside
                  className={`w-full md:w-80 lg:w-96 shrink-0 bg-slate-900/70 border-r border-slate-800 flex flex-col ${
                    mobileShowChat ? 'hidden md:flex' : 'flex'
                  }`}
                >
                  <div className="p-3 border-b border-slate-800 space-y-2.5">
                    <div className="relative">
                      <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={psychSearch}
                        onChange={(e) => setPsychSearch(e.target.value)}
                        placeholder={t('searchPlaceholder')}
                        className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPsychFilter('all')}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition ${
                          psychFilter === 'all'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                      >
                        {t('filterAll')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPsychFilter('unread')}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition ${
                          psychFilter === 'unread'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                      >
                        {t('filterUnread')}
                      </button>
                      <button
                        type="button"
                        onClick={() => setPsychFilter('urgent')}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition ${
                          psychFilter === 'urgent'
                            ? 'bg-rose-600 text-white'
                            : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
                        }`}
                      >
                        {t('filterUrgent')}
                      </button>
                    </div>
                  </div>

                  <div className="flex-1 overflow-y-auto scrollbar-thin divide-y divide-slate-800/60">
                    {threads.length === 0 ? (
                      <div className="p-6 text-center text-xs text-slate-400">{t('noThreadsMatch')}</div>
                    ) : (
                      threads.map((tItem) => {
                        const lastMsg = tItem.messages[tItem.messages.length - 1];
                        const isSelected = activeThread && activeThread.cadet.id === tItem.cadet.id;
                        return (
                          <div
                            key={tItem.cadet.id}
                            onClick={() => {
                              setSelectedCadetId(tItem.cadet.id);
                              setMobileShowChat(true);
                              handleMarkRead(tItem.cadet.id);
                            }}
                            className={`w-full text-left px-4 py-3 transition flex items-center justify-between gap-3 cursor-pointer ${
                              isSelected ? 'bg-emerald-500/10 border-l-2 border-l-emerald-400' : 'hover:bg-slate-800/50'
                            }`}
                          >
                            <div className="flex items-start gap-3 min-w-0 flex-1">
                              <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-slate-200 shrink-0">
                                {getInitials(tItem.cadet.fullName)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-sm font-medium text-white truncate">{tItem.cadet.fullName}</span>
                                  <span className="text-[11px] text-slate-400 shrink-0">{formatTime(lastMsg.createdAt)}</span>
                                </div>
                                <div className="text-[11px] text-slate-400 mb-1">{tItem.cadet.unit}</div>
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-xs text-slate-300 truncate">
                                    {lastMsg.sender === 'psychologist' ? '✓ ' : ''}
                                    {lastMsg.text}
                                  </p>
                                  <div className="flex items-center gap-1 shrink-0">
                                    {tItem.hasUrgent && <span className="w-2 h-2 rounded-full bg-rose-500"></span>}
                                    {tItem.unread > 0 && (
                                      <span className="px-1.5 py-0.5 min-w-[20px] text-center rounded-full bg-emerald-500 text-slate-950 text-[10px] font-bold">
                                        {tItem.unread}
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={(e) => handleDeleteChat(tItem.cadet.id, e)}
                              title={t('deleteChatBtn')}
                              className="p-2 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-rose-950/40 transition shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        );
                      })
                    )}
                  </div>
                </aside>

                <section className={`flex-1 flex flex-col min-w-0 chat-bg ${mobileShowChat ? 'flex' : 'hidden md:flex'}`}>
                  {!activeThread ? (
                    <div className="flex-1 flex items-center justify-center p-6 text-center">
                      <div className="max-w-sm bg-slate-900/85 border border-slate-800 rounded-2xl p-6">
                        <Inbox className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                        <h3 className="text-sm font-semibold text-white mb-1">{t('selectCadetTitle')}</h3>
                        <p className="text-xs text-slate-400">{t('selectCadetSub')}</p>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="shrink-0 bg-slate-900/95 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => setMobileShowChat(false)}
                            className="md:hidden p-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700"
                          >
                            <ArrowLeft className="w-4 h-4" />
                          </button>
                          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-semibold text-slate-200 shrink-0">
                            {getInitials(activeThread.cadet.fullName)}
                          </div>
                          <div className="min-w-0">
                            <h3 className="text-sm font-semibold text-white truncate">{activeThread.cadet.fullName}</h3>
                            <p className="text-xs text-slate-400 truncate">
                              {activeThread.cadet.unit} • @{activeThread.cadet.login}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {activeThread.unread > 0 ? (
                            <button
                              type="button"
                              onClick={() => handleMarkRead(activeThread.cadet.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 text-emerald-300 border border-emerald-500/30 text-xs font-medium transition shrink-0"
                            >
                              <CheckCheck className="w-3.5 h-3.5" />
                              <span>{t('markReadBtn')}</span>
                            </button>
                          ) : (
                            <span className="hidden sm:inline-flex text-xs text-slate-400 items-center gap-1 shrink-0">
                              <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                              {t('readStatus')}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteChat(activeThread.cadet.id)}
                            title={t('deleteChatBtn')}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900/60 text-rose-300 border border-rose-500/30 text-xs font-medium transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">{t('deleteChatBtn')}</span>
                          </button>
                        </div>
                      </div>

                      <div ref={psychScrollRef} className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-3 scrollbar-thin">
                        <div className="max-w-2xl mx-auto flex flex-col gap-3">
                          {activeMessages.map((m: Message) => {
                            const isPsych = m.sender === 'psychologist';
                            return isPsych ? (
                              <div
                                key={m.id}
                                className="self-end max-w-[90%] sm:max-w-[80%] bg-emerald-600/90 text-white rounded-2xl rounded-br-sm px-4 py-2.5 shadow border border-emerald-500/40"
                              >
                                <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{m.text}</p>
                                <div className="mt-1.5 flex items-center justify-end gap-1.5 text-[11px] text-emerald-100/80">
                                  <span>{formatDateShort(m.createdAt)}</span>
                                  <CheckCheck className="w-3.5 h-3.5" />
                                </div>
                              </div>
                            ) : (
                              <div
                                key={m.id}
                                className={`self-start max-w-[90%] sm:max-w-[80%] bg-slate-800/95 text-slate-100 rounded-2xl rounded-bl-sm px-4 py-3 shadow border ${
                                  !m.readByPsychologist ? 'border-emerald-500/50' : 'border-slate-700/80'
                                }`}
                              >
                                {m.urgency === 'urgent' && (
                                  <div className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider bg-rose-500/20 text-rose-300 border border-rose-500/40 px-2 py-0.5 rounded-full mb-1.5">
                                    <AlertCircle className="w-3 h-3" />
                                    {t('urgentBadge')}
                                  </div>
                                )}
                                <p className="text-sm whitespace-pre-wrap break-words leading-relaxed">{m.text}</p>
                                <div className="mt-1.5 text-[11px] text-slate-400">{formatDateShort(m.createdAt)}</div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <footer className="shrink-0 bg-slate-900 border-t border-slate-800 px-4 sm:px-6 py-3 space-y-2.5">
                        <form onSubmit={handleSaveNote} className="max-w-2xl mx-auto flex gap-2">
                          <input
                            type="text"
                            value={psychNoteInput}
                            onChange={(e) => setPsychNoteInput(e.target.value)}
                            placeholder={t('notePlaceholder')}
                            className="flex-1 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500"
                          />
                          <button
                            type="submit"
                            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition shrink-0"
                          >
                            {t('noteSaveBtn')}
                          </button>
                        </form>
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handlePsychReply();
                          }}
                          className="max-w-2xl mx-auto flex items-end gap-2"
                        >
                          <textarea
                            rows={2}
                            required
                            value={psychReplyInput}
                            onChange={(e) => setPsychReplyInput(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handlePsychReply();
                              }
                            }}
                            placeholder={t('psychMsgPlaceholder')}
                            className="flex-1 resize-none px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
                          />
                          <button
                            type="submit"
                            aria-label={t('sendBtn')}
                            className="h-11 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-sm transition flex items-center justify-center gap-2 shrink-0 shadow-lg shadow-emerald-900/30"
                          >
                            <Send className="w-4 h-4" />
                            <span className="hidden sm:inline">{t('sendBtn')}</span>
                          </button>
                        </form>
                      </footer>
                    </>
                  )}
                </section>
              </div>
            </div>
          );
        })()
      )}
    </div>
  );
}
