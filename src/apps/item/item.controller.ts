import {
    Body,
    Controller,
    Delete,
    Get,
    Header,
    Param,
    ParseIntPipe,
    Patch,
    Post, Query,
} from '@nestjs/common';
import { SkipTransform } from '../../commons/decorators/skip-transform.decorator.js';
import { CreateItemDto } from './dto/create-item.dto.js';
import { UpdateItemDto } from './dto/update-item.dto.js';
import { ItemService } from './item.service.js';
import {PaginationQueryDto} from "./dto/pagination-query.dto.js";

@Controller('item')
export class ItemController {
    constructor(private readonly itemService: ItemService) {}

    @Post()
    create(@Body() createItemDto: CreateItemDto) {
        return this.itemService.create(createItemDto);
    }

    @Get()
    findAll(@Query() query: PaginationQueryDto) {
        return this.itemService.findAll(query);
    }

    @Get('export')
    @SkipTransform()
    @Header('Content-Type', 'text/csv; charset=utf-8')
    @Header('Content-Disposition', 'attachment; filename="items.csv"')
    async exportCsv(): Promise<string> {
        const items = await this.itemService.findAllForExport();
        const header = 'id,sku,name,stock,notes';
        const rows = items.map((item) => {
            const notes = (item.notes ?? '').replaceAll('"', '""');
            const name = item.name.replaceAll('"', '""');
            return `${item.id},"${item.sku}","${name}",${item.stock},"${notes}"`;
        });

        return [header, ...rows].join('\n');
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.itemService.findOne(id);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateItemDto: UpdateItemDto,
    ) {
        return this.itemService.update(id, updateItemDto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.itemService.remove(id);
    }
}