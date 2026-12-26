// runs in page: seeds a small shop
window.__seed=function(theme,glass){
 var now=Date.now(),u=function(i){return "id"+i};
 var ps=[["Sugar 1kg",3200,2600,40],["Rice 1kg",3500,2900,8],["Cooking oil 1L",7000,5900,3],["Soap",1500,1000,60],["Bread",1800,1400,12]].map(function(p,i){return {id:u(i),name:p[0],price:p[1],cost:p[2],qty:p[3],stock:p[3],unit:"pc",cat:"Groceries",low:5}});
 var sales=[0,1,2,3].map(function(i){return {id:"s"+i,at:new Date(now-i*3600e3).toISOString(),method:"cash",items:[{pid:u(i),id:u(i),name:ps[i].name,qty:2,price:ps[i].price,cost:ps[i].cost}],total:ps[i].price*2,paid:ps[i].price*2}});
 var st={v:2,savedAt:now,shops:[{id:"shopA",v:1,savedAt:now,examples:false,settings:{shopName:"Test shop",owner:"Asha",phone:"0700000000",theme:theme||"light",accent:"shoppro",lang:"en",currency:"TSh",decimals:0,lowStock:5,setupDone:true},products:ps,sales:sales}]};
 localStorage.setItem("shoppro-reset","2026-12-09-new-customer-4");
 localStorage.setItem("duka-manager-state-v1",JSON.stringify(st));localStorage.setItem("duka-current-shop","shopA");
 localStorage.setItem("duka-prefs",JSON.stringify({lang:"en",theme:theme||"light",disp:{me:{glass:!!glass,glassL:90}}}));localStorage.removeItem("tz-snap");
};
