import { SyncMasterRow, SyncUserRow } from '../../user/dto/user.rows'
import { UserDto } from '../dto/user-api-response'
import { MasterDataDto } from '../dto/master.dto'

export interface IUserSyncRepo {
  saveUsers(items: UserDto[]): Promise<SyncUserRow>
  saveMaster(items: MasterDataDto): Promise<SyncMasterRow>
}
