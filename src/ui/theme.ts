import { StyleSheet } from 'react-native';

// Source: Web-React-2/src/index.css (semantic tokens, not a new visual style).
export const light = {
  page: '#f5f3fa', surface: '#ffffff', elevated: '#fafafe', soft: '#f7f7f9',
  hover: '#f3f4f6', text: '#111827', muted: '#8d94a1', secondary: '#6b7280',
  border: '#eceaf2', strongBorder: '#e5e7eb', icon: '#111827',
  nav: 'rgba(255,255,255,0.98)', accent: '#f6b800', accentText: '#111827',
  danger: '#dc2626', link: '#654491', inverse: '#ffffff',
};
export const dark = {
  page: '#0d0f16', surface: '#171923', elevated: '#202331', soft: '#1c1f2b',
  hover: '#242836', text: '#f8fafc', muted: 'rgba(255,255,255,0.64)',
  secondary: 'rgba(255,255,255,0.72)', border: 'rgba(255,255,255,0.1)',
  strongBorder: 'rgba(255,255,255,0.16)', icon: '#f8fafc',
  nav: 'rgba(23,25,35,0.98)', accent: '#f6b800', accentText: '#111827',
  danger: '#fca5a5', link: '#c7a8ff', inverse: '#171923',
};
export type Theme = typeof light;
export type Language = 'km' | 'en' | 'zh' | 'ja' | 'ko';
export const languages: ReadonlyArray<Language> = ['km', 'en', 'zh', 'ja', 'ko'];
// Exact Web footer/header labels (resources.js, Footer.jsx, StoriesHeader.jsx).
// Remaining labels below are explicitly DEVELOPMENT-only preview text.
const strings = {
  km: {
    stories:'រឿង', manga:'ម៉ង់ហ្គា', chat:'រឿងជជែក', reels:'Reels', discover:'ស្វែងរក', mine:'ខ្ញុំ',
    genres:'ប្រភេទរឿង', search:'ស្វែងរក', notifications:'ការជូនដំណឹង', back:'ត្រឡប់ក្រោយ',
    pending:'មិនទាន់ដំណើរការ', preview:'សាកល្បង App — មិនមែន Release', author:'គំរូអ្នកនិពន្ធ', progress:'វឌ្ឍនភាព App',
    light:'Light', dark:'Dark', read:'អានរឿង', sampleTitle:'ទំព័រដំបូង', sampleText:'អត្ថបទគំរូ Offline សម្រាប់សាកល្បង Scroll និងអក្សរខ្មែរ។',
    sampleWarning:'អត្ថបទគំរូក្នុង App • មិនមែនរឿងដែលបង្ហោះលើ Shadow', start:'ចាប់ផ្ដើមអាន', normal:'ទំហំអក្សរធម្មតា', larger:'ពង្រីកអក្សរ A+',
    catalogue:'រឿងនៅលើ Shadow', catalogueDescription:'បញ្ជីរឿងពិតរហូតដល់ ៥ រឿង។ មិនទាន់អាចអានភាគពិត ឬដោះសោបានទេ។',
    loading:'កំពុងទាញ...', refresh:'ទាញបញ្ជីរឿង / Refresh', cover:'គម្របរឿង', unknownAuthor:'អ្នកនិពន្ធ', authorOpen:'មើលព័ត៌មានអ្នកនិពន្ធ',
    wait:'សូមរង់ចាំ ៦០ វិនាទី រួចសាកម្ដងទៀត។', empty:'មិនមានរឿងសម្រាប់ Preview នេះទេ។', error:'មិនអាចទាញបញ្ជីរឿងបាន។',
    authorName:'ឈ្មោះសាធារណៈពីបញ្ជីរឿង • មិនមែន Account ដែលបាន Login។', authorMissing:'មិនទាន់ភ្ជាប់គណនីអ្នកនិពន្ធពិត។',
    authPending:'Login, Device Verification, Account Switch និង Author Profile មិនទាន់អនុវត្ត។', sourceReady:'កូដត្រូវបានរៀបចំ • រង់ចាំតេស្តលើ Device', statusPending:'រង់ចាំ',
    inventory:'ចំនួន Path/File មិនមែនជាចំនួនមុខងារ។', ledger:'Feature Registry: មិនទាន់មានមុខងារណាមួយដែលបានតេស្តលើ Device ពិត។',
  },
  en: {
    stories:'Stories', manga:'Manga', chat:'Chat Story', reels:'Reels', discover:'Discover', mine:'Mine',
    genres:'Genres', search:'Search', notifications:'Notifications', back:'Go back', pending:'Not available yet',
    preview:'App development preview — not a release', author:'Author preview', progress:'App Progress', light:'Light', dark:'Dark',
    read:'Read story', sampleTitle:'The first page', sampleText:'Offline sample for scrolling and Khmer text checks.',
    sampleWarning:'Sample text in the app • not a Shadow published story', start:'Start reading', normal:'Normal text size', larger:'Larger text A+',
    catalogue:'Stories on Shadow', catalogueDescription:'Up to 5 real public stories. Actual episode reading and unlocking are not available yet.',
    loading:'Loading...', refresh:'Load stories / Refresh', cover:'Story cover', unknownAuthor:'Author', authorOpen:'View author information',
    wait:'Please wait 60 seconds and try again.', empty:'No stories available for this preview.', error:'Unable to load stories.',
    authorName:'Public name from the catalogue • not a signed-in account.', authorMissing:'Real author account is not connected yet.',
    authPending:'Login, device verification, account switch and author profile are pending.', sourceReady:'Source prepared • device test pending',
    statusPending:'Pending', inventory:'Path/file counts are not feature counts.', ledger:'Feature registry: no feature is device-verified yet.',
  },
  zh: {
    stories:'小说', manga:'漫画', chat:'聊天故事', reels:'短视频', discover:'发现', mine:'我的',
    genres:'类型', search:'搜索', notifications:'通知', back:'返回', pending:'暂不可用', preview:'应用开发预览（非发布版）',
    author:'作者预览', progress:'应用进度', light:'浅色', dark:'深色', read:'阅读故事', sampleTitle:'第一页',
    sampleText:'离线示例用于测试滚动和高棉文字。', sampleWarning:'应用示例文本，非 Shadow 已发布作品', start:'开始阅读',
    normal:'正常字号', larger:'放大字号 A+', catalogue:'Shadow 的故事', catalogueDescription:'最多 5 部真实公开作品；暂不支持实际章节阅读和解锁。',
    loading:'加载中…', refresh:'加载故事 / 刷新', cover:'故事封面', unknownAuthor:'作者', authorOpen:'查看作者信息',
    wait:'请等待 60 秒后重试。', empty:'此预览暂无故事。', error:'无法加载故事。', authorName:'来自目录的公开姓名，非登录账号。',
    authorMissing:'尚未连接真实作者账号。', authPending:'登录、设备验证、账号切换和作者资料待实现。', sourceReady:'源码已准备 • 待设备测试',
    statusPending:'待完成', inventory:'路径和文件数不等于功能数。', ledger:'功能登记表：尚无实机验证的功能。',
  },
  ja: {
    stories:'ストーリー', manga:'マンガ', chat:'チャット', reels:'リール', discover:'見つける', mine:'マイ',
    genres:'ジャンル', search:'検索', notifications:'通知', back:'戻る', pending:'未対応', preview:'アプリ開発プレビュー（未リリース）',
    author:'作者プレビュー', progress:'アプリ進捗', light:'ライト', dark:'ダーク', read:'読む', sampleTitle:'最初のページ',
    sampleText:'スクロールとクメール語表示確認用のオフラインサンプル。', sampleWarning:'アプリ内のサンプル文・Shadow の公開作品ではありません',
    start:'読み始める', normal:'標準文字サイズ', larger:'文字を拡大 A+', catalogue:'Shadow の作品',
    catalogueDescription:'公開作品を最大5件表示。実際の話の閲覧や解放は未対応です。', loading:'読み込み中…', refresh:'作品を読み込む / 更新',
    cover:'作品の表紙', unknownAuthor:'作者', authorOpen:'作者情報を見る', wait:'60秒待ってから再試行してください。',
    empty:'このプレビューの作品はありません。', error:'作品を読み込めません。', authorName:'一覧の公開名・ログイン済みアカウントではありません。',
    authorMissing:'実際の作者アカウントは未接続です。', authPending:'ログイン、端末認証、アカウント切替、作者プロフィールは未対応。',
    sourceReady:'ソース準備済み・実機テスト待ち', statusPending:'未完了', inventory:'パスやファイル数は機能数ではありません。', ledger:'機能台帳：実機確認済みの機能はまだありません。',
  },
  ko: {
    stories:'스토리', manga:'만화', chat:'채팅 스토리', reels:'릴스', discover:'찾기', mine:'내 정보',
    genres:'장르', search:'검색', notifications:'알림', back:'뒤로 가기', pending:'아직 지원되지 않음', preview:'앱 개발 미리보기 (출시 전)',
    author:'작가 미리보기', progress:'앱 진행 상황', light:'라이트', dark:'다크', read:'읽기', sampleTitle:'첫 페이지',
    sampleText:'스크롤과 크메르어 표시 테스트용 오프라인 샘플.', sampleWarning:'앱의 샘플 텍스트 · Shadow에 게시된 작품이 아닙니다.',
    start:'읽기 시작', normal:'기본 글자 크기', larger:'글자 확대 A+', catalogue:'Shadow 작품',
    catalogueDescription:'실제 공개 작품 최대 5개. 실제 회차 읽기 및 잠금 해제는 아직 지원되지 않습니다.',
    loading:'불러오는 중…', refresh:'작품 불러오기 / 새로 고침', cover:'작품 표지', unknownAuthor:'작가', authorOpen:'작가 정보 보기',
    wait:'60초 후 다시 시도하세요.', empty:'미리보기 작품이 없습니다.', error:'작품을 불러올 수 없습니다.',
    authorName:'목록의 공개 이름 · 로그인한 계정이 아닙니다.', authorMissing:'실제 작가 계정은 아직 연결되지 않았습니다.',
    authPending:'로그인, 기기 인증, 계정 전환, 작가 프로필은 구현 예정입니다.', sourceReady:'소스 준비 완료 · 기기 테스트 대기',
    statusPending:'대기 중', inventory:'경로 및 파일 수는 기능 수가 아닙니다.', ledger:'기능 등록부: 실제 기기 검증 기능은 아직 없습니다.',
  },
} as const;
export type Labels = { [K in keyof typeof strings.en]: string };
export function labels(language: Language): Labels { return strings[language]; }

