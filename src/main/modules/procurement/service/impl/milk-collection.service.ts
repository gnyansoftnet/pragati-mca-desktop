import { injectable, inject } from 'tsyringe'
import { PaginationRequestDto } from '../../../../../shared/dtos/pagination.dto'
import {
  MilkCollectionDto,
  PaginatedMilkCollectionDto,
  SaveMilkCollectionDto
} from '../../../../../shared/dtos/milk-collection/milk-collection.dto'
import { AppError, DatabaseError } from '../../../../utils/app-errors'
import { IMilkCollectionService } from '../i-milk-collection.service'
import { TOKENS } from '../../../../core/di/token'
import type { IMilkCollectionRepo } from '../../repo/i-milk-collection.repo'
import { MilkCollectionRow } from '../../dto/milk-collection.rows'

@injectable()
export class MilkCollectionService implements IMilkCollectionService {
  constructor(
    @inject(TOKENS.MilkCollectionRepo)
    private readonly milkRepo: IMilkCollectionRepo
  ) {}

  async saveMilkCollection(data: SaveMilkCollectionDto): Promise<MilkCollectionDto> {
    try {
      const p: MilkCollectionRow = await this.milkRepo.saveMilkCollection(data)
      return {
        id: p.id,
        transCode: p.trans_code,
        plant: p.plant,
        userCode: p.user_code,
        rootCode: p.root_code,
        vendorCode: p.vendor_code,
        shift: p.shift,
        shiftName: p.shift_name,
        sampleDate: p.sample_date,
        sampleCode: p.sample_code,
        canType: p.can_type,
        weightSystem: p.weight_system,
        milkType: p.milk_type,

        milkTypeName: p.milk_type_name,
        milkStatus: p.milk_status,
        milkStatusName: p.milk_status_name,
        tipingTime: p.tiping_time,
        noOfCans: p.no_of_cans,
        grossWeight: p.gross_weight,
        netWeight: p.net_weight,
        netLtr: p.net_ltr,
        fat: p.fat,
        snf: p.snf,
        clr: p.clr,
        isAnalyse: p.is_analyse,
        entry: p.entry,
        syncStatus: p.sync_status,
        syncDate: p.sync_date,
        createdAt: p.created_at,
        updatedAt: p.updated_at,
        dFlag: p.d_flag
      }
    } catch (error) {
      if (error instanceof AppError) {
        throw error
      }
      throw new DatabaseError('Failed to save milk collection', { cause: error })
    }
  }

  async getPaginatedMilkCollections(
    data: PaginationRequestDto,
    shift?: number,
    date?: string,
    isAnalyse?: number
  ): Promise<PaginatedMilkCollectionDto> {
    const page = Math.max(1, Math.trunc(Number(data.page)) || 1)
    const limit = Math.max(1, Math.trunc(Number(data.limit)) || 10)
    const offset = (page - 1) * limit
    const search = data.search?.trim() || undefined

    try {
      const { rows, total } = await this.milkRepo.getPaginatedMilkCollections(
        search,
        limit,
        offset,
        shift,
        date,
        isAnalyse
      )
      const totalPages = Math.ceil(total / limit)
      return {
        data: rows.map((r) => ({
          id: r.id,
          transCode: r.trans_code,
          plant: r.plant,
          userCode: r.user_code,
          dskName: r.dsk_name,
          rootName: r.route_name,
          rootCode: r.root_code,
          vendorCode: r.vendor_code,
          shift: r.shift,
          shiftName: r.shift_name,
          sampleDate: r.sample_date,
          sampleCode: r.sample_code,
          canType: r.can_type,
          weightSystem: r.weight_system,
          canName: r.can_name,
          systemList: r.system_list,
          milkType: r.milk_type,
          milkTypeName: r.milk_type_name,
          milkStatus: r.milk_status,
          milkStatusName: r.milk_status_name,
          tipingTime: r.tiping_time,
          noOfCans: r.no_of_cans,
          grossWeight: r.gross_weight,
          netWeight: r.net_weight,
          netLtr: r.net_ltr,
          fat: r.fat,
          snf: r.snf,
          clr: r.clr,
          isAnalyse: r.is_analyse,
          entry: r.entry,
          syncStatus: r.sync_status,
          syncDate: r.sync_date,
          createdAt: r.created_at,
          updatedAt: r.updated_at,
          dFlag: r.d_flag
        })),
        pagination: {
          total,
          page,
          limit,
          totalPages,
          hasNextPage: page < totalPages,
          hasPrevPage: page > 1
        }
      }
    } catch (error) {
      if (error instanceof AppError) throw error
      throw new DatabaseError('Failed ', { cause: error })
    }
  }

  async getMilkCollections(date: string, shift: number): Promise<MilkCollectionDto[]> {
    try {
      const rows: MilkCollectionRow[] = await this.milkRepo.getMilkCollections(date, shift)
      return rows.map((r) => ({
        id: r.id,
        transCode: r.trans_code,
        plant: r.plant,
        userCode: r.user_code,
        rootCode: r.root_code,
        vendorCode: r.vendor_code,
        rootName: r.route_name,
        dskName: r.dsk_name,
        shift: r.shift,
        shiftName: r.shift_name,
        sampleDate: r.sample_date,
        sampleCode: r.sample_code,
        canType: r.can_type,
        weightSystem: r.weight_system,
        canName: r.can_name,
        systemList: r.system_list,
        milkType: r.milk_type,
        milkTypeName: r.milk_type_name,
        milkStatus: r.milk_status,
        milkStatusName: r.milk_status_name,
        tipingTime: r.tiping_time,
        noOfCans: r.no_of_cans,
        grossWeight: r.gross_weight,
        netWeight: r.net_weight,
        netLtr: r.net_ltr,
        fat: r.fat,
        snf: r.snf,
        clr: r.clr,
        isAnalyse: r.is_analyse,
        entry: r.entry,
        syncStatus: r.sync_status,
        syncDate: r.sync_date,
        createdAt: r.created_at,
        updatedAt: r.updated_at,
        dFlag: r.d_flag
      }))
    } catch (error) {
      if (error instanceof AppError) throw error
      throw new DatabaseError('Failed ', { cause: error })
    }
  }
}
