/** App account subpages. Keep existing route IDs unchanged for backwards compatibility. */
export const mineMenu = [
 ['support','Support','ជំនួយ'],['messages','Messages','សារ'],['settings','Settings','ការកំណត់'],['wallet','Wallet','កាបូប'],['checkin','Check-in','ចូលប្រចាំថ្ងៃ'],['dashboard','Author Dashboard','ផ្ទាំងគ្រប់គ្រងអ្នកនិពន្ធ'],['premium','Premium','Premium'],['mall','Shadow Mall','Shadow Mall'],['earnings','Earnings','ចំណូល'],['comments','My Comments','មតិរបស់ខ្ញុំ'],['library','Library','បណ្ណាល័យ'],['frame','My Frame','ស៊ុមរបស់ខ្ញុំ'],['app','App','កម្មវិធី'],['game','Game','ហ្គេម'],['saved','Saved Posts','ប្រកាសដែលបានរក្សាទុក'],['feedback','Feedback','មតិយោបល់'],['help','Help Center','មជ្ឈមណ្ឌលជំនួយ'],['about','About Us','អំពីយើង'],['author','Author Page','ទំព័រអ្នកនិពន្ធ'],['write','Write','សរសេររឿង'],
 ['insights','Author Insights','ស្ថិតិអ្នកនិពន្ធ'],
] as const;
export type MinePage = typeof mineMenu[number][0];
export function mineTitle(id:MinePage,language:string){const item=mineMenu.find(x=>x[0]===id);return item?(language==='km'?item[2]:item[1]):'';}
