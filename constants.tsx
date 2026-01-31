
import { Chore, Reward } from './types';

export const INITIAL_CHORES: Chore[] = [
  { id: 'c1', title: 'お皿洗い', points: 1, icon: 'fa-sink' },
  { id: 'c2', title: 'ゴミ出し', points: 1, icon: 'fa-trash' },
  { id: 'c3', title: 'お部屋の掃除', points: 1, icon: 'fa-broom' },
  { id: 'c4', title: 'お洗濯物を畳む', points: 1, icon: 'fa-shirt' },
  { id: 'c5', title: 'お風呂掃除', points: 1, icon: 'fa-bath' },
  { id: 'c6', title: '靴を並べる', points: 1, icon: 'fa-shoe-prints' },
  { id: 'c7', title: '植物への水やり', points: 1, icon: 'fa-seedling' },
  { id: 'c8', title: 'テーブル拭き', points: 1, icon: 'fa-hand-sparkles' },
  { id: 'c9', title: 'ワンちゃんの散歩', points: 1, icon: 'fa-dog' },
  { id: 'c10', title: '宿題を終わらせる', points: 1, icon: 'fa-book' },
];

export const REWARDS: Reward[] = [
  { id: 'r1', name: 'ぴかぴかロボット', imageUrl: '' },
  { id: 'r2', name: 'もこもこヒツジ', imageUrl: '' },
  { id: 'r3', name: 'おそうじペンギン', imageUrl: '' },
  { id: 'r4', name: 'きらきらドラゴン', imageUrl: '' },
  { id: 'r5', name: 'まじめなタヌキ', imageUrl: '' },
  { id: 'r6', name: 'はたらきバチ', imageUrl: '' },
  { id: 'r7', name: 'おうさまライオン', imageUrl: '' },
  { id: 'r8', name: 'はやいぞうさぎ', imageUrl: '' },
  { id: 'r9', name: 'ちからもちゾウ', imageUrl: '' },
  { id: 'r10', name: '黄金のフェニックス', imageUrl: '' },
];
