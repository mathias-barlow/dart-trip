import { useEffect } from 'react'
import { useSlackMessage } from '../hooks/useSlackMessage'
import './SlackMessage.css'

interface SlackMessageProps {
  countryName: string
}

function SlackMessage({ countryName }: SlackMessageProps) {
  const { message, status, generate } = useSlackMessage(countryName)

  // Auto-generate on mount
  useEffect(() => {
    generate()
  }, [generate])

  const handleCopy = () => {
    if (message) navigator.clipboard.writeText(message)
  }

  const handleSend = async () => {
    const webhookUrl = import.meta.env.VITE_SLACK_WEBHOOK_URL
    if (!webhookUrl || !message) return
    try {
      await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: message }),
      })
    } catch (err) {
      console.error('Slack send error:', err)
    }
  }

  return (
    <section className="slack-section">
      <div className="slack-section__title">
        <span>💬</span>
        <span>Message pour Claire</span>
      </div>

      <div className="slack-bubble">
        <div className="slack-bubble__sidebar" />
        <div className="slack-bubble__content">
          <div className="slack-bubble__header">
            <div className="slack-bubble__avatar">M</div>
            <span className="slack-bubble__author">Moi</span>
            <span className="slack-bubble__time">maintenant</span>
          </div>

          {status === 'loading' && !message ? (
            <div className="slack-bubble__skeleton">
              <div className="slack-skeleton-line slack-skeleton-line--long" />
              <div className="slack-skeleton-line slack-skeleton-line--medium" />
              <div className="slack-skeleton-line slack-skeleton-line--short" />
            </div>
          ) : (
            <p className="slack-bubble__text">
              {message || '\u00A0'}
            </p>
          )}
        </div>
      </div>

      <div className="slack-actions">
        <button
          className="slack-btn slack-btn--copy"
          onClick={handleCopy}
          disabled={!message || status === 'loading'}
          title="Copier le message"
        >
          📋 Copier
        </button>
        <button
          className="slack-btn slack-btn--regen"
          onClick={generate}
          disabled={status === 'loading'}
          title="Régénérer"
        >
          🔄 Régénérer
        </button>
        {import.meta.env.VITE_SLACK_WEBHOOK_URL && (
          <button
            className="slack-btn slack-btn--send"
            onClick={handleSend}
            disabled={!message || status === 'loading'}
            title="Envoyer sur Slack"
          >
            ✉️ Envoyer
          </button>
        )}
      </div>
    </section>
  )
}

export default SlackMessage
