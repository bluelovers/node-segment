/**
 * Created by user on 2018/4/16/016.
 */

import { SubSModuleOptimizer } from '../mod';
import { IDICT, IDICT_SYNONYM, IWord } from '../Segment';
import { IWordDebug } from '../util';
import { hexAndAny } from '../util/index';
import { COLOR_HAIR } from '../mod/COLORS';

import UString from 'uni-string';
import { isSet, isUnset } from '../util/isUnset';
import { EnumDictDatabase } from '@novel-segment/types';

/**
 * 繁體中文同義詞優化器
 *
 * 以詞意來自動轉換 而不需要手動加入字典於 synonym.txt
 * 適用於比較容易需要人工處理的轉換
 *
 * 自動處理 `里|后`
 *
 * 建議在字典內追加人名地名等等名字 來增加準確性
 * 防止轉換錯誤
 *
 * @todo 發于余干松冲准呆只范舍涂
 */
export class ZhtSynonymOptimizer extends SubSModuleOptimizer
{
	/**
	 * 優化器名稱
	 */
	override name = 'ZhtSynonymOptimizer';

	/**
	 * 同義詞字典快取
	 *
	 * 儲存詞彙與其對應同義詞的對應表
	 *
	 * @protected
	 */
	protected _SYNONYM?: IDICT_SYNONYM;

	/**
	 * 主詞彙表快取
	 *
	 * 用於查詢詞彙的詞性、頻率等資訊
	 *
	 * @protected
	 */
	protected override _TABLE: IDICT<IWord>;

	/**
	 * 初始化並快取字典資料
	 *
	 * 從分段器 (Segment) 中取得各類字典資料並快取至實例屬性，
	 * 以避免重複查詢造成的效能損耗。
	 *
	 * @override
	 * @protected
	 */
	override _cache()
	{
		super._cache();

		/** 取得主詞彙表 */
		this._TABLE = this.segment.getDict('TABLE');
		/** 取得詞性標註常數 */
		this._POSTAG = this.segment.POSTAG;

		/** 取得同義詞字典 */
		this._SYNONYM = this.segment.getDict('SYNONYM') || {};

		/** 取得同義詞轉換黑名單 */
		this._BLACKLIST = this.segment.getDict(EnumDictDatabase.BLACKLIST_FOR_SYNONYM) || {};
	}

	/**
	 * 檢查詞彙是否在同義詞轉換黑名單中
	 *
	 * 黑名單中的詞彙將不會被自動轉換，用於保護特定詞彙不被錯誤轉換。
	 *
	 * @param {string} w - 要檢查的詞彙
	 * @returns {boolean | null} 若在黑名單中返回 true，否則返回 null
	 */
	isSynonymBlacklist(w: string)
	{
		if (this._BLACKLIST[w])
		{
			return true;
		}

		return null;
	}

	/**
	 * 取得詞彙的同義詞
	 *
	 * 優先從同義詞字典中查找原始詞彙的對應詞，
	 * 若找到的結果本身也有同義詞對應，則繼續遞迴查找。
	 *
	 * @protected
	 * @param {string} w - 原始詞彙
	 * @param {string} nw - 預設的新詞彙
	 * @returns {string} 最終的同義詞結果
	 */
	protected _getSynonym(w: string, nw: string): string
	{
		const SYNONYM = this._SYNONYM;

		/** 檢查原始詞彙是否有同義詞對應 */
		if (w in SYNONYM)
		{
			nw = SYNONYM[w];
		}

		/** 檢查新詞彙是否也有同義詞對應（雙層查找） */
		if (nw in SYNONYM)
		{
			//let w = nw;
			nw = SYNONYM[nw];
		}

		return nw;
	}

