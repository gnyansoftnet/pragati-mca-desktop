import { injectable } from 'tsyringe'
import { db } from '../../../../core/config/database.config'
import { CountRow, PagedUserRows, PlantRow, UserRow } from '../../dto/user.rows'
import { RowDataPacket } from 'mysql2'
import { IUserRepo } from '../i-user.repo'
import { PermissionRow } from '../../dto/permission.row'

const SQL_FIND_USER_BY_NAME = `
  SELECT *
    FROM \`user\`
   WHERE user_name = ?
   LIMIT 1`

@injectable()
export class UserRepo implements IUserRepo {
  async checkPlant(): Promise<PlantRow | null> {
    const [rows] = await db.query<PlantRow[]>(
      `SELECT
      plant
     FROM user
     LIMIT 1`
    )
    return rows[0] ?? null
  }
  async checkMannual(shift: number): Promise<boolean> {
    const now = new Date()
    const currentDate = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('-')
    const currentTime24 = [
      String(now.getHours()).padStart(2, '0'),
      String(now.getMinutes()).padStart(2, '0'),
      String(now.getSeconds()).padStart(2, '0')
    ].join(':')
    const sql = `
    SELECT EXISTS (
      SELECT 1
      FROM approve_collection_request
      WHERE shift = ?
        AND d_flag = 0
        AND CAST(? AS DATE) BETWEEN from_date AND to_date
        AND CAST(? AS TIME) BETWEEN COALESCE(from_time, '00:00:00')
                                 AND COALESCE(to_time, '23:59:59')
    ) AS is_valid
  `
    const [rows] = await db.query<any[]>(sql, [shift, currentDate, currentTime24])
    return Boolean(Number(rows[0]?.is_valid ?? 0))
  }
  async getMenu(userId: number): Promise<PermissionRow[]> {
    const [rows] = await db.query<PermissionRow[]>(
      `SELECT
        id,
        user_id,
         is_access,
        page_id,
        page_name,
        page_icon
     FROM desktop_user_permissions
     WHERE user_id = ?
       AND d_flag = 0
       AND is_access = 1
     ORDER BY page_id ASC`,
      [userId]
    )
    return rows
  }

  async usersExist(): Promise<boolean> {
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT EXISTS(
       SELECT 1 FROM user LIMIT 1
     ) AS isExist`
    )

    return Boolean(rows[0].isExist)
  }
  async findByUserName(userName: string): Promise<UserRow | undefined> {
    const [rows] = await db.execute<UserRow[]>(SQL_FIND_USER_BY_NAME, [userName])
    return rows[0]
  }

  async getPaginatedUsers(
    search: string | undefined,
    limit: number,
    offset: number
  ): Promise<PagedUserRows> {
    let where = ''
    const params: string[] = []

    if (search) {
      where = 'WHERE (user_name LIKE ? OR user_code LIKE ?)'
      const like = `%${search}%`
      params.push(like, like)
    }

    const [[countRows], [rows]] = await Promise.all([
      db.query<CountRow[]>(`SELECT COUNT(*) AS total FROM user ${where}`, params),
      db.query<UserRow[]>(
        `SELECT *
             FROM user
             ${where}
            ORDER BY id ASC
            LIMIT ? OFFSET ?`,
        [...params, limit, offset]
      )
    ])

    return { rows, total: Number(countRows[0].total) }
  }
}
