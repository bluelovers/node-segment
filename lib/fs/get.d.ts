/**
 * 檔案搜尋工具模組
 *
 * 提供檔案系統搜尋功能，支援 glob 模式匹配與多路徑搜尋。
 *
 * Created by user on 2018/4/13/013.
 */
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
    extensions?: string[];
    /**
     * 搜尋路徑列表
     *
     * 要搜尋的目錄路徑陣列。
     */
    paths: string[];
    /**
     * 僅搜尋目錄
     *
     * 若為 true，僅返回目錄結果。
     */
    onlyDir?: boolean;
    /**
     * 僅搜尋檔案
     *
     * 若為 true，僅返回檔案結果。
     */
    onlyFile?: boolean;
    /**
     * 忽略模式列表
     *
     * 要忽略的檔案模式，例如 ['*.bak', '*.old']。
     */
    ignore?: string[];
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
export declare function searchGlobSync(file: string, options: IOptions): string[];
export declare function searchGlobSync(file: string, paths?: string[]): string[];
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
export declare function _searchGlobSync(file: any, options: IOptions, cwd?: string): string[];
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
export declare function searchFirstSync(file: string, options: IOptions): string;
export declare function searchFirstSync(file: string, paths?: string[]): string;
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
export declare function existsSync(path: string, options?: {
    onlyDir?: boolean;
    onlyFile?: boolean;
}): boolean;
/**
 * 取得標準化的搜尋選項
 *
 * 將各種格式的輸入轉換為標準的 IOptions 物件。
 *
 * @template T - 擴充的選項類型
 * @param {T & IOptions} options - 搜尋選項
 * @returns {T & IOptions} 標準化的選項物件
 */
export declare function getOptions<T extends IOptions>(options: T & IOptions): T & IOptions;
/**
 * 取得標準化的搜尋選項
 *
 * @param {string[]} paths - 搜尋路徑陣列
 * @returns {IOptions} 標準化的選項物件
 */
export declare function getOptions(paths: string[]): IOptions;
export declare function getOptions(options: IOptions | string[]): options is IOptions;
export default searchFirstSync;
