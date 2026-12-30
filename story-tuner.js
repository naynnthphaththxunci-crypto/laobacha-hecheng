import { storyCheckpoints } from './story-checkpoints.js';
import { storyDayStart, storyDay, storyTitles } from './story-days.js';

const ids = Object.keys(storyCheckpoints);
const days = [...new Set(ids.map(id => storyDay(Number(id.slice(1)))))];
const pageSize = 4;
const digits = value => String(value).padStart(2, '0');

// Snapshot timestamps are relative to the instant the notebook became available.
export function restoreStoryCheckpoint(id, now, today) {
  if (!ids.includes(id)) return null;
  const state = JSON.parse(JSON.stringify(storyCheckpoints[id]));
  state.energyTs += now;
  state.playStartedAt += now;
  state.firstPlayDate = state.adDay = today;
  if (state.shopPurchases?.free) state.shopPurchases.free = today;
  for (const order of state.orders) {
    if (order.readyAt != null) order.readyAt += now;
  }
  for (const piece of [...state.board.flat(), ...state.pending, ...state.rewards]) {
    if (!piece) continue;
    for (const key of ['cooldownUntil', 'readyAt', 'bubbleUntil']) {
      if (piece[key]) piece[key] += now;
    }
  }
  // The second notebook's pointing character is an animation, outside the save.
  if (id === 's2') state.watermelonGuideSeen = false;
  return state;
}

export function tunerLayout(width, height, menu, active, nextId) {
  const day = menu.day;
  const daily = day ? ids.filter(id => storyDay(Number(id.slice(1))) === day) : [];
  const page = menu.page;
  const pages = Math.ceil(days.length / pageSize);
  const options = day ? daily : days.slice(page * pageSize, (page + 1) * pageSize);
  const paging = !day && pages > 1;
  const full = day ? 118 + options.length * 48 : 212 + options.length * 58 + (paging ? 44 : 0);
  const scale = Math.min(1, (height - 24) / full);
  const w = Math.min(354, width - 24);
  const card = { x:(width-w)/2, y:(height-full*scale)/2, w, h:full*scale };
  const box = (top, h, left=16, size=w-32) => ({
    x:card.x+left, y:card.y+top*scale, w:size, h:h*scale,
  });
  const rows = options.map((value,index) => {
    if (day) {
      const no = Number(value.slice(1));
      return { ...box(86+index*48,42), kind:'tunerStory', id:value, number:digits(no),
        title:storyTitles[no-1] || '剧情 '+no, current:nextId===value };
    }
    const entries = ids.filter(id => storyDay(Number(id.slice(1))) === value);
    const start = storyDayStart(value);
    return { ...box(88+index*58,50), kind:'tunerDay', id:value, title:'第 '+value+' 天',
      range:'剧情 '+digits(start)+' – '+digits(start+entries.length-1), current:entries.includes(nextId) };
  });
  const close = { ...box(13,32,w-72,56), kind:day?'tunerBack':'tunerClose' };
  const buttons = [close, ...rows];
  const actions = full - 112;
  if (paging) {
    if (page>0) buttons.push({...box(actions-43,32,16,74),kind:'tunerPrev',label:'上一页'});
    if (page+1<pages) buttons.push({...box(actions-43,32,w-90,74),kind:'tunerNext',label:'下一页'});
  }
  const energy = box(actions,41);
  const bottom = box(actions+50,43);
  if (!day) buttons.push({...energy,kind:'tunerEnergy'}, {...bottom,kind:active?'tunerReturn':'tunerWipe'});
  return {card,close,buttons,rows,energy,bottom,day,active,scale};
}
