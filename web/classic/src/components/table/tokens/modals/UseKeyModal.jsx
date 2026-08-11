/*
Copyright (C) 2025 QuantumNous

This program is free software: you can redistribute it and/or modify
it under the terms of the GNU Affero General Public License as
published by the Free Software Foundation, either version 3 of the
License, or (at your option) any later version.

This program is distributed in the hope that it will be useful,
but WITHOUT ANY WARRANTY; without even the implied warranty of
MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
GNU Affero General Public License for more details.

You should have received a copy of the GNU Affero General Public License
along with this program. If not, see <https://www.gnu.org/licenses/>.

For commercial licensing, please contact support@quantumnous.com
*/

import React, { useMemo, useState } from 'react';
import { Button, Modal, Tag, Toast, Typography } from '@douyinfe/semi-ui';
import { IconCopy, IconTerminal } from '@douyinfe/semi-icons';
import { copy } from '../../../../helpers';
import { getServerAddress } from '../../../../helpers/token';

const CLIENT_TABS = [
  { id: 'codex', label: 'Codex CLI' },
  { id: 'codex-ws', label: 'Codex CLI (WebSocket)' },
  { id: 'claude', label: 'Claude Code' },
  { id: 'opencode', label: 'OpenCode' },
];

const OS_TABS = [
  { id: 'unix', label: 'macOS / Linux' },
  { id: 'windows', label: 'Windows' },
];

const SHELL_TABS = [
  { id: 'unix', label: 'macOS / Linux' },
  { id: 'cmd', label: 'Windows CMD' },
  { id: 'powershell', label: 'PowerShell' },
];

const TAB_ACCENTS = {
  codex: {
    active: 'linear-gradient(135deg, #14b8a6 0%, #0d9488 100%)',
    glow: 'rgba(20, 184, 166, 0.28)',
  },
  'codex-ws': {
    active: 'linear-gradient(135deg, #2dd4bf 0%, #0891b2 100%)',
    glow: 'rgba(45, 212, 191, 0.26)',
  },
  claude: {
    active: 'linear-gradient(135deg, #0f766e 0%, #2563eb 100%)',
    glow: 'rgba(20, 184, 166, 0.24)',
  },
  opencode: {
    active: 'linear-gradient(135deg, #10b981 0%, #14b8a6 100%)',
    glow: 'rgba(16, 185, 129, 0.24)',
  },
  unix: {
    active: 'linear-gradient(135deg, #14b8a6 0%, #06b6d4 100%)',
    glow: 'rgba(45, 212, 191, 0.25)',
  },
  windows: {
    active: 'linear-gradient(135deg, #0891b2 0%, #2563eb 100%)',
    glow: 'rgba(56, 189, 248, 0.25)',
  },
  cmd: {
    active: 'linear-gradient(135deg, #0d9488 0%, #0f766e 100%)',
    glow: 'rgba(20, 184, 166, 0.22)',
  },
  powershell: {
    active: 'linear-gradient(135deg, #06b6d4 0%, #0d9488 100%)',
    glow: 'rgba(6, 182, 212, 0.24)',
  },
};

const normalizeRootUrl = (url) => {
  const value = (url || window.location.origin).replace(/\/+$/, '');
  return value.replace(/\/v1\/?$/, '');
};

const getUsableServerAddress = () => {
  const configured = getServerAddress();
  try {
    const url = new URL(configured);
    const host = url.hostname.toLowerCase();
    const isLoopback =
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '[::1]';
    if (isLoopback && window.location.hostname !== host) {
      return window.location.origin;
    }
  } catch (_) {
    return window.location.origin;
  }
  return configured || window.location.origin;
};

const ensureV1 = (url) => {
  const value = normalizeRootUrl(url);
  return value.endsWith('/v1') ? value : `${value}/v1`;
};

const getCodexFiles = (baseUrl, apiKey, osTab, websocket) => {
  const configDir = osTab === 'windows' ? '%userprofile%\\.codex' : '~/.codex';
  const codexBaseUrl = ensureV1(baseUrl);
  const websocketLines = websocket
    ? `
supports_websockets = true`
    : '';
  const featureLines = websocket
    ? `responses_websockets_v2 = true
goals = true`
    : 'goals = true';

  return [
    {
      path: `${configDir}/config.toml`,
      hint: '请确保以下内容位于 config.toml 文件的开头部分',
      content: `model_provider = "OpenAI"
model = "gpt-5.5"
review_model = "gpt-5.5"
model_reasoning_effort = "xhigh"
disable_response_storage = true
network_access = "enabled"
windows_wsl_setup_acknowledged = true

[model_providers.OpenAI]
name = "OpenAI"
base_url = "${codexBaseUrl}"
wire_api = "responses"${websocketLines}
requires_openai_auth = true

[features]
${featureLines}`,
    },
    {
      path: `${configDir}/auth.json`,
      content: `{
  "OPENAI_API_KEY": "${apiKey}"
}`,
    },
  ];
};

