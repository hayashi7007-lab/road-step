import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  Animated,
  Platform,
  ActivityIndicator,
  BackHandler,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';

const START_LANG = 'ja';
const LANG_KEY = 'roadstep.lang';
const JOURNEY_KEY = 'roadstep.journeys';

const C = {
  mint: '#2a9d8f',
  navy: '#1d3557',
  bg: '#f2faf8',
  mintLight: '#d5ece8',
  badgeBg: '#e0f3ef',
  coral: '#e76f51',
  gray: '#cfd8e3',
  sub: '#5b6b7f',
  white: '#ffffff',
};

const MIN_BUDGET = 25;
const MAX_BUDGET = 150;
const STEP_BUDGET = 5;

const CHECK_KEYS = ['noAccident', 'record', 'nonSmoke', 'oneOwner', 'inspection'];
const STEPS = ['s0', 's1', 's2', 's3', 's4'];

const CARS = [
  { id: 'wagonr', emoji: '🚘', year: 2015, price: 29, km: 7.4, tint: '#fdeee8', checks: { noAccident: true, record: false, nonSmoke: true, oneOwner: true, inspection: true } },
  { id: 'tanto', emoji: '🚐', year: 2016, price: 38, km: 5.9, tint: '#fff4dc', checks: { noAccident: true, record: true, nonSmoke: false, oneOwner: true, inspection: true } },
  { id: 'nbox', emoji: '🚙', year: 2017, price: 48, km: 5.2, tint: '#e0f3ef', checks: { noAccident: true, record: true, nonSmoke: true, oneOwner: true, inspection: false } },
  { id: 'fit', emoji: '🚗', year: 2015, price: 55, km: 6.8, tint: '#e6eefb', checks: { noAccident: true, record: true, nonSmoke: true, oneOwner: false, inspection: true } },
  { id: 'aqua', emoji: '🚗', year: 2016, price: 64, km: 4.8, tint: '#e3f4fb', checks: { noAccident: true, record: true, nonSmoke: true, oneOwner: true, inspection: true } },
  { id: 'vitz', emoji: '🚙', year: 2018, price: 72, km: 3.6, tint: '#fde8ec', checks: { noAccident: true, record: true, nonSmoke: false, oneOwner: true, inspection: true } },
  { id: 'note', emoji: '🚘', year: 2018, price: 86, km: 4.1, tint: '#eceafb', checks: { noAccident: true, record: true, nonSmoke: true, oneOwner: false, inspection: true } },
  { id: 'prius', emoji: '🚗', year: 2014, price: 95, km: 8.2, tint: '#e0f3ef', checks: { noAccident: false, record: true, nonSmoke: true, oneOwner: true, inspection: true } },
  { id: 'freed', emoji: '🚐', year: 2017, price: 118, km: 5.5, tint: '#e6eefb', checks: { noAccident: true, record: true, nonSmoke: true, oneOwner: true, inspection: true } },
];

