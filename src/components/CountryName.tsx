import './CountryName.css'

interface CountryNameProps {
  name: string
}

function CountryName({ name }: CountryNameProps) {
  return (
    <div className="country-name">
      <span className="country-name__text">{name}</span>
    </div>
  )
}

export default CountryName
