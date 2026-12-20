import {Module} from '@nestjs/common';
import {TypeOrmModule} from "@nestjs/typeorm";
import {Item} from "./entities/item.entity.js";
import {ItemController} from './item.controller.js';
import {ItemService} from './item.service.js';

@Module({
    imports: [TypeOrmModule.forFeature([Item])],
    controllers: [ItemController],
    providers: [ItemService],
})
export class ItemModule {}