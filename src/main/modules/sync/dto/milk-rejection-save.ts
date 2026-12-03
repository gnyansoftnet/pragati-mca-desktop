import { MilkRejectionRow } from '../../procurement/dto/milk-rejection.rows'

const pad = (n: number): string => String(n).padStart(2, '0')
// const toDateStr = (d: Date | string): string => {
//   if (typeof d === 'string') return d.slice(0, 10)
//   const pad = (n: number): string => String(n).padStart(2, '0')
//   return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
// }

const toMySQLDateTime = (d: Date | string): string => {
  const x = typeof d === 'string' ? new Date(d) : d
  return (
    `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())} ` +
    `${pad(x.getHours())}:${pad(x.getMinutes())}:${pad(x.getSeconds())}`
  )
}

export interface MilkRejectionSaveDto {
  rejection_code: string
  rejection_date: string
  plant: string
  dsk_name: string
  dsk_code: string
  route: string
  supervisor: string
  shift: string
  no_of_canes: string
  aprox_quantity: string
  reason: string
}
export type MilkRejectionSyncRequestDto = MilkRejectionSaveDto[]

export const toMilkRejectionSave = (row: MilkRejectionRow): MilkRejectionSaveDto => ({
  rejection_code: row.rejection_code,
  rejection_date: toMySQLDateTime(row.created_at),
  plant: row.plant,
  dsk_name: row.dsk_name,
  dsk_code: row.dsk_code,
  route: row.route,
  supervisor: row.supervisor,
  shift: row.shift,
  no_of_canes: row.no_of_canes,
  aprox_quantity: row.aprox_quantity,
  reason: row.reason
})
