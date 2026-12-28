/**
 * 人名優化模組 (Chinese Name Optimizer)
 *
 * 此模組負責識別與合併中文人名，採用兩遍掃描策略：
 * 第一遍處理複雜的人名組合（如三字名、帶前綴的稱呼）；
 * 第二遍處理簡單的「姓 + 名」組合。
 *
 * @author 老雷<leizongmin@gmail.com>
 * @version 0.1
 */

'use strict';

import { SubSModuleOptimizer } from '../mod';
import {
	DOUBLE_NAME_1,
	DOUBLE_NAME_2,
	FAMILY_NAME_1,
	FAMILY_NAME_2,
	SINGLE_NAME,
	SINGLE_NAME_NO_REPEAT,
} from '../mod/CHS_NAMES';
import { IDICT, IWord } from '../Segment';
import { EnumDictDatabase } from '@novel-segment/types';

/**
 * 中文人名優化器 (Chinese Name Optimizer)
 *
 * @todo 支援 XX氏格式（如陳氏、李氏）
 */
export class ChsNameOptimizer extends SubSModuleOptimizer
{
	/**
	 * 分詞字典表 (Segmentation Dictionary Table)
	 *
	 * 儲存所有已知的詞語及其詞性標記，用於驗證合併後的詞是否已存在。
	 *
	 * @protected
	 */
	protected override _TABLE: IDICT<IWord>;

	override name = 'ChsNameOptimizer';

	/**
	 * 初始化模組所需的字典快取，包括主字典與黑名單字典。
	 * 黑名單用於防止錯誤的人名合併（如「於是」不應被識別為人名）。
	 *
	 * @override
	 * @protected
	 */
	override _cache()
	{
		super._cache();

		this._TABLE = this.segment.getDict('TABLE');

		/** 黑名單：防止將非人名詞組錯誤合併為人名 */
		this._BLACKLIST = this.segment.getDict(EnumDictDatabase.BLACKLIST_FOR_OPTIMIZER) || {};
	}

	/**
	 * 判斷給定的詞是否存在於優化器黑名單 (Blacklist) 中，
	 * 黑名單中的詞不會被合併為人名。
	 *
	 * @param {string} nw - 待檢查的詞
	 * @returns {boolean} 是否在黑名單中
	 */
	isBlackList(nw: string)
	{
		return nw in this._BLACKLIST
	}

	/**
	 * 檢查多個詞合併後是否不在黑名單中，即可進行合併。
	 *
	 * @param {...string[]} words - 待合併的詞
	 * @returns {true | null} 可合併返回 true，否則返回 null
	 */
	isMergeable2(...words: string[])
	{
		let nw = words.join('');

		if (!this.isBlackList(nw))
		{
			return true;
		}

		return null;
	}

	/**
	 * 檢查兩個相鄰詞是否可以合併，需滿足：
	 * 1. 兩詞都存在
	 * 2. 合併後的詞不在黑名單中
	 *
	 * @param {IWord} word - 當前詞
	 * @param {IWord} nextword - 下一個詞
	 * @returns {true | null} 可合併返回 true，否則返回 null
	 */
	isMergeable(word: IWord, nextword: IWord)
	{
		if (word && nextword)
		{
			let nw = word.w + nextword.w;

			/**
			 * 不合併存在於 BLACKLIST 內的字詞
			 */
			if (!this.isBlackList(nw))
			{
				return true;

				/*
				return {
					word,
					nextword,
					nw,
					bool: true,
				}
				*/
			}
		}

		return null;
	}

	/**
	 * 只有新詞屬於人名或未知詞時才會合併；
	 * 此方法用於過濾掉已有明確詞性且非人名的詞組。
	 *
	 * @template W - 詞的類型，可以是字串或字串陣列 / Word type, can be string or string array
	 * @param {W} ws - 詞或詞陣列
	 * @param {Function} [cb] - 回調函數，可自訂處理邏輯
	 * @returns {IWord | boolean | void} 驗證結果
	 */
	validUnknownNewWord<W extends string | string[]>(ws: W, cb?: (nw: string, ew: IWord, ws: W) => IWord | boolean | void)
	{
		let nw = typeof ws === 'string' ? ws : (ws as string[]).join('');
		let ew = this._TABLE[nw];

		if (!ew?.p || ew.p & this._POSTAG.A_NR)
		{
			let ret = cb?.(nw, ew, ws) ?? true

			if (ret)
			{
				return typeof ret === 'object' ? ret : (ew ?? true)
			}
		}
	}

