// A single in-memory lifetime for private work. No token persistence here.
export class SessionLifecycle {
 private controller = new AbortController();
 private generation = 0;
 snapshot(){return {generation:this.generation,signal:this.controller.signal};}
 rotate(){this.controller.abort();this.controller=new AbortController();this.generation++;}
 current(generation:number){return generation===this.generation;}
}
export const sessionLifecycle=new SessionLifecycle();
