// Compare latest Web computed geometry against the approved measured Web reference.
// This DOES NOT verify the native App rendering.
import {readFileSync,writeFileSync} from 'node:fs';
import {resolve} from 'node:path';

const json=p=>JSON.parse(readFileSync(p,'utf8'));
const near=(a,b,limit=2)=>Number.isFinite(a)&&Number.isFinite(b)&&Math.abs(a-b)<=limit;
export function inspect(reference,measurements){
 const out={schemaVersion:1,referenceWebCommit:reference.webCommit,status:'review_required',nativeVerified:false,viewports:{}};
 let changes=0, unresolved=0, invalid=0;
 for(const width of [390,430]){
  const key=String(width),current=measurements[key],baseline=reference.viewports?.[key];
  if(!baseline||!current){out.viewports[key]={status:'missing'};invalid++;continue;}
  if(current.measurementValid!==true||current.viewport?.width!==width){out.viewports[key]={status:'invalid_web_measurement',reason:current.layoutError||'Unexpected viewport or CSS failure'};invalid++;continue;}
  const records=[];
  for(const [name,expected] of Object.entries(baseline)){
   const index=expected.sourceIndex;
   if(!Number.isInteger(index)||index<0||!expected.rect){records.push({anchor:name,status:'unresolved_source_index'});unresolved++;continue;}
   const element=current.elements?.[index];
   if(!element?.rect){records.push({anchor:name,status:'missing_element',sourceIndex:index});unresolved++;continue;}
   const deltas={};
   for(const field of ['x','y','width','height']){
    if(!Number.isFinite(element.rect[field])||!Number.isFinite(expected.rect[field]))continue;
    const diff=Number((element.rect[field]-expected.rect[field]).toFixed(2));
    if(!near(element.rect[field],expected.rect[field]))deltas[field]=diff;
   }
   const css={};
   for(const field of ['fontSize','fontWeight','fontFamily','color','backgroundColor','borderRadius','padding','gap']){
    const old=expected.styles?.[field],now=element.styles?.[field];
    if(old!==undefined&&now!==undefined&&String(old)!==String(now))css[field]={old,current:now};
   }
   const different=Object.keys(deltas).length||Object.keys(css).length;
   if(different)changes++;
   records.push({anchor:name,status:different?'changed':'matching',sourceIndex:index,observedTag:element.tag,deltas,css});
  }
  out.viewports[key]={status:'measured',anchors:records,changedAnchors:records.filter(x=>x.status==='changed').length,unresolvedAnchors:records.filter(x=>x.status.startsWith('missing')||x.status.startsWith('unresolved')).length};
 }
 out.summary={changedAnchors:changes,unresolvedAnchors:unresolved,invalidViewports:invalid};
 out.status=invalid?'invalid_web_reference':unresolved?'review_anchor_mapping':changes?'web_reference_drift':'web_reference_stable';
 return out;
}
const direct=process.argv[1]&&resolve(process.argv[1])===resolve(new URL(import.meta.url).pathname);
if(direct){
 if(process.argv.includes('--self-test')){
  const ref={webCommit:'123',viewports:{'390':{header:{rect:{x:0,y:0,width:36,height:36},sourceIndex:0,styles:{fontSize:'16px'}}},'430':{header:{rect:{x:0,y:0,width:36,height:36},sourceIndex:0,styles:{fontSize:'16px'}}}}};
  const measurement=w=>({measurementValid:true,viewport:{width:w},elements:[{tag:'DIV',rect:{x:0,y:0,width:36,height:36},styles:{fontSize:'16px'}}]});
  if(inspect(ref,{'390':measurement(390),'430':measurement(430)}).status!=='web_reference_stable')throw Error('Geometry self-test failed');
  console.log('PASS geometry self-test');
 }else{
  const [reference,measured390,measured430,target]=process.argv.slice(2);
  if(!reference||!measured390||!measured430||!target)throw Error('Usage: geometry-drift.mjs REFERENCE_JSON MEASURED_390_JSON MEASURED_430_JSON OUTPUT_JSON');
  const data=inspect(json(reference),{'390':json(measured390),'430':json(measured430)});
  writeFileSync(target,JSON.stringify(data,null,2));
  console.log(`Web geometry status: ${data.status}; changed: ${data.summary.changedAnchors}; unresolved: ${data.summary.unresolvedAnchors}`);
  if(data.summary.invalidViewports)process.exitCode=1;
 }
}
