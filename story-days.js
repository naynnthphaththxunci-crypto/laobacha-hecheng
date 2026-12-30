// PSD chapter grid counts are independent of the device clock.
import { storyDayDesign } from "./story-day-design.js";
export const storiesPerDay = 7;
export const storyTitles = [
  '又不中奖', '桌下的怪东西', '收工回家', '侬侬帮忙', '奇怪的小芒', '我的布娃娃', '包租婆催租',
  '热心老头？', '认识公海', '摩托车被偷', '警员询问', '车找到了？！', '店里的“小偷”', '又一个娃娃',
];

export function storyDay(number) {
  return storyDayLayout(number).day;
}

export function storyDayLayout(number) {
  const found=storyDayDesign.find(row=>number<row.start+row.slots);
  if(found)return found;
  const last=storyDayDesign.at(-1);
  const start=last.start+last.slots;
  const extra=Math.max(0,Math.floor((number-start)/storiesPerDay));
  return {...storyDayDesign[0],day:last.day+1+extra,start:start+extra*storiesPerDay,milestones:[],fallback:true};
}
export function storyDayStart(day) {
  const last=storyDayDesign.at(-1);
  return storyDayDesign[day-1]?.start ?? last.start+last.slots+(day-storyDayDesign.length-1)*storiesPerDay;
}
