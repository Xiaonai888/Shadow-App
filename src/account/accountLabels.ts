import type {Language} from '../ui/theme';
const labels={km:['គណនី','អ្នកនិពន្ធ','ចាកចេញពីឧបករណ៍នេះ','មិនអាចទាញព័ត៌មានបាន','សាកម្ដងទៀត','កំពុងទាញ...'],en:['Account','Author','Sign out on this device','Unable to load profile','Retry','Loading…'],zh:['账户','作者','退出此设备','无法加载资料','重试','加载中…'],ja:['アカウント','作者','この端末からログアウト','プロフィールを取得できません','再試行','読み込み中…'],ko:['계정','작가','이 기기에서 로그아웃','프로필을 불러올 수 없습니다','다시 시도','불러오는 중…']};
export function accountLabels(lang:Language){const [account,author,logout,error,retry,loading]=labels[lang];return {account,author,logout,error,retry,loading};}
