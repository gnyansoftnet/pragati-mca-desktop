export interface CansTypeDto {
  id: number
  canName: string | null
  createdAt: string | null
  updatedAt: string | null
  dFlag: number
}

export interface MilkTypeDto {
  id: number
  milkType: string | null
  createdAt: string | null
  updatedAt: string | null
  dFlag: number
}

export interface MilkStatusDto {
  id: number
  milkStatus: string | null
  createdAt: string | null
  updatedAt: string | null
  dFlag: number
}

export interface RejectionReasonDto {
  id: number
  reason: string | null
  createdAt: string | null
  updatedAt: string | null
  dFlag: number
}

export interface ShiftDto {
  id: number
  shiftName: string | null
  startTime: string | null
  endTime: string | null
  createdAt: string | null
  updatedAt: string | null
  dFlag: number
}

export interface WeightSystemListDto {
  id: number
  systemList: string
  creationDate: string
  updateDate: string
}

export interface MasterDataDto {
  cansType: CansTypeDto[]
  milkType: MilkTypeDto[]
  milkStatus: MilkStatusDto[]
  rejectionReason: RejectionReasonDto[]
  shift: ShiftDto[]
  weightSystemList: WeightSystemListDto[]
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export type MasterDataApiResponse = ApiResponse<MasterDataDto>
