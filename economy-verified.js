// Published reference values, no inferred odds or prices. 2026-12-30.
// https://game-kitchen.com/gossip-harbor/items/
// https://game-kitchen.com/gossip-harbor/player-levels/
export const xpToNext=[30,45,60,75,75,90,90,105,105,105,120,120,120,135,135,135,150,150,150,150,165,165,165,165,180,180,180,180,195,195,195,195,195,210,210,210,210,225,225,225,225,225,225,225,225,225,225,225,225,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,240,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,255,270,270,270,270,270,270,270,270,270,270,285,285,285,285,285,285,285,285,285,285,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300,300];
// Row N reward is for completing level N (reaching N+1), matching early recorded rewards.
export const chestRewardByCompletedLevel=[null,null,null,"red","red","green","green","green","red","green","green","green","green","red","green","green","red","red","red","red","red","green","red","red","green","red","red","green","red","green","red","red","green","red","green","red","red","green","red","red","green","red","red","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red","green","red"];
export const sellPrices={
 food:[0,0,0,0,1,2,3,4,5,6,7,8,9,10,11],
 bev:[0,0,0,0,1,2,3,4,5,6,7,8,9,10],
 meat:[0,0,1,2,3,4,5], mint:[0,0,1,2,3,4,5],
 toy:[0,0,1,2,3,4,5,6,7,8,9],bed:[0,0,1,2,3,4,5,6,7,8,9,10],
 fish:[0,0,1,2,3,4,5,6,7,8],plant:[0,0,1,2,3,4,5],wand:[0,0,1,2,3,4,5]
};
// blank cells are null (undocumented, not an asserted zero).
export const bubbleChances={
 food:[null,null,null,3,5,8,10,15,20,33,33,33,33,33,33],
 bev:[null,null,3,5,8,10,15,20,33,33,33,33,33,33],
 meat:[null,null,5,10,15,15,null],mint:[null,null,5,10,15,15,null],
 toy:[null,null,5,10,15,20,25,30,35,40,null],
 bed:[null,null,5,10,15,20,25,30,35,40,40,40],
 fish:[null,1,3,5,10,15,20,25,33,33],
 plant:[null,5,10,15,25,25,null],wand:[null,10,15,20,25,30,35]
};
export function producerCycle(id,level){
 if(id==='food'&&level>=4&&level<=11)return {taps:80,ms:level===4?2000:level===5?30000:180000};
 if(id==='bev'&&level>=4&&level<=11)return {taps:80,ms:level===4?6000:180000};
 if(id==='toy'&&level>=5&&level<=11)return {taps:36,ms:180000};
 if(id==='bed'&&level>=5&&level<=11)return {taps:42,ms:180000};
 if(id==='boat'&&level>=5&&level<=11)return {taps:26,ms:180000};
 // Allen confirmed international Orange Tree cycle values for levels 6–10.
 // Levels 1–5 are non-producing merge materials.
 if(id==='plant'&&level>=6&&level<=10)return {taps:[6,8,10,12,12][level-6],ms:[60,80,110,160,160][level-6]*60000};
 return null;
}
// Cross-checked slots 6–24. Slot 25 conflicts (12,350/12,390); no spending beyond that point.
export const warehousePrices=[50,55,65,80,100,130,165,225,305,420,580,805,1125,1580,2215,3125,4400,6210,8770];
export function warehouseCapacity(state){return Math.max(5,Math.min(24,Number.isInteger(state.storageSlots)?state.storageSlots:5));}
export function warehouseNextPrice(state){return warehousePrices[warehouseCapacity(state)-5]??null;}

export function buyWarehouseSlot(state){
 if(!state.storageOpen)return {ok:false,reason:'closed'};
 const price=warehouseNextPrice(state);
 if(price===null)return {ok:false,reason:'unverified'};
 if(state.gems<price)return {ok:false,reason:'gems'};
 state.gems-=price;state.storageSlots=warehouseCapacity(state)+1;
 return {ok:true,price,capacity:state.storageSlots};
}
