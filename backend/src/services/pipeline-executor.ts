import { CodeInjection } from '../models/CodeInjection'

interface PipelineStep {
  module_id: number
  params?: Record<string, string>
}

interface PipelineResult {
  steps: Array<{
    module_id: number
    module_name: string
    output_key: string | null
    content: string
  }>
  finalOutput: string
}

/**
 * Resolve template variables in code:
 *   {{params.xxx}} → step-level params
 *   {{prev}}        → output of previous step
 *   {{prev.xxx}}    → output of previous step (for display)
 *   {{step.N.key}}  → output of specific step N by output_key
 *   {{article.title}} {{article.content}} → article context (if provided)
 */
function resolveTemplate(
  code: string,
  params: Record<string, string>,
  prevOutput: string,
  stepResults: Map<number, { output: string; key: string | null }>,
  articleContext?: Record<string, string>,
): string {
  let result = code

  // Replace {{params.xxx}}
  for (const [key, val] of Object.entries(params)) {
    result = result.replaceAll(`{{params.${key}}}`, val || '')
  }

  // Replace {{prev}}
  result = result.replaceAll('{{prev}}', prevOutput)

  // Replace {{step.N.key}} or {{step.N}}
  for (const [id, { output, key }] of stepResults) {
    if (key) {
      result = result.replaceAll(`{{step.${key}}}`, output)
    }
    result = result.replaceAll(`{{step.${id}}}`, output)
  }

  // Replace article context variables
  if (articleContext) {
    for (const [key, val] of Object.entries(articleContext)) {
      result = result.replaceAll(`{{article.${key}}}`, val || '')
    }
  }

  return result
}

/** Resolve template variables for a single module (no pipeline context) */
export function resolveSingleModule(
  code: string,
  params: Record<string, string>,
  articleContext?: Record<string, string>,
): string {
  let result = code
  for (const [key, val] of Object.entries(params)) {
    result = result.replaceAll(`{{params.${key}}}`, val || '')
  }
  if (articleContext) {
    for (const [key, val] of Object.entries(articleContext)) {
      result = result.replaceAll(`{{article.${key}}}`, val || '')
    }
  }
  return result
}

/** Execute a pipeline — run each module in sequence, passing outputs between steps */
export async function executePipeline(
  steps: PipelineStep[],
  articleContext?: Record<string, string>,
): Promise<PipelineResult> {
  const stepResults = new Map<number, { output: string; key: string | null }>()
  let prevOutput = ''
  const stepsOutput: PipelineResult['steps'] = []

  // Load all modules first
  const moduleIds = [...new Set(steps.map(s => s.module_id))]
  const modules = await CodeInjection.findAll({ where: { id: moduleIds } })
  const moduleMap = new Map(modules.map(m => [m.id, m]))

  for (let i = 0; i < steps.length; i++) {
    const step = steps[i]
    const mod = moduleMap.get(step.module_id)
    if (!mod || !mod.is_active) continue

    const params: Record<string, string> = {}

    // Parse params_schema defaults
    if (mod.params_schema) {
      try {
        const schema = JSON.parse(mod.params_schema)
        for (const p of schema) {
          if (p.default !== undefined) params[p.name] = String(p.default)
        }
      } catch {}
    }

    // Override with step-level params
    if (step.params) {
      Object.assign(params, step.params)
    }

    // Resolve template variables in code
    const resolvedCode = resolveTemplate(
      mod.code,
      params,
      prevOutput,
      stepResults,
      articleContext,
    )

    prevOutput = resolvedCode
    stepResults.set(mod.id, { output: resolvedCode, key: mod.output_key })

    stepsOutput.push({
      module_id: mod.id,
      module_name: mod.name,
      output_key: mod.output_key,
      content: resolvedCode,
    })
  }

  return {
    steps: stepsOutput,
    finalOutput: prevOutput,
  }
}
