import { Boxes } from 'lucide-react'

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="brand-mark"><Boxes size={19} strokeWidth={2.1} /></div>
      <div><div className="brand-name">PODS</div><div className="brand-caption">ORDER WORKSPACE</div></div>
    </div>
  )
}