	/**
	 * 檢查給定的字是否為中文姓氏 (Surname)。
	 * 包含單字姓氏（如：王、李）和複姓（如：歐陽、司馬）。
	 *
	 * @param {string} w - 待檢查的字
	 * @returns {boolean} 是否為姓氏
	 */
	isFamilyName(w: string)
	{
		return w in FAMILY_NAME_1 || w in FAMILY_NAME_2
	}

	/**
	 * 檢查兩個字是否構成有效的雙字名 (Double-Character Given Name)。
	 * 使用預定義的雙字名首字和次字對照表進行驗證。
	 *
	 * @param {string} w1 - 名的第一個字
	 * @param {string} w2 - 名的第二個字
	 * @returns {boolean} 是否為雙字名
	 */
	isDoubleName(w1: string, w2: string)
	{
		return w1 in DOUBLE_NAME_1 && w2 in DOUBLE_NAME_2
	}

	/**
	 * 判斷是否為可重複的單字名疊字 (Reduplicated Given Name) 形式（如「明明」、「麗麗」）。
	 * 某些單字名可以疊字使用，某些則不行。
	 *
	 * @param {string} w1 - 第一個字
	 * @param {string} w2 - 第二個字
	 * @returns {boolean} 是否為可重複的單字名疊字
	 */
	isSingleNameRepeat(w1: string, w2: string)
	{
		return this.isSingleNameNoRepeat(w1) && this.isSingleName(w1) && w2 === w1
	}

	/**
	 * 檢查給定的字是否可作為單字名使用。
	 *
	 * @param {string} w1 - 待檢查的字 / Character to check
	 * @returns {boolean} 是否為單字名
	 */
	isSingleName(w1: string)
	{
		return w1 in SINGLE_NAME
	}

	/**
	 * 檢查給定的字是否為不可重複的單字名。
	 * 這些字作為名字時不能以疊字形式出現。
	 *
	 * @param {string} w1 - 待檢查的字 / Character to check
	 * @returns {boolean} 是否為不可重複的單字名
	 */
	isSingleNameNoRepeat(w1: string)
	{
		return w1 in SINGLE_NAME_NO_REPEAT
	}

	/**
	 * 檢查兩個字是否構成有效的名字（單字名疊字或雙字名）。
	 *
	 * @param {string} w1 - 第一個字
	 * @param {string} w2 - 第二個字
	 * @returns {boolean} 是否為有效的名字組合
	 */
	isFirstName(w1: string, w2: string)
	{
		return this.isSingleNameRepeat(w1, w2)
			|| this.isDoubleName(w1, w2)
	}

