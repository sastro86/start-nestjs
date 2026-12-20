import {ConflictException, Injectable, NotFoundException} from '@nestjs/common';
import {InjectRepository} from '@nestjs/typeorm';
import {FindOptionsWhere, ILike, Repository} from 'typeorm';
import {CreateItemDto} from './dto/create-item.dto.js';
import {ItemSortField, PaginationQueryDto, SortDirection} from './dto/pagination-query.dto.js';
import {UpdateItemDto} from './dto/update-item.dto.js';
import {Item} from './entities/item.entity.js';

@Injectable()
export class ItemService {
    constructor(
        @InjectRepository(Item)
        private readonly itemRepo: Repository<Item>,
    ) {}

    async findAll(query: PaginationQueryDto) {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        const skip = (page - 1) * limit;

        const keyword = query.search?.trim();
        const where: FindOptionsWhere<Item>[] | FindOptionsWhere<Item> | undefined =
            keyword
                ? [
                    {sku: ILike(`%${keyword}%`)},
                    {name: ILike(`%${keyword}%`)},
                ]
                : undefined;

        const sortBy: ItemSortField = query.sortby ?? 'id';
        const sortDir: SortDirection =
            query.sort?.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

        const order: Record<string, SortDirection> = {
            [sortBy]: sortDir,
        };

        // Tie-breaker agar urutan antar-halaman tetap stabil saat nilai sortBy sama
        if (sortBy !== 'id') {
            order.id = 'DESC';
        }

        const [items, total] = await this.itemRepo.findAndCount({
            where,
            order,
            take: limit,
            skip,
        });

        return {
            items,
            meta: {
                page,
                limit,
                total,
                totalPages: Math.max(1, Math.ceil(total / limit)),
            },
        };
    }

    findAllForExport() {
        return this.itemRepo.find({order: {id: 'DESC'}});
    }

    async findOne(id: number): Promise<Item> {
        const item = await this.itemRepo.findOne({where: {id}});
        if (!item) {
            throw new NotFoundException(`Item dengan id ${id} tidak ditemukan.`);
        }
        return item;
    }

    async create(dto: CreateItemDto): Promise<Item> {
        const existing = await this.itemRepo.findOne({where: {sku: dto.sku}});
        if (existing) {
            throw new ConflictException(`SKU "${dto.sku}" sudah terdaftar.`);
        }

        const entity = this.itemRepo.create(dto);
        return this.itemRepo.save(entity);
    }

    async update(id: number, dto: UpdateItemDto): Promise<Item> {
        const item = await this.findOne(id);

        if (dto.sku && dto.sku !== item.sku) {
            const duplicate = await this.itemRepo.findOne({where: {sku: dto.sku}});
            if (duplicate) {
                throw new ConflictException(`SKU "${dto.sku}" sudah terdaftar.`);
            }
        }

        Object.assign(item, dto);
        return this.itemRepo.save(item);
    }

    async remove(id: number) {
        const item = await this.findOne(id);
        await this.itemRepo.remove(item);
        return {deletedId: id};
    }
}