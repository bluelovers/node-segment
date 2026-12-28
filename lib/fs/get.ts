/**
 * 檔案搜尋工具模組
 *
 * 提供檔案系統搜尋功能，支援 glob 模式匹配與多路徑搜尋。
 *
 * Created by user on 2018/4/13/013.
 */

import { globSync, type Options as IGlobOptions } from 'fast-glob';
import * as path from 'path';
import * as fs from 'fs';

/**
 * 搜尋選項介面
 *
 * 定義檔案搜尋的配置選項。
 */
export type IOptions = {
	/**
	 * 副檔名列表
	 *
	 * 要搜尋的副檔名，例如 ['.ts', '.js']。
	 */
	extensions?: string[],

	/**
	 * 搜尋路徑列表
	 *
	 * 要搜尋的目錄路徑陣列。
	 */
	paths: string[],

	/**
	 * 僅搜尋目錄
	 *
	 * 若為 true，僅返回目錄結果。
	 */
	onlyDir?: boolean,

	/**
	 * 僅搜尋檔案
	 *
	 * 若為 true，僅返回檔案結果。
	 */
	onlyFile?: boolean,

	/**
	 * 忽略模式列表
	 *
	 * 要忽略的檔案模式，例如 ['*.bak', '*.old']。
	 */
	ignore?: string[],
};

/**
 * 使用 Glob 模式同步搜尋檔案
 *
 * 在多個路徑中搜尋符合指定模式的檔案。
 * 支援副檔名自動匹配，返回第一個找到的結果。
 *
 * @param {string} file - 檔案名稱或 glob 模式
 * @param {IOptions | string[]} options - 搜尋選項或路徑陣列
 * @returns {string[]} 找到的檔案路徑陣列
 */
export function searchGlobSync(file: string, options: IOptions): string[]
// @ts-ignore
export function searchGlobSync(file: string, paths?: string[]): string[]
// @ts-ignore
export function searchGlobSync(file: string, options: IOptions): string[]
{
	options = getOptions(options);

	let ls: string[] = [];

	/** 若未指定副檔名，則使用空字串 */
	options.extensions = options.extensions || [''];

	options.paths.some(function (cwd)
	{
		let bool = options.extensions
			.some(function (ext)
			{
				/** 嘗試每個副檔名組合 */
				let ret = _searchGlobSync(file + ext, options, cwd) as string[];

				if (ret.length)
				{
					ls = ret;

					return true;
				}
			})
		;

		if (bool || ls.length)
		{
			return true;
		}
	});

	return ls;
}

/**
 * 內部 Glob 搜尋方法
 *
 * 執行實際的 glob 搜尋操作。
 *
 * @param {string} file - 檔案模式
 * @param {IOptions} options - 搜尋選項
 * @param {string} [cwd] - 工作目錄
 * @returns {string[]} 找到的檔案路徑陣列
 */
export function _searchGlobSync(file, options: IOptions, cwd?: string): string[]
{
	/** 設定 FastGlob 選項 */
	let glob_options: IGlobOptions = {
		/** 標記目錄 */
		markDirectories: true,
		/** 確保結果唯一 */
		unique: true,

		/** 僅搜尋目錄 */
		onlyDirectories: options.onlyDir,
		/** 僅搜尋檔案（若非僅目錄模式） */
		onlyFiles: !options.onlyDir,

		/** 忽略模式 */
		ignore: [
			'.*',
			'*.bak',
			'*.old',
			...options.ignore,
		],

		/** 搜尋深度（0 表示僅當前目錄） */
		deep: 0,

		/** 返回絕對路徑 */
		absolute: true,
	};

	if (cwd)
	{
		glob_options.cwd = cwd;
	}

	return globSync(file, glob_options) as string[];
}

/**
 * 同步搜尋第一個匹配的檔案
 *
 * 在多個路徑中搜尋第一個匹配的檔案。
 * 支援副檔名自動匹配。
 *
 * @param {string} file - 檔案名稱
 * @param {IOptions | string[]} options - 搜尋選項或路徑陣列
 * @returns {string | null} 找到的檔案路徑，若未找到則返回 null
 * @throws {TypeError} 當檔案名稱為空或非字串時拋出錯誤
 */
