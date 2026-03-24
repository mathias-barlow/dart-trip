import { useState, useCallback } from 'react'

export type MessageStatus = 'idle' | 'loading' | 'done' | 'error'

const SYSTEM_PROMPT = `Tu es un employé créatif et légèrement dramatique qui doit demander des congés à Claire, la responsable RH.
Tu génères un message Slack court (280 caractères max), humoristique et absurde pour justifier pourquoi tu dois absolument visiter le pays cible.
Le message doit inclure le nom du pays, une raison complètement farfelue pour y aller, et une touche d'humour.
Termine toujours avec un emoji. Réponds directement avec le message, sans introduction ni guillemets.`

export function useSlackMessage(countryName: string) {
  const [message, setMessage] = useState<string>('')
  const [status, setStatus] = useState<MessageStatus>('idle')

  const generate = useCallback(async () => {
    const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY
    if (!apiKey) {
      setMessage('⚠️ Clé API manquante (VITE_ANTHROPIC_API_KEY)')
      setStatus('error')
      return
    }

    setStatus('loading')
    setMessage('')

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
          'anthropic-dangerous-direct-browser-access': 'true',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-0',
          max_tokens: 256,
          stream: true,
          system: SYSTEM_PROMPT,
          messages: [
            {
              role: 'user',
              content: `Génère un message Slack humoristique pour demander des congés afin de visiter : ${countryName}`,
            },
          ],
        }),
      })

      if (!response.ok) {
        const errBody = await response.json().catch(() => ({}))
        throw new Error(`HTTP ${response.status}: ${errBody?.error?.message ?? 'erreur inconnue'}`)
      }

      const reader = response.body?.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      if (!reader) throw new Error('No response body')

      while (true) {
        const { done, value } = await reader.read()
        if (done) break

        const chunk = decoder.decode(value, { stream: true })
        const lines = chunk.split('\n')

        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') continue

          try {
            const event = JSON.parse(data)
            if (
              event.type === 'content_block_delta' &&
              event.delta?.type === 'text_delta'
            ) {
              accumulated += event.delta.text
              setMessage(accumulated)
            }
          } catch {
            // ignore parse errors for non-JSON lines
          }
        }
      }

      setStatus('done')
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      console.error('Slack message generation error:', msg)
      setStatus('error')
      setMessage(`⚠️ ${msg}`)
    }
  }, [countryName])

  return { message, status, generate }
}
