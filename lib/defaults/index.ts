/**
 * Created by user on 2019/6/26.
 */
import { Segment } from '../Segment';
import { useDefaultMods } from './mods';
import { useDefaultDicts } from './dict';

/**
 * @private
 */
export interface IUseDefaultOptionsDicts
{
	/**
	 * 不載入 字典
	 */
	nodict?: boolean,
	/**
	 * 載入 node-novel 相關字典
	 */
	nodeNovelMode?: boolean,
}

/**
 * @private
 */
export interface IUseDefaultOptionsMods
{
	/** 載入全部模組 */
	all_mod?: boolean,
	/** 不載入任何模組 */
	nomod?: boolean,
}

export interface IUseDefaultOptions extends IUseDefaultOptionsDicts, IUseDefaultOptionsMods
{

}

/**
 * 以預設設定初始化分詞器：載入預設分詞模組與字典
 */
export function useDefault(segment: Segment, options: IUseDefaultOptions = {})
{

	/** 识别模块 */
	!options.nomod && useDefaultMods(segment, options);

	/** 字典文件 */
	!options.nodict && useDefaultDicts(segment, options);

	return segment;
}
