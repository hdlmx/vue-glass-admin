export interface Order {
  id: string
  vendor: string
  title: string
  amount: number
  status: string
  date: string
}
const seed: [string,string,string,number,string,string][] = [
  ['PO-260118','北辰精密制造','华东生产线维护件',48600,'待审批','2026-12-09'],
  ['PO-260117','海岚工业科技','仓储设备年度采购',128400,'已批准','2026-12-08'],
  ['PO-260116','森屿包装材料','华南周转包装补充',24500,'待审批','2026-12-08'],
  ['PO-260115','铂川电子','温控传感器首批',36700,'已批准','2026-12-07'],
  ['PO-260114','望山物流服务','区域运输年度续签',89000,'已完成','2026-12-06'],
  ['PO-260113','远澜自动化','分拣模块试点采购',56400,'已退回','2026-12-05'],
  ['PO-260112','海岚工业科技','搬运设备补充',19600,'已完成','2026-12-04'],
]
const initial = seed.map(([id, vendor, title, amount, status, date]) => ({ id, vendor, title, amount, status, date }))
export const statuses = ['全部','待审批','已批准','已完成','已退回']
export const storageKey = 'chengguang-orders-v1'
export function loadOrders(): Order[] {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (Array.isArray(stored) && stored.every(row => row && typeof row.id === 'string' && typeof row.vendor === 'string' && typeof row.title === 'string' && Number.isFinite(row.amount) && statuses.slice(1).includes(row.status) && typeof row.date === 'string')) return stored
  } catch {}
  return initial
}