export function previewStyles(t: Theme) {
  return StyleSheet.create({
    safe:{flex:1,backgroundColor:t.page}, fill:{flex:1},
    content:{padding:16,gap:12,paddingBottom:28,width:'100%',maxWidth:960,alignSelf:'center'},
    reader:{padding:20,gap:18,paddingBottom:36,width:'100%',maxWidth:960,alignSelf:'center'},
    heading:{fontSize:18,fontWeight:'800',color:t.text,marginTop:4},
    bold:{color:t.text,fontWeight:'700',fontSize:15}, body:{color:t.text,fontSize:14,lineHeight:22},
    muted:{color:t.secondary,fontSize:13,lineHeight:22},
    panel:{padding:14,backgroundColor:t.surface,borderColor:t.border,borderWidth:1,borderRadius:18,gap:9},
    button:{minHeight:44,borderRadius:24,backgroundColor:t.text,paddingHorizontal:12,paddingVertical:10,justifyContent:'center',alignItems:'center'},
    buttonText:{color:t.inverse,fontSize:14,fontWeight:'700',textAlign:'center'}, dim:{opacity:0.55},
    outline:{alignSelf:'flex-start',minHeight:44,borderWidth:1,borderColor:t.strongBorder,borderRadius:18,padding:10,justifyContent:'center',backgroundColor:t.surface},
    paragraph:{fontSize:18,lineHeight:35,color:t.text}, largeParagraph:{fontSize:24,lineHeight:44},
    story:{flexDirection:'row',alignItems:'center',borderBottomWidth:StyleSheet.hairlineWidth,borderColor:t.border,paddingVertical:9,gap:12},
    cover:{width:72,height:108,backgroundColor:t.soft,borderRadius:5}, storyText:{flex:1,gap:5},
    link:{color:t.link,fontSize:13,fontWeight:'600',paddingVertical:8},
    progressRow:{borderBottomWidth:StyleSheet.hairlineWidth,borderColor:t.border,paddingVertical:9,gap:3},
    controls:{flexDirection:'row',flexWrap:'wrap',gap:8}, control:{minHeight:44,justifyContent:'center',paddingHorizontal:12,borderRadius:18,borderWidth:1,borderColor:t.strongBorder,backgroundColor:t.surface},
    controlSelected:{backgroundColor:t.text,borderColor:t.text}, controlText:{color:t.text,fontWeight:'600',fontSize:12},
    controlTextSelected:{color:t.inverse},
  });
}