const getClaudeFiles = (baseUrl, apiKey, shellTab) => {
  if (shellTab === 'cmd') {
    return [
      {
        path: 'Command Prompt',
        content: `set ANTHROPIC_BASE_URL=${baseUrl}
set ANTHROPIC_AUTH_TOKEN=${apiKey}
set CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`,
      },
      {
        path: '%userprofile%\\.claude\\settings.json',
        hint: 'VSCode Claude Code',
        content: `{
  "env": {
    "ANTHROPIC_BASE_URL": "${baseUrl}",
    "ANTHROPIC_AUTH_TOKEN": "${apiKey}",
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1",
    "CLAUDE_CODE_ATTRIBUTION_HEADER": "0"
  }
}`,
      },
    ];
  }

  if (shellTab === 'powershell') {
    return [
      {
        path: 'PowerShell',
        content: `$env:ANTHROPIC_BASE_URL="${baseUrl}"
$env:ANTHROPIC_AUTH_TOKEN="${apiKey}"
$env:CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`,
      },
      {
        path: '%userprofile%\\.claude\\settings.json',
        hint: 'VSCode Claude Code',
        content: `{
  "env": {
    "ANTHROPIC_BASE_URL": "${baseUrl}",
    "ANTHROPIC_AUTH_TOKEN": "${apiKey}",
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1",
    "CLAUDE_CODE_ATTRIBUTION_HEADER": "0"
  }
}`,
      },
    ];
  }

  return [
    {
      path: 'Terminal',
      content: `export ANTHROPIC_BASE_URL="${baseUrl}"
export ANTHROPIC_AUTH_TOKEN="${apiKey}"
export CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC=1`,
    },
    {
      path: '~/.claude/settings.json',
      hint: 'VSCode Claude Code',
      content: `{
  "env": {
    "ANTHROPIC_BASE_URL": "${baseUrl}",
    "ANTHROPIC_AUTH_TOKEN": "${apiKey}",
    "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1",
    "CLAUDE_CODE_ATTRIBUTION_HEADER": "0"
  }
}`,
    },
  ];
};

const getOpenCodeFiles = (baseUrl, apiKey) => [
  {
    path: 'opencode.json',
    content: JSON.stringify(
      {
        provider: {
          openai: {
            options: {
              baseURL: ensureV1(baseUrl),
              apiKey,
            },
          },
        },
        model: {
          'gpt-5.5': {
            name: 'GPT-5.5',
            limit: {
              context: 1050000,
              output: 128000,
            },
            options: {
              store: false,
            },
            variants: {
              low: {},
              medium: {},
              high: {},
              xhigh: {},
            },
          },
          'gpt-5.4-mini': {
            name: 'GPT-5.4 Mini',
            limit: {
              context: 400000,
              output: 128000,
            },
            options: {
              store: false,
            },
            variants: {
              low: {},
              medium: {},
              high: {},
              xhigh: {},
            },
          },
          'codex-mini-latest': {
            name: 'Codex Mini',
            limit: {
              context: 200000,
              output: 100000,
            },
            options: {
              store: false,
            },
            variants: {
              low: {},
              medium: {},
              high: {},
            },
          },
        },
      },
      null,
      2,
    ),
  },
];

