import { IUseDefaultOptionsMods } from './index';
import getDefaultModList from '../mod/index';

/**
 * 載入預設分詞模組
 *
 * @param segment - 分詞器實例
 * @param options - 預設模組選項
 * @returns 分詞器實例
 */
export function useDefaultMods(segment, options: IUseDefaultOptionsMods = {})
{
	!options.nomod && segment.use(getDefaultModList(options.all_mod));

	return segment
}

