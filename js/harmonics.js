window.PowerCapHarmonics = {
 decision(thdv,thdi,i3,i5){
  if(![thdv,thdi,i3,i5].every(x=>Number.isFinite(x)&&x>=0))return {type:'Dados inválidos',p:null,blocked:true,text:'Informe dados de medição válidos.'};
  if(thdv>7)return {type:'Estudo específico obrigatório',p:null,blocked:true,text:'THDv > 7%: alerta didático prioritário. Exigir estudo de qualidade de energia; não selecionar reator automaticamente.'};
  if(thdv<=3&&thdi<=10)return {type:'Avaliar banco convencional',p:0,blocked:false,text:'Triagem didática preliminar; confirmar espectro, carga e catálogo. Limiares não equivalem a limites normativos.'};
  if(i5>0&&i3>0.2*i5)return {type:'Avaliar dessintonia de 14%',p:14,blocked:false,text:'Triagem didática por I3/I5; validar com estudo e fabricante. Não é seleção executiva.'};
  return {type:'Avaliar dessintonia de 7%',p:7,blocked:false,text:'Hipótese didática; validar espectro e fabricante. Não é seleção executiva.'};
 },
 resonance(sccKva,bankKvar,freq){
  if(![sccKva,bankKvar,freq].every(Number.isFinite)||sccKva<=0||bankKvar<=0||freq<=0)return {h:null,fr:null,nearest:null,risk:false,applicable:false};
  const h=Math.sqrt(sccKva/bankKvar),fr=h*freq,orders=[3,5,7,11,13];
  if(!Number.isFinite(h)||!Number.isFinite(fr))return {h:null,fr:null,nearest:null,risk:false,applicable:false};
  const nearest=orders.reduce((a,b)=>Math.abs(b-h)<Math.abs(a-h)?b:a,3);
  return {h,fr,nearest,risk:Math.abs(h-nearest)<0.45,applicable:true};
 }
};