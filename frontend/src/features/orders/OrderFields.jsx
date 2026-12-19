import { formatValue } from '../../utils/formatValue.js'

export function OrderFields({ groups }) {
  return groups.map((group) => (
    <section className="detail-group" key={group.title}>
      <h3>{group.title}</h3>
      <div className="detail-fields">{group.entries.map(([label, value]) => <div className="detail-field" key={label}><span>{label}</span><b className={value === 'not provided' ? 'not-provided' : ''}>{formatValue(value)}</b></div>)}</div>
    </section>
  ))
}