const UseKeyModal = ({ visible, onClose, tokenKey, tokenName, t }) => {
  const [clientTab, setClientTab] = useState('codex');
  const [osTab, setOsTab] = useState('unix');
  const [shellTab, setShellTab] = useState('unix');
  const baseUrl = useMemo(() => normalizeRootUrl(getUsableServerAddress()), []);
  const apiKey = tokenKey ? `sk-${tokenKey}` : '';

  const currentFiles = useMemo(() => {
    if (!apiKey) return [];
    if (clientTab === 'codex') {
      return getCodexFiles(baseUrl, apiKey, osTab, false);
    }
    if (clientTab === 'codex-ws') {
      return getCodexFiles(baseUrl, apiKey, osTab, true);
    }
    if (clientTab === 'claude') {
      return getClaudeFiles(baseUrl, apiKey, shellTab);
    }
    return getOpenCodeFiles(baseUrl, apiKey);
  }, [apiKey, baseUrl, clientTab, osTab, shellTab]);

  const copyContent = async (content) => {
    if (await copy(content)) {
      Toast.success(t('已复制到剪贴板！'));
    } else {
      Toast.error(t('复制失败，请手动复制'));
    }
  };

  const tabButton = (tab, active, onClick) => {
    const accent = TAB_ACCENTS[tab.id] || TAB_ACCENTS.codex;
    return (
      <button
      key={tab.id}
        type='button'
      onClick={onClick}
        className={[
          'min-h-[42px] rounded-xl px-4 py-2 text-sm font-semibold transition-all',
          'flex items-center justify-center gap-2 border border-solid',
          'focus:outline-none focus:ring-2 focus:ring-cyan-300/60',
          active
            ? 'text-white border-transparent shadow-lg'
            : 'text-slate-200 bg-slate-800/70 border-slate-600/70 hover:bg-slate-700/90 hover:border-cyan-300/60',
        ].join(' ')}
        style={
          active
            ? {
                backgroundImage: accent.active,
                boxShadow: `0 12px 28px ${accent.glow}`,
              }
            : undefined
        }
    >
        <IconTerminal />
      {tab.label}
      </button>
    );
  };

  const secondaryTabs =
    clientTab === 'opencode'
      ? []
      : clientTab === 'codex' || clientTab === 'codex-ws'
        ? OS_TABS
        : SHELL_TABS;

  return (
    <Modal
      title={t('使用 API 密钥')}
      visible={visible}
      onCancel={onClose}
      footer={
        <Button type='tertiary' onClick={onClose}>
          {t('关闭')}
        </Button>
      }
      width={960}
      maskClosable={false}
      bodyStyle={{ paddingTop: 18 }}
    >
      <div className='space-y-5'>
        <div className='rounded-2xl border border-solid border-cyan-300/20 bg-slate-900/80 p-4 shadow-lg shadow-cyan-950/20'>
          <div className='flex flex-wrap items-center gap-3'>
            {tokenName && (
              <Tag color='cyan' shape='circle' size='large'>
                {tokenName}
              </Tag>
            )}
            <Typography.Text
              copyable={{ content: baseUrl }}
              className='!text-slate-100 font-mono'
            >
              {baseUrl}
            </Typography.Text>
          </div>
        </div>

        <div className='rounded-2xl border border-solid border-slate-600/70 bg-slate-900/70 p-4'>
          <div className='mb-3 flex items-center gap-2'>
            <span className='h-2.5 w-2.5 rounded-full bg-cyan-300 shadow-md shadow-cyan-300/60' />
            <span className='text-sm font-semibold text-slate-100'>
              {t('工具类型')}
            </span>
          </div>
          <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4'>
            {CLIENT_TABS.map((tab) =>
              tabButton(tab, clientTab === tab.id, () => {
                setClientTab(tab.id);
                setOsTab('unix');
                setShellTab('unix');
              }),
            )}
          </div>
        </div>

        {secondaryTabs.length > 0 && (
          <div className='rounded-2xl border border-solid border-slate-600/70 bg-slate-900/70 p-4'>
            <div className='mb-3 flex items-center gap-2'>
              <span className='h-2.5 w-2.5 rounded-full bg-amber-300 shadow-md shadow-amber-300/60' />
              <span className='text-sm font-semibold text-slate-100'>
                {t('平台类型')}
              </span>
            </div>
            <div className='grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3'>
              {secondaryTabs.map((tab) =>
                tabButton(
                  tab,
                  clientTab === 'codex' || clientTab === 'codex-ws'
                    ? osTab === tab.id
                    : shellTab === tab.id,
                  () => {
                    if (clientTab === 'codex' || clientTab === 'codex-ws') {
                      setOsTab(tab.id);
                    } else {
                      setShellTab(tab.id);
                    }
                  },
                ),
              )}
            </div>
          </div>
        )}

        <div className='space-y-4'>
          {currentFiles.map((file, index) => (
            <div key={`${file.path}-${index}`}>
              {file.hint && (
                <div className='mb-2 text-sm text-yellow-600'>
                  {file.hint}
                </div>
              )}
              <div className='rounded-2xl overflow-hidden border border-solid border-cyan-300/25 shadow-xl shadow-slate-950/30'>
                <div className='flex items-center justify-between px-4 py-3 bg-gradient-to-r from-slate-800 via-cyan-950 to-fuchsia-950 text-slate-100'>
                  <span className='font-mono text-xs break-all'>{file.path}</span>
                  <Button
                    icon={<IconCopy />}
                    size='small'
                    theme='solid'
                    type='primary'
                    onClick={() => copyContent(file.content)}
                  >
                    {t('复制')}
                  </Button>
                </div>
                <pre className='m-0 p-4 overflow-auto bg-[#080b16] text-slate-100 text-sm leading-6 max-h-[360px]'>
                  <code>{file.content}</code>
                </pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  );
};

export default UseKeyModal;
