
window.PowerCapCalc = (() => {
  const ratings=[6,10,16,20,25,32,40,50,63,80,100,125,160,200,250,315,400,500,630,800,1000];
  const sizes=[1.5,2.5,4,6,10,16,25,35,50,70,95,120,150,185,240,300];
  const baseCuPVC={
    b1:[15.5,21,28,36,50,68,89,110,134,171,207,239,272,310,364,419],
    b2:[14.5,20,26,34,46,62,80,99,118,149,179,206,236,268,315,363],
    c:[17.5,24,32,41,57,76,101,125,151,192,232,269,309,353,415,477],
    e:[18.5,25,34,43,60,80,106,131,158,200,241,278,318,362,424,486]
  };
  const nextRating=x=>Number.isFinite(x)&&x>0?(ratings.find(r=>r>=x)??null):null;
  function project({P,V,f,fp1,fp2,trafo,z,iccMeasured,thdv,thdi,h3,h5}){
    if(![P,V,f,fp1,fp2,trafo,z,iccMeasured,thdv,thdi,h3,h5].every(Number.isFinite)||P<=0||V<=0||![50,60].includes(f)||fp1<=0||fp1>1||fp2<=0||fp2>1||trafo<=0||z<=0||iccMeasured<0||[thdv,thdi,h3,h5].some(x=>x<0))throw Error('Dados elétricos inválidos.');
    const phi1=Math.acos(fp1),phi2=Math.acos(fp2);
    const q1=P*Math.sqrt((1-fp1)*(1+fp1))/fp1,qTarget=P*Math.sqrt((1-fp2)*(1+fp2))/fp2,qc=Math.max(0,q1-qTarget);
    const step=5,bank=qc===0?0:Math.min(Math.ceil(qc/step)*step,Math.floor(q1/step)*step);
    const q2=q1-bank,ic=bank*1000/(Math.sqrt(3)*V),idesign=1.43*ic;
    const s1=P/fp1,s2=Math.hypot(P,q2),free=s1-s2,fpAchieved=P/s2;
    const inTrafo=trafo*1000/(Math.sqrt(3)*V),iccEstimated=inTrafo*100/z;
    const iccA=iccMeasured>0?iccMeasured*1000:iccEstimated,scc=iccA*Math.sqrt(3)*V/1000;
    if(![q1,qTarget,qc,bank,q2,ic,idesign,s1,s2,free,fpAchieved,inTrafo,iccA,scc].every(Number.isFinite)||iccA<=0)throw Error('Valores fora da faixa numérica.');
    const hd=PowerCapHarmonics.decision(thdv,thdi,h3,h5),res=PowerCapHarmonics.resonance(scc,bank,f);
    return {P,V,f,fp1,fp2,trafo,z,phi1,phi2,q1,q2,qTarget,qc,bank,ic,idesign,s1,s2,free,fpAchieved,inTrafo,iccA,scc,hd,res,breaker:nextRating(idesign)};
  }
  function tempFactor(ins,t){const pvc={30:1,35:.94,40:.87,45:.79,50:.71,55:.61,60:.5},xlpe={30:1,35:.96,40:.91,45:.87,50:.82,55:.76,60:.71};return (ins==='pvc'?pvc:xlpe)[t]||.7}
  function groupFactor(g){return({1:1,2:.8,3:.7,4:.65,5:.6,6:.57})[g]||.57}
  function ampacity(s,method,mat,ins){const idx=sizes.indexOf(s);let a=baseCuPVC[method][idx];if(ins==='xlpe')a*=1.15;if(mat==='al')a*=.78;return a}
  function kShort(mat,ins){if(mat==='cu')return ins==='xlpe'?143:115;return ins==='xlpe'?94:76}
  function cable(p,{length,material,insulation,method,ambient,grouping,clearTime,icu,dropLimit,jbus}){
    if(![length,ambient,grouping,clearTime,icu,dropLimit,jbus].every(Number.isFinite)||length<0||!['cu','al'].includes(material)||!['pvc','xlpe'].includes(insulation)||!baseCuPVC[method]||![30,35,40,45,50,55,60].includes(ambient)||!Number.isInteger(grouping)||grouping<1||grouping>6||clearTime<=0||clearTime>5||icu<=0||dropLimit<=0||jbus<=0)throw Error('Dados de pré-dimensionamento inválidos.');
    const kt=tempFactor(insulation,ambient),kg=groupFactor(grouping),required=p.idesign/(kt*kg),sShort=p.iccA*Math.sqrt(clearTime)/kShort(material,insulation);
    const rho=material==='cu'?.0175:.0282,X=.08,L=length/1000;
    const dropFor=s=>Math.sqrt(3)*p.ic*Math.hypot(rho*1000/s*1.2,X)*L/p.V*100;
    // Base tabular e fatores são aproximações educacionais, não tabelas normativas verificadas.
    const chosen=p.bank>0&&p.breaker!==null?(sizes.find(s=>s>=sShort&&ampacity(s,method,material,insulation)*kt*kg>=Math.max(p.idesign,p.breaker)&&dropFor(s)<=dropLimit)??null):null;
    const izBase=chosen===null?null:ampacity(chosen,method,material,insulation),izCorr=chosen===null?null:izBase*kt*kg,drop=chosen===null?null:dropFor(chosen);
    return {kt,kg,required,sShort,chosen,izBase,izCorr,drop,dropOk:chosen!==null&&drop<=dropLimit,thermalOk:chosen!==null&&izCorr>=Math.max(p.idesign,p.breaker),shortOk:chosen!==null&&chosen>=sShort,icuOk:icu*1000>=p.iccA,busArea:p.bank>0?p.idesign/jbus:null};
  }
  return {project,cable,nextRating};
})();
