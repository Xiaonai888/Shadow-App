import React,{createContext,useContext,useState} from 'react';
import type {Account} from './authTypes';
const Context=createContext<{account:Account|null;activate:(a:Account)=>void;clear:()=>void}|null>(null);
// Memory only until native secure persistence and server logout are integrated.
export function AccountProvider({children}:React.PropsWithChildren){const [account,setAccount]=useState<Account|null>(null);return <Context.Provider value={{account,activate:setAccount,clear:()=>setAccount(null)}}>{children}</Context.Provider>}
export function useAccount(){const value=useContext(Context);if(!value)throw Error('ACCOUNT_PROVIDER_REQUIRED');return value;}
