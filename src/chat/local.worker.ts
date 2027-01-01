import { env, pipeline } from '@huggingface/transformers'
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url'
import mjs from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url'
import { checkedReply, guide } from './guide'

export type ChatEvent =
  | { type: 'progress', percent: number }
  | { type: 'ready' }
  | { type: 'answer', text: string }
  | { type: 'failed' }

function send(event: ChatEvent) {
  self.postMessage(event)
}

async function load() {
  env.allowLocalModels = false
  if (!env.backends.onnx.wasm) throw new Error('WebAssembly unavailable')
  env.backends.onnx.wasm.numThreads = 1
  env.backends.onnx.wasm.wasmPaths = { wasm, mjs }

  let last = -1
  const generate = await pipeline('text-generation', 'onnx-community/SmolLM2-135M-Instruct-ONNX', {
    revision: 'b8a5c0f183b78c55955a5364f610c36668b5e681',
    device: 'wasm',
    dtype: 'q8',
    progress_callback(event) {
      if (event.status !== 'progress' || !event.file.endsWith('.onnx')) return
      const percent = Math.min(100, Math.floor(100 * event.loaded / (event.total || 135658354)))
      if (percent > last) {
        last = percent
        send({ type: 'progress', percent })
      }
    },
  })

  self.onmessage = async ({ data: question }: MessageEvent<string>) => {
    try {
      const topic = guide(question)
      if (typeof topic === 'string') return send({ type: 'answer', text: topic })
      const [result] = await generate([
        { role: 'system', content: 'Answer in one short sentence using only the given facts. Keep the names exactly as written.' },
        { role: 'user', content: `Information: ${topic.fact}\nQuestion: ${question}\nAnswer:` },
      ], { do_sample: false, max_new_tokens: 48 })
      const content = result.generated_text.at(-1)?.content
      send({ type: 'answer', text: checkedReply(topic, typeof content === 'string' ? content : '') })
    } catch {
      send({ type: 'failed' })
    }
  }
  send({ type: 'ready' })
}

void load().catch(() => send({ type: 'failed' }))
