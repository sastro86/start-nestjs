import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export const ITEM_SORT_FIELDS = [
    'id',
    'sku',
    'name',
    'stock',
    'createdAt',
    'updatedAt',
] as const;

export type ItemSortField = (typeof ITEM_SORT_FIELDS)[number];
export type SortDirection = 'ASC' | 'DESC';

export class PaginationQueryDto {
    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    page: number = 1;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limit: number = 20;

    @IsOptional()
    @IsString()
    search?: string;

    @IsOptional()
    @IsIn(ITEM_SORT_FIELDS)
    sortby: ItemSortField = 'id';

    @IsOptional()
    @IsIn(['asc', 'desc', 'ASC', 'DESC'])
    sort: string = 'desc';
}