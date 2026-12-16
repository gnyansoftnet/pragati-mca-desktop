import { PaginatedResponseDto } from '../pagination.dto'

export interface UserResponseDto {
  id: number
  userName: string
  plantName: string
  userCode: string
  plant: string
  role: string
  userId: number
  roleId: number

}
export type PaginatedUsersDto = PaginatedResponseDto<UserResponseDto>

export interface UserPLantDto{
  plant:string
}
