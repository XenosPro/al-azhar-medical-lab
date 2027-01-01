import { Wllama } from '@wllama/wllama'
import wasm from '@wllama/wllama/esm/wasm/wllama.wasm?url'
import type { ChatLine } from './guide'

export type ChatEvent =
  | { type: 'progress', percent: number }
  | { type: 'ready' }
  | { type: 'answer', text: string }
  | { type: 'failed' }

function send(event: ChatEvent) {
  self.postMessage(event)
}

// One pinned file includes the tokenizer and weights. Its URL is the browser cache key.
const modelUrl = 'https://huggingface.co/LiquidAI/LFM2.5-350M-GGUF/resolve/657e078c94084481950a2d555a941481f715536b/LFM2.5-350M-Q4_0.gguf'
const modelBytes = 219_309_792

async function load() {
  const silent = () => undefined
  const model = new Wllama({ default: wasm }, {
    suppressNativeLog: true,
    logger: { debug: silent, log: silent, warn: silent, error: silent },
  })

  let last = -1
  await model.loadModelFromUrl(modelUrl, {
    // Use one stream so mobile clients avoid overlapping range transfers.
    connections: 1,
    n_threads: 1,
    n_gpu_layers: 0,
    n_ctx: 2048,
    progressCallback({ loaded }) {
      const percent = Math.min(100, Math.floor(100 * loaded / modelBytes))
      if (percent > last) {
        last = percent
        send({ type: 'progress', percent })
      }
    },
  })

  // Only the model is cached. Closing the chat terminates this worker.
  self.onmessage = async ({ data }: MessageEvent<ChatLine[]>) => {
    try {
      const result = await model.createChatCompletion({
        messages: data,
        temperature: 0,
        max_tokens: 72,
      })
      const content = result.choices[0]?.message.content
      send({ type: 'answer', text: typeof content === 'string' ? content : '' })
    } catch {
      send({ type: 'failed' })
    }
  }
  send({ type: 'ready' })
}

void load().catch(() => send({ type: 'failed' }))
