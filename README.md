# dsh-dafeiyu-effort-forms

把 DSH Web 模型选择器里的推理等级名称换成“大肥鱼”的不同形态。只改显示文本，实际发送给模型的 `reasoningEffort` id 保持不变。

## 档位映射

| effort id | 显示名称 |
| --- | --- |
| `off` | 🫧 摸鱼 |
| `minimal` | 🥚 鱼苗 |
| `low` | 🐟 小肥鱼 |
| `medium` | 🐠 中肥鱼 |
| `high` | 🐡 肥鱼 |
| `xhigh` | 🐋 大肥鱼 |
| `max` | 🐳 大肥鱼 |

未列出的档位保留适配器自己的名称。DeepSeek 的四个档位是 `off` / `low` / `high` / `max`；其中 `off` 默认不显示，除非它是该模型的默认档位。`minimal` / `medium` / `xhigh` 是其他提供方可能声明的档位。

`xhigh` 和 `max` 共用“大肥鱼”文字，分别用 🐋 和 🐳 表示不同形态。

## 行为

- 宿主侧改写 `ctx.llm.resolveModelInfo()` 返回的 `reasoning.efforts[].name`，不改 `id`，也不改 `description`。
- 触发按钮上的“模型 · 推理等级”、模型菜单里的当前档位和档位列表都读取这份名称。
- 因为改的是 `llm` 服务返回的显示名称，显示推理等级元数据的其他位置（例如子代理模型列表）也会看到这些名称。
- 插件加载和卸载时通知客户端刷新模型目录；若页面没有自动更新，刷新一次页面即可。
- 不影响 API 密钥、请求参数或会话记录；关闭或卸载插件即恢复原名称。

## 安装

在 DSH 的“插件 → 添加插件”中填写 GitHub 仓库地址：

```sh
dsh plugin --profile <profile> add https://github.com/qunny0/dafeiyu-effort-forms
```

也可以下载本仓库后在“插件 → 添加插件”中选择本地目录。

## 兼容性

面向 DSH 0.3.0-rc.2，使用 `@deepseek-ai/dsh-llm` 的公开 `resolveModelInfo()` 服务方法。

## English

Replaces the reasoning-effort names shown in the DSH Web model selector with different forms of the blue fat fish. Only display names change; the `reasoningEffort` id sent to the model stays the same.

| effort id | display name |
| --- | --- |
| `off` | 🫧 摸鱼 |
| `minimal` | 🥚 鱼苗 |
| `low` | 🐟 小肥鱼 |
| `medium` | 🐠 中肥鱼 |
| `high` | 🐡 肥鱼 |
| `xhigh` | 🐋 大肥鱼 |
| `max` | 🐳 大肥鱼 |

Unknown effort ids keep the adapter's own name. On DeepSeek routes, `off` is hidden unless it is the model's default; `minimal` / `medium` / `xhigh` are levels other providers may advertise. `xhigh` and `max` share the text 大肥鱼 and use 🐋 and 🐳 as their different forms. The plugin patches the `name` field returned by `ctx.llm.resolveModelInfo()`; `id` and `description` stay untouched. The same names appear wherever effort metadata is displayed, such as subagent model listings. The browser model catalog is refreshed on load and unload; closing or uninstalling the plugin restores the original names.
