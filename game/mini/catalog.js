// Order in the lobby. Each entry has its own URL, rules, artwork and six stages.
export const games = [
  ['lotus-hop', '荷塘轻功', 'LOTUS HOP', '蓄力跳上漂移的荷叶', '时机', '#a4f996', '#143831', '荷叶开始漂移，落点要看半秒之后。'],
  ['ice-mail', '冰川邮差', 'ICE MAIL', '滑到底，收齐信再回家', '路线', '#8ee9ff', '#173452', '只有 9 步，先找能让你停下的冰山。'],
  ['cloud-dive', '追风纸翼', 'PAPER GLIDER', '借风穿过山谷石门', '飞行', '#ffbe85', '#492439', '门变窄了，过完上一道就要为下一道调高度。'],
  ['drum-fest', '狸猫鼓会', 'DRUM FEST', '左右合拍，接住切分音', '节奏', '#ff997b', '#481c32', '遇到连拍别抢拍，注意两边的间隔。'],
  ['canal', '花园水渠', 'BLOOM CANAL', '转动水渠，让花园盛开', '解谜', '#d5f478', '#263828', '水渠扩到 16 格，先从固定的花苞倒推。'],
  ['moon-lander', '月面着陆', 'MOON LANDER', '逆风减速，稳稳落地', '操控', '#ccbeff', '#292449', '关闭辅助推力，处理向右的侧风。'],
  ['macarons', '甜点分装', 'MACARON MIX', '腾挪空间，分好马卡龙', '整理', '#ffa6cc', '#412349', '4 种口味共用两个空盘，留一个用来周转。'],
  ['orbit-link', '引力接力', 'ORBIT LINK', '沿切线飞向下一颗星', '预判', '#98d5ff', '#182a53', '每次抵达后反转方向，虚线也不再变绿。'],
  ['bay-putt', '一杆入湾', 'BAY PUTT', '借岸反弹，绕障进洞', '运动', '#89ffda', '#12393e', '木板挡住直线，试试从右边绕过去。'],
  ['firefly', '萤火回声', 'FIREFLY ECHO', '记住萤火虫的闪光顺序', '记忆', '#faff96', '#223331', '每轮多记两只，试着分成几组。'],
  ['night-ferry', '海港调度', 'NIGHT FERRY', '切换航标，引船归港', '调度', '#82e7fa', '#143456', '多了两处岔路，要同时照顾 4 个码头。'],
  ['rice-run', '饭团快递', 'RICE EXPRESS', '推好餐盒，小心墙角', '推理', '#ffc384', '#432636', '两盒挤在一起，先给小猫留出绕行的路。'],
  ['snow-turn', '雪道穿旗', 'SNOW TURN', '压弯绕桩，滑出漂亮弧线', '运动', '#9be7ff', '#1a3353', '9 道旗门更窄，过旗之前就要准备转向。'],
  ['star-quilt', '彩线织梦', 'DREAM LOOM', '同纹连线，填满织板', '连线', '#ffacf3', '#39214a', '要绕开中间的纽扣，留一条路给最后一对。'],
  ['twin-rail', '极光双轨', 'AURORA RAIL', '翻转重力，穿越冰洞', '跑酷', '#78fce4', '#133844', '连着两块晶石可能在同一侧，别急着翻回去。'],
  ['tea-rush', '茶铺快手', 'TEA RUSH', '记配方，赶在打烊前出杯', '经营', '#ffc87f', '#442f2b', '两张订单同时倒计时，点订单可以换杯。'],
  ['light-shift', '星灯棋局', 'STAR SHIFT', '翻转十字，点亮星阵', '烧脑', '#e3c0ff', '#2e1952', '7 步点亮 16 盏。有时候要先把亮灯关掉。'],
  ['dial', '钟楼密锁', 'CLOCKWORK', '扣准齿轮，解开变速锁', '反应', '#ffdf83', '#3b2437', '每次命中后红针都会换方向。'],
  ['sum-trail', '凑个整', 'SUM TRAIL', '串起数字，凑齐目标数', '数字', '#a2f9be', '#143930', '合计还是 10，别给角落留下一颗孤零零的数。'],
  ['tile-dock', '积木码头', 'TILE DOCK', '旋转货箱，拼满船舱', '拼图', '#ffc692', '#25364f', '4 块货箱拼满 16 格，试试旋转长条。']
].map(([id, name, en, description, genre, accent, tone, nextTip]) => ({id, name, en, description, genre, accent, tone, nextTip}));

export const levels = 6;
export const saveKey = id => 'mai:mini:v1:' + id;

export function loadScores(id) {
  let values;
  try { values = JSON.parse(localStorage.getItem(saveKey(id))); } catch {}
  return Array.from({length: levels}, (_, i) =>
    Number.isFinite(values?.[i]) && values[i] > 0 ? values[i] : 0);
}