const I18N = {
  ja: {
    brand1: 'Road ',
    brand2: 'Step',
    langJa: '日本語',
    langEn: 'EN',
    langLabel: '言語を切り替える（日本語 / 英語）',
    tagline: '一歩ずつ、はじめての愛車へ。',
    budgetQ: '予算はいくらまで？',
    total: '総額',
    minusLabel: '予算を5万円下げる',
    plusLabel: '予算を5万円上げる',
    sliderLabel: '予算スライダー',
    found: (n) => `予算内の車 ${n}台`,
    noCars: 'この予算の車はまだありません。予算を少し上げてみよう。',
    budgetHint: '💡 総額＝車の代金＋税金・手数料。はじめての人は「総額」で比べると安心です。',
    inProgress: '進行中の道のり',
    stepOf: (n) => `ステップ ${n}/5`,
    delivered: '納車ずみ 🎉',
    onJourney: '道のり中',
    back: '戻る',
    year: (y) => `${y}年`,
    yearLabel: '年式',
    kmLabel: '走行距離',
    areaLabel: '場所',
    ownerFrom: (o) => `オーナー：${o}`,
    safetyTitle: '安心チェック',
    score: (n, m) => `${m}項目中 ${n}項目クリア`,
    ok: 'OK',
    ng: '要確認',
    tipTitle: 'はじめてポイント',
    requestBtn: '購入リクエストを送る',
    requestNote: 'お金はかかりません。オーナーに「買いたい」と伝えるだけです。',
    seeJourney: '道のりの続きを見る',
    journeyTitle: '購入までの道のり',
    s0: 'リクエスト送信',
    s0d: '完了しました',
    s1: 'オーナーから返信',
    s1d: 'オーナーに届きます',
    s1wait: 'オーナーの返信を待っています…',
    s1btn: '試乗の日を決める',
    s2: '試乗してみる',
    s2d: '💡 チェックしながら乗ってみよう',
    s2btn: '試乗した！',
    s3: '契約・名義変更',
    s3d: '必要な書類をチェック',
    s3btn: '契約した！',
    s4: '納車 🎉',
    s4d: 'はじめての愛車！',
    s4btn: '車を受け取る',
    checkAllHint: 'ぜんぶチェックすると次へ進めます',
    testItems: ['ブレーキの効きを確かめた', 'エアコンが冷える・温まる', 'へんな音がしない', '運転席からの見え方OK'],
    docItems: ['印鑑証明書', '車庫証明書', '住民票', '任意保険の申し込み'],
    doneTitle: 'ゴールしました！',
    doneSub: 'はじめての愛車への道のり、ぜんぶ完了です。',
    showCelebrate: 'お祝い画面をもう一度見る',
    resetJourney: 'この道のりを最初からやり直す',
    demoNote: 'これは体験版です。実際の購入やお支払いは発生しません。',
    celebrateTitle: '納車おめでとう！',
    celebrateSub: 'はじめての愛車との毎日がスタート',
    moreCars: 'ほかの車も見てみる',
    review: '道のりをふりかえる',
    labels: {
      noAccident: '修復歴なし',
      record: '整備記録あり',
      nonSmoke: '禁煙車',
      oneOwner: 'ワンオーナー',
      inspection: '車検1年以上',
    },
    why: {
      noAccident: '大きな事故で骨組みを直していない',
      record: 'これまでの点検・修理の記録が見られる',
      nonSmoke: '車内でたばこを吸っていない',
      oneOwner: '新車からずっと同じ人が乗っている',
      inspection: 'すぐに車検の費用がかからない',
    },
    cars: {
      wagonr: { name: 'スズキ ワゴンR', owner: 'たかはしさん', area: '千葉県船橋市', note: '近所の買い物用でした。小回りがきいて運転しやすいです。', reply: '「お問い合わせありがとうございます。平日の夕方なら見られます！」', tip: '安い分、整備記録がない車は試乗でしっかり確かめよう。' },
      tanto: { name: 'ダイハツ タント', owner: 'いのうえさん', area: '神奈川県相模原市', note: 'スライドドアで子どもの送り迎えに便利でした。', reply: '「ご連絡うれしいです。土曜日の午前はいかがですか？」', tip: '喫煙車はにおいが残ることも。実際に乗って確かめよう。' },
      nbox: { name: 'ホンダ N-BOX', owner: 'さとうさん', area: '埼玉県さいたま市', note: '通勤と買い物で大切に乗ってきました。点検はすべてディーラーです。', reply: '「ぜひ見に来てください！週末ならいつでも大丈夫です。」', tip: '軽自動車は税金が安く、はじめての1台にぴったり。' },
      fit: { name: 'ホンダ フィット', owner: 'すずきさん', area: '東京都八王子市', note: '燃費がよく、荷物もたくさん積めます。禁煙で乗っていました。', reply: '「ありがとうございます！日曜日に試乗できますよ。」', tip: '車検が長く残っていると、買ってすぐの出費をおさえられます。' },
      aqua: { name: 'トヨタ アクア', owner: 'やまださん', area: '愛知県名古屋市', note: 'ハイブリッドでガソリン代がとても安く済みました。', reply: '「ご興味ありがとうございます。いつでもご相談ください！」', tip: '安心チェックがすべてOK。はじめてでも選びやすい1台です。' },
      vitz: { name: 'トヨタ ヴィッツ', owner: 'なかむらさん', area: '大阪府堺市', note: '走行距離が少なめで、まだまだ元気に走ります。', reply: '「お声がけうれしいです。今週末ならご案内できます！」', tip: '走行距離が少ない車は、部品の消耗も少なめです。' },
      note: { name: '日産 ノート', owner: 'こばやしさん', area: '福岡県福岡市', note: '加速がなめらかで、高速道路も快適です。', reply: '「ありがとうございます！平日でも調整できますよ。」', tip: '年式が新しいほど、安全装備が充実していることが多いです。' },
      prius: { name: 'トヨタ プリウス', owner: 'わたなべさん', area: '兵庫県神戸市', note: '小さな修理歴がありますが、走りに問題はありません。', reply: '「修理した箇所も実物でご説明しますね。」', tip: '修復歴がある車は、どこを直したか必ず聞いてみよう。' },
      freed: { name: 'ホンダ フリード', owner: 'かとうさん', area: '静岡県浜松市', note: '家族で旅行に使っていました。3列シートで広々です。', reply: '「ぜひご家族でいらしてください！」', tip: '大きめの車は駐車場のサイズも先に確認しておこう。' },
    },
  },
  en: {
    brand1: 'Road ',
    brand2: 'Step',
    langJa: '日本語',
    langEn: 'EN',
    langLabel: 'Switch language (Japanese / English)',
    tagline: 'Step by step to your first car.',
    budgetQ: 'What is your budget?',
    total: 'Total',
    minusLabel: 'Lower budget by 50,000 yen',
    plusLabel: 'Raise budget by 50,000 yen',
    sliderLabel: 'Budget slider',
    found: (n) => `${n} cars in your budget`,
    noCars: 'No cars in this budget yet. Try raising it a little.',
    budgetHint: '💡 Total = car price + taxes and fees. Comparing totals is the safest way for first-time buyers.',
    inProgress: 'Your journeys',
    stepOf: (n) => `Step ${n}/5`,
    delivered: 'Delivered 🎉',
    onJourney: 'In progress',
    back: 'Back',
    year: (y) => `${y}`,
    yearLabel: 'Year',
    kmLabel: 'Mileage',
    areaLabel: 'Area',
    ownerFrom: (o) => `Owner: ${o}`,
    safetyTitle: 'Safety check',
    score: (n, m) => `${n} of ${m} checks passed`,
    ok: 'OK',
    ng: 'Ask',
    tipTitle: 'First-timer tip',
    requestBtn: 'Send purchase request',
    requestNote: 'It is free. You just tell the owner you want to buy.',
    seeJourney: 'Continue your journey',
    journeyTitle: 'Road to purchase',
    s0: 'Request sent',
    s0d: 'Done',
    s1: 'Reply from owner',
    s1d: 'The owner will get it',
    s1wait: 'Waiting for the owner to reply…',
    s1btn: 'Pick a test drive day',
    s2: 'Take a test drive',
    s2d: '💡 Check these while driving',
    s2btn: 'I test drove it!',
    s3: 'Contract & name change',
    s3d: 'Check the papers you need',
    s3btn: 'Contract signed!',
    s4: 'Delivery 🎉',
    s4d: 'Your very first car!',
    s4btn: 'Pick up the car',
    checkAllHint: 'Check everything to move on',
    testItems: ['Brakes feel good', 'A/C cools and heats', 'No strange noises', 'Good view from the seat'],
    docItems: ['Seal certificate', 'Parking space certificate', 'Residence certificate', 'Car insurance application'],
    doneTitle: 'You made it!',
    doneSub: 'Every step to your first car is complete.',
    showCelebrate: 'See the celebration again',
    resetJourney: 'Start this journey over',
    demoNote: 'This is a demo. No real purchase or payment happens.',
    celebrateTitle: 'Congrats on your new car!',
    celebrateSub: 'Your days with your first car begin',
    moreCars: 'Look at other cars',
    review: 'Look back at the journey',
    labels: {
      noAccident: 'No major repairs',
      record: 'Service records',
      nonSmoke: 'Non-smoking',
      oneOwner: 'One owner',
      inspection: '1+ yr inspection',
    },
    why: {
      noAccident: 'The frame was never fixed after a big accident',
      record: 'You can see past checkups and repairs',
      nonSmoke: 'Nobody smoked inside the car',
      oneOwner: 'Same owner since it was new',
      inspection: 'No inspection costs right away',
    },
    cars: {
      wagonr: { name: 'Suzuki Wagon R', owner: 'Mr. Takahashi', area: 'Funabashi, Chiba', note: 'Used for local shopping. Easy to turn and easy to drive.', reply: '"Thanks for asking! Weekday evenings work for a visit."', tip: 'No service records, so check it carefully on a test drive.' },
      tanto: { name: 'Daihatsu Tanto', owner: 'Ms. Inoue', area: 'Sagamihara, Kanagawa', note: 'The sliding doors were great for school runs.', reply: '"Happy to hear from you. How about Saturday morning?"', tip: 'Smoke smell can stay. Sit inside and check for yourself.' },
      nbox: { name: 'Honda N-BOX', owner: 'Ms. Sato', area: 'Saitama City, Saitama', note: 'Used carefully for work and shopping. All checkups at the dealer.', reply: '"Please come and see it! Any weekend works for me."', tip: 'Kei cars have low taxes. Great for a first car.' },
      fit: { name: 'Honda Fit', owner: 'Mr. Suzuki', area: 'Hachioji, Tokyo', note: 'Great mileage and lots of space. Never smoked in it.', reply: '"Thank you! You can test drive it on Sunday."', tip: 'Long inspection time left means fewer costs right after buying.' },
      aqua: { name: 'Toyota Aqua', owner: 'Mr. Yamada', area: 'Nagoya, Aichi', note: 'Hybrid, so gas costs were really low.', reply: '"Thanks for your interest. Ask me anything anytime!"', tip: 'All safety checks are OK. An easy pick for beginners.' },
      vitz: { name: 'Toyota Vitz', owner: 'Ms. Nakamura', area: 'Sakai, Osaka', note: 'Low mileage and still runs great.', reply: '"Glad you reached out. I can show it this weekend!"', tip: 'Low mileage usually means less worn-out parts.' },
      note: { name: 'Nissan Note', owner: 'Mr. Kobayashi', area: 'Fukuoka City, Fukuoka', note: 'Smooth to speed up and comfy on the highway.', reply: '"Thank you! Weekdays are fine too."', tip: 'Newer cars often have better safety features.' },
      prius: { name: 'Toyota Prius', owner: 'Mr. Watanabe', area: 'Kobe, Hyogo', note: 'Had a small repair, but it drives with no problems.', reply: '"I will show you the repaired part in person."', tip: 'If a car had repairs, always ask what was fixed.' },
      freed: { name: 'Honda Freed', owner: 'Ms. Kato', area: 'Hamamatsu, Shizuoka', note: 'Our family trip car. Three rows of seats, very roomy.', reply: '"Please come with your family!"', tip: 'For bigger cars, check your parking space size first.' },
    },
  },
};

