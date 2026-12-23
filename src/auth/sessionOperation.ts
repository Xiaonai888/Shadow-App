// Prevent concurrent storage mutations; release even on failure.
export class SessionOperation {
 private busy=false;
 async run<T>(operation:()=>Promise<T>):Promise<T>{if(this.busy)throw Error('ACCOUNT_BUSY');this.busy=true;try{return await operation();}finally{this.busy=false;}}
}
