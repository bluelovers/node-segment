#!/usr/bin/env node
"use strict";
/**
 * MCP Server - Model Context Protocol 伺服器
 *
 * 提供 MCP 協議介面供 AI 助手呼叫分詞測試功能。
 *
 * @module dev-segment-cli/mcp-server
 */
Object.defineProperty(exports, "__esModule", { value: true });
/**
 * ===========================================================================
 * 模組匯入區
 * ===========================================================================
 */
const index_js_1 = require("@modelcontextprotocol/sdk/server/index.js");
const stdio_js_1 = require("@modelcontextprotocol/sdk/server/stdio.js");
const types_js_1 = require("@modelcontextprotocol/sdk/types.js");
const cli_core_1 = require("./cli.core");
/**
 * ===========================================================================
 * MCP Server 設定
 * ===========================================================================
 */
/**
 * MCP Server 實例
 */
const server = new index_js_1.Server({
    name: 'dev-segment-cli',
    version: '2.7.121',
}, {
    capabilities: {
        tools: {},
    },
});
/** ============================================================================= */
/** 工具定義 */
/** ============================================================================= */
/**
 * 可用的 MCP 工具列表
 */
const TOOLS = [
    {
        name: 'segment_text',
        description: 'Perform segmentation test on text',
        inputSchema: {
            type: 'object',
            properties: {
                text: {
                    type: 'string',
                    description: 'Text content to segment',
                },
                expectedFull: {
                    type: 'string',
                    description: 'Expected full segmentation result',
                },
                expectedContains: {
                    type: 'array',
                    items: {
                        oneOf: [
                            { type: 'string' },
                            { type: 'array', items: { type: 'string' } },
                        ],
                    },
                    description: 'Expected words to contain (ordered match)',
                },
                expectedContainsNot: {
                    type: 'array',
                    items: {
                        oneOf: [
                            { type: 'string' },
                            { type: 'array', items: { type: 'string' } },
                        ],
                    },
                    description: 'Words that should NOT be contained',
                },
                expectedIndexOf: {
                    type: 'array',
                    items: {
                        oneOf: [
                            { type: 'string' },
                            { type: 'array', items: { type: 'string' } },
                        ],
                    },
                    description: 'Expected words after synonym transformation',
                },
                expectedIndexOfNot: {
                    type: 'array',
                    items: {
                        oneOf: [
                            { type: 'string' },
                            { type: 'array', items: { type: 'string' } },
                        ],
                    },
                    description: 'Words that should NOT exist after transformation',
                },
                dictEntries: {
                    type: 'array',
                    items: { type: 'array' },
                    description: 'Additional dictionary entries',
                },
                synonymEntries: {
                    type: 'array',
                    items: { type: 'array' },
                    description: 'Additional synonym entries',
                },
                blacklistWords: {
                    type: 'array',
                    items: { type: 'string' },
                    description: 'Blacklist words',
                },
                debugEach: {
                    type: 'boolean',
                    default: false,
                    description: 'Line-by-line debug mode',
                },
            },
            required: ['text'],
        },
    },
    {
        name: 'segment_file',
        description: 'Read text from file for segmentation test',
        inputSchema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    description: 'File path to read text from',
                },
                expectedFullFile: {
                    type: 'string',
                    description: 'File path to read expected result from',
                },
                outputFile: {
                    type: 'string',
                    description: 'File path to write JSON result',
                },
                outputFormat: {
                    type: 'string',
                    enum: ['json', 'text'],
                    default: 'json',
                    description: 'Output format',
                },
            },
            required: ['file'],
        },
    },
];
/** ============================================================================= */
/** 請求處理 */
/** ============================================================================= */
/**
 * 處理工具列表請求
 */
server.setRequestHandler(types_js_1.ListToolsRequestSchema, async () => {
    return { tools: TOOLS };
});
/**
 * 處理工具呼叫請求
 */
server.setRequestHandler(types_js_1.CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
        let options;
        switch (name) {
            case 'segment_text':
                options = {
                    text: args.text,
                    expectedFull: args.expectedFull,
                    expectedContains: args.expectedContains,
                    expectedContainsNot: args.expectedContainsNot,
                    expectedIndexOf: args.expectedIndexOf,
                    expectedIndexOfNot: args.expectedIndexOfNot,
                    dictEntries: args.dictEntries,
                    synonymEntries: args.synonymEntries,
                    blacklistWords: args.blacklistWords,
                    debugEach: args.debugEach,
                    outputFormat: 'json',
                };
                break;
            case 'segment_file':
                options = {
                    file: args.file,
                    expectedFullFile: args.expectedFullFile,
                    outputFile: args.outputFile,
                    outputFormat: args.outputFormat || 'json',
                };
                break;
            default:
                throw new types_js_1.McpError(types_js_1.ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
        /** 執行分詞測試 */
        const result = await (0, cli_core_1.demoSegmentTestCore)(options);
        return {
            content: [
                {
                    type: 'text',
                    text: JSON.stringify(result, null, 2),
                },
            ],
        };
    }
    catch (error) {
        if (error instanceof types_js_1.McpError) {
            throw error;
        }
        throw new types_js_1.McpError(types_js_1.ErrorCode.InternalError, `Execution error: ${error instanceof Error ? error.message : String(error)}`);
    }
});
/** ============================================================================= */
/** 啟動伺服器 */
/** ============================================================================= */
/**
 * 啟動 MCP Server
 */
async function main() {
    const transport = new stdio_js_1.StdioServerTransport();
    await server.connect(transport);
    console.error('dev-segment-cli MCP Server started');
}
main().catch((error) => {
    console.error('MCP Server failed to start:', error);
    process.exit(1);
});
//# sourceMappingURL=mcp-server.js.map