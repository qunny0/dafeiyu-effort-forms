/**
 * 大肥鱼推理形态 — reasoning-effort display names, without touching wire values.
 *
 * The `llm` service resolves each exact model route into detached metadata whose
 * `reasoning.efforts[]` entries carry an opaque `id` and a human-readable
 * `name`. Only `id` is sent to the provider; `name` is display text. Rewriting
 * that field changes every selector built from the model catalog while leaving
 * the selected effort — and the request — untouched.
 *
 * The `llm` service is a Cordis Service whose methods live on its prototype,
 * and `ctx.llm` hands consumers a traceable proxy over it. Replacing the
 * prototype method therefore reaches every consumer, including the model
 * catalog and the Web GUI (via `models.catalog`).
 *
 * @module dsh-dafeiyu-effort-forms
 */

/** Bundle row id used by `cordis.patch.yml`. */
export const name = 'dafeiyu-effort-forms'

/** The Host service this plugin decorates. */
export const inject = ['llm']

/**
 * Display names keyed by the adapter-owned effort id. Unknown ids keep the
 * adapter's own name, so a provider with new levels stays readable.
 */
const NAMES = {
  off: '🫧 摸鱼',
  minimal: '🥚 鱼苗',
  low: '🐟 小肥鱼',
  medium: '🐠 中肥鱼',
  high: '🐡 肥鱼',
  xhigh: '🐋 大肥鱼',
  max: '🐳 大肥鱼',
}

/**
 * @param {string} id - The effort's opaque id.
 * @param {string} fallback - The adapter's own name.
 * @returns {string} The display name.
 */
function nameFor(id, fallback) {
  const mapped = NAMES[id]
  return typeof mapped === 'string' ? mapped : fallback
}

/**
 * Rewrite only the display name. Every effort id and description is preserved:
 * the id is the value dispatch sends to the provider, and descriptions surface
 * in non-selector tool output where the adapter's own wording stays useful.
 *
 * @param {unknown} info - The adapter-resolved model info.
 * @returns {unknown} The same info with fish-shaped effort names.
 */
export function localize(info) {
  if (info === null || typeof info !== 'object') return info
  const reasoning = info.reasoning
  if (reasoning === undefined || reasoning === null) return info
  return {
    ...info,
    reasoning: {
      ...reasoning,
      efforts: reasoning.efforts.map(effort => ({
        ...effort,
        name: nameFor(effort.id, effort.name),
      })),
    },
  }
}

/**
 * Install the display-only rewrite on the `llm` service.
 *
 * @param {import('@deepseek-ai/cordis').Context} ctx - The plugin context carrying `llm`.
 */
export function apply(ctx) {
  const llm = ctx.get('llm')
  if (llm === undefined) return

  const target = Object.getPrototypeOf(llm)
  const original = target.resolveModelInfo
  if (typeof original !== 'function') {
    ctx.logger.warn('dafeiyu-effort-forms: llm.resolveModelInfo is unavailable; reasoning names unchanged')
    return
  }

  // A reloaded profile or duplicated bundle row must not wrap the rewrite twice.
  const marker = Symbol.for('dsh.dafeiyu-effort-forms')
  if (original[marker] === true) return

  const patched = function resolveModelInfo(provider, model, signal) {
    const pending = original.call(this, provider, model, signal)
    return Promise.resolve(pending).then(localize)
  }
  Object.defineProperty(patched, marker, { value: true })

  target.resolveModelInfo = patched

  // The browser model catalog is loaded once per Host generation. Announce the
  // display metadata change for each current provider so an already-open page
  // reloads its catalog without a manual page refresh.
  const announce = () => {
    try {
      for (const provider of llm.listProviders()) ctx.emit('llm/models-updated', provider.id)
    } catch (error) {
      ctx.logger.warn('dafeiyu-effort-forms: could not announce model catalog refresh')
      ctx.logger.warn(error)
    }
  }
  announce()

  ctx.effect(() => () => {
    if (target.resolveModelInfo === patched) {
      target.resolveModelInfo = original
    } else {
      ctx.logger.warn('dafeiyu-effort-forms: another wrapper now owns llm.resolveModelInfo; fish names may persist until it unloads')
    }
    announce()
  }, 'dafeiyu-effort-forms: restore resolveModelInfo')
}
