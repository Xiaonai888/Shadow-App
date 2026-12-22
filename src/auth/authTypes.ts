export type Account={accountId:string;token:string;name:string;username:string};
export type Challenge={id:string;deviceKey:string;emailRequired:boolean;pinRequired:boolean};
export type LoginResult={kind:'account';account:Account}|{kind:'challenge';challenge:Challenge};
export const deviceKeyValid=(key:string)=>/^[a-f0-9]{64}$/.test(key);