	/**
	 * 執行繁簡轉換優化
	 *
	 * 此方法為核心優化邏輯，遍歷所有詞彙並根據上下文進行智能轉換。
	 *
	 * 主要處理的轉換規則：
	 * - 「里」→「裡」：根據前後文判斷是否為方位詞
	 * - 「后」→「後」：根據前後文判斷是否為時間/方位詞
	 * - 「发/發」→「髮」：根據前文判斷是否與頭髮相關
	 * - 「于」→「於」：根據前後文判斷是否為介詞
	 * - 「么」→「麼」：句末語氣詞轉換
	 *
	 * @override
	 * @template T - 詞彙類型，需繼承 IWordDebug
	 * @param {T[]} words - 待優化的詞彙陣列
	 * @returns {T[]} 優化後的詞彙陣列
	 */
	override doOptimize<T extends IWordDebug>(words: T[]): T[]
	{
		const self = this;
		const POSTAG = this._POSTAG;
		const TABLE = this._TABLE;
		const SYNONYM = this._SYNONYM;

		let i = 0;

		/** 右標點符號列表，用於判斷句子結構 */
		let CLOSE_P = ['】', '」', '》', '』', '］', '’', '”', '〉'];
		/** 分隔符號列表 */
		let SEP_P = ['、', ',', '…'];

		while (i < words.length)
		{
			/** w0: 前一個詞彙, w1: 當前詞彙, w2: 後一個詞彙 */
			let w0: IWord = words[i - 1] || null;
			let w1 = words[i];
			let w2: IWord = words[i + 1] || null;

			/** 跳過黑名單中的詞彙 */
			if (this.isSynonymBlacklist(w1.w))
			{
				i++;
				continue;
			}

			let bool: boolean;

			/** 取得當前詞彙的字元長度 */
			let w1_len = UString.size(w1.w);

			/** 新的詞性標註 */
			let new_p: number;

			/** 處理單字詞彙 */
			if (w1_len === 1)
			{
				//console.log(w1);

				/**
				 * ==================== 「里」轉換邏輯 ====================
				 * 「里」可為：1. 長度單位(公里) 2. 方位詞(裡面)
				 */
				if (w1.w === '里')
				{
					/** 若前詞以「的」結尾或為「和」，則不轉換（可能是人名地名） */
					if (w0 && (
						w0.w.slice(-1) === '的'
						|| w0.w === '和'
					))
					{

					}
					/** 若前詞為右標點，轉換為「裡」（表示方位） */
					else if (w0 && CLOSE_P.includes(w0.w))
					{
						w1.ow = w1.w;
						w1.w = '裡';

						bool = true;
					}
					/** 若前詞為名詞、處所、方位、時間或動詞，轉換為「裡」 */
					else if (w0 && hexAndAny(w0.p,
						/** 名詞 */
						POSTAG.D_N,

						/** 處所 */
						POSTAG.D_S,

						/** 方位 */
						POSTAG.D_F,

						/** 时间词 */
						POSTAG.D_T,

						/** 动词 训练 */
						POSTAG.D_V,
					))
					{
						w1.ow = w1.w;
						w1.w = '裡';

						bool = true;
					}
				}
				/**
				 * ==================== 「后」轉換邏輯 ====================
				 * 「后」可為：1. 皇后 2. 方位/時間詞(後面、之後)
				 */
				else if (w1.w === '后')
				{

					/** 若前詞為「和」，不轉換（可能是人名如「和后」） */
					if (w0 && (
						w0.w === '和'
					))
					{

					}
					/** 若前詞為右標點，轉換為「後」（表示時間/方位） */
					else if (w0 && CLOSE_P.includes(w0.w))
					{
						w1.ow = w1.w;
						w1.w = '後';

						bool = true;
					}
					/** 特殊詞彙處理：「腰后」→「腰後」 */
					else if (w0 && ['腰'].includes(w0.w))
					{
						w1.ow = w1.w;
						w1.w = '後';

						bool = true;
					}
					/**
					 * 根據前詞詞性判斷：若為動詞、處所、時間、名詞、數量詞、方位詞、副詞等，轉換為「後」
					 * 如果前一個項目為
					 */
					else if ((w0?.p && hexAndAny(w0.p,

						/** 动词 離開 */
						POSTAG.D_V,
						/** 处所词 */
						POSTAG.D_S,
						/** 时间词 */
						POSTAG.D_T,
						/** 名词 名语素 */
						POSTAG.D_N,
						/** 数量词 - 几次后 */
						POSTAG.D_MQ,
						POSTAG.A_M,

						/** 方位词 方位语素 */
						POSTAG.D_F,

						/** 副词 */
						POSTAG.D_D,

						POSTAG.D_R,
					)))
					{
						w1.ow = w1.w;
						w1.w = '後';

						bool = true;
					}
					/** 若後詞為動詞，轉換為「後」（如「后來」） */
					else if ((w2?.p && hexAndAny(w2.p,
						POSTAG.D_V,
					)))
					{
						w1.ow = w1.w;
						w1.w = '後';

						bool = true;
					}
					/** 複雜條件：前詞存在但無詞性，後詞為副詞 */
					else if (w2 && ((isSet(w0) && !w0.p) && (w2.p && hexAndAny(w2.p,
						/** 副词 */
						POSTAG.D_D,
					))))
					{
						w1.ow = w1.w;
						w1.w = '後';

						bool = true;
					}
					/** 若前詞無詞性且後詞為分隔符，轉換為「後」 */
					else if (w2 && ((!w0?.p) && SEP_P.includes(w2.w)))
					{
						w1.ow = w1.w;
						w1.w = '後';

						bool = true;
					}
				}
				/**
				 * ==================== 「发/發」轉換邏輯 ====================
				 * 「发/發」可為：1. 發送(動詞) 2. 頭髮(名詞)
				 */
				else if (w1.w === '发' || w1.w === '發')
				{
					let c: string;

					/** 取得前詞的最後一個字 */
					if (w0)
					{
						c = w0.w;
					}

					/** 若前詞為顏色詞（如「黑」、「金」等），轉換為「髮」 */
					if (c && COLOR_HAIR[c])
					{
						let nw = '髮';

						nw = this._getSynonym(w1.w, nw);

						if (nw !== w1.w)
						{
							w1.ow = w1.w;
							w1.w = nw;

							/** 設為名詞詞性 */
							new_p = POSTAG.D_N;

							bool = true;
						}
					}

					/** 若後詞為「的」，轉換為「發」（動詞用法，如「發的」） */
					if (!bool && w1.w === '发' && w2?.w === '的')
					{
						w1.ow = w1.w;
						w1.w = '發';

						bool = true;
					}

					/** 若前後詞皆為代詞，轉換為「發」（如「有人发這個」） */
					if (!bool && w1.w === '发' && w0?.p & POSTAG.D_R && w2?.p & POSTAG.D_R)
					{
						// ,進來之前有人发這個給我們,
						w1.ow = w1.w;
						w1.w = '發';

						bool = true;
					}

					/** 若後詞為「那麼/那么」，轉換為「發」（如「发那麼大火」） */
					if (!bool && w1.w === '发' && (w2?.w === '那麼' || w2?.w === '那么'))
					{
						// 啊啦,发那麼大火,
						w1.ow = w1.w;
						w1.w = '發';

						bool = true;
					}

				}
				/**
				 * ==================== 「于」轉換邏輯 ====================
				 * 「于」可為：1. 姓氏 2. 介詞(於)
				 */
				else if (w1.w === '于')
				{
					/** 條件1：句子開頭且後詞為名詞/動詞等，轉換為「於」 */
					if ((isUnset(w0) || w0.p & POSTAG.D_W) && (w2?.p && (
						w2.p & POSTAG.D_N
						|| w2.p & POSTAG.D_V
						|| w2.p & POSTAG.D_R
						|| w2.p & POSTAG.D_D
						|| w2.p & POSTAG.D_T
						|| w2.p & POSTAG.A_NR
						|| w2.p & POSTAG.D_S
						|| w2.p & POSTAG.D_F
					)))
					{
						/**
						 * 當 於 在句子開頭並且後面是名詞或動詞時
						 */
						w1.ow = w1.w;
						w1.w = '於';

						/** 設為介詞詞性 */
						new_p = POSTAG.D_P;
						w1.p = new_p;

						bool = true;
					}
					/** 條件2：前後詞皆存在，根據詞性組合判斷 */
					else if (w0 && w2)
					{
						let w3: IWord;

						/** 多種詞性組合條件判斷 */
						if (
							/**
							 * 前詞為動詞/代詞/形容詞/時間/方位，後詞為名詞/動詞/代詞/處所/方位等
							 */
							(hexAndAny(w0.p,
								POSTAG.D_V,
								POSTAG.D_R,
								POSTAG.D_A,
								POSTAG.D_T,
								POSTAG.D_F,
							) && hexAndAny(w2.p,
								POSTAG.D_N,
								POSTAG.D_V,
								POSTAG.D_R,
								POSTAG.D_S,
								POSTAG.A_NX,
								POSTAG.D_F,
								POSTAG.D_W,
							))
							||
							/** 前後皆為名詞 */
							(hexAndAny(w0.p,
								POSTAG.D_N,
							) && hexAndAny(w2.p,
								POSTAG.D_N,
							))
							||
							/** 前詞為動詞/名詞，後詞為方位/時間/人名/代詞/處所 */
							(hexAndAny(w0.p,
								POSTAG.D_V,
								POSTAG.D_N,
							) && hexAndAny(w2.p,
								POSTAG.D_F,
								POSTAG.D_T,
								POSTAG.A_NR,
								POSTAG.D_R,
								POSTAG.D_S,
								POSTAG.D_W,
							))
							||
							/** 前後皆為地名/時間 */
							(hexAndAny(w0.p,
								POSTAG.A_NS,
								POSTAG.D_T,
								POSTAG.D_C,
							) && hexAndAny(w2.p,
								POSTAG.A_NS,
								POSTAG.D_T,
							))
							||
							/** 前詞為副詞，後詞為名詞 */
							(hexAndAny(w0.p,
								POSTAG.D_D,
							) && hexAndAny(w2.p,
								POSTAG.D_N,
							))
							/*
							||
							(hexAndAny(w0.p,
								POSTAG.D_V,
							) && hexAndAny(w2.p,
								POSTAG.D_D,
							))
							*/
							||
							/** 前詞為人名，後詞為地名/機構名/處所/名詞/動詞 */
							(hexAndAny(w0.p,
								POSTAG.A_NR,
							) && hexAndAny(w2.p,
								POSTAG.A_NS,
								POSTAG.A_NT,
								POSTAG.D_S,
								POSTAG.D_N,
								POSTAG.D_V,
							))
							||
							/** 前詞為動詞，後詞為標點 */
							(hexAndAny(w0.p,
								POSTAG.D_V,
							) && hexAndAny(w2.p,
								POSTAG.D_W,
							))
							||
							/** 前詞為副詞，後詞為動詞 */
							(hexAndAny(w0.p,
								POSTAG.D_D,
							) && hexAndAny(w2.p,
								POSTAG.D_V,
							))
							||
							/** 前詞為動詞，後詞為副詞 */
							(hexAndAny(w0.p,
								POSTAG.D_V,
							) && hexAndAny(w2.p,
								POSTAG.D_D,
							))
							||
							/** 前詞為名詞，後詞為動詞 */
							(hexAndAny(w0.p,
								POSTAG.D_N,
							) && hexAndAny(w2.p,
								POSTAG.D_V,
							))
							||
							/**
							 * 原先于北方大地偷偷撰寫網絡小說的平鳥，
							 * 前詞為副詞，後詞為方位詞
							 */
							(hexAndAny(w0.p,
								POSTAG.D_D,
							) && hexAndAny(w2.p,
								POSTAG.D_F,
							))
						)
						{
							w1.ow = w1.w;
							w1.w = '於';

							new_p = POSTAG.D_P;
							w1.p = new_p;

							bool = true;
						}
						/** 三詞組合判斷：動詞 + 于 + 副詞 + 動詞 */
						else if (!isUnset(w3 = words[i + 2]))
						{
							if (
								w0.p & POSTAG.D_V
								&& w2.p & POSTAG.D_D
								&& w3.p & POSTAG.D_V
							)
							{
								w1.ow = w1.w;
								w1.w = '於';

								new_p = POSTAG.D_P;
								w1.p = new_p;

								bool = true;
							}
						}
					}

					/** 條件3：後詞為時間詞，轉換為「於」（如「于日后」） */
					if (!bool && (w2?.p & POSTAG.D_T))
					{
						/**
						 * 迫使法妮雅得于日后和杰弥尼成婚……
						 */

						w1.ow = w1.w;
						w1.w = '於';

						new_p = POSTAG.D_P;
						w1.p = new_p;

						bool = true;
					}
				}
				/**
				 * ==================== 「么」轉換邏輯 ====================
				 * 「么」可為：1. 數詞後綴(一么) 2. 語氣詞(麼)
				 */
				else if (w1.w === '么')
				{
					/** 若後詞不存在或為標點，轉換為「麼」（句末語氣詞） */
					if (isUnset(w2) || w2.p & POSTAG.D_W)
					{
						w1.ow = w1.w;
						w1.w = '麼';

						bool = true;
					}
				}
				/**
				 * ==================== 「余」轉換邏輯 ====================
				 * 「余」可為：1. 姓氏 2. 代詞(我) 3. 剩餘(餘)
				 */
				else if (w1.w === '余')
				{
					/** 特殊詞組處理：「余力」→「餘力」 */
					if (w2?.w === '力' && words[i + 2]?.p & POSTAG.D_W)
					{
						let nw = w1.w + w2.w;
						let ow = this._TABLE[nw];

						/** 合併兩詞為一詞 */
						this.sliceToken<any, any>(words, i, 2, {
							w: nw,
							p: ow.p ?? 0x101000,
							f: ow.f,
							m: [w1, w2],
						}, undefined, {
							[this.name]: true,
						});

						bool = true;

						continue;
					}
				}
			}
			/** ==================== 多字詞彙處理 ==================== */
			else if (w1_len > 1)
			{
				/** 處理以「发/發」結尾的詞彙（如「黑发」、「金發」） */
				if (w1.w.match(/^(.+)[发發]$/))
				{
					let c = RegExp.$1;

					/** 若前綴為顏色詞，轉換為「髮」 */
					if (COLOR_HAIR[c])
					{
						let nw = c + '髮';

						nw = this._getSynonym(w1.w, nw);

						if (nw !== w1.w)
						{
							w1.ow = w1.w;
							w1.w = nw;

							bool = true;
						}
					}
					/** 若為數量詞（如「一发」、「兩发」），轉換為「發」 */
					else if (
						w1.w === (c + '发')
						&& (w1.p & POSTAG.D_MQ)
					)
					{
						// 　一发、兩发、三发、四发、五发、六发——

						let nw = c + '發';

						w1.ow = w1.w;
						w1.w = nw;

						bool = true;
					}
					/** 若前詞不存在或為標點，且字典中有對應的「髮」詞彙 */
					else if (
						/** 不修正繁體的 發 */
						w1.w === (c + '发')
						&& (
							isUnset(w0)
							|| (
									w0.p === POSTAG.D_W
									//|| COLOR_HAIR[w0.w]
							)
						)
					)
					{
						let nw = c + '髮';

						let ow: IWord = TABLE[nw];

						/** 檢查字典中是否有此詞彙且有標註 */
						if (ow?.s)
						{
							w1.ow = w1.w;
							w1.w = nw;

							new_p = ow.p;

							bool = true;
						}
					}
				}
				/** 處理以「余」結尾的數量詞（如「十余」→「十餘」） */
				else if (hexAndAny(w1.p,
					POSTAG.D_MQ,
				) && /^(.+)余$/.test(w1.w))
				{
					let nw = RegExp.$1 + '餘';

					w1.ow = w1.w;
					w1.w = nw;

					bool = true;
				}
				/** 如果項目為 量词 */
				else if (hexAndAny(w1.p,
					//POSTAG.A_Q,
					POSTAG.D_MQ,
				))
				{
					/** 處理以「几」開頭的量詞（如「几次」→「幾次」） */
					if (/^几/.test(w1.w) && w1.m?.length > 1)
					{
						/*
						let m = w1.m as IWord[];
						if (m[0].p & POSTAG.D_MQ)
						{

						}
						 */

						let nw = w1.w.replace(/^几/, '幾');

						w1.ow = w1.w;
						w1.w = nw;

						bool = true;
					}
				}
				/** 【已停用】處理「干」相關詞彙轉換 */
				else if (0 && w1.p & POSTAG.D_V && /^干(.)$/.test(w1.w))
				{
					/** @todo 需要更嚴謹的判斷方式 */

					let c = RegExp.$1;
					let nw = '幹' + c;
					let ow: IWord = TABLE[nw];

					if (ow && hexAndAny(ow.p,
						POSTAG.D_V,
					))
					{
						if (w2 && hexAndAny(w2.p,
							POSTAG.D_R,
						))
						{
							w1.ow = w1.w;
							w1.w = nw;

							bool = true;
						}
					}
				}
				/** 如果項目為 錯字 */
				else if (w1.p & POSTAG.BAD)
				{
					let nw: string;

					/** 嘗試修正常見錯字 */
					nw = w1.w
						.replace(/(.)里|里(.)/, '$1裡$2')
						.replace(/(.)后|后(.)/, '$1後$2')
						.replace(/蔘(.)/, '參$1')
					;

					nw = this._getSynonym(w1.w, nw);

					//console.log(w1, nw);

					if (nw !== w1.w)
					{
						w1.ow = w1.w;
						w1.w = nw;

						bool = true;
					}
				}
				/** 如果項目為 方位 */
				else if (w1.p & POSTAG.D_F)
				{
					let nw = w1.w
						.replace(/(.)里|里(.)/, '$1裡$2')
						.replace(/(.)后|后(.)/, '$1後$2')
					;

					nw = this._getSynonym(w1.w, nw);

					if (nw !== w1.w)
					{
						w1.ow = w1.w;
						w1.w = nw;

						bool = true;
					}
				}
				/** 如果項目為 處所 */
				else if (w1.p & POSTAG.D_S)
				{
					let nw = w1.w
						.replace(/(.)里$/, '$1裡')
					;

					nw = this._getSynonym(w1.w, nw);

					if (nw !== w1.w)
					{
						w1.ow = w1.w;
						w1.w = nw;

						bool = true;
					}
				}
				/** 如果項目為 时间 */
				else if (w1.p & POSTAG.D_T || w1.p & POSTAG.D_V)
				{
					let nw = w1.w
						.replace(/(.)后|后(.)/, '$1後$2')
					;

					nw = this._getSynonym(w1.w, nw);

					if (nw !== w1.w)
					{
						w1.op = w1.op || w1.p;
						w1.ow = w1.w;

						w1.w = nw;

						bool = true;
					}
				}
			}

			/**
			 * ==================== 更新詞彙資訊 ====================
			 * 若成功轉換，更新詞彙的詞性與相關資訊
			 */
			if (bool && w1.ow && w1.ow !== w1.w)
			{
				/** 從字典中取得新詞彙的資訊 */
				if (w1.w in TABLE)
				{
					let ow = TABLE[w1.w];

					/** 更新詞性標註 */
					if (typeof new_p !== 'undefined')
					{
						w1.op = w1.op || ow.p;
						w1.p = new_p;
					}
					else if (ow.p !== w1.p)
					{
						w1.op = w1.op || w1.p;
						w1.p = ow.p;

						//console.log(TABLE[w1.w]);
					}

					/** 更新詞頻資訊 */
					if (ow.s !== w1.s)
					{
						w1.os = ('os' in w1) ? w1.os : (w1.s || false);
						w1.s = ow.s;
					}
				}

				/** 記錄除錯資訊 */
				this.debugToken(w1, {
					[this.name]: true,
				});
			}

			i++;
		}

		return words;
	}
}

/**
 * 初始化函數
 *
 * 綁定類別的靜態 init 方法，用於建立優化器實例。
 */
export const init = ZhtSynonymOptimizer.init.bind(ZhtSynonymOptimizer) as typeof ZhtSynonymOptimizer.init;

/**
 * 類型標識
 *
 * 用於識別此模組的類型。
 */
export const type = ZhtSynonymOptimizer.type;

export default ZhtSynonymOptimizer;