const comma = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const fmtPrice = (lang, man) => (lang === 'ja' ? `${man}万円` : `¥${comma(man * 10000)}`);
const fmtKm = (lang, km) => (lang === 'ja' ? `${km}万km` : `${comma(km * 10000)} km`);
const newJourney = () => ({ step: 1, replied: false, tests: [false, false, false, false], docs: [false, false, false, false] });

export default function App() {
  return (
    <SafeAreaProvider>
      <Main />
    </SafeAreaProvider>
  );
}

function Main() {
  const [lang, setLangState] = useState(START_LANG);
  const [budget, setBudget] = useState(60);
  const [screen, setScreen] = useState('home');
  const [carId, setCarId] = useState(null);
  const [journeys, setJourneys] = useState({});
  const [loaded, setLoaded] = useState(false);

  const t = (key) => I18N[lang][key];
  const car = CARS.find((c) => c.id === carId);

  useEffect(() => {
    (async () => {
      try {
        const l = await AsyncStorage.getItem(LANG_KEY);
        if (l === 'ja' || l === 'en') setLangState(l);
        const j = await AsyncStorage.getItem(JOURNEY_KEY);
        if (j) setJourneys(JSON.parse(j) || {});
      } catch (e) {}
      setLoaded(true);
    })();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    (async () => {
      try {
        await AsyncStorage.setItem(JOURNEY_KEY, JSON.stringify(journeys));
      } catch (e) {}
    })();
  }, [journeys, loaded]);

  const setLang = async (l) => {
    setLangState(l);
    try {
      await AsyncStorage.setItem(LANG_KEY, l);
    } catch (e) {}
  };

  const goBack = () => {
    if (screen === 'detail') setScreen('home');
    else if (screen === 'journey') setScreen('detail');
    else if (screen === 'celebrate') setScreen('journey');
  };

  useEffect(() => {
    let sub;
    try {
      sub = BackHandler.addEventListener('hardwareBackPress', () => {
        if (screen === 'home') return false;
        goBack();
        return true;
      });
    } catch (e) {}
    return () => {
      try {
        sub && sub.remove && sub.remove();
      } catch (e) {}
    };
  }, [screen]);

  const patchJourney = (id, patch) =>
    setJourneys((prev) => ({ ...prev, [id]: { ...(prev[id] || newJourney()), ...patch } }));

  const open = (id, to) => {
    setCarId(id);
    setScreen(to);
  };

  const sendRequest = () => {
    patchJourney(car.id, newJourney());
    setScreen('journey');
  };

  const resetJourney = () => {
    setJourneys((prev) => {
      const next = { ...prev };
      delete next[car.id];
      return next;
    });
    setScreen('detail');
  };

  return (
    <SafeAreaView style={[s.safe, screen === 'celebrate' && { backgroundColor: '#e6f7f3' }]}>
      <StatusBar style="auto" />
      <Header t={t} lang={lang} setLang={setLang} onBack={screen !== 'home' && screen !== 'celebrate' ? goBack : null} />
      {screen === 'home' && (
        <HomeScreen
          t={t}
          lang={lang}
          budget={budget}
          setBudget={setBudget}
          journeys={journeys}
          onOpen={(id) => open(id, 'detail')}
          onJourney={(id) => open(id, journeys[id] && journeys[id].step >= 5 ? 'celebrate' : 'journey')}
        />
      )}
      {screen === 'detail' && car && (
        <DetailScreen t={t} lang={lang} car={car} j={journeys[car.id]} onRequest={sendRequest} onJourney={() => setScreen('journey')} />
      )}
      {screen === 'journey' && car && journeys[car.id] && (
        <JourneyScreen
          t={t}
          car={car}
          j={journeys[car.id]}
          onPatch={(p) => patchJourney(car.id, p)}
          onCelebrate={() => setScreen('celebrate')}
          onReset={resetJourney}
        />
      )}
      {screen === 'celebrate' && car && (
        <CelebrateScreen t={t} lang={lang} car={car} onHome={() => setScreen('home')} onReview={() => setScreen('journey')} />
      )}
    </SafeAreaView>
  );
}