	/**
	 * 使用兩遍掃描策略識別與合併中文人名：
	 *
	 * **第一遍掃描**：處理複雜情況
	 * - 三字人名（姓 + 雙字名）
	 * - 帶前綴的稱呼（小王、老李）
	 * - 姓 + 已識別人名
	 * - 未識別詞的名組合
	 * - 無歧義的姓 + 名組合
	 *
	 * **第二遍掃描**：處理簡單情況
	 * - 姓 + 單字名
	 *
	 * @override
	 * @param {IWord[]} words - 詞語陣列
	 * @returns {IWord[]} 優化後的詞語陣列
	 */
	override doOptimize(words: IWord[]): IWord[]
	{
		//debug(words);
		const POSTAG = this._POSTAG;
		let i = 0;

		/* 第一遍掃描 */
		while (i < words.length)
		{
			let word = words[i];
			let nextword = words[i + 1];

			/** 檢查是否可合併且為有效的新詞 */
			if (this.isMergeable(word, nextword) && this.validUnknownNewWord(word.w + nextword.w))
			{
				let nw = word.w + nextword.w;

				let nextword2 = words[i + 2];

				/** 三字人名：姓 + 雙字名（如：王小明） */
				if (nextword2?.w?.length <= 2 && word.w !== '于' && !(nextword2.p & this._POSTAG.D_P) && this.isFamilyName(word.w) && this.isFirstName(nextword.w, nextword2.w) && !this.isBlackList(nw + nextword2.w))
				{

					this.sliceToken(words, i, 3, {
						w: nw + nextword2.w,
						p: POSTAG.A_NR,
						m: [word, nextword, nextword2],
					}, undefined, {
						[this.name]: 7,
					});

					i += 2;
					continue;
				}

				//debug(nextword);
				/** 如果為 "小|老" + 姓 */
				if (
					(word.w === '小' || word.w === '老')
					&& this.isFamilyName(nextword.w)
				)
				{
					/*
					words.splice(i, 2, {
						w: word.w + nextword.w,
						p: POSTAG.A_NR,
						m: [word, nextword],
					});
					*/

					this.sliceToken(words, i, 2, {
						w: nw,
						p: POSTAG.A_NR,
						m: [word, nextword],
					}, undefined, {
						[this.name]: 1,
					});

					i++;
					continue;
				}

				/** 如果是 姓 + 名（2字以內） */
				if (this.isFamilyName(word.w)
					&& ((nextword.p & POSTAG.A_NR) > 0 && nextword.w.length <= 2))
				{
					/*
					words.splice(i, 2, {
						w: word.w + nextword.w,
						p: POSTAG.A_NR,
						m: [word, nextword],
					});
					*/

					this.sliceToken(words, i, 2, {
						w: nw,
						p: POSTAG.A_NR,
						m: [word, nextword],
					}, undefined, {
						[this.name]: 2,
					});

					i++;
					continue;
				}

				/**
				 * 如果相鄰兩個均為單字且至少有一個字是未識別的，
				 * 則嘗試判斷其是否為人名
				 */
				if (!word.p || !nextword.p)
				{
					if (this.isFirstName(word.w, nextword.w))
					{
						/*
						words.splice(i, 2, {
							w: word.w + nextword.w,
							p: POSTAG.A_NR,
							m: [word, nextword],
						});
						*/

						this.sliceToken(words, i, 2, {
							w: nw,
							p: POSTAG.A_NR,
							m: [word, nextword],
						}, undefined, {
							[this.name]: 3,
						});

						/** 如果上一個單詞可能是一個姓，則合併 */
						let preword = words[i - 1];
						if (preword?.w?.length
							&& this.isFamilyName(preword.w)
							&& this.isMergeable2(preword.w, word.w, nextword.w)
						)
						{
							let nw = preword.w + word.w + nextword.w;

							/*
							words.splice(i - 1, 2, {
								w: preword.w + word.w + nextword.w,
								p: POSTAG.A_NR,
								m: [preword, word, nextword],
							});
							*/

							this.sliceToken(words, i - 1, 2, {
								w: nw,
								p: POSTAG.A_NR,
								m: [preword, word, nextword],
							}, undefined, {
								[this.name]: 4,
							});

						}
						else
						{
							i++;
						}
						continue;
					}
				}

				/** 如果為無歧義的姓 + 名（2字以內）且其中一個為未識別詞 */
				if (this.isFamilyName(word.w)
					&& (!word.p || !nextword.p)

					/**
					 * 防止將標點符號當作名字的 BUG
					 */
					&& !(word.p & POSTAG.D_W || nextword.p & POSTAG.D_W)
				)
				{
					//debug(word, nextword);
					/*
					words.splice(i, 2, {
						w: word.w + nextword.w,
						p: POSTAG.A_NR,
						m: [word, nextword],
					});
					*/

					this.sliceToken(words, i, 2, {
						w: nw,
						p: POSTAG.A_NR,
						m: [word, nextword],
					}, undefined, {
						[this.name]: 5,
					});
				}
			}

			/** 移到下一個單詞 */
			i++;
		}

		/* 第二遍掃描 */
		i = 0;
		while (i < words.length)
		{
			let word = words[i];
			let nextword = words[i + 1];
			if (this.isMergeable(word, nextword))
			{
				/** 如果為 姓 + 單字名 */
				if (this.isFamilyName(word.w) && this.isSingleName(nextword.w))
				{
					/*
					words.splice(i, 2, {
						w: word.w + nextword.w,
						p: POSTAG.A_NR,
						m: [word, nextword],
					});
					*/

					let nw = word.w + nextword.w;
					let ew = this._TABLE[nw];

					/**
					 * 只有新詞屬於人名或未知詞時才會合併
					 */
					if (!ew?.p || ew.p & POSTAG.A_NR)
					{
						this.sliceToken(words, i, 2, {
							w: nw,
							p: POSTAG.A_NR,
							m: [word, nextword],
						}, undefined, {
							[this.name]: 6,
							exists_word: ew,
						});

						i++;
						continue;
					}
				}
			}

			/** 移到下一個單詞 */
			i++;
		}

		return words;
	}
}

/**
 * 綁定至 ChsNameOptimizer 類別的靜態 init 方法。
 */
export const init = ChsNameOptimizer.init.bind(ChsNameOptimizer) as typeof ChsNameOptimizer.init;

/**
 * 繼承自 SubSModuleOptimizer，值為 'optimizer'。
 */
export const type = ChsNameOptimizer.type;

export default ChsNameOptimizer;
