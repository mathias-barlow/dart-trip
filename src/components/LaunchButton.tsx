import './LaunchButton.css'

interface LaunchButtonProps {
  hasLaunched: boolean
  disabled: boolean
  onClick: () => void
}

function LaunchButton({ hasLaunched, disabled, onClick }: LaunchButtonProps) {
  return (
    <button className="launch-button" disabled={disabled} onClick={onClick}>
      {hasLaunched ? '🎲 Relancer !' : '🎯 Lancer la fléchette !'}
    </button>
  )
}

export default LaunchButton
