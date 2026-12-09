import { injectable } from 'tsyringe'
import { db } from '../../../../core/config/database.config'
import { OperationAction } from '../../../../core/constants/operation-action.enum'
import { DatabaseError } from '../../../../utils/app-errors'
import { SyncMannualPermissionRow, SyncMasterRow, SyncUserRow } from '../../../user/dto/user.rows'
import { UserDto } from '../../dto/user-api-response'
import { IUserSyncRepo } from '../i-user-sync.repo'
import { MasterDataDto } from '../../dto/master.dto'
import { ApproveCollectionRequestDto } from '../../dto/mannula_permission.dto'

@injectable()
export class UserSyncRepo implements IUserSyncRepo {
  constructor() {}
  async saveMannualPermission(
    items: ApproveCollectionRequestDto[]
  ): Promise<SyncMannualPermissionRow> {
    const [result] = await db.query<SyncUserRow[][]>(
      'CALL USP_M_APPROVE_COLLECTION_REQUEST_SYNC(?, ?)',
      [OperationAction.SYNCDOWN, JSON.stringify(items)]
    )

    const row = result?.[0]?.[0]
    if (!row) throw new DatabaseError('maanul permission sync returned no result')
    if (!row.success) throw new DatabaseError(row.message)
    return row
  }

  async saveMaster(items: MasterDataDto): Promise<SyncMasterRow> {
    const [result] = await db.query<SyncMasterRow[][]>('CALL USP_M_MASTER_SYNC(?, ?)', [
      OperationAction.SYNCDOWN,
      JSON.stringify(items)
    ])
    const row = result?.[0]?.[0]
    if (!row) throw new DatabaseError('Master sync returned no result')
    if (!row.success) throw new DatabaseError(row.message)
    return row
  }

  async saveUsers(items: UserDto[]): Promise<SyncUserRow> {
    const [result] = await db.query<SyncUserRow[][]>('CALL USP_M_USER_SYNC(?, ?)', [
      OperationAction.SYNCDOWN,
      JSON.stringify(items)
    ])

    const row = result?.[0]?.[0]
    if (!row) throw new DatabaseError('User sync returned no result')
    if (!row.success) throw new DatabaseError(row.message)
    return row
  }
}