function Header({ t, lang, setLang, onBack }) {
  return (
    <View style={s.header}>
      {onBack ? (
        <Pressable testID="back-button" onPress={onBack} style={s.backBtn} accessibilityRole="button" accessibilityLabel={t('back')}>
          <Ionicons name="chevron-back" size={22} color={C.navy} />
          <Text style={s.backText}>{t('back')}</Text>
        </Pressable>
      ) : (
        <View>
          <Text style={s.logo}>
            {t('brand1')}
            <Text style={{ color: C.mint }}>{t('brand2')}</Text>
          </Text>
          <Text style={s.tagline}>{t('tagline')}</Text>
        </View>
      )}
      <Pressable
        testID="lang-switch"
        onPress={() => setLang(lang === 'ja' ? 'en' : 'ja')}
        style={s.langBtn}
        accessibilityRole="button"
        accessibilityLabel={t('langLabel')}
      >
        <Text style={[s.langTxt, lang === 'ja' && s.langOn]}>{t('langJa')}</Text>
        <Text style={s.langSep}> / </Text>
        <Text style={[s.langTxt, lang === 'en' && s.langOn]}>{t('langEn')}</Text>
      </Pressable>
    </View>
  );
}

function BudgetSlider({ value, onChange, label }) {
  const trackRef = useRef(null);
  const geo = useRef({ x: 0, w: 1 });
  const measure = () => {
    try {
      trackRef.current &&
        trackRef.current.measureInWindow((x, y, w) => {
          if (w) geo.current = { x, w };
        });
    } catch (e) {}
  };
  const setFromPage = (pageX) => {
    const { x, w } = geo.current;
    let r = (pageX - x) / w;
    r = Math.max(0, Math.min(1, r));
    const v = Math.round((MIN_BUDGET + r * (MAX_BUDGET - MIN_BUDGET)) / STEP_BUDGET) * STEP_BUDGET;
    if (v !== value) onChange(v);
  };
  const pct = ((value - MIN_BUDGET) / (MAX_BUDGET - MIN_BUDGET)) * 100;
  return (
    <View
      testID="budget-slider"
      ref={trackRef}
      onLayout={measure}
      style={s.sliderHit}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={label}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={(e) => {
        if (e.nativeEvent.actionName === 'increment') onChange(Math.min(MAX_BUDGET, value + STEP_BUDGET));
        if (e.nativeEvent.actionName === 'decrement') onChange(Math.max(MIN_BUDGET, value - STEP_BUDGET));
      }}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={(e) => {
        measure();
        setFromPage(e.nativeEvent.pageX);
      }}
      onResponderMove={(e) => setFromPage(e.nativeEvent.pageX)}
    >
      <View style={s.track} pointerEvents="none">
        <View style={[s.fill, { width: `${pct}%` }]} />
      </View>
      <View style={[s.thumb, { left: `${pct}%` }]} pointerEvents="none" />
    </View>
  );
}