export function searchFirstSync(file: string, options: IOptions): string
// @ts-ignore
export function searchFirstSync(file: string, paths?: string[]): string
// @ts-ignore
export function searchFirstSync(file: string, options: IOptions = {}): string
{
	/** 驗證輸入參數 */
	if (typeof file !== 'string' || file === '')
	{
		throw new TypeError();
	}

	let fp: string;

	options = getOptions(options);

	let bool = options.paths.some(function (dir)
	{
		fp = path.join(dir, file);

		let bool: boolean;

		/**
		 * TypeScript 不知道 options 的確切類型
		 */
		if ((options as IOptions).extensions)
		{
			/** 嘗試每個副檔名 */
			for (let ext of (options as IOptions).extensions)
			{
				let file = fp + ext;
				bool = existsSync(file, options as IOptions);
				if (bool)
				{
					fp = file;
					break;
				}
			}
		}
		else
		{
			bool = existsSync(fp, options as IOptions);
		}

		return bool;
	});

	if (bool)
	{
		return path.resolve(fp);
	}

	return null;
}

/**
 * 同步檢查路徑是否存在
 *
 * 檢查指定路徑是否存在，可選擇僅檢查檔案或目錄。
 *
 * @param {string} path - 要檢查的路徑
 * @param {Object} options - 檢查選項
 * @param {boolean} [options.onlyDir] - 僅檢查目錄
 * @param {boolean} [options.onlyFile] - 僅檢查檔案
 * @returns {boolean} 路徑是否存在且符合條件
 */
export function existsSync(path: string, options: {
	onlyDir?: boolean,
	onlyFile?: boolean,
} = {}): boolean
{
	let bool = fs.existsSync(path);

	/** 若需要進一步檢查類型 */
	if (bool && (options.onlyDir || options.onlyFile))
	{
		let stat = fs.statSync(path);

		if (options.onlyDir && !stat.isDirectory())
		{
			bool = false;
		}
		else if (options.onlyFile && !stat.isFile())
		{
			bool = false;
		}
	}

	// @ts-ignore
	delete options.cwd;

	return bool;
}

/**
 * 取得標準化的搜尋選項
 *
 * 將各種格式的輸入轉換為標準的 IOptions 物件。
 *
 * @template T - 擴充的選項類型
 * @param {T & IOptions} options - 搜尋選項
 * @returns {T & IOptions} 標準化的選項物件
 */
export function getOptions<T extends IOptions>(options: T & IOptions): T & IOptions

/**
 * 取得標準化的搜尋選項
 *
 * @param {string[]} paths - 搜尋路徑陣列
 * @returns {IOptions} 標準化的選項物件
 */
export function getOptions(paths: string[]): IOptions

// @ts-ignore
export function getOptions(options: IOptions | string[]): options is IOptions
// @ts-ignore
export function getOptions(options: IOptions | string[] = {})
{
	/** 若輸入為陣列，轉換為選項物件 */
	if (Array.isArray(options))
	{
		let paths: string[];
		[paths, options] = [options, {} as IOptions];

		options.paths = paths;
	}

	options = Object.assign({}, options) as IOptions;

	/**
	 * typescript know options is IOptions
	 * 若僅搜尋目錄或無副檔名，則移除副檔名設定
	 */
	if (options.onlyDir || options.extensions && !options.extensions.length)
	{
		delete options.extensions;
	}

	return options;
}

/*
 * 使用範例 / Usage Examples:

let k = searchFirstSync('index', {
	paths: [
		'.',
		'..',
		'../..',
	],
	extensions: [
		'.ts',
	],
});

console.log(k);
*/

/*
console.log(searchGlobSync('fs/*', {
	paths: [
		'..',
	],

	extensions: [
		'.js',
	]
}));
*/

export default searchFirstSync;
