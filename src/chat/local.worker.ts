import { env, pipeline } from '@huggingface/transformers'
import wasm from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.wasm?url'
import mjs from 'onnxruntime-web/ort-wasm-simd-threaded.asyncify.mjs?url'
import type { ChatLine } from './guide'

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
  const generate = await pipeline('text-generation', 'onnx-community/Qwen2.5-0.5B-Instruct-ONNX', {
    revision: 'aaabb83c90b732de9a0b4408002d099d92969cd1',
    device: 'wasm',
    dtype: 'q8',
    progress_callback(event) {
      if (event.status !== 'progress' || !event.file.endsWith('.onnx')) return
      const percent = Math.min(100, Math.floor(100 * event.loaded / (event.total || 512096557)))
      if (percent > last) {
        last = percent
        send({ type: 'progress', percent })
      }
    },
  })

  // No further model downloads after startup. Conversation state belongs to
  // the open chat only. The worker receives at most two recent exchanges.
  env.allowRemoteModels = false
  self.onmessage = async ({ data }: MessageEvent<ChatLine[]>) => {
    try {
      const [result] = await generate(data, { do_sample: false, max_new_tokens: 72, repetition_penalty: 1.12 })
      const content = result.generated_text.at(-1)?.content
      send({ type: 'answer', text: typeof content === 'string' ? content : '' })
    } catch {
      send({ type: 'failed' })
    }
  }
  send({ type: 'ready' })
}

void load().catch(() => send({ type: 'failed' }))
