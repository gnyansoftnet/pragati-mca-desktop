import { SyncMannualPermissionRow, SyncMasterRow, SyncUserRow } from '../../user/dto/user.rows'
import { UserDto } from '../dto/user-api-response'
import { MasterDataDto } from '../dto/master.dto'
import { ApproveCollectionRequestDto } from '../dto/mannula_permission.dto'

export interface IUserSyncRepo {
  saveUsers(items: UserDto[]): Promise<SyncUserRow>
  saveMaster(items: MasterDataDto): Promise<SyncMasterRow>
  saveMannualPermission(items: ApproveCollectionRequestDto[]): Promise<SyncMannualPermissionRow>
}
