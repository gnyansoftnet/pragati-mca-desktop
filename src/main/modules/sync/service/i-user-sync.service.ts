import { SyncSucess } from '@shared/dtos/sync-success.dto'
import { UserDto } from '../dto/user-api-response'
import { MasterDataDto } from '../dto/master.dto'
import { ApproveCollectionRequestDto } from '../dto/mannula_permission.dto'

export interface IUserSyncService {
  syncDownUsers(plant: string, intial: string): Promise<UserDto[]>
  saveUsers(plant: string, intial: string): Promise<SyncSucess>
  syncDownMaster(): Promise<MasterDataDto>
  saveMaster(): Promise<SyncSucess>
  syncMannualPermission(palnt: string, date: string): Promise<ApproveCollectionRequestDto[]>
  saveMannualPermission(plant: string, date: string): Promise<SyncSucess>
}
