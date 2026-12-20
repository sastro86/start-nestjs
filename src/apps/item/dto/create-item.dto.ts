import {IsInt, IsNotEmpty, IsOptional, IsString, Min} from "class-validator";

export class CreateItemDto {
    @IsString()
    @IsNotEmpty()
    sku: string;

    @IsString()
    @IsNotEmpty()
    name: string;

    @IsInt()
    @Min(0)
    stock: number;

    @IsOptional()
    @IsString()
    notes?: string;
}