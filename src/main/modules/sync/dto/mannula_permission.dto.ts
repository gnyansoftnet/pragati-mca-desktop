export interface ApproveCollectionRequestDto {
  id: number
  requestId: string
  fromDate: string
  fromTime: string | null
  toDate: string
  toTime: string | null
  plant: string | null
  shift: number | null
  createdBy: string | null
  createdAt: string
  modifiedBy: string | null
  modifiedAt: string
}

export interface ApiResponse<T> {
  success: boolean
  message: string
  data: T
}

export type ApproveCollectionRequestApiResponse = ApiResponse<ApproveCollectionRequestDto[]>