function HomeScreen({ t, lang, budget, setBudget, journeys, onOpen, onJourney }) {
  const list = CARS.filter((c) => c.price <= budget).sort((a, b) => a.price - b.price);
  const active = CARS.filter((c) => journeys[c.id]);
  const labels = t('labels');
  const cars = t('cars');
  return (
    <View style={{ flex: 1 }}>
      <View style={s.budgetCard}>
        <Text style={s.h2}>{t('budgetQ')}</Text>
        <Text testID="budget-value" style={s.bigPrice}>
          {t('total')} {fmtPrice(lang, budget)}
        </Text>
        <View style={s.sliderRow}>
          <Pressable
            testID="budget-minus"
            onPress={() => setBudget(Math.max(MIN_BUDGET, budget - STEP_BUDGET))}
            style={s.roundBtn}
            accessibilityRole="button"
            accessibilityLabel={t('minusLabel')}
          >
            <Ionicons name="remove" size={22} color={C.mint} />
          </Pressable>
          <BudgetSlider value={budget} onChange={setBudget} label={t('sliderLabel')} />
          <Pressable
            testID="budget-plus"
            onPress={() => setBudget(Math.min(MAX_BUDGET, budget + STEP_BUDGET))}
            style={s.roundBtn}
            accessibilityRole="button"
            accessibilityLabel={t('plusLabel')}
          >
            <Ionicons name="add" size={22} color={C.mint} />
          </Pressable>
        </View>
        <View style={s.rangeRow}>
          <Text style={s.rangeTxt}>{fmtPrice(lang, MIN_BUDGET)}</Text>
          <Text style={s.rangeTxt}>{fmtPrice(lang, MAX_BUDGET)}</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={s.listPad} testID="car-list">
        {active.length > 0 && (
          <View style={{ marginBottom: 8 }}>
            <Text style={s.sectionTitle}>{t('inProgress')}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {active.map((c) => {
                const st = journeys[c.id].step;
                return (
                  <Pressable key={c.id} testID={`progress-${c.id}`} onPress={() => onJourney(c.id)} style={s.progChip} accessibilityRole="button">
                    <Text style={{ fontSize: 22 }}>{c.emoji}</Text>
                    <View style={{ marginLeft: 8 }}>
                      <Text style={s.progName}>{cars[c.id].name}</Text>
                      <Text style={s.progStep}>{st >= 5 ? t('delivered') : t('stepOf')(st + 1)}</Text>
                    </View>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        <Text testID="found-count" style={s.sectionTitle}>
          {t('found')(list.length)}
        </Text>
        {list.map((c) => {
          const okBadges = CHECK_KEYS.filter((k) => c.checks[k]).slice(0, 2);
          return (
            <Pressable
              key={c.id}
              testID={`car-${c.id}`}
              onPress={() => onOpen(c.id)}
              style={({ pressed }) => [s.carCard, pressed && { opacity: 0.85 }]}
              accessibilityRole="button"
              accessibilityLabel={`${cars[c.id].name} ${fmtPrice(lang, c.price)}`}
            >
              <View style={[s.carIcon, { backgroundColor: c.tint }]}>
                <Text style={{ fontSize: 32 }}>{c.emoji}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.carName}>
                  {cars[c.id].name} <Text style={s.carYear}>{t('year')(c.year)}</Text>
                </Text>
                <Text style={s.carMeta}>
                  {fmtPrice(lang, c.price)} ・ {fmtKm(lang, c.km)}
                </Text>
                <View style={s.badgeRow}>
                  {okBadges.map((k) => (
                    <View key={k} style={s.badge}>
                      <Text style={s.badgeTxt}>✓ {labels[k]}</Text>
                    </View>
                  ))}
                  {journeys[c.id] && (
                    <View style={[s.badge, { backgroundColor: '#fdeee8' }]}>
                      <Text style={[s.badgeTxt, { color: C.coral }]}>{t('onJourney')}</Text>
                    </View>
                  )}
                </View>
              </View>
              <Ionicons name="chevron-forward" size={20} color={C.gray} />
            </Pressable>
          );
        })}
        {list.length === 0 && (
          <View testID="empty-state" style={s.empty}>
            <Text style={{ fontSize: 36 }}>🔍</Text>
            <Text style={s.emptyTxt}>{t('noCars')}</Text>
          </View>
        )}
        <View style={s.hintCard}>
          <Text style={s.hintTxt}>{t('budgetHint')}</Text>
        </View>
      </ScrollView>
    </View>
  );
}

function DetailScreen({ t, lang, car, j, onRequest, onJourney }) {
  const ct = t('cars')[car.id];
  const labels = t('labels');
  const why = t('why');
  const okCount = CHECK_KEYS.filter((k) => car.checks[k]).length;
  return (
    <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={s.pad} testID="detail-screen">
        <View style={[s.hero, { backgroundColor: car.tint }]}>
          <Text style={{ fontSize: 72 }}>{car.emoji}</Text>
        </View>
        <Text style={s.dName}>{ct.name}</Text>
        <Text style={s.dPrice}>
          {t('total')} {fmtPrice(lang, car.price)}
        </Text>
        <View style={s.specRow}>
          {[
            [t('yearLabel'), t('year')(car.year)],
            [t('kmLabel'), fmtKm(lang, car.km)],
            [t('areaLabel'), ct.area],
          ].map(([k, v]) => (
            <View key={k} style={s.specBox}>
              <Text style={s.specK}>{k}</Text>
              <Text style={s.specV} numberOfLines={2}>
                {v}
              </Text>
            </View>
          ))}
        </View>

        <View style={s.card}>
          <Text style={s.ownerName}>🙂 {t('ownerFrom')(ct.owner)}</Text>
          <Text style={s.ownerNote}>{ct.note}</Text>
        </View>

        <View style={s.card} testID="safety-checks">
          <View style={s.rowBetween}>
            <Text style={s.cardTitle}>🛡️ {t('safetyTitle')}</Text>
            <Text style={s.scoreTxt}>{t('score')(okCount, CHECK_KEYS.length)}</Text>
          </View>
          {CHECK_KEYS.map((k) => {
            const ok = car.checks[k];
            return (
              <View key={k} style={s.checkRow}>
                <Ionicons name={ok ? 'checkmark-circle' : 'alert-circle'} size={24} color={ok ? C.mint : C.coral} />
                <View style={{ flex: 1, marginLeft: 10 }}>
                  <Text style={s.checkLabel}>{labels[k]}</Text>
                  <Text style={s.checkWhy}>{why[k]}</Text>
                </View>
                <View style={[s.pill, { backgroundColor: ok ? C.badgeBg : '#fdeee8' }]}>
                  <Text style={[s.pillTxt, { color: ok ? C.mint : C.coral }]}>{ok ? t('ok') : t('ng')}</Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={s.hintCard}>
          <Text style={s.hintTitle}>💡 {t('tipTitle')}</Text>
          <Text style={s.hintTxt}>{ct.tip}</Text>
        </View>
      </ScrollView>
      <View style={s.bottomBar}>
        {j ? (
          <PrimaryBtn testID="see-journey-button" label={t('seeJourney')} onPress={onJourney} />
        ) : (
          <PrimaryBtn testID="request-button" label={t('requestBtn')} onPress={onRequest} />
        )}
        <Text style={s.bottomNote}>{t('requestNote')}</Text>
      </View>
    </View>
  );
}

function PrimaryBtn({ testID, label, onPress, disabled, dark }) {
  return (
    <Pressable
      testID={testID}
      onPress={disabled ? undefined : onPress}
      style={({ pressed }) => [s.primary, dark && { backgroundColor: C.navy }, disabled && s.primaryOff, pressed && !disabled && { opacity: 0.85 }]}
      accessibilityRole="button"
      accessibilityState={{ disabled: !!disabled }}
      accessibilityLabel={label}
    >
      <Text style={[s.primaryTxt, disabled && { color: C.sub }]}>{label}</Text>
    </Pressable>
  );
}

function Checklist({ items, values, onToggle, prefix }) {
  return (
    <View style={{ marginTop: 8 }}>
      {items.map((label, i) => (
        <Pressable
          key={label}
          testID={`${prefix}-${i}`}
          onPress={() => onToggle(i)}
          style={s.checkItem}
          accessibilityRole="checkbox"
          accessibilityState={{ checked: !!values[i] }}
          accessibilityLabel={label}
        >
          <Ionicons name={values[i] ? 'checkbox' : 'square-outline'} size={24} color={values[i] ? C.mint : C.sub} />
          <Text style={[s.checkItemTxt, values[i] && { color: C.navy }]}>{label}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function JourneyScreen({ t, car, j, onPatch, onCelebrate, onReset }) {
  const ct = t('cars')[car.id];
  const step = j.step;

  useEffect(() => {
    if (step === 1 && !j.replied) {
      const tm = setTimeout(() => onPatch({ replied: true }), 1800);
      return () => clearTimeout(tm);
    }
  }, [step, j.replied]);

  const toggle = (field, i) => {
    const arr = [...j[field]];
    arr[i] = !arr[i];
    onPatch({ [field]: arr });
  };

  const subFor = (i, status) => {
    if (i === 0) return t('s0d');
    if (i === 1) {
      if (j.replied) return ct.reply;
      return status === 'now' ? t('s1wait') : t('s1d');
    }
    return t(STEPS[i] + 'd');
  };

  const renderNow = (i) => {
    if (i === 1) {
      if (!j.replied) return <ActivityIndicator testID="waiting-reply" color={C.mint} style={{ alignSelf: 'flex-start', marginTop: 8 }} />;
      return <PrimaryBtn testID="reply-next-button" label={t('s1btn')} onPress={() => onPatch({ step: 2 })} />;
    }
    if (i === 2 || i === 3) {
      const field = i === 2 ? 'tests' : 'docs';
      const all = j[field].every(Boolean);
      return (
        <View>
          <Checklist items={t(i === 2 ? 'testItems' : 'docItems')} values={j[field]} onToggle={(idx) => toggle(field, idx)} prefix={i === 2 ? 'test-item' : 'doc-item'} />
          {!all && <Text style={s.smallHint}>{t('checkAllHint')}</Text>}
          <PrimaryBtn
            testID={i === 2 ? 'test-done-button' : 'contract-done-button'}
            label={t(i === 2 ? 's2btn' : 's3btn')}
            disabled={!all}
            onPress={() => onPatch({ step: i + 1 })}
          />
        </View>
      );
    }
    if (i === 4) {
      return (
        <PrimaryBtn
          testID="deliver-button"
          label={t('s4btn')}
          dark
          onPress={() => {
            onPatch({ step: 5 });
            onCelebrate();
          }}
        />
      );
    }
    return null;
  };

  return (
    <ScrollView contentContainerStyle={s.pad} testID="journey-screen">
      <View style={s.jHead}>
        <Text style={{ fontSize: 34 }}>{car.emoji}</Text>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <Text style={s.jTitle}>
            {ct.name} ・ {t('journeyTitle')}
          </Text>
          <Text testID="journey-progress" style={s.jSub}>
            {step >= 5 ? t('delivered') : t('stepOf')(step + 1)}
          </Text>
        </View>
      </View>
      <View style={s.progressRow}>
        {STEPS.map((k, i) => (
          <View key={k} style={[s.progSeg, i < step && { backgroundColor: C.mint }, i === step && { backgroundColor: C.coral }]} />
        ))}
      </View>

      <View style={s.card} testID="journey-steps">
        {STEPS.map((k, i) => {
          const status = i < step ? 'done' : i === step ? 'now' : 'off';
          const dotBg = status === 'done' ? C.mint : status === 'now' ? C.coral : C.gray;
          return (
            <View key={k}>
              <View style={s.stepRow}>
                <View style={[s.dot, { backgroundColor: dotBg }]}>
                  {status === 'done' ? <Ionicons name="checkmark" size={18} color="#fff" /> : <Text style={s.dotTxt}>{i + 1}</Text>}
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[s.stepTitle, status === 'off' && { color: C.sub }]}>{t(k)}</Text>
                  <Text style={[s.stepSub, i === 1 && j.replied && s.replyTxt]}>{subFor(i, status)}</Text>
                  {status === 'now' && renderNow(i)}
                </View>
              </View>
              {i < 4 && <View style={[s.line, i < step && { backgroundColor: C.mint }]} />}
            </View>
          );
        })}
      </View>

      {step >= 5 && (
        <View style={[s.card, { alignItems: 'center' }]} testID="journey-done">
          <Text style={{ fontSize: 40 }}>🏁</Text>
          <Text style={s.cardTitle}>{t('doneTitle')}</Text>
          <Text style={[s.hintTxt, { textAlign: 'center', marginBottom: 4 }]}>{t('doneSub')}</Text>
          <View style={{ alignSelf: 'stretch' }}>
            <PrimaryBtn testID="show-celebrate-button" label={t('showCelebrate')} onPress={onCelebrate} />
          </View>
        </View>
      )}

      <Pressable testID="reset-journey-button" onPress={onReset} style={s.textBtn} accessibilityRole="button">
        <Ionicons name="refresh" size={16} color={C.sub} />
        <Text style={s.textBtnTxt}>{t('resetJourney')}</Text>
      </Pressable>
      <Text style={s.demoNote}>{t('demoNote')}</Text>
    </ScrollView>
  );
}

function CelebrateScreen({ t, lang, car, onHome, onReview }) {
  const ct = t('cars')[car.id];
  const scale = useRef(new Animated.Value(0.3)).current;
  useEffect(() => {
    Animated.spring(scale, { toValue: 1, friction: 4, tension: 60, useNativeDriver: Platform.OS !== 'web' }).start();
  }, []);
  return (
    <ScrollView contentContainerStyle={s.celebrate} testID="celebrate-screen">
      <Text style={s.confetti}>🎊 ✨ 🎊</Text>
      <Animated.Text style={[s.celebEmoji, { transform: [{ scale }] }]}>🎉{car.emoji}</Animated.Text>
      <Text testID="celebrate-title" style={s.celebTitle}>
        {t('celebrateTitle')}
      </Text>
      <Text style={s.celebSub}>
        {ct.name} {t('year')(car.year)}
        {'\n'}
        {t('celebrateSub')}
      </Text>
      <View style={s.barRow}>
        {[0, 1, 2, 3].map((i) => (
          <View key={i} style={s.bar} />
        ))}
      </View>
      <View style={{ alignSelf: 'stretch' }}>
        <PrimaryBtn testID="more-cars-button" label={t('moreCars')} onPress={onHome} dark />
        <Pressable testID="review-journey-button" onPress={onReview} style={s.outlineBtn} accessibilityRole="button">
          <Text style={s.outlineTxt}>{t('review')}</Text>
        </Pressable>
      </View>
      <Text style={s.demoNote}>{t('demoNote')}</Text>
    </ScrollView>
  );
}

const shadow = Platform.select({
  web: { boxShadow: '0 2px 8px rgba(29,53,87,0.08)' },
  default: { shadowColor: '#1d3557', shadowOpacity: 0.08, shadowRadius: 8, shadowOffset: { width: 0, height: 2 }, elevation: 2 },
});

const s = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 18, paddingVertical: 8, minHeight: 56 },
  logo: { fontSize: 24, fontWeight: 'bold', color: C.navy },
  tagline: { fontSize: 12, color: C.sub, marginTop: 2 },
  backBtn: { flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingRight: 12 },
  backText: { fontSize: 16, color: C.navy, fontWeight: '600', marginLeft: 2 },
  langBtn: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 22, paddingHorizontal: 14, minHeight: 44, borderWidth: 1, borderColor: C.mintLight },
  langTxt: { fontSize: 14, color: C.sub },
  langOn: { color: C.mint, fontWeight: 'bold' },
  langSep: { color: C.gray },
  budgetCard: { backgroundColor: C.white, marginHorizontal: 16, borderRadius: 18, padding: 16, ...shadow },
  h2: { fontSize: 17, fontWeight: 'bold', color: C.navy },
  bigPrice: { fontSize: 30, fontWeight: 'bold', color: C.mint, marginTop: 6, marginBottom: 4 },
  sliderRow: { flexDirection: 'row', alignItems: 'center' },
  roundBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.badgeBg, alignItems: 'center', justifyContent: 'center' },
  sliderHit: { flex: 1, height: 44, justifyContent: 'center', marginHorizontal: 14 },
  track: { height: 8, backgroundColor: C.mintLight, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, backgroundColor: C.mint, borderRadius: 4 },
  thumb: { position: 'absolute', top: 9, width: 26, height: 26, marginLeft: -13, borderRadius: 13, backgroundColor: C.white, borderWidth: 4, borderColor: C.mint },
  rangeRow: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 58 },
  rangeTxt: { fontSize: 11, color: C.sub },
  listPad: { padding: 16, paddingBottom: 40 },
  sectionTitle: { fontSize: 14, fontWeight: 'bold', color: C.sub, marginBottom: 10, marginTop: 4 },
  progChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 14, paddingHorizontal: 12, minHeight: 56, marginRight: 10, borderWidth: 1.5, borderColor: C.coral },
  progName: { fontSize: 13, fontWeight: 'bold', color: C.navy },
  progStep: { fontSize: 12, color: C.coral, marginTop: 2 },
  carCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.white, borderRadius: 16, padding: 12, marginBottom: 12, ...shadow },
  carIcon: { width: 60, height: 60, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  carName: { fontSize: 15, fontWeight: 'bold', color: C.navy },
  carYear: { fontSize: 13, fontWeight: 'normal', color: C.sub },
  carMeta: { fontSize: 13, color: C.navy, marginTop: 3 },
  badgeRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6 },
  badge: { backgroundColor: C.badgeBg, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3, marginRight: 6, marginTop: 2 },
  badgeTxt: { fontSize: 11, color: C.mint, fontWeight: '600' },
  empty: { alignItems: 'center', padding: 24 },
  emptyTxt: { fontSize: 14, color: C.sub, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  hintCard: { backgroundColor: '#e8f4fb', borderRadius: 14, padding: 14, marginTop: 6, marginBottom: 12 },
  hintTitle: { fontSize: 14, fontWeight: 'bold', color: C.navy, marginBottom: 4 },
  hintTxt: { fontSize: 13, color: '#3d4f66', lineHeight: 20 },
  pad: { padding: 16, paddingBottom: 40 },
  hero: { height: 150, borderRadius: 20, alignItems: 'center', justifyContent: 'center' },
  dName: { fontSize: 22, fontWeight: 'bold', color: C.navy, marginTop: 14 },
  dPrice: { fontSize: 26, fontWeight: 'bold', color: C.mint, marginTop: 4 },
  specRow: { flexDirection: 'row', marginTop: 12, marginHorizontal: -4 },
  specBox: { flex: 1, backgroundColor: C.white, borderRadius: 12, padding: 10, marginHorizontal: 4, ...shadow },
  specK: { fontSize: 11, color: C.sub },
  specV: { fontSize: 13, fontWeight: 'bold', color: C.navy, marginTop: 3 },
  card: { backgroundColor: C.white, borderRadius: 16, padding: 16, marginTop: 14, ...shadow },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: C.navy, marginVertical: 4 },
  ownerName: { fontSize: 14, fontWeight: 'bold', color: C.navy },
  ownerNote: { fontSize: 14, color: '#3d4f66', marginTop: 6, lineHeight: 21 },
  rowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  scoreTxt: { fontSize: 12, color: C.mint, fontWeight: 'bold' },
  checkRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderTopWidth: 1, borderTopColor: '#eef2f6' },
  checkLabel: { fontSize: 14, fontWeight: 'bold', color: C.navy },
  checkWhy: { fontSize: 12, color: C.sub, marginTop: 2 },
  pill: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4, marginLeft: 8 },
  pillTxt: { fontSize: 12, fontWeight: 'bold' },
  bottomBar: { backgroundColor: C.white, paddingHorizontal: 16, paddingTop: 4, paddingBottom: 12, borderTopWidth: 1, borderTopColor: C.mintLight },
  bottomNote: { fontSize: 11, color: C.sub, textAlign: 'center', marginTop: 6 },
  primary: { backgroundColor: C.mint, borderRadius: 14, minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 10, paddingHorizontal: 14 },
  primaryOff: { backgroundColor: C.gray },
  primaryTxt: { color: C.white, fontSize: 16, fontWeight: 'bold' },
  jHead: { flexDirection: 'row', alignItems: 'center' },
  jTitle: { fontSize: 17, fontWeight: 'bold', color: C.navy },
  jSub: { fontSize: 13, color: C.coral, marginTop: 2, fontWeight: '600' },
  progressRow: { flexDirection: 'row', marginTop: 12 },
  progSeg: { flex: 1, height: 6, borderRadius: 3, backgroundColor: C.mintLight, marginHorizontal: 2 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start' },
  dot: { width: 30, height: 30, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  dotTxt: { color: C.white, fontWeight: 'bold', fontSize: 14 },
  stepTitle: { fontSize: 15, fontWeight: 'bold', color: C.navy, marginTop: 4 },
  stepSub: { fontSize: 12, color: '#888', marginTop: 3, lineHeight: 18 },
  replyTxt: { color: C.mint, fontSize: 13, fontWeight: '600' },
  line: { width: 2, height: 22, backgroundColor: C.gray, marginLeft: 14, marginVertical: 6 },
  checkItem: { flexDirection: 'row', alignItems: 'center', minHeight: 44 },
  checkItemTxt: { fontSize: 14, color: C.sub, marginLeft: 10, flex: 1 },
  smallHint: { fontSize: 12, color: C.coral, marginTop: 4 },
  textBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', minHeight: 44, marginTop: 14 },
  textBtnTxt: { fontSize: 13, color: C.sub, marginLeft: 6, textDecorationLine: 'underline' },
  demoNote: { fontSize: 11, color: C.sub, textAlign: 'center', marginTop: 10 },
  celebrate: { padding: 28, alignItems: 'center', paddingBottom: 40 },
  confetti: { fontSize: 22, marginTop: 6, letterSpacing: 4 },
  celebEmoji: { fontSize: 72, marginTop: 16 },
  celebTitle: { fontSize: 26, fontWeight: 'bold', color: C.navy, marginTop: 14, textAlign: 'center' },
  celebSub: { fontSize: 15, color: '#3d4f66', lineHeight: 26, textAlign: 'center', marginTop: 6 },
  barRow: { flexDirection: 'row', marginVertical: 22 },
  bar: { width: 42, height: 8, borderRadius: 4, backgroundColor: C.mint, marginHorizontal: 4 },
  outlineBtn: { borderWidth: 2, borderColor: C.navy, borderRadius: 14, minHeight: 50, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  outlineTxt: { color: C.navy, fontSize: 16, fontWeight: 'bold' },
});
